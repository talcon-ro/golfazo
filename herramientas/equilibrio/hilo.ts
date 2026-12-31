/* Un hilo que juega las partidas que le toquen y devuelve lo que anotó de cada una */

import { parentPort, workerData } from 'node:worker_threads';
import type { IdPersonaje } from '../../src/configuracion/personajes';
import { jugarSola } from './partida';
import { probarCon } from './probar';

const { mesas, cambios } = workerData as { mesas: IdPersonaje[][]; cambios: string[] };
probarCon(cambios);
parentPort!.postMessage(mesas.map(jugarSola));
