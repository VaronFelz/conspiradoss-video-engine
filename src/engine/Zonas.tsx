// Lo que tapa Instagram encima de un reel, medido en 1080×1920: la barra de arriba, el nombre, el texto y la música de
// abajo, y la columna de botones de la derecha. Si Instagram lo cambia, se cambia aquí. Solo se dibuja al revisar
// (render.mjs --zonas), nunca en el vídeo que se entrega. El vídeo puede usar ZONAS para colocar lo importante dentro.
import React from "react";
import { AbsoluteFill } from "remotion";

export const ZONAS = { arriba: 270, abajo: 1440, botones: { x: 950, desde: 1050 } };

export const Zonas: React.FC<{ ancho: number; alto: number }> = ({ ancho, alto }) => {
  const kx = ancho / 1080, ky = alto / 1920;
  const banda: React.CSSProperties = {
    position: "absolute",
    background: "rgba(255, 40, 40, 0.28)",
    outline: "3px dashed rgba(255, 70, 70, 0.95)",
    outlineOffset: -3,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontFamily: "Figtree",
    fontWeight: 800,
    fontSize: 30 * kx,
    letterSpacing: 2,
    textShadow: "0 2px 6px rgba(0, 0, 0, 0.6)",
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...banda, left: 0, top: 0, width: ancho, height: ZONAS.arriba * ky }}>LO TAPA INSTAGRAM</div>
      <div style={{ ...banda, left: 0, top: ZONAS.abajo * ky, width: ancho, height: alto - ZONAS.abajo * ky }}>LO TAPA INSTAGRAM</div>
      <div style={{ ...banda, left: ZONAS.botones.x * kx, top: ZONAS.botones.desde * ky, width: ancho - ZONAS.botones.x * kx, height: (ZONAS.abajo - ZONAS.botones.desde) * ky, writingMode: "vertical-rl" }}>BOTONES</div>
    </AbsoluteFill>
  );
};
