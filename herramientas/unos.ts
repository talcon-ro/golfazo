/* Hoyo en uno: busca el tiro, lo guarda en pruebas/unos.json y mide la dificultad de cada hoyo con bots.
   Uso: npm run unos               todas las canchas (tarda unos minutos)
        npm run unos -- plaza 3    una cancha, o un solo hoyo
   La prueba (npm test) repite cada tiro guardado, también en espejo: si un hoyo cambia y el tiro ya no entra, falla.

   Cada hoyo se busca en un proceso aparte, de a cuatro a la vez: este mismo archivo, llamado con la palabra "solo" */

import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { CANCHAS } from '../src/canchas/indice';
import { compilar } from '../src/mundo/compilar';
import { guardarUnos, leerUnos } from './unos/archivo';
import { buscar } from './unos/buscar';
import { medirConBots, type Medida } from './unos/medir';

interface Resultado {
  id: string;
  /** Número de hoyo, desde 1 */
  hoyo: number;
  encontrado: ReturnType<typeof buscar>;
  bots: Medida;
}

const [, , id, hoyo, solo] = process.argv;
function revisar(cancha: string, numero: number): Resultado {
  const { hoyos } = CANCHAS.find(c => c.id === cancha)!;
  const mundo = compilar(hoyos[numero - 1]);
  return { id: cancha, hoyo: numero, encontrado: buscar(mundo), bots: medirConBots(mundo) };
}

async function revisarTodos() {
  const pendientes = CANCHAS.filter(cancha => !id || cancha.id === id)
    .flatMap(cancha => cancha.hoyos.map((_, i) => [cancha.id, String(i + 1)]))
    .filter(([, numero]) => !hoyo || numero === hoyo);
  const resultados: Resultado[] = [];
  const trabajar = async () => {
    for (let cual = pendientes.shift(); cual; cual = pendientes.shift()) {
      const texto = await enOtroProceso(cual);
      if (texto) {
        resultados.push(JSON.parse(texto));
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, trabajar));

  const unos = leerUnos();
  let faltan = 0;
  for (const cancha of CANCHAS) {
    const suyos = resultados.filter(r => r.id === cancha.id).sort((a, b) => a.hoyo - b.hoyo);
    if (!suyos.length) {
      continue;
    }

    unos[cancha.id] ??= [];
    for (const { hoyo: numero, encontrado } of suyos) {
      if (encontrado) {
        unos[cancha.id][numero - 1] = encontrado.uno;
      } else {
        faltan++;
      }
    }

    contar(cancha, suyos);
  }

  guardarUnos(unos);
  console.log(faltan ? `\nFalta encontrar ${faltan} hoyos en uno` : '\nTodos tienen su hoyo en uno');
  process.exitCode = faltan ? 1 : 0;
}

/** Lo que imprime revisar(), hecho en un proceso aparte */
const enOtroProceso = (argumentos: string[]) =>
  new Promise<string>(listo => {
    const yo = fileURLToPath(import.meta.url);
    const proceso = spawn(process.execPath, ['--import', 'tsx', yo, ...argumentos, 'solo']);
    let salida = '';
    proceso.stdout.on('data', texto => (salida += texto));
    proceso.stderr.on('data', texto => process.stderr.write(texto));
    proceso.on('close', () => listo(salida));
  });

const conSigno = (numero: number) => (numero >= 0 ? '+' : '') + numero.toFixed(1);
const porCiento = (parte: number, decimales = 0) => `${(parte * 100).toFixed(decimales)} %`;
function contar({ nombre, hoyos }: (typeof CANCHAS)[number], resultados: Resultado[]) {
  console.log(`\n${nombre}`);
  let deMas = 0;
  for (const { hoyo: numero, encontrado, bots } of resultados) {
    const datos = hoyos[numero - 1];
    deMas += bots.media - datos.par;
    const partes = [
      `  ${numero} ${datos.nombre.padEnd(20)} par ${datos.par}`,
      `bots ${bots.media.toFixed(1).padStart(4)} (${conSigno(bots.media - datos.par)})`,
      `peor ${String(bots.peor).padStart(2)}`,
      `caídas ${bots.cae.toFixed(1)}`,
      `terminan ${porCiento(bots.listos)}`,
      `hoyo en uno: bots ${porCiento(bots.unos, 1)}, sabiendo el tiro ${encontrado ? porCiento(encontrado.firme) : 'NO APARECE'}`
    ];
    console.log(partes.join('  '));
  }

  console.log(`  en total ${conSigno(deMas)}`);
}

/* ---------- acá arranca ---------- */
if (solo) {
  process.stdout.write(JSON.stringify(revisar(id, Number(hoyo))));
} else {
  await revisarTodos();
}
