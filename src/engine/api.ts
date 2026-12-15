// Lo que el video.tsx de un proyecto puede importar del motor: import { useVoz, Subtitulo } from "@motor";
// Todo lo demás (animar, 3D, vídeo, imagen, sonido) es Remotion y React normales: import { Sequence, ... } from "remotion".
export { useVoz, normal } from "./voz";
export type { Voz, Palabra, Bloque } from "./voz";
export { Subtitulo, SUBTITULO, estilo } from "./Subtitulo";
export type { EstiloSubtitulo } from "./Subtitulo";
export { ZONAS } from "./Zonas"; // lo que tapa Instagram, para dejar lo importante dentro
