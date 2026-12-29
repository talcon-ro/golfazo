/* Pasa lo compilado (dist) a la carpeta publicada sin borrar los archivos de las últimas versiones.
   Quien tiene el juego abierto desde antes sigue pidiendo los archivos de SU versión (el creador y los bots se bajan
   recién al usarlos): si desaparecen, se le rompen. versiones.json lleva la cuenta de qué archivos usa cada una. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const VERSIONES = 8, aqui = (r: string) => fileURLToPath(new URL(r, import.meta.url)), DIST = aqui('../dist'), SITIO = aqui('../../golfazo'), LISTA = aqui('versiones.json');
const nuevos = readdirSync(`${DIST}/assets`).sort(), v = JSON.parse(readFileSync(aqui('../package.json'), 'utf8')).version as string;
// se parte de la lista del último commit, que es lo publicado: compilar varias veces antes de subir no deja archivos de más
const publicada = () => { try { return execFileSync('git', ['show', 'HEAD:./versiones.json'], { cwd: aqui('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return existsSync(LISTA) ? readFileSync(LISTA, 'utf8') : '[]'; } };
let lista: { v: string; archivos: string[] }[] = JSON.parse(publicada());
if (lista[0]?.archivos.join() !== nuevos.join()) lista = [{ v, archivos: nuevos }, ...lista].slice(0, VERSIONES);
cpSync(DIST, SITIO, { recursive: true });
const sirven = new Set(lista.flatMap(l => l.archivos)); let fuera = 0;
for (const f of readdirSync(`${SITIO}/assets`)) if (!sirven.has(f)) { rmSync(`${SITIO}/assets/${f}`); fuera++; }
const faltan = [...sirven].filter(f => !existsSync(`${SITIO}/assets/${f}`)); if (faltan.length) throw new Error('Faltan archivos de versiones anteriores: ' + faltan.join(', '));
writeFileSync(LISTA, '[\n' + lista.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n'); console.log(`Golfazo ${v} en golfazo/: ${sirven.size} archivos de ${lista.length} versiones, ${fuera} viejos borrados`);
