/* Las bochitas: los minions. Salen en tandas de cada base, ruedan solas hacia el hoyo de un rival y le pegan a su guardián.
   Reventar las del rival da monedas: es de donde sale casi toda la plata para la tiendita */

import { BOCHITAS, PREMIOS } from '../configuracion/ultimoHoyo';
import { herirGuardian } from './guardianes';
import { enLaCancha, estaCon, monedasDeMas, rapidezDe } from './luchador';
import type { Bochita, Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

/** A qué distancia del guardián se para a pegarle, y a cuál de otra se traban */
const AL_LADO = 1.05;
const SE_TRABAN = 0.55;

export const radioDeBochita = ({ grande }: Bochita) => (grande ? BOCHITAS.RADIO_GRANDE : BOCHITAS.RADIO);

export function moverBochitas(partida: UltimoHoyo, dt: number) {
  if (partida.entorno.t >= partida.proximaTanda) {
    soltarTanda(partida);
  }

  for (const bochita of partida.bochitas) {
    mover(partida, bochita, dt);
  }

  trabar(partida.bochitas);
  for (const luchador of partida.luchadores) {
    pasarPorArriba(partida, luchador);
  }

  partida.bochitas = partida.bochitas.filter(({ vida }) => vida > 0);
}

/* ---------- las tandas ---------- */

function soltarTanda(partida: UltimoHoyo) {
  const { t } = partida.entorno;
  if (partida.tandas === 0 && t < BOCHITAS.PRIMERA) {
    partida.proximaTanda = BOCHITAS.PRIMERA;
    return;
  }

  const { vivos, tandas } = partida;
  for (const luchador of vivos) {
    const { i } = luchador.jugador;
    // cada tanda va contra otro rival, y por otro camino
    const rivales = vivos.filter(otro => otro !== luchador);
    const rival = rivales[(tandas + i) % rivales.length];
    const caminos = partida.caminos[i][rival.jugador.i];
    const camino = caminos[tandas % caminos.length];
    const conGrande = (tandas + 1) % BOCHITAS.GRANDE_CADA === 0;
    const cuantas = BOCHITAS.POR_TANDA + (conGrande ? 1 : 0);
    for (let k = 0; k < cuantas; k++) {
      agregar(partida, luchador, rival, { camino, puesto: k, grande: conGrande && k === 0 });
    }
  }

  partida.tandas++;
  partida.proximaTanda = t + cadaCuanto(t);
  partida.suceder(vivos[0], { q: 'tanda' });
}
const cadaCuanto = (t: number) =>
  BOCHITAS.CADA.reduce((cada, [desde, segundos]) => (t >= desde ? segundos : cada), 0);

function agregar(
  partida: UltimoHoyo,
  { jugador, base }: Luchador,
  rival: Luchador,
  { camino, puesto, grande }: { camino: Bochita['camino']; puesto: number; grande: boolean }
) {
  // en fila: la de más atrás arranca un poco antes del comienzo del camino
  const [desde, hasta] = camino;
  const largo = Math.hypot(hasta.x - desde.x, hasta.z - desde.z);
  const atras = (puesto * BOCHITAS.SEPARACION) / largo;
  partida.bochitas.push({
    id: ++partida.cuantasBochitas,
    de: jugador.i,
    contra: rival.jugador.i,
    grande,
    vida: grande ? BOCHITAS.VIDA_GRANDE : BOCHITAS.VIDA,
    p: {
      x: desde.x + (hasta.x - desde.x) * (0.1 - atras),
      y: base.hoyo.y,
      z: desde.z + (hasta.z - desde.z) * (0.1 - atras)
    },
    camino,
    tramo: 1,
    pelea: 0,
    pega: null
  });
}

/* ---------- caminar, trabarse y pegar ---------- */

function mover(partida: UltimoHoyo, bochita: Bochita, dt: number) {
  if (bochita.pelea > 0) {
    bochita.pelea -= dt;
    if (bochita.pelea <= 0) {
      bochita.vida = 0;
    }

    return;
  }

  const rival = partida.luchadores[bochita.contra];
  const { guardian } = rival.base;
  if (Math.hypot(guardian.x - bochita.p.x, guardian.z - bochita.p.z) < AL_LADO) {
    pegarle(partida, bochita, rival, dt);
    return;
  }

  bochita.pega = null;
  avanzar(bochita, BOCHITAS.RAPIDEZ * dt);
}
function pegarle(partida: UltimoHoyo, bochita: Bochita, rival: Luchador, dt: number) {
  if (rival.guardian.caido > 0) {
    // ya no hay a quién pegarle
    bochita.vida = 0;
    return;
  }

  bochita.pega = (bochita.pega ?? BOCHITAS.PEGA_CADA) - dt;
  if (bochita.pega <= 0) {
    bochita.pega = BOCHITAS.PEGA_CADA;
    herirGuardian(partida, rival, partida.luchadores[bochita.de], bochita.grande ? 2 : 1, bochita.p);
  }
}
/** La corre esos metros por su camino */
export function avanzar(bochita: Pick<Bochita, 'p' | 'camino' | 'tramo'>, metros: number) {
  const { p, camino } = bochita;
  let quedan = metros;
  while (quedan > 0) {
    const hacia = camino[bochita.tramo];
    const falta = Math.hypot(hacia.x - p.x, hacia.z - p.z);
    if (falta > quedan) {
      p.x += ((hacia.x - p.x) / falta) * quedan;
      p.z += ((hacia.z - p.z) / falta) * quedan;
      return;
    }

    p.x = hacia.x;
    p.z = hacia.z;
    quedan -= falta;
    if (bochita.tramo === camino.length - 1) {
      return;
    }

    bochita.tramo++;
  }
}
/** Dos de distinto dueño que se encuentran se quedan peleando */
function trabar(bochitas: Bochita[]) {
  for (const una of bochitas) {
    const rival =
      una.pelea <= 0 &&
      bochitas.find(
        otra =>
          otra.de !== una.de &&
          otra.pelea <= 0 &&
          Math.hypot(otra.p.x - una.p.x, otra.p.z - una.p.z) < SE_TRABAN
      );
    if (rival) {
      una.pelea = rival.pelea = BOCHITAS.PELEAN;
    }
  }
}

/* ---------- reventarlas ---------- */

function pasarPorArriba(partida: UltimoHoyo, luchador: Luchador) {
  if (!enLaCancha(luchador) || estaCon(luchador, 'esquive') || rapidezDe(luchador) < BOCHITAS.SE_REVIENTA) {
    return;
  }

  const { bola, i } = luchador.jugador;
  for (const bochita of partida.bochitas) {
    const contacto = bola.r + radioDeBochita(bochita);
    const laToca =
      bochita.de !== i &&
      bochita.vida > 0 &&
      Math.hypot(bola.p.x - bochita.p.x, bola.p.z - bochita.p.z) < contacto &&
      bola.p.y - bola.r < bochita.p.y + 0.5;
    if (laToca) {
      reventar(partida, luchador, bochita);
    }
  }
}
function reventar(partida: UltimoHoyo, luchador: Luchador, bochita: Bochita) {
  const { v, p } = luchador.jugador.bola;
  const conFuerza = luchador.embiste || estaCon(luchador, 'gigante');
  bochita.vida = conFuerza ? 0 : bochita.vida - 1;
  if (bochita.vida > 0) {
    // la grande aguanta el primero: la pelota rebota
    const dx = p.x - bochita.p.x;
    const dz = p.z - bochita.p.z;
    const largo = Math.hypot(dx, dz) || 1;
    const vn = (v.x * dx + v.z * dz) / largo;
    if (vn < 0) {
      v.x -= (1.6 * vn * dx) / largo;
      v.z -= (1.6 * vn * dz) / largo;
    }

    partida.suceder(luchador, { q: 'revienta', p: { ...bochita.p }, grande: true, monedas: 0 });
    return;
  }

  if (!conFuerza) {
    v.x *= 1 - BOCHITAS.FRENA;
    v.z *= 1 - BOCHITAS.FRENA;
  }

  const monedas = (bochita.grande ? PREMIOS.BOCHITA_GRANDE : PREMIOS.BOCHITA) + monedasDeMas(luchador);
  luchador.monedas += monedas;
  luchador.hizo.bochitas++;
  partida.suceder(luchador, { q: 'revienta', p: { ...bochita.p }, grande: bochita.grande, monedas });
}
