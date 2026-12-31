/* El hilo aparte donde piensan los bots: recibe una pregunta, prueba tiros y contesta con el mejor */

import { claveDe, hoyoDe } from '../mapas/cancha';
import type { Mapa } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { espejar } from '../mundo/espejar';
import type { Mundo } from '../mundo/tipos';
import type { PedidoPlan } from '../partida/tipos';
import { planear } from './planear';

let clave = '';
let mundo: Mundo;
let mapa: Mapa | undefined;
self.onmessage = (e: MessageEvent<PedidoPlan & { n: number; clave: string }>) => {
  const q = e.data;
  const c = q.cancha;
  const k = `${q.clave}/${q.hoyo}/${c.espejo}`;
  if (c.m) {
    mapa = c.m;
  } // un mapa propio llega entero solo la primera vez

  if (k !== clave) {
    const o = { i: c.i, m: mapa && claveDe({ i: 0, m: mapa }) === q.clave ? mapa : undefined };
    const datos = hoyoDe(o, q.hoyo);
    mundo = compilar(c.espejo ? espejar(datos) : datos, !!o.m);
    clave = k;
  }

  self.postMessage({ n: q.n, plan: planear(mundo, q.bola, q.mods, q.entorno, q.error, q.visto) });
};
