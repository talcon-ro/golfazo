/* Pasa lo compilado (dist) a la carpeta publicada sin borrar los archivos de las últimas versiones.
   Quien tiene el juego abierto desde antes sigue pidiendo los archivos de SU versión (el creador y los bots se bajan
   recién al usarlos): si desaparecen, se le rompen. versiones.json lleva la cuenta de qué archivos usa cada una. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const VERSIONES = 8;
const aqui = (r: string) => fileURLToPath(new URL(r, import.meta.url));
const DIST = aqui('../dist');
const SITIO = aqui('../publicado');
const LISTA = aqui('versiones.json');
const nuevos = readdirSync(`${DIST}/assets`).sort();
const v = JSON.parse(readFileSync(aqui('../package.json'), 'utf8')).version as string;
// se parte de la lista del último commit, que es lo publicado: compilar varias veces antes de subir no deja versiones de más
const git = (...a: string[]) =>
  execFileSync('git', a, { cwd: aqui('.'), maxBuffer: 1 << 27, stdio: ['ignore', 'pipe', 'ignore'] });
let lista: { v: string; archivos: string[] }[];
try {
  lista = JSON.parse(git('show', 'HEAD:./versiones.json').toString());
} catch {
  lista = existsSync(LISTA) ? JSON.parse(readFileSync(LISTA, 'utf8')) : [];
}

if (lista[0]?.archivos.join() !== nuevos.join()) {
  lista = [{ v, archivos: nuevos }, ...lista].slice(0, VERSIONES);
}

const sirven = new Set(lista.flatMap(l => l.archivos));
let fuera = 0;
// primero se asegura que estén todos (lo que falte se saca del último commit); recién después se borra
const faltan = [...sirven].filter(f => {
  if (nuevos.includes(f) || existsSync(`${SITIO}/assets/${f}`)) {
    return false;
  }

  try {
    writeFileSync(`${SITIO}/assets/${f}`, git('show', `HEAD:../publicado/assets/${f}`));
    return false;
  } catch {
    return true;
  }
});
if (faltan.length) {
  throw new Error('Faltan archivos de versiones anteriores: ' + faltan.join(', '));
}

cpSync(DIST, SITIO, { recursive: true });
for (const f of readdirSync(`${SITIO}/assets`)) {
  if (!sirven.has(f)) {
    rmSync(`${SITIO}/assets/${f}`);
    fuera++;
  }
}

writeFileSync(LISTA, '[\n' + lista.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n');
console.log(
  `Golfazo ${v} en publicado/: ${sirven.size} archivos de ${lista.length} versiones, ${fuera} viejos borrados`
);
