// El vídeo de un proyecto, de atrás adelante: lo que dibuja su video.tsx, el subtítulo, la voz y la pista de efectos.
// Lo de cada vídeo lo decide su video.tsx; aquí solo está lo que comparten todos.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
// motor/render.mjs apunta "@video" al video.tsx del proyecto que se renderiza
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import VideoDelProyecto from "@video";
import { cargarLetras } from "./letras";
import { Subtitulo } from "./Subtitulo";
import { Zonas } from "./Zonas";
import { VozContext, hacerVoz } from "./voz";
import type { Datos } from "./tipos";

export const Video: React.FC<{ datos: Datos }> = ({ datos }) => {
  const [espera] = useState(() => delayRender("letras"));
  const [lista, setLista] = useState(false);
  useEffect(() => {
    cargarLetras().then(() => {
      setLista(true);
      continueRender(espera);
    });
  }, [espera]);
  const voz = useMemo(() => hacerVoz(datos), [datos]);
  const f = useCurrentFrame(); // aquí arriba es el fotograma del vídeo entero, y así lo reciben todos con useVoz()
  if (!lista) return null;
  return (
    <VozContext.Provider value={{ ...voz, f }}>
      <AbsoluteFill>
        <VideoDelProyecto />
        {datos.subtitulo !== false && !datos.sinSubtitulos && <Subtitulo estilo={datos.subtitulo || undefined} />}
        {datos.zonas && <Zonas ancho={datos.ancho} alto={datos.alto} />}
        {datos.voz && <Audio src={staticFile(datos.voz)} />}
        {datos.efectos && <Audio src={staticFile(datos.efectos)} />}
      </AbsoluteFill>
    </VozContext.Provider>
  );
};
