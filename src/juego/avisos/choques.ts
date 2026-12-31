/* Lo que se ve y suena cuando la pelota choca o pasa por algo */

import type { V3 } from '../../comun/tipos';
import { COLOR_PORTAL } from '../../configuracion/colores/canchas';
import type { Evento } from '../../fisica/tipos';
import { aviso } from '../../interfaz/avisos';
import type { Jugador } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { esDeAca, juego } from '../estado';
import { seOye } from '../oido';
import { olvidarCamino } from '../pelotas';
import { colorVivo, enElPiso, pintarPiso } from './comun';
import type { Datos } from './tipos';

type Choque<Tipo extends Evento['tipo']> = Extract<Evento, { tipo: Tipo }>;
/** Con cuánto volumen suena lo que hizo este jugador ahí */
type Efecto<Tipo extends Evento['tipo']> = (choque: Choque<Tipo>, jugador: Jugador) => void;

const EFECTOS: { [Tipo in Evento['tipo']]: Efecto<Tipo> } = {
  rebote: rebotar,
  bumper: tocarBumper,
  puesto: tocarBumper,
  trampolin: saltar,
  impulso: acelerar,
  tornado: girarEnTornado,
  aspa: golpeDeAspa,
  pique: picar,
  pegote: pegarse,
  portal: pasarPortal,
  paso: cruzarBorde,
  labio: rozarCopa,
  tapon: chocarConLaQueTapa,
  guardian: ({ p, fuerza }, jugador) => rebotar({ tipo: 'rebote', p, fuerza }, jugador),
  escudo: ({ p, fuerza }, jugador) => rebotar({ tipo: 'rebote', p, fuerza }, jugador)
};
export function chocar({ j: jugador, e: choque }: Datos<'fisica'>) {
  const efecto = EFECTOS[choque.tipo] as (choque: Evento, jugador: Jugador) => void;
  efecto(choque, jugador);
}

function rebotar({ p, fuerza }: Choque<'rebote'>, jugador: Jugador) {
  const vivo = colorVivo(jugador);
  sonar('rebote', Math.min(1, fuerza / 9) * seOye(p, jugador));
  if (fuerza > 1.5) {
    juego.escena.chispas.emitir((3 + Math.min(9, fuerza)) | 0, {
      p,
      colores: ['#ffffff', vivo],
      velocidad: 1.4 + fuerza * 0.16,
      sube: 1.6,
      vida: 0.35,
      tamano: 0.08,
      luz: 1.8
    });
    pintarPiso(enElPiso(p), 0.4 + fuerza * 0.04, vivo, 0.7);
  }
}

/** Quiso entrar al hoyo y hay una XL trabada en la boca */
function chocarConLaQueTapa({ p, fuerza }: Choque<'tapon'>, jugador: Jugador) {
  rebotar({ tipo: 'rebote', p, fuerza }, jugador);
  if (esDeAca(jugador)) {
    aviso('El hoyo está tapado: esperá a que esa pelota se achique y entre');
  }
}

/** Uno de la cancha, o uno puesto con un poder */
function tocarBumper(choque: Choque<'bumper'> | Choque<'puesto'>, jugador: Jugador) {
  const { escena } = juego;
  const { p } = choque;
  if (choque.tipo === 'bumper') {
    escena.campo.golpearBumper(choque.i);
  } else {
    escena.poderes.golpear(choque.id);
  }

  sonar('bumper', seOye(p, jugador));
  if (esDeAca(jugador)) {
    escena.cam.golpe(0.5);
  }

  escena.chispas.emitir(14, {
    p,
    colores: [...escena.tema.mecanismos, '#ffffff', colorVivo(jugador)],
    velocidad: 4,
    sube: 2.6,
    vida: 0.45,
    tamano: 0.11,
    luz: 2
  });
  pintarPiso(enElPiso(p), 1.1, colorVivo(jugador), 0.6);
}

function saltar({ p, i }: Choque<'trampolin'>, jugador: Jugador) {
  const { escena } = juego;
  escena.campo.golpearSaltador(i);
  sonar('trampolin', seOye(p, jugador));
  escena.chispas.emitir(22, {
    p,
    colores: ['#ffffff', ...escena.tema.mecanismos],
    velocidad: 3,
    sube: 5,
    vida: 0.6,
    tamano: 0.12,
    luz: 1.6
  });
  pintarPiso(p, 1.4, '#ffffff', 0.6);
  if (esDeAca(jugador)) {
    escena.animar('emocion', 1.6, 0.5, p);
  }
}

