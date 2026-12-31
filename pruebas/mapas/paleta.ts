/* Cada pieza que ofrece el creador tiene su dibujo, y no sobra ninguno */

import { FICHAS, ORDEN } from '../../src/editor/paleta';
import { sinProblemas } from '../comun/comprobar';

const sinDibujo = FICHAS.filter(ficha => !ORDEN.includes(ficha.id)).map(ficha => `falta el de ${ficha.id}`);
const sobran = ORDEN.filter(id => !FICHAS.some(ficha => ficha.id === id)).map(id => `sobra el de ${id}`);
const problemas = [...sinDibujo, ...sobran];
sinProblemas(
  problemas,
  `${FICHAS.length} piezas del creador con su dibujo${problemas.length ? '. Correr: npm run dibujar:fichas' : ''}`
);
