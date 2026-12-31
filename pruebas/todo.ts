/* Corre todas las pruebas sin gráficos, repartidas en procesos paralelos: npm test.
   Una parte: npm test -- hoyos, reglas, partidas o el nombre de una cancha */

import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { CANCHAS } from '../src/canchas/indice';

/** Un archivo y lo que se le pasa */
type Prueba = [archivo: string, ...datos: string[]];

const pedida = process.argv[2];
const PARTES = ['hoyos', 'reglas', 'partidas'];

/* ---------- qué pruebas hay ---------- */
const canchas = CANCHAS.filter(cancha => !pedida || PARTES.includes(pedida) || cancha.id === pedida);
if (!canchas.length) {
  console.error(`No hay ninguna cancha "${pedida}".`);
  process.exit(1);
}

const unos = canchas.map((cancha): Prueba => ['pruebas/unos.ts', cancha.id]);
const hoyos = canchas.flatMap(cancha =>
  cancha.hoyos.map((_, i): Prueba => ['pruebas/hoyos.ts', cancha.id, String(i + 1), '8'])
);
const partidas = ['casual', 'turnos', 'solo', 'torneo'].map((modo): Prueba => ['pruebas/partidas.ts', modo]);
/** Una prueba por archivo: agregar uno a la carpeta alcanza para que se corra */
const deLaCarpeta = (carpeta: string) =>
  readdirSync(new URL(carpeta, import.meta.url))
    .filter(archivo => archivo.endsWith('.ts'))
    .map((archivo): Prueba => [`pruebas/${carpeta}/${archivo}`]);
const reglas = [['pruebas/archivos.ts'] satisfies Prueba, ...deLaCarpeta('mapas'), ...deLaCarpeta('reglas')];

function elegidas(): Prueba[] {
  switch (pedida) {
    case undefined:
      return [...reglas, ...unos, ...hoyos, ...partidas];
    case 'reglas':
      return reglas;
    case 'partidas':
      return partidas;
    default:
      return [...unos, ...hoyos];
  }
}

/* ---------- correrlas ---------- */
/** Cada una en su proceso: lo que dice sale entero al terminar. Devuelve si pasó */
function correr([archivo, ...datos]: Prueba): Promise<boolean> {
  return new Promise(terminar => {
    // la prueba de los pasos usa una cancha que todavía está a medio hacer
    const obras = archivo.endsWith('pasos.ts') ? '1' : (process.env.OBRAS ?? '');
    const proceso = spawn(process.execPath, ['--import', 'tsx', archivo, ...datos], {
      env: { ...process.env, OBRAS: obras }
    });
    let salida = '';
    proceso.stdout.on('data', texto => (salida += texto));
    proceso.stderr.on('data', texto => (salida += texto));
    proceso.on('close', codigo => {
      console.log(salida.trim() + '\n');
      terminar(codigo === 0);
    });
  });
}

const cola = elegidas();
let fallaron = 0;
async function atenderLaCola() {
  for (let prueba = cola.shift(); prueba; prueba = cola.shift()) {
    if (!(await correr(prueba))) {
      fallaron++;
    }
  }
}
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, atenderLaCola));
console.log(fallaron ? `${fallaron} pruebas fallaron` : 'Todas las pruebas pasaron');
process.exitCode = fallaron ? 1 : 0;
