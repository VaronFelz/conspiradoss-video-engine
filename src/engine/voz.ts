// La voz es el reloj del vídeo. useVoz() dice en qué fotograma estás y en qué fotograma se dice cada palabra, para que
// cada cosa pase en la palabra que la pide: si la voz cambia, la imagen la sigue sola.
import { createContext, useContext } from "react";
import type { Datos } from "./tipos";

export type Palabra = Datos["palabras"][number] & { i: number; f: number; fe: number; fs: number };
export type Bloque = Datos["bloques"][number] & { i: number; desde: number; hasta: number };

export type Voz = {
  fps: number;
  frames: number;
  /** cada palabra: f (empieza a sonar), fe (termina), fs (aparece en el subtítulo) */
  palabras: Palabra[];
  bloques: Bloque[];
  /** el fotograma en que empieza a decirse la palabra (la vez-ésima, desde el fotograma `desde`) */
  cue: (palabra: string, vez?: number, desde?: number) => number;
  /** el fotograma en que termina de decirse */
  cueFin: (palabra: string, vez?: number, desde?: number) => number;
};

/** las palabras se comparan sin tildes, mayúsculas ni signos: «¿Cómo» es «como» y «Uber,» es «uber» */
export const normal = (s: string) =>
  String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export function hacerVoz(d: Datos): Voz {
  const fps = d.fps;
  const frames = Math.max(1, Math.round(d.duracion * fps));
  const adelanto = Math.round(d.adelanto * fps);
  const palabras: Palabra[] = d.palabras.map((w, i) => {
    const f = Math.max(0, Math.round(w.inicio * fps));
    return { ...w, i, f, fe: Math.max(f, Math.round(w.fin * fps)), fs: Math.max(0, f - adelanto) };
  });
  const irse = Math.max(1, Math.round(0.05 * fps)); // lo que tarda un bloque en irse antes de que llegue el siguiente
  const bloques: Bloque[] = d.bloques.map((b, i) => {
    const prim = palabras[b.palabras[0]], ult = palabras[b.palabras[b.palabras.length - 1]];
    const sig = d.bloques[i + 1];
    const hasta = sig ? Math.min(palabras[sig.palabras[0]].fs - irse, ult.fe + Math.round(0.35 * fps)) : frames;
    return { ...b, i, desde: prim.fs, hasta: Math.max(hasta, prim.fs + Math.round(0.1 * fps)) };
  });
  const buscar = (palabra: string, vez = 1, desde = 0) => {
    const k = normal(palabra);
    let n = 0;
    for (const w of palabras) if (w.f >= desde && normal(w.texto) === k && ++n === vez) return w;
    throw new Error(
      `No encuentro «${palabra}» (vez ${vez}${desde ? `, desde el fotograma ${desde}` : ""}) en la voz. Mira palabras.json: se compara sin tildes, mayúsculas ni signos.`,
    );
  };
  return {
    fps,
    frames,
    palabras,
    bloques,
    cue: (p, vez, desde) => buscar(p, vez, desde).f,
    cueFin: (p, vez, desde) => buscar(p, vez, desde).fe,
  };
}

export const VozContext = createContext<(Voz & { f: number }) | null>(null);

/**
 * Dentro del vídeo: f es el fotograma del vídeo entero (también dentro de una <Sequence>, donde useCurrentFrame()
 * cuenta desde el principio de la secuencia), t los segundos, y cue/cueFin dicen cuándo se dice cada palabra.
 */
export function useVoz() {
  const v = useContext(VozContext);
  if (!v) throw new Error("useVoz() solo funciona dentro del vídeo.");
  return { ...v, t: v.f / v.fps };
}