function acelerar({ p }: Choque<'impulso'>, jugador: Jugador) {
  sonar('impulso', seOye(p, jugador));
  juego.escena.chispas.emitir(18, {
    p: { ...p, y: p.y + 0.1 },
    colores: ['#ffe04a', '#ffffff', colorVivo(jugador)],
    velocidad: 2.6,
    sube: 2.4,
    vida: 0.45,
    tamano: 0.09,
    luz: 2.6
  });
}

function girarEnTornado({ p }: Choque<'tornado'>, jugador: Jugador) {
  sonar('tornado', seOye(p, jugador));
  juego.escena.chispas.emitir(16, {
    p,
    colores: ['#ffffff', '#9fd8ff'],
    velocidad: 4,
    sube: 5,
    vida: 0.7,
    tamano: 0.12,
    luz: 1.5
  });
}

function golpeDeAspa({ p, fuerza }: Choque<'aspa'>, jugador: Jugador) {
  const { escena } = juego;
  sonar('aspa', Math.min(1, fuerza / 8) * seOye(p, jugador));
  if (esDeAca(jugador)) {
    escena.cam.golpe(0.35);
  }

  escena.chispas.emitir(7, {
    p,
    colores: ['#ffffff', ...escena.tema.mecanismos],
    velocidad: 2.6,
    sube: 2,
    vida: 0.35,
    tamano: 0.09,
    luz: 1.5
  });
}

/** Cae de arriba y pica */
function picar({ p, fuerza }: Choque<'pique'>, jugador: Jugador) {
  const { chispas, tema } = juego.escena;
  sonar('pique', Math.min(1, fuerza / 9) * seOye(p, jugador));
  if (fuerza > 2.5) {
    chispas.emitir(9, {
      p,
      colores: ['#ffffff', tema.piso],
      velocidad: 2.4,
      sube: 1.5,
      vida: 0.4,
      tamano: 0.09
    });
    pintarPiso(p, 0.8, colorVivo(jugador), 0.6);
  }
}

/** pared: moco del poder Sticky Walls. Si no, la miel de Sticky Ball */
function pegarse({ p, pared }: Choque<'pegote'>, jugador: Jugador) {
  sonar('pegote', seOye(p, jugador));
  juego.escena.chispas.emitir(11, {
    p,
    colores: pared ? ['#6fe01a', '#c6ff5c'] : ['#ffb21a', '#ffe08a'],
    velocidad: 1.6,
    sube: 2.2,
    vida: 0.55,
    tamano: 0.13
  });
}

function pasarPortal({ de, a }: Choque<'portal'>, jugador: Jugador) {
  const { portales } = juego.partida.mundo;
  const { campo, chispas } = juego.escena;
  campo.golpearPortal(de);
  campo.golpearPortal(a);
  for (const { x, y, z, color } of [portales[de], portales[a]]) {
    chispas.emitir(20, {
      p: { x, y: y + 0.5, z },
      colores: ['#ffffff', COLOR_PORTAL[color % 4]],
      velocidad: 2.6,
      sube: 3,
      vida: 0.55,
      gravedad: 0,
      tamano: 0.1,
      luz: 2.2
    });
  }

  sonar('portal', seOye(portales[a], jugador));
  olvidarCamino(jugador.i);
}

/** Un borde de isla: sale por uno y entra por el otro */
function cruzarBorde({ de, a, p, q }: Choque<'paso'>, jugador: Jugador) {
  const { campo, chispas } = juego.escena;
  const { color } = juego.partida.mundo.pasos[de];
  const colores = ['#ffffff', COLOR_PORTAL[color % COLOR_PORTAL.length]];
  const lados: [borde: number, lugar: V3][] = [
    [de, p],
    [a, q]
  ];
  for (const [borde, lugar] of lados) {
    campo.golpearBorde(borde);
    chispas.emitir(14, {
      p: lugar,
      colores,
      velocidad: 2.2,
      sube: 2.4,
      vida: 0.5,
      gravedad: 0,
      tamano: 0.09,
      luz: 2
    });
  }

  sonar('portal', 0.75 * seOye(q, jugador));
  olvidarCamino(jugador.i);
}

/** Dio en el borde del hoyo y no entró */
function rozarCopa({ p }: Choque<'labio'>, jugador: Jugador) {
  sonar('labio', seOye(p, jugador));
  if (esDeAca(jugador)) {
    juego.escena.animar('emocion', 1.2, 0.5, p);
  }
}
