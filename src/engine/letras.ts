// La letra del subtítulo, Figtree (libre, OFL), cargada desde archivos locales.
// El Chrome del render no llega a fonts.gstatic.com (SSL), así que la fuente de
// Google no se puede bajar durante el render. Los woff2 viven en medios/ del
// proyecto (publicDir, se copian al crear el proyecto con nuevo.mjs) y se cargan
// con FontFace. Otra letra se carga igual desde el vídeo.
import { staticFile } from "remotion";

const PESOS = [400, 700, 800] as const;

export const cargarLetras = async () => {
  await Promise.all(
    PESOS.map(async (w) => {
      const face = new FontFace("Figtree", `url(${staticFile(`figtree-${w}.woff2`)})`, { weight: String(w) });
      await face.load();
      document.fonts.add(face);
    }),
  );
  await document.fonts.ready;
};
