/* Los archivos de las canchas oficiales: las que se hicieron con el creador y vienen con el juego.
   De cada una se guarda el mapa original (.golfazo), la cancha ya calculada (.json) y su foto (.jpg) */

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { DatosCancha } from '../../src/canchas/tipos';
import { leer } from '../../src/mapas/archivo';
import { canchaDe } from '../../src/mapas/cancha';
import type { Mapa } from '../../src/mapas/tipos';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
const CANCHAS = `${RAIZ}src/canchas/oficiales/`;
const ORIGINALES = `${CANCHAS}mapas/`;
const FOTOS = `${RAIZ}public/canchas/`;
const EXTENSION = '.golfazo';

const archivoOriginal = (id: string) => `${ORIGINALES}${id}${EXTENSION}`;
const archivoDeCancha = (id: string) => `${CANCHAS}${id}.json`;
const archivoDeFoto = (id: string) => `${FOTOS}${id}.jpg`;

/** Los nombres internos de las canchas oficiales que hay */
export function oficiales(): string[] {
  mkdirSync(ORIGINALES, { recursive: true });
  return readdirSync(ORIGINALES)
    .filter(archivo => archivo.endsWith(EXTENSION))
    .map(archivo => archivo.slice(0, -EXTENSION.length))
    .sort();
}

/** El texto del mapa original, tal como se descargó del creador */
export const leerOriginal = (id: string) => readFileSync(archivoOriginal(id), 'utf8');

/** Escribe los tres archivos de una cancha a partir del texto de su mapa */
export function guardarOficial(id: string, texto: string) {
  const mapa = leer(texto);
  const [, foto] = /^data:image\/jpeg;base64,(.+)$/.exec(mapa.foto ?? '') ?? [];
  if (foto) {
    writeFileSync(archivoDeFoto(id), Buffer.from(foto, 'base64'));
  } else {
    console.log('  Sin foto: la tarjeta va a mostrar una bandera.');
    console.log('  Para que tenga, abrilo en el creador y descargalo de nuevo.');
  }

  writeFileSync(archivoOriginal(id), texto);
  writeFileSync(archivoDeCancha(id), JSON.stringify(convertir(mapa, id, !!foto)) + '\n');
}

export function borrarOficial(id: string) {
  for (const archivo of [archivoOriginal(id), archivoDeCancha(id), archivoDeFoto(id)]) {
    rmSync(archivo, { force: true });
  }
}

/** La cancha lista para jugar: lo mismo que arma el juego, ya calculado */
function convertir(mapa: Mapa, id: string, tieneFoto: boolean): DatosCancha {
  const { foto: _, ...cancha } = canchaDe({ i: 0, m: mapa });
  return {
    ...cancha,
    id,
    especial: true,
    amb: mapa.amb,
    hoyos: cancha.hoyos.map((datos, i) => ({ ...datos, nombre: datos.nombre || `Hoyo ${i + 1}` })),
    ...(tieneFoto ? {} : { foto: '' })
  };
}

/** Escribe la lista que lee el juego, con todas las que hay en la carpeta */
export function escribirIndice() {
  const ids = oficiales();
  const variable = (id: string) => 'c_' + id.replace(/-/g, '_');
  const lineas = [
    '/* Lo escribe herramientas/oficial.ts: no lo edites a mano */',
    '',
    "import type { DatosCancha } from '../tipos';",
    ...ids.map(id => `import ${variable(id)} from './${id}.json';`),
    '',
    `export const OFICIALES = [${ids.map(variable).join(', ')}] as unknown as DatosCancha[];`
  ];
  writeFileSync(`${CANCHAS}indice.ts`, lineas.join('\n') + '\n');
}
