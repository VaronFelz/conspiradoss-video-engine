// El subtítulo de los vídeos del creador: una palabra por cada palabra dicha. Lo que aún no se ha dicho no existe; la
// palabra que suena va en negrita con la tinta, las ya dichas en el color de «dicha»; cada palabra nueva llega
// desenfocada y cae unos píxeles a su sitio. La palabra clave de cada bloque (*asteriscos* en subtitulos.txt) se queda
// en negrita y se «selecciona» con un recuadro y dos tiradores, como cuando seleccionas texto en el móvil. Como mucho
// dos líneas, centradas y equilibradas.
//
// Todo se ajusta por vídeo en video.json → "subtitulo": { "arriba": 1350, "borde": true, ... } (los nombres son los de
// SUBTITULO, aquí abajo), o con "subtitulo": false para quitarlo y dibujar otro desde el vídeo.
import React, { useMemo } from "react";
import { measureText } from "@remotion/layout-utils";
import { useVoz } from "./voz";
import type { Bloque, Palabra } from "./voz";

export type EstiloSubtitulo = {
  letra: string; // familia de la letra (Figtree viene cargada; otra, cárgala desde el vídeo)
  tamano: number; // px
  interlineado: number; // px de una línea a la siguiente
  ancho: number; // ancho máximo de una línea, px
  arriba: number; // y de la primera línea, px
  tinta: string; // la palabra que suena y la clave
  dicha: string; // las palabras ya dichas
  recuadro: false | { color: string; relleno: number; trazo: number; tirador: number; retardo: number };
  borde: false | { color: string; grosor: number; sombra: string }; // para que se lea sobre fondos claros o con detalle
};

export const SUBTITULO: EstiloSubtitulo = {
  letra: "Figtree",
  tamano: 74,
  interlineado: 82,
  ancho: 740,
  arriba: 318,
  tinta: "#FFFFFF",
  dicha: "#6B6B6B",
  recuadro: { color: "#2E7AEA", relleno: 0.18, trazo: 3, tirador: 22, retardo: 5 },
  borde: false,
};

const BORDE = { color: "#000000", grosor: 7, sombra: "0 4px 14px rgba(0,0,0,0.45)" };

/** el estilo del vídeo: lo de video.json encima de SUBTITULO */
export function estilo(propio: Partial<EstiloSubtitulo> | Record<string, unknown> = {}): EstiloSubtitulo {
  const p = propio as Partial<EstiloSubtitulo> & { borde?: unknown; recuadro?: unknown };
  const borde = p.borde === true ? BORDE : p.borde ? { ...BORDE, ...(p.borde as object) } : false;
  const recuadro = p.recuadro === false ? false : { ...(SUBTITULO.recuadro as object), ...((p.recuadro as object) ?? {}) };
  return {
    ...SUBTITULO,
    // con borde, las ya dichas van más claras: el gris oscuro con borde negro se emborrona
    dicha: p.dicha ?? (borde ? "#D2D2D2" : SUBTITULO.dicha),
    ...p,
    borde: borde as EstiloSubtitulo["borde"],
    recuadro: recuadro as EstiloSubtitulo["recuadro"],
  };
}

