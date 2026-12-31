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

/** Cambia el cuerpo y la cara para ese cuadro.
    En cada pose, `compas` es el ritmo del movimiento: sin(compas) va y viene entre -1 y 1 */
type Pose = (momento: Momento) => void;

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

const festejo: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: fuerza }) => {
  const compas = bicho.tAnimo * 8;
  const { brazo1, brazo2 } = cuerpo;
  cuerpo.salto = abs(sin(compas)) * 0.5 * fuerza;
  cuerpo.giro += sin(compas * 0.5) * 0.5;
  brazo1.abre = mezcla(brazo1.abre, 2.75 + sin(compas * 2) * 0.35, fuerza);
  brazo2.abre = mezcla(brazo2.abre, 2.75 - sin(compas * 2) * 0.35, fuerza);
  if (bicho.mano === 'corneta') {
    brazo1.abre = -0.3;
  } else {
    brazo1.adelanta = brazo2.adelanta = 0;
  }

  cuerpo.piernas = sin(compas) * 0.7;
  cuerpo.gala = sin(compas * 2) * 0.3;
  cuerpo.cabeza = -0.3 + sin(compas) * 0.2;
  cuerpo.estira = 1 + sin(compas * 2) * 0.08;
  gesto.boca = 'bRie';
  gesto.parpado = 0;
  cejas(gesto, 1);
};

const emocion: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: fuerza }) => {
  const compas = bicho.tAnimo * 7.5;
  const { brazo1, brazo2 } = cuerpo;
  cuerpo.salto = abs(sin(compas)) * 0.28 * fuerza;
  if (bicho.mano !== 'corneta') {
    brazo1.abre = mezcla(brazo1.abre, 2.55, fuerza);
    brazo2.abre = mezcla(brazo2.abre, 2.55, fuerza);
  }

  cuerpo.piernas = sin(compas) * 0.35;
  cuerpo.gala = sin(compas * 2) * 0.2;
  cuerpo.cabeza = -0.25 * fuerza;
  gesto.boca = 'bAy';
  gesto.ojos = 1 + 0.14 * fuerza;
  gesto.miraX = 0;
  cejas(gesto, 1.3);
};

const lamento: Pose = ({ bicho, cuerpo, gesto, fuerzaAnimo: fuerza }) => {
  const tiempo = bicho.tAnimo;
  cuerpo.inclina = 0.14 * fuerza;
  cuerpo.brazo1.abre = mezcla(cuerpo.brazo1.abre, 0.08, fuerza);
  cuerpo.brazo2.abre = 0.08;
  cuerpo.cabeza = 0.5 * fuerza;
  cuerpo.ladea += sin(tiempo * 5) * 0.05 * fuerza;
  cuerpo.giro += sin(tiempo * 4.5) * 0.28 * fuerza;
  cuerpo.gala = 0.45 * fuerza;
  cuerpo.estira = 1 - 0.1 * fuerza;
  gesto.boca = 'bMal';
  gesto.pena = 0.5 * fuerza;
  if (bicho.especie !== 'capi') {
    gesto.cejas = 0.4;
  }

  gesto.parpado = max(gesto.parpado, 0.28);
  gesto.miraY = -0.8;
};

const saluda: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  const brazo = bicho.mano ? cuerpo.brazo2 : cuerpo.brazo1;
  brazo.abre = mezcla(brazo.abre, 2.5 + sin(t * 9) * 0.34, fuerza);
  gesto.boca = 'bRie';
  gesto.cejas = 0.6 * fuerza;
  cuerpo.ladea += sin(t * 4.5) * 0.025 * fuerza;
};

const mira: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  const lado = sin(bicho.fase * 7) > 0 ? 1 : -1;
  cuerpo.giro += lado * fuerza * (0.7 + sin(t * 0.8) * 0.25);
  gesto.miraX = sin(t * 0.8);
  if (bicho.mano === 'largavista') {
    brazosIguales(cuerpo, mezcla(cuerpo.brazo1.abre, -0.32, fuerza), -2.05 * fuerza);
    gesto.boca = 'bAy';
  }
};

const baila: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  const compas = t * 5.2;
  cuerpo.ladea += sin(compas) * 0.09 * fuerza;
  cuerpo.salto = abs(sin(compas)) * 0.07 * fuerza;
  if (!bicho.mano) {
    cuerpo.brazo1.abre += (1 + sin(compas)) * 0.95 * fuerza;
  }

  cuerpo.brazo2.abre += (1 - sin(compas)) * 0.95 * fuerza;
  cuerpo.piernas = sin(compas) * 0.3 * fuerza;
  cuerpo.giro += sin(compas * 0.5) * 0.3 * fuerza;
  cuerpo.gala = sin(compas) * 0.22;
  gesto.boca = 'bRie';
  gesto.parpado = max(gesto.parpado, 0.3 * fuerza);
};

const aplaude: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  if (bicho.mano) {
    return;
  }

  brazosIguales(cuerpo, mezcla(cuerpo.brazo1.abre, -0.34 + 0.3 * abs(sin(t * 8)), fuerza), -1.35 * fuerza);
  gesto.boca = 'bRie';
  cuerpo.estira += sin(t * 16) * 0.012 * fuerza;
};

const charla: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  cuerpo.giro += (sin(bicho.fase * 5) > 0 ? 0.5 : -0.5) * fuerza;
  gesto.boca = sin(t * 9) + sin(t * 5.3) > 0.2 ? 'bAy' : 'bSon';
  cuerpo.brazo2.abre += (0.5 + sin(t * 3.1) * 0.5) * fuerza;
  cuerpo.brazo2.adelanta = -0.7 * fuerza;
  // el de arriba mira para abajo, y al revés
  gesto.miraY = bicho.nivel ? -0.8 : 0.8;
  cuerpo.cabeza += sin(t * 6) * 0.07 * fuerza;
};

const duerme: Pose = ({ bicho, cuerpo, gesto, t, fuerzaActo: fuerza }) => {
  const respira = sin(t * 1.3);
  gesto.parpado = fuerza;
  gesto.boca = respira > 0 ? 'bAy' : 'bSon';
  if (bicho.especie === 'capi') {
    gesto.boca = null;
  }

  cuerpo.cabeza = (0.42 + respira * 0.05) * fuerza;
  cuerpo.inclina = 0.05 * fuerza;
  cuerpo.estira = 1 + respira * 0.035;
  cuerpo.brazo1.abre = mezcla(cuerpo.brazo1.abre, 0.12, fuerza * (bicho.mano ? 0 : 1));
  cuerpo.brazo2.abre = 0.12;
  cuerpo.gala = 0.16 * fuerza;
};

/** Cómo se mueve según cómo le fue a la pelota que mira */
export const POSES_DE_ANIMO: Partial<Record<Animo, Pose>> = { festejo, emocion, lamento };
/** Cómo se mueve según lo que está haciendo por su cuenta */
export const POSES_DE_ACTO: Partial<Record<Acto, Pose>> = { saluda, mira, baila, aplaude, charla, duerme };
