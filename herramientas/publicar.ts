/* Pasa lo compilado (dist) a la carpeta publicada sin borrar los archivos de las últimas versiones.
   Quien tiene el juego abierto desde antes sigue pidiendo los archivos de SU versión (el creador y los bots se bajan
   recién al usarlos): si desaparecen, se le rompen. versiones.json lleva la cuenta de qué archivos usa cada una. */

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Qué archivos usa una versión del juego */
interface Version {
  v: string;
  archivos: string[];
}

/** De cuántas versiones se guardan los archivos */
const CUANTAS_SE_GUARDAN = 8;
const desdeAca = (ruta: string) => fileURLToPath(new URL(ruta, import.meta.url));
const COMPILADO = desdeAca('../dist');
const PUBLICADO = desdeAca('../publicado');
const LISTA = desdeAca('versiones.json');

const { version } = JSON.parse(readFileSync(desdeAca('../package.json'), 'utf8')) as { version: string };
const nuevos = readdirSync(`${COMPILADO}/assets`).sort();
const versiones = sumarVersion(versionesPublicadas());
const sirven = new Set(versiones.flatMap(({ archivos }) => archivos));

// primero se asegura que estén todos; recién después se borra
recuperarLosQueFalten();
cpSync(COMPILADO, PUBLICADO, { recursive: true });
const borrados = borrarLosQueNoSirven();
writeFileSync(LISTA, `[\n${versiones.map(una => `  ${JSON.stringify(una)}`).join(',\n')}\n]\n`);
console.log(
  `Golfazo ${version} en publicado/: ${sirven.size} archivos de ${versiones.length} versiones, ${borrados} viejos borrados`
);

/** Un archivo tal como estaba en el último commit */
function delUltimoCommit(ruta: string): Buffer {
  return execFileSync('git', ['show', `HEAD:${ruta}`], {
    cwd: desdeAca('.'),
    maxBuffer: 128 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore']
  });
}

/** La lista del último commit, que es lo publicado: compilar varias veces antes de subir no deja versiones de más */
function versionesPublicadas(): Version[] {
  try {
    return JSON.parse(delUltimoCommit('./versiones.json').toString());
  } catch {
    return existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, 'utf8')) : [];
  }
}

/** La recién compilada va primera. Si no cambió ningún archivo, no se suma */
function sumarVersion(anteriores: Version[]): Version[] {
  const esLaMisma = anteriores[0]?.archivos.join() === nuevos.join();
  return esLaMisma
    ? anteriores
    : [{ v: version, archivos: nuevos }, ...anteriores].slice(0, CUANTAS_SE_GUARDAN);
}

/** Los de versiones anteriores que no estén en la carpeta se sacan del último commit */
function recuperarLosQueFalten() {
  const perdidos: string[] = [];
  for (const archivo of sirven) {
    const lugar = `${PUBLICADO}/assets/${archivo}`;
    if (nuevos.includes(archivo) || existsSync(lugar)) {
      continue;
    }

    try {
      writeFileSync(lugar, delUltimoCommit(`../publicado/assets/${archivo}`));
    } catch {
      perdidos.push(archivo);
    }
  }

  if (perdidos.length) {
    throw new Error(`Faltan archivos de versiones anteriores: ${perdidos.join(', ')}`);
  }
}

/** Devuelve cuántos borró */
function borrarLosQueNoSirven(): number {
  const sobran = readdirSync(`${PUBLICADO}/assets`).filter(archivo => !sirven.has(archivo));
  for (const archivo of sobran) {
    rmSync(`${PUBLICADO}/assets/${archivo}`);
  }

  return sobran.length;
}