/** sube suave y se pasa un poco antes de asentarse (para el tirador y el emoji) */
const pasarse = (t: number, c: number) => {
  const x = Math.max(0, Math.min(1, t)) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const salir = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const entrar = (t: number) => Math.pow(Math.max(0, Math.min(1, t)), 3);
const tramo = (f: number, desde: number, dura: number) => (f - desde) / Math.max(1, dura);

function lineas(b: Bloque, palabras: Palabra[], s: EstiloSubtitulo) {
  const m = (text: string) =>
    measureText({ text, fontFamily: s.letra, fontSize: s.tamano, fontWeight: "700", validateFontIsLoaded: true }).width;
  const hueco = m("a a") - m("aa");
  const sep = s.recuadro ? 10 : 0; // la clave se separa de sus vecinas para que el recuadro no las toque
  const w = b.palabras.map((i) => m(palabras[i].texto) + (palabras[i].icono ? s.tamano * 1.34 : 0) + (palabras[i].clave ? 2 * sep : 0));
  const ancho = (a: number, z: number) => w.slice(a, z).reduce((x, y) => x + y, 0) + hueco * Math.max(0, z - a - 1);
  const n = w.length;
  let ls: number[][] = [b.palabras];
  if (b.salto !== undefined) {
    const k = b.palabras.indexOf(b.salto);
    ls = [b.palabras.slice(0, k), b.palabras.slice(k)];
  } else if (ancho(0, n) > s.ancho) {
    // dos líneas equilibradas: el corte que deja más estrecha la línea más ancha
    let mejor = -1;
    for (let k = 1; k < n; k++) {
      const ancha = Math.max(ancho(0, k), ancho(k, n));
      if (ancha <= s.ancho && (mejor < 0 || ancha < Math.max(ancho(0, mejor), ancho(mejor, n)))) mejor = k;
    }
    if (mejor < 0) {
      const texto = b.palabras.map((i) => palabras[i].texto).join(" ");
      throw new Error(`El bloque de subtítulo «${texto}» no cabe en dos líneas: pártelo en dos bloques en subtitulos.txt.`);
    }
    ls = [b.palabras.slice(0, mejor), b.palabras.slice(mejor)];
  }
  return { ls, hueco, sep };
}

const Recuadro: React.FC<{ desde: number; r: Exclude<EstiloSubtitulo["recuadro"], false> }> = ({ desde, r }) => {
  const { f, fps } = useVoz();
  if (f < desde) return null;
  const k = fps / 60;
  // en cuatro tiempos, en unos 200 ms: los tiradores, las líneas de arriba y abajo, las de los lados y el relleno.
  // Dibujarlo se lee como «seleccionar»; aparecer de golpe se leería como una etiqueta.
  const tir = pasarse(tramo(f, desde, 3 * k), 1.2), hor = salir(tramo(f, desde + 2 * k, 5 * k)), ver = salir(tramo(f, desde + 5 * k, 5 * k)), lav = salir(tramo(f, desde + 3 * k, 11 * k));
  const h = r.tirador / 2 + r.trazo / 2;
  const regla = (o: React.CSSProperties, e: number, eje: "x" | "y") => (
    <span style={{ position: "absolute", background: r.color, transform: eje === "x" ? `scaleX(${e.toFixed(3)})` : `scaleY(${e.toFixed(3)})`, ...o }} />
  );
  const punto = (pos: React.CSSProperties) => (
    <span style={{ position: "absolute", width: r.tirador, height: r.tirador, borderRadius: 999, background: r.color, border: "3px solid #fff", boxSizing: "border-box", transform: `scale(${(0.36 + 0.64 * tir).toFixed(3)})`, ...pos }} />
  );
  return (
    <span style={{ position: "absolute", left: -12, right: -12, top: 0, bottom: -2 }}>
      <span style={{ position: "absolute", inset: 0, background: r.color, opacity: r.relleno * lav }} />
      {regla({ left: 0, right: 0, top: 0, height: r.trazo }, hor, "x")}
      {regla({ left: 0, right: 0, bottom: 0, height: r.trazo }, hor, "x")}
      {regla({ top: 0, bottom: 0, left: 0, width: r.trazo }, ver, "y")}
      {regla({ top: 0, bottom: 0, right: 0, width: r.trazo }, ver, "y")}
      {punto({ left: -h, top: -h })}
      {punto({ right: -h, bottom: -h })}
    </span>
  );
};

const UnaPalabra: React.FC<{ w: Palabra; activa: boolean; hueco: number; sep: number; ultima: boolean; s: EstiloSubtitulo }> = ({ w, activa, hueco, sep, ultima, s }) => {
  const { f, fps } = useVoz();
  const k = fps / 60;
  const p = salir(tramo(f, w.fs, 5 * k));
  const e = pasarse(tramo(f, w.fs, 5 * k), 1.6);
  const fuerte = activa || !!w.clave;
  const borde = s.borde ? { WebkitTextStroke: `${s.borde.grosor}px ${s.borde.color}`, paintOrder: "stroke fill", textShadow: s.borde.sombra } : {};
  return (
    <span style={{ display: "inline-flex", alignItems: "center", marginRight: ultima ? 0 : hueco }}>
      {w.icono && (
        <span style={{ display: "inline-block", width: s.tamano * 1.34, fontSize: s.tamano * 1.1, transform: `scale(${e})`, lineHeight: 1, opacity: Math.min(1, e) }}>{w.icono}</span>
      )}
      <span
        style={{
          position: "relative",
          display: "inline-block",
          margin: w.clave && s.recuadro ? `0 ${sep}px` : undefined,
          fontWeight: fuerte ? 700 : 400,
          color: fuerte ? s.tinta : s.dicha,
          opacity: p,
          filter: p < 1 ? `blur(${((1 - p) * 10).toFixed(2)}px)` : undefined,
          transform: p < 1 ? `translateY(${((1 - p) * 13).toFixed(2)}px)` : undefined,
        }}
      >
        {w.clave && s.recuadro && <Recuadro desde={w.fs + s.recuadro.retardo * k} r={s.recuadro} />}
        <span style={{ position: "relative", ...borde }}>{w.texto}</span>
      </span>
    </span>
  );
};

/** el subtítulo con el estilo del vídeo; `estilo` lo cambia solo aquí (si lo dibujas tú desde el vídeo) */
export const Subtitulo: React.FC<{ estilo?: Partial<EstiloSubtitulo> }> = ({ estilo: propio }) => {
  const v = useVoz();
  const s = useMemo(() => estilo(propio ?? {}), [propio]);
  const colocados = useMemo(() => v.bloques.map((b) => lineas(b, v.palabras, s)), [v.bloques, v.palabras, s]);
  const b = v.bloques.find((x) => v.f >= x.desde && v.f < x.hasta);
  if (!b) return null;
  const { ls, hueco, sep } = colocados[b.i];
  const vistas = b.palabras.filter((i) => v.f >= v.palabras[i].fs);
  const activa = vistas[vistas.length - 1];
  const ultimo = b.i === v.bloques.length - 1;
  const fuera = ultimo ? 0 : entrar(tramo(v.f, b.hasta - 3 * (v.fps / 60), 3 * (v.fps / 60)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: s.arriba, opacity: 1 - fuera, fontFamily: s.letra, fontSize: s.tamano, lineHeight: `${s.interlineado}px`, textAlign: "center" }}>
      {ls.map((linea, li) => {
        const se_ven = linea.filter((i) => v.f >= v.palabras[i].fs);
        return (
          <div key={li} style={{ height: s.interlineado, whiteSpace: "nowrap" }}>
            {se_ven.map((i, n) => (
              <UnaPalabra key={i} w={v.palabras[i]} activa={i === activa} hueco={hueco} sep={sep} ultima={n === se_ven.length - 1} s={s} />
            ))}
          </div>
        );
      })}
    </div>
  );
};
