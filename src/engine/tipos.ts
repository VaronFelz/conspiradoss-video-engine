// Lo que motor/lib/proyecto.mjs prepara de la carpeta de un vídeo y el motor le pasa al vídeo.
import type { EstiloSubtitulo } from "./Subtitulo";

export type Datos = {
  slug: string;
  fps: number;
  ancho: number;
  alto: number;
  duracion: number; // segundos
  voz: string | null; // archivo de medios/ con la voz (staticFile)
  efectos: string | null; // archivo de medios/ con la pista de efectos que hace motor/efectos.mjs mezclar
  adelanto: number; // segundos que cada palabra del subtítulo aparece antes de sonar, para que se lea cuando se oye
  palabras: { texto: string; inicio: number; fin: number; clave?: boolean; icono?: string | null }[];
  bloques: { palabras: number[]; salto?: number }[]; // salto: la palabra que abre la segunda línea
  subtitulo: false | Partial<EstiloSubtitulo>;
  sinSubtitulos?: boolean;
  zonas?: boolean; // marca lo que tapa Instagram (solo para revisar)
};
