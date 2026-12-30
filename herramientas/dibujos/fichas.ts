/* Rehace los dibujos de la paleta del creador: src/editor/piezas.webp, y piezas.json con su orden.
   Hace falta después de sumar una pieza o cambiarle el aspecto: npm run dibujar:fichas */

import { writeFileSync } from 'node:fs';
import { conPagina, deTexto, rutaDelProyecto } from './pagina';

await conPagina('fichas.pagina.html', [400, 400], async pagina => {
  const cuantas = await pagina.evaluate<number>('total');
  const orden: string[] = [];
  for (let i = 0; i < cuantas; i++) {
    orden.push(await pagina.evaluate<string>(`ficha(${i})`));
  }

  writeFileSync(
    rutaDelProyecto('src/editor/piezas.webp'),
    deTexto(await pagina.evaluate<string>('imagen()'))
  );
  writeFileSync(rutaDelProyecto('src/editor/piezas.json'), JSON.stringify(orden) + '\n');
  console.log(cuantas, 'fichas');
});
