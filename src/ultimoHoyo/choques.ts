/* Choques entre pelotas. Acá sí se golpean de verdad, como en un billar: la que pega fuerte le saca un corazón a la otra y
   la manda lejos. (En los demás modos solo se rozan: ver partida/roces.ts) */

import { PELEA } from '../configuracion/ultimoHoyo';
import { empujar, rodar } from '../fisica/bola';
import type { Bola } from '../fisica/tipos';
import { culparEnElCirculo } from './guardianes';
import { enLaCancha, estaCon, pesoDe } from './luchador';
import { lastimar } from './corazones';
import type { Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

/** Corazones que saca un golpe: el común, y con Embestida o de gigante */
const SACA = { comun: 1, fuerte: 2 };

export function chocarPelotas(partida: UltimoHoyo) {
  const enJuego = partida.luchadores.filter(seToca);
  for (let i = 0; i < enJuego.length; i++) {
    for (let k = i + 1; k < enJuego.length; k++) {
      chocar(partida, enJuego[i], enJuego[k]);
    }
  }
}
/** Con Esquive no toca a nadie */
const seToca = (luchador: Luchador) => enLaCancha(luchador) && !estaCon(luchador, 'esquive');

function chocar(partida: UltimoHoyo, a: Luchador, b: Luchador) {
  const { bola: suya } = a.jugador;
  const { bola: otra } = b.jugador;
  const dx = otra.p.x - suya.p.x;
  const dz = otra.p.z - suya.p.z;
  const distancia = Math.hypot(dx, dz);
  const encimadas = suya.r + otra.r - distancia;
  if (encimadas <= 0 || Math.abs(suya.p.y - otra.p.y) > suya.r + otra.r) {
    return;
  }

  // de a hacia b, con largo 1. Si están justo una sobre otra, cualquiera sirve
  const [nx, nz] = distancia > 1e-6 ? [dx / distancia, dz / distancia] : [1, 0];
  const [cedeA, cedeB] = [cuantoCede(a), cuantoCede(b)];
  const ceden = cedeA + cedeB;
  if (ceden > 0) {
    correr(suya, -nx * encimadas * (cedeA / ceden), -nz * encimadas * (cedeA / ceden));
    correr(otra, nx * encimadas * (cedeB / ceden), nz * encimadas * (cedeB / ceden));
  }

  // con cuánta velocidad va cada una contra la otra
  const vaA = suya.v.x * nx + suya.v.z * nz;
  const vaB = -(otra.v.x * nx + otra.v.z * nz);
  if (vaA + vaB <= 0) {
    return;
  }

  // la que embiste no se frena
  const [frenaA, frenaB] = [a.embiste ? 0 : cedeA, b.embiste ? 0 : cedeB];
  const reparte = frenaA + frenaB;
  if (reparte > 0) {
    const impulso = ((1 + PELEA.REBOTE) * (vaA + vaB)) / reparte;
    mover(a, -nx * impulso * frenaA, -nz * impulso * frenaA);
    mover(b, nx * impulso * frenaB, nz * impulso * frenaB);
  }

  golpear(partida, a, b, vaA);
  golpear(partida, b, a, vaB);
}
/** Cuánto se deja mover: al revés de lo que pesa. Plantada, nada */
const cuantoCede = (luchador: Luchador) => (estaCon(luchador, 'plantarse') ? 0 : 1 / pesoDe(luchador));

const correr = ({ p }: Bola, x: number, z: number) => {
  p.x += x;
  p.z += z;
};
/** Le suma velocidad. Si estaba quieta, la pone a rodar */
function mover({ jugador }: Luchador, x: number, z: number) {
  const { bola } = jugador;
  if (jugador.fase === 'rueda') {
    bola.v.x += x;
    bola.v.z += z;
    rodar(bola);
  } else if (Math.hypot(x, z) > 0.05) {
    empujar(bola, x, 0, z);
    jugador.fase = 'rueda';
    jugador.empujado = true;
  }
}

/** `quien` fue contra `aQuien` a esa velocidad: ¿alcanza para lastimarla? */
function golpear(partida: UltimoHoyo, quien: Luchador, aQuien: Luchador, rapidez: number) {
  if (rapidez <= 0.5) {
    return;
  }

  const duele =
    rapidez >= PELEA.GOLPE_FUERTE &&
    aQuien.protegido <= 0 &&
    enLaCancha(aQuien) &&
    !estaCon(aQuien, 'plantarse');
  partida.suceder(quien, {
    q: 'choque',
    contra: aQuien.jugador,
    p: { ...aQuien.jugador.bola.p },
    fuerza: rapidez,
    duele
  });
  if (duele) {
    culparEnElCirculo(quien, aQuien);
    lastimar(partida, aQuien, quien.embiste || estaCon(quien, 'gigante') ? SACA.fuerte : SACA.comun, quien);
  }
}
