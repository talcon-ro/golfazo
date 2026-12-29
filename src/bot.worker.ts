import { CANCHAS } from './canchas';
import { compilar, espejar, type Mundo } from './mundo';
import { planear } from './bot';
import type { PedidoPlan } from './partida';

let clave = '', m: Mundo;
self.onmessage = (e: MessageEvent<PedidoPlan & { n: number }>) => {
  const q = e.data, k = `${q.cancha}/${q.hoyo}/${q.espejo}`;
  if (k !== clave) { const d = CANCHAS[q.cancha].hoyos[q.hoyo]; m = compilar(q.espejo ? espejar(d) : d); clave = k; }
  self.postMessage({ n: q.n, plan: planear(m, q.bola, q.mods, q.entorno, q.error, q.turbo) });
};
