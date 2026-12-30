/* Con la pelota apoyada: roce, hielo y aceleradores */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { adentro } from '../mundo/geometria';
import { enImpulso } from '../mundo/impulsos';
import type { Impulso, Mundo } from '../mundo/tipos';
import { roce, rodar } from './bola';
import type { Entorno } from './entorno';
import { llegando } from './hoyo';
import type { Bola } from './tipos';
import type { Aviso } from './tramo';

/** ¿El piso está helado acá? Todo (Ice Rink) o solo la parte congelada del mapa */
export const frio = (mundo: Mundo, bola: Bola, entorno: Entorno) =>
  entorno.hielo ||
  (mundo.helados.length > 0 &&
    mundo.helados.some(P => Math.abs(P[0].y - bola.p.y) < 4 && adentro(P, bola.p.x, bola.p.z)));
/** Roce con el piso: primero patina, después rueda y frena de a poco */
export function frenarConElPiso(mundo: Mundo, bola: Bola, entorno: Entorno) {
  const { v, mods } = bola;
  const hielo = frio(mundo, bola, entorno);
  roce(bola, 0, 1, 0, FISICA.ROCE_PATINANDO * (hielo ? FISICA.EN_HIELO.ROCE_PATINANDO : 1) * FISICA.PASO);
  const agarre = mods.zany ? 0.65 : 1;
  let freno = FISICA.ROCE * (mods.sticky ? 1.5 : agarre) * (hielo ? FISICA.EN_HIELO.ROCE : 1);
  let frenoPorVelocidad = FISICA.ROCE_POR_VELOCIDAD * (hielo ? FISICA.EN_HIELO.ROCE_POR_VELOCIDAD : 1);
  if (bola.r < 0.15) {
    freno *= 1.35;
    frenoPorVelocidad *= 1.5;
  }

  if (bola.t > FISICA.SEGUNDOS_HASTA_FRENAR && !llegando(mundo, bola.p)) {
    freno += (bola.t - FISICA.SEGUNDOS_HASTA_FRENAR) * 4;
  }

  // en una rampa el roce frena, pero nunca sostiene: siempre termina cayendo hacia abajo
  if (bola.pendiente > FISICA.PENDIENTE_MINIMA) {
    freno = Math.min(freno, 0.3 * FISICA.GRAVEDAD * bola.pendiente);
  }

  const rapidez = Math.hypot(v.x, v.z);
  const queda = Math.max(0, rapidez - (freno + frenoPorVelocidad * rapidez) * FISICA.PASO);
  if (rapidez > 0) {
    const parte = queda / rapidez;
    v.x *= parte;
    v.z *= parte;
    bola.w.x *= parte;
    bola.w.z *= parte;
  }

  bola.w.y *= 1 - FISICA.PASO * 3;
}
/** Aceleradores: empujan a lo largo del piso. En una rampa, cuesta arriba o cuesta abajo */
export function acelerar(mundo: Mundo, bola: Bola, aviso: Aviso) {
  const { p, v } = bola;
  const cual =
    bola.t < FISICA.SEGUNDOS_HASTA_FRENAR ? mundo.impulsos.findIndex(c => pisaImpulso(c, bola)) : -1;
  if (cual >= 0) {
    const acelerador = mundo.impulsos[cual];
    const [, cuesta] = enImpulso(acelerador, ...enEjes(acelerador, p));
    const enPlanta = 1 / Math.hypot(1, cuesta);
    const rapidez = (v.x * acelerador.dx + v.z * acelerador.dz + v.y * cuesta) * enPlanta;
    if (rapidez < 15.5) {
      const suma = Math.min(15.5 - rapidez, 105 * FISICA.PASO) * enPlanta;
      v.x += acelerador.dx * suma;
      v.z += acelerador.dz * suma;
      v.y += cuesta * suma;
      rodar(bola);
    }

    if (bola.acelerador !== cual) {
      aviso({ tipo: 'impulso', p: { x: acelerador.x, y: acelerador.y, z: acelerador.z }, i: cual });
    }
  }

  bola.acelerador = cual;
}
/** Un punto visto desde un acelerador: cuánto a lo largo y cuánto al costado */
const enEjes = (acelerador: Impulso, p: V3): [number, number] => {
  const dx = p.x - acelerador.x;
  const dz = p.z - acelerador.z;
  return [dx * acelerador.dx + dz * acelerador.dz, dx * acelerador.dz - dz * acelerador.dx];
};
function pisaImpulso(acelerador: Impulso, bola: Bola) {
  const [aLoLargo, alCostado] = enEjes(acelerador, bola.p);
  if (Math.abs(aLoLargo) > acelerador.largo / 2 || Math.abs(alCostado) > acelerador.ancho / 2) {
    return false;
  }

  return Math.abs(bola.p.y - enImpulso(acelerador, aLoLargo, alCostado)[0] - bola.r) <= 0.6;
}
