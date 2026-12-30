/* Rehace la mano animada del creador: src/editor/mano.webp y mano.json. Las poses están en mano.pagina.js:
   npm run dibujar:mano */

import { writeFileSync } from 'node:fs';
import { conPagina, deTexto, rutaDelProyecto } from './pagina';

await conPagina('mano.pagina.html', [1280, 720], async pagina => {
  const { imagen, datos } = await pagina.evaluate<{
    imagen: string;
    datos: { cuadros: unknown[]; puntero: unknown[] };
  }>('hoja()');
  writeFileSync(rutaDelProyecto('src/editor/mano.webp'), deTexto(imagen));
  writeFileSync(rutaDelProyecto('src/editor/mano.json'), JSON.stringify(datos) + '\n');
  console.log(datos.cuadros.length, 'cuadros y', datos.puntero.length, 'punteros');
});
