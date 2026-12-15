#!/usr/bin/env python3
"""Alinea un audio ya grabado con su guion: transcribe con faster-whisper
(palabra a palabra, con tiempos) y casa lo oído con las palabras del guion.

Uso:
  python tools/alinear.py <audio.mp3> <guion.txt> <palabras.json>

Requiere: faster-whisper, numpy y ffmpeg/ffprobe en el PATH.

- La alineación es 100 % local (modelo whisper base), sin APIs de pago.
- Las palabras del guion mandan: el subtítulo y cue("palabra") usan el guion.
  Si el transcriptor oye distinto ("los sims son" por "Los Simpson"), la
  palabra del guion se queda con un tiempo interpolado entre sus vecinas.
- Los marcadores [pausa X] del guion no se dicen: se ignoran aquí.
"""
import json
import re
import subprocess
import sys
import unicodedata


def normal(s):
    s = unicodedata.normalize("NFKD", str(s).lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s)


def leer_guion(path):
    crudo = open(path, encoding="utf-8").read()
    crudo = re.sub(r"\[pausa\s+[\d.,]+\s*s?\]", " ", crudo, flags=re.I)
    return [w for w in re.split(r"\s+", crudo) if normal(w)]


def duracion_audio(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def main():
    audio, guion_path, salida = sys.argv[1], sys.argv[2], sys.argv[3]
    from faster_whisper import WhisperModel
    import numpy as np

    print("cargando modelo whisper base…", flush=True)
    modelo = WhisperModel("base", device="cpu", compute_type="int8")
    # El audio se decodifica con ffmpeg a PCM 16 kHz y se pasa como arreglo:
    # así no se usa PyAV, cuya versión instalada rechaza el parámetro
    # metadata_errors que faster-whisper le pasa a av.open.
    crudo = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", audio, "-f", "f32le", "-ac", "1",
         "-ar", "16000", "-"],
        capture_output=True, check=True).stdout
    pcm = np.frombuffer(crudo, dtype=np.float32)
    segmentos, _ = modelo.transcribe(
        pcm, language="es", word_timestamps=True, vad_filter=True)
    oidas = []
    for seg in segmentos:
        for w in (seg.words or []):
            t = w.word.strip()
            if normal(t):
                oidas.append({"texto": t, "inicio": w.start, "fin": w.end})
    print(f"oídas: {len(oidas)} palabras", flush=True)

    guion = leer_guion(guion_path)
    print(f"guion: {len(guion)} palabras", flush=True)

    # LCS entre guion (a) y oído (b), como escuchar.mjs
    a = [normal(w) for w in guion]
    b = [normal(w["texto"]) for w in oidas]
    L = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            L[i][j] = L[i + 1][j + 1] + 1 if a[i] == b[j] else max(L[i + 1][j], L[i][j + 1])
    # recorrido: empareja en orden
    pareja = {}  # índice guion -> índice oído
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            pareja[i] = j
            i += 1
            j += 1
        elif L[i + 1][j] >= L[i][j + 1]:
            i += 1
        else:
            j += 1

    # tiempos: la pareja manda; lo no emparejado se interpola entre vecinas
    tiempos = {}
    for k, h in pareja.items():
        tiempos[k] = (oidas[h]["inicio"], oidas[h]["fin"])
    claves = sorted(tiempos)
    for k in range(len(guion)):
        if k in tiempos:
            continue
        prev = [c for c in claves if c < k]
        sig = [c for c in claves if c > k]
        if prev and sig:
            p, s = prev[-1], sig[0]
            f0, f1 = tiempos[p][1], tiempos[s][0]
            hueco = max(0.0, f1 - f0)
            n = s - p
            ini = f0 + hueco * (k - p) / n
            tiempos[k] = (ini, ini + min(0.35, hueco / n))
        elif sig:
            f = tiempos[sig[0]][0]
            tiempos[k] = (max(0.0, f - 0.4), f - 0.05)
        elif prev:
            f = tiempos[prev[-1]][1]
            tiempos[k] = (f + 0.05, f + 0.4)
        else:
            tiempos[k] = (0.0, 0.35)

    palabras = [
        {"texto": guion[k], "inicio": round(tiempos[k][0], 3), "fin": round(tiempos[k][1], 3)}
        for k in range(len(guion))
    ]
    dur = duracion_audio(audio)
    with open(salida, "w", encoding="utf-8") as f:
        json.dump({"duracion": round(dur, 2), "palabras": palabras}, f, indent=1, ensure_ascii=False)

    no_casadas = [guion[k] for k in range(len(guion)) if k not in pareja]
    print(f"casadas: {len(pareja)}/{len(guion)} "
          f"({100 * len(pareja) / max(1, len(guion)):.0f}%)", flush=True)
    if no_casadas:
        print("sin casar (tiempo interpolado): " + ", ".join(no_casadas[:12]), flush=True)
    print(f"duración audio: {dur:.1f} s → {salida}", flush=True)


if __name__ == "__main__":
    main()
