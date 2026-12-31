/* ¿Está equilibrado Último Hoyo? Hace jugar cientos de partidas entre bots y cuenta quién gana y en cuánto tiempo.

     npm run equilibrio                  400 partidas de a dos
     npm run equilibrio -- 1000          más partidas: menos margen de error
     npm run equilibrio -- 400 4         de a cuatro
     npm run equilibrio -- 400 2 GUARDIAN.VIDA=30 bocha.peso=1.3     probando otros números, sin guardarlos

   Lo que se busca: que ningún personaje, objeto ni esquina gane más de lo que le toca, que todos tarden parecido en ganar
   y que la partida del medio dure entre 3 y 5 minutos */

import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { IDS_PERSONAJES, type IdPersonaje } from '../src/configuracion/personajes';
import { hastaDonde, porGrupo, promedio, type Resultado } from './equilibrio/cuentas';
import type { Anotado } from './equilibrio/partida';

const pedido = process.argv.slice(2);
const cambios = pedido.filter(q => q.includes('='));
const [cuantas = 400, jugadores = 2] = pedido.filter(q => !q.includes('=')).map(Number);

/** Todos contra todos y cada uno en todos los lugares, la misma cantidad de veces */
function mesasParejas(): IdPersonaje[][] {
  let combinaciones: IdPersonaje[][] = [[]];
  for (let i = 0; i < jugadores; i++) {
    combinaciones = combinaciones.flatMap(mesa => IDS_PERSONAJES.map(id => [...mesa, id]));
  }

  // cuando son todos el mismo personaje no se aprende nada de él
  const sirven = combinaciones.filter(mesa => new Set(mesa).size > 1);
  return Array.from({ length: cuantas }, (_, i) => sirven[i % sirven.length]);
}

function jugar(mesas: IdPersonaje[][]): Promise<Anotado[]> {
  return new Promise((listo, falla) => {
    const hilo = new Worker(new URL('./equilibrio/hilo.ts', import.meta.url), {
      workerData: { mesas, cambios },
      execArgv: ['--import', 'tsx']
    });
    hilo.once('message', listo);
    hilo.once('error', falla);
  });
}

const minutos = (segundos: number) =>
  `${Math.floor(segundos / 60)}:${String(Math.round(segundos % 60)).padStart(2, '0')}`;
function mostrar(titulo: string, grupos: Map<string, Resultado>) {
  console.log(`\n${titulo}`);
  for (const [grupo, q] of [...grupos].sort((a, b) => b[1].rendimiento - a[1].rendimiento)) {
    const gana = ((q.rendimiento / jugadores) * 100).toFixed(1);
    const margen = ((q.margen / jugadores) * 100).toFixed(1);
    console.log(
      `  ${grupo.padEnd(12)} gana ${gana} % (± ${margen})   en ${minutos(q.tardaEnGanar)}   ${q.jugadas} partidas`
    );
  }
}

const hilos = Math.max(1, availableParallelism() - 1);
const mesas = mesasParejas();
const partidas = (
  await Promise.all(
    Array.from({ length: hilos }, (_, hilo) => jugar(mesas.filter((_mesa, i) => i % hilos === hilo)))
  )
).flat();

const segundos = partidas.map(q => q.segundos);
const parte = (cuales: (q: Anotado) => boolean) =>
  `${((partidas.filter(cuales).length / partidas.length) * 100).toFixed(0)} %`;
console.log(
  `${partidas.length} partidas de a ${jugadores}. Duran ${minutos(hastaDonde(segundos, 0.5))} (la del medio); ` +
    `ocho de cada diez, entre ${minutos(hastaDonde(segundos, 0.1))} y ${minutos(hastaDonde(segundos, 0.9))}; la más larga, ${minutos(Math.max(...segundos))}`
);
console.log(`Con el guardián en pie se resolvió el ${parte(q => q.porElHueco > 0)}`);
/** Qué hace cada personaje en una partida, en promedio: sirve para entender por qué gana */
const CUENTAS = [
  ['golpes', 'tiros'],
  ['bochitas', 'bochitas'],
  ['rivales', 'rivales sacados'],
  ['guardian', 'de daño a guardianes'],
  ['objetos', 'objetos']
] as const;
for (const id of IDS_PERSONAJES) {
  const suyo = (cual: (typeof CUENTAS)[number][0]) =>
    promedio(partidas.flatMap(q => q[cual].filter((_, i) => q.personajes[i] === id))).toFixed(1);
  console.log(`  ${id.padEnd(12)} ${CUENTAS.map(([cual, nombre]) => `${suyo(cual)} ${nombre}`).join(', ')}`);
}

mostrar(
  'Personajes',
  porGrupo(partidas, (q, i) => [q.personajes[i]])
);
mostrar(
  'Esquinas',
  porGrupo(partidas, (_, i) => [`la ${i + 1}`])
);
mostrar(
  'El primer objeto que buscó',
  porGrupo(partidas, (q, i) => [q.queria[i]])
);
