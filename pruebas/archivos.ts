/* Que no falte ninguna imagen ni letra: lo que nombran los estilos y la foto de cada cancha */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANCHAS } from '../src/canchas/indice';
import { comprobar } from './comun/comprobar';

const proyecto = fileURLToPath(new URL('..', import.meta.url));
const estilos = readdirSync(resolve(proyecto, 'src'), { recursive: true, encoding: 'utf8' })
  .filter(archivo => archivo.endsWith('.css'))
  .map(archivo => resolve(proyecto, 'src', archivo));

/** Los archivos que nombra una hoja de estilos con url(…). Lo que viene escrito ahí mismo (data:) no cuenta */
const nombrados = (estilo: string) =>
  [...readFileSync(estilo, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)/g)]
    .map(([, ruta]) => ruta)
    .filter(ruta => !ruta.startsWith('data:'));

const faltan = estilos.flatMap(estilo =>
  nombrados(estilo)
    .filter(ruta => !existsSync(resolve(dirname(estilo), ruta)))
    .map(ruta => `${ruta} (en ${estilo.slice(proyecto.length)})`)
);
comprobar(
  !faltan.length,
  `los estilos encuentran sus imágenes${faltan.length ? `. Faltan: ${faltan.join(', ')}` : ''}`
);

const sinFoto = CANCHAS.filter(c => !existsSync(resolve(proyecto, `public/canchas/${c.id}.jpg`)));
comprobar(
  !sinFoto.length,
  `cada cancha tiene su foto para el menú${sinFoto.length ? `. Faltan: ${sinFoto.map(c => c.id).join(', ')}` : ''}`
);
