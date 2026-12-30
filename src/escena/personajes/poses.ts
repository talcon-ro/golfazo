/* Qué hace el cuerpo y qué cara pone cada uno, según su ánimo o lo que esté haciendo */
import { mezcla } from '../../comun/numeros';
import type { Gesto } from './cara';
import type { Acto, Animo, Bicho } from './tipos';

const { sin, abs, max } = Math;

/** La postura de un personaje en este cuadro */
export interface Cuerpo {
  salto: number;
  /** hacia dónde mira, cuánto se inclina hacia adelante y cuánto se ladea */
  giro: number;
  inclina: number;
  ladea: number;
  /** cada brazo: cuánto se abre hacia el costado y cuánto va hacia adelante */
  brazo1: { abre: number; adelanta: number };
  brazo2: { abre: number; adelanta: number };
  piernas: number;
  /** cuánto se mueve la planta o el sombrero */
  gala: number;
  cabeza: number;
  /** más de 1 se estira, menos se aplasta */
  estira: number;
}

/** Todo lo que hace falta para acomodar a uno */
export interface Momento {
  bicho: Bicho;
  cuerpo: Cuerpo;
  gesto: Gesto;
  /** su propio reloj */
  t: number;
  /** cuánto del ánimo y de lo que hace: suben al empezar y bajan al terminar, de 0 a 1 */
  fuerzaAnimo: number;
  fuerzaActo: number;
}

type Pose = (m: Momento) => void;

function brazosIguales({ brazo1, brazo2 }: Cuerpo, abre: number, adelanta: number) {
  brazo1.abre = brazo2.abre = abre;
  brazo1.adelanta = brazo2.adelanta = adelanta;
}

/** Las cejas de quienes tienen */
function cejas(gesto: Gesto, cuanto: number) {
  if (gesto.cejas > -5) {
    gesto.cejas = cuanto;
  }
}

/** Con algo en la mano, los brazos ya arrancan acomodados */
export function sostener({ bicho, cuerpo, t }: Momento) {
  if (bicho.mano === 'banderin' || bicho.mano === 'dedo') {
    cuerpo.brazo1.abre = 2.35 + sin(t * 1.9) * 0.16;
    cuerpo.brazo1.adelanta = -0.25;
  } else if (bicho.mano === 'corneta') {
    brazosIguales(cuerpo, -0.3, -1.5);
  }
}

const festejo: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: f }) => {
  const q = bicho.tAnimo * 8;
  const { brazo1, brazo2 } = cuerpo;
  cuerpo.salto = abs(sin(q)) * 0.5 * f;
  cuerpo.giro += sin(q * 0.5) * 0.5;
  brazo1.abre = mezcla(brazo1.abre, 2.75 + sin(q * 2) * 0.35, f);
  brazo2.abre = mezcla(brazo2.abre, 2.75 - sin(q * 2) * 0.35, f);
  if (bicho.mano === 'corneta') {
    brazo1.abre = -0.3;
  } else {
    brazo1.adelanta = brazo2.adelanta = 0;
  }

  cuerpo.piernas = sin(q) * 0.7;
  cuerpo.gala = sin(q * 2) * 0.3;
  cuerpo.cabeza = -0.3 + sin(q) * 0.2;
  cuerpo.estira = 1 + sin(q * 2) * 0.08;
  gesto.boca = 'bRie';
  gesto.parpado = 0;
  cejas(gesto, 1);
};

const emocion: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: f }) => {
  const q = bicho.tAnimo * 7.5;
  const { brazo1, brazo2 } = cuerpo;
  cuerpo.salto = abs(sin(q)) * 0.28 * f;
  if (bicho.mano !== 'corneta') {
    brazo1.abre = mezcla(brazo1.abre, 2.55, f);
    brazo2.abre = mezcla(brazo2.abre, 2.55, f);
  }

  cuerpo.piernas = sin(q) * 0.35;
  cuerpo.gala = sin(q * 2) * 0.2;
  cuerpo.cabeza = -0.25 * f;
  gesto.boca = 'bAy';
  gesto.ojos = 1 + 0.14 * f;
  gesto.miraX = 0;
  cejas(gesto, 1.3);
};

