/* Pinta de nuevo las láminas de Colina Sakura: src/escena/anime/laminas/*.webp. Los cuadros están en la carpeta pinturas:
   npm run dibujar:pinturas, o npm run dibujar:pinturas -- nubes para una sola */

import { writeFileSync } from 'node:fs';
import { conPagina, deTexto, rutaDelProyecto } from './pagina';

const [una = ''] = process.argv.slice(2);
await conPagina(`pinturas.pagina.html?una=${una}`, [800, 600], async pagina => {
  const hechas = await pagina.evaluate<Record<string, string>>('hechas');
  for (const [nombre, imagen] of Object.entries(hechas)) {
    const bytes = deTexto(imagen);
    writeFileSync(rutaDelProyecto(`src/escena/anime/laminas/${nombre}.webp`), bytes);
    console.log(nombre, `${Math.round(bytes.length / 1024)} KB`);
  }
});
