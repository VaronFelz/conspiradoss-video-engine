import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import type { Datos } from "./tipos";

const vacio: Datos = { slug: "", fps: 60, ancho: 1080, alto: 1920, duracion: 1, voz: null, efectos: null, adelanto: 0, palabras: [], bloques: [], subtitulo: {} };

// El tamaño, los fotogramas por segundo y la duración salen de video.json y de la voz (motor/lib/proyecto.mjs).
export const Raiz: React.FC = () => (
  <Composition
    id="video"
    component={Video as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={60}
    defaultProps={{ datos: vacio } as unknown as Record<string, unknown>}
    calculateMetadata={({ props }) => {
      const d = (props as unknown as { datos: Datos }).datos;
      return { fps: d.fps, width: d.ancho, height: d.alto, durationInFrames: Math.max(1, Math.round(d.duracion * d.fps)) };
    }}
  />
);