const lamento: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: f }) => {
  const k = bicho.tAnimo;
  cuerpo.inclina = 0.14 * f;
  cuerpo.brazo1.abre = mezcla(cuerpo.brazo1.abre, 0.08, f);
  cuerpo.brazo2.abre = 0.08;
  cuerpo.cabeza = 0.5 * f;
  cuerpo.ladea += sin(k * 5) * 0.05 * f;
  cuerpo.giro += sin(k * 4.5) * 0.28 * f;
  cuerpo.gala = 0.45 * f;
  cuerpo.estira = 1 - 0.1 * f;
  gesto.boca = 'bMal';
  gesto.pena = 0.5 * f;
  if (bicho.especie !== 'capi') {
    gesto.cejas = 0.4;
  }

  gesto.parpado = max(gesto.parpado, 0.28);
  gesto.miraY = -0.8;
};

const saluda: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  const brazo = bicho.mano ? cuerpo.brazo2 : cuerpo.brazo1;
  brazo.abre = mezcla(brazo.abre, 2.5 + sin(t * 9) * 0.34, f);
  gesto.boca = 'bRie';
  gesto.cejas = 0.6 * f;
  cuerpo.ladea += sin(t * 4.5) * 0.025 * f;
};

const mira: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  const lado = sin(bicho.fase * 7) > 0 ? 1 : -1;
  cuerpo.giro += lado * f * (0.7 + sin(t * 0.8) * 0.25);
  gesto.miraX = sin(t * 0.8);
  if (bicho.mano === 'largavista') {
    brazosIguales(cuerpo, mezcla(cuerpo.brazo1.abre, -0.32, f), -2.05 * f);
    gesto.boca = 'bAy';
  }
};

const baila: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  const q = t * 5.2;
  cuerpo.ladea += sin(q) * 0.09 * f;
  cuerpo.salto = abs(sin(q)) * 0.07 * f;
  if (!bicho.mano) {
    cuerpo.brazo1.abre += (1 + sin(q)) * 0.95 * f;
  }

  cuerpo.brazo2.abre += (1 - sin(q)) * 0.95 * f;
  cuerpo.piernas = sin(q) * 0.3 * f;
  cuerpo.giro += sin(q * 0.5) * 0.3 * f;
  cuerpo.gala = sin(q) * 0.22;
  gesto.boca = 'bRie';
  gesto.parpado = max(gesto.parpado, 0.3 * f);
};

const aplaude: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  if (bicho.mano) {
    return;
  }

  brazosIguales(cuerpo, mezcla(cuerpo.brazo1.abre, -0.34 + 0.3 * abs(sin(t * 8)), f), -1.35 * f);
  gesto.boca = 'bRie';
  cuerpo.estira += sin(t * 16) * 0.012 * f;
};

const charla: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  cuerpo.giro += (sin(bicho.fase * 5) > 0 ? 0.5 : -0.5) * f;
  gesto.boca = sin(t * 9) + sin(t * 5.3) > 0.2 ? 'bAy' : 'bSon';
  cuerpo.brazo2.abre += (0.5 + sin(t * 3.1) * 0.5) * f;
  cuerpo.brazo2.adelanta = -0.7 * f;
  // el de arriba mira para abajo, y al revés
  gesto.miraY = bicho.nivel ? -0.8 : 0.8;
  cuerpo.cabeza += sin(t * 6) * 0.07 * f;
};

const duerme: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: f }) => {
  const respira = sin(t * 1.3);
  gesto.parpado = f;
  gesto.boca = respira > 0 ? 'bAy' : 'bSon';
  if (bicho.especie === 'capi') {
    gesto.boca = null;
  }

  cuerpo.cabeza = (0.42 + respira * 0.05) * f;
  cuerpo.inclina = 0.05 * f;
  cuerpo.estira = 1 + respira * 0.035;
  cuerpo.brazo1.abre = mezcla(cuerpo.brazo1.abre, 0.12, f * (bicho.mano ? 0 : 1));
  cuerpo.brazo2.abre = 0.12;
  cuerpo.gala = 0.16 * f;
};

/** Cómo se mueve según cómo le fue a la pelota que mira */
export const POSES_DE_ANIMO: Partial<Record<Animo, Pose>> = { festejo, emocion, lamento };
/** Cómo se mueve según lo que está haciendo por su cuenta */
export const POSES_DE_ACTO: Partial<Record<Acto, Pose>> = { saluda, mira, baila, aplaude, charla, duerme };
