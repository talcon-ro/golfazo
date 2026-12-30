/* Los bots piensan en otro hilo (bot.worker.ts) para no frenar la imagen */

import { claveDe } from '../mapas/cancha';
import { mundosDe } from '../mapas/mundos';
import type { CanchaElegida, PedidoPlan } from '../partida/tipos';
import { planear, type Plan } from './planear';

interface Pregunta {
  pedido: PedidoPlan;
  listo: (plan: Plan) => void;
}
let hilo: Worker | null = null;
let numero = 0;
const sinResponder = new Map<number, Pregunta>();
/** El mapa del creador que el hilo ya tiene: es pesado y se manda una sola vez */
let mapaEnviado = '';

try {
  hilo = new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' });
  hilo.onmessage = ({ data }) => {
    sinResponder.get(data.n)?.listo(data.plan);
    sinResponder.delete(data.n);
  };

  hilo.onerror = () => {
    hilo = null;
    sinResponder.forEach(pensarAca);
    sinResponder.clear();
  };
} catch {
  hilo = null;
}

/** Pregunta cómo tirar. Si el navegador no deja abrir otro hilo, se piensa acá mismo */
export function pedirPlan(pedido: PedidoPlan): Promise<Plan> {
  return new Promise(listo => {
    if (!hilo) {
      pensarAca({ pedido, listo });
      return;
    }

    const n = ++numero;
    const clave = claveDe(pedido.cancha);
    sinResponder.set(n, { pedido, listo });
    hilo.postMessage({ ...pedido, cancha: paraMandar(pedido.cancha, clave), clave, n });
    mapaEnviado = clave;
  });
}
function pensarAca({ pedido, listo }: Pregunta) {
  const { cancha, hoyo, bola, mods, entorno, error, visto } = pedido;
  setTimeout(() => listo(planear(mundosDe(cancha)[hoyo], bola, mods, entorno, error, visto)));
}
/** La cancha sin lo que al hilo no le hace falta: la foto y, si ya lo tiene, el mapa */
function paraMandar(cancha: CanchaElegida, clave: string): CanchaElegida {
  const { m: mapa, ...resto } = cancha;
  return mapa && clave !== mapaEnviado ? { ...resto, m: { ...mapa, foto: undefined } } : resto;
}
