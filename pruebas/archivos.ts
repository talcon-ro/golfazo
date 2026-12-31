/* Que no falte ningún archivo: lo que nombran los estilos, la foto de cada cancha y lo que mencionan el README y la guía.
   También que cada archivo de código empiece contando para qué sirve */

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

const sinFoto = CANCHAS.filter(cancha => !existsSync(resolve(proyecto, `public/canchas/${cancha.id}.jpg`)));
comprobar(
  !sinFoto.length,
  `cada cancha tiene su foto para el menú${sinFoto.length ? `. Faltan: ${sinFoto.map(cancha => cancha.id).join(', ')}` : ''}`
);

/** Los archivos, carpetas y comandos que un texto nombra `así`. Los que tienen <algo> o *.algo son ejemplos */
const TEXTOS = ['README.md', 'GUIA.md'];
const comandos = Object.keys(JSON.parse(readFileSync(resolve(proyecto, 'package.json'), 'utf8')).scripts);
const viejos = TEXTOS.flatMap(texto => {
  const contenido = readFileSync(resolve(proyecto, texto), 'utf8');
  const rutas = [
    ...contenido.matchAll(/`((?:src|pruebas|herramientas|public|publicado|\.github)\/[^`\s<>*]*)`/g)
  ]
    .map(([, ruta]) => ruta)
    .filter(ruta => !existsSync(resolve(proyecto, ruta)));
  const pedidos = [...contenido.matchAll(/npm run ([\w:]+)/g)]
    .map(([, comando]) => comando)
    .filter(comando => !comandos.includes(comando));
  return [...rutas, ...pedidos].map(nombre => `${nombre} (en ${texto})`);
});
comprobar(
  !viejos.length,
  `el README y la guía nombran cosas que existen${viejos.length ? `. No están: ${viejos.join(', ')}` : ''}`
);

const sinExplicar = ['src', 'pruebas', 'herramientas']
  .flatMap(carpeta =>
    readdirSync(resolve(proyecto, carpeta), { recursive: true, encoding: 'utf8' }).map(
      archivo => `${carpeta}/${archivo}`
    )
  )
  .filter(archivo => archivo.endsWith('.ts'))
  .filter(archivo => !readFileSync(resolve(proyecto, archivo), 'utf8').startsWith('/*'));
comprobar(
  !sinExplicar.length,
  `cada archivo de código empieza contando para qué sirve${sinExplicar.length ? `. Faltan: ${sinExplicar.join(', ')}` : ''}`
);
