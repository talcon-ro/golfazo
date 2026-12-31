/* De que se le pega a la pelota hasta que queda quieta, emboca o se cae */

import { uno } from '../../comun/azar';
import type { V3 } from '../../comun/tipos';
import { anuncio, aviso } from '../../interfaz/avisos';
import { copaCerca } from '../../mundo/suelo';
import { nombreGolpe } from '../../partida/resultados';
import { sonar } from '../../sonido/sonar';
import { esDeAca, juego } from '../estado';
import { seOye } from '../oido';
import { olvidarCamino } from '../pelotas';
import { guardarPreferencias, preferencias } from '../preferencias';
import { colorVivo, pintarPiso } from './comun';
import type { Datos } from './tipos';

/** Desde esta fuerza, en las canchas de anime aparecen líneas de velocidad */
const TIRO_VELOZ = 0.45;
/** Quien pidió menos movimiento en su equipo no las ve */
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Maneras de contar que alguien embocó */
const EMBOCO = ['embocó', 'la metió', 'la guardó', 'la mandó adentro', 'terminó'];

/** Le pegaron: baldositas que saltan, sonido y a seguirla con la cámara */
export function golpear({ j: jugador, fuerza }: Datos<'golpe'>) {
  const { escena, hoyo } = juego;
  const { p, r: radio } = jugador.bola;
  const abajo = { ...p, y: p.y - radio * 0.7 };
  const vivo = colorVivo(jugador);
  sonar('golpe', fuerza * seOye(p, jugador) + (esDeAca(jugador) ? 0.1 : 0));
  escena.chispas.emitir((6 + fuerza * 12) | 0, {
    p: abajo,
    colores: ['#ffffff', vivo],
    velocidad: 1.4 + fuerza * 1.6,
    sube: 1.8,
    vida: 0.45,
    tamano: 0.09,
    luz: 1.4
  });
  pintarPiso(abajo, 0.5 + fuerza * 0.5, vivo, 0.8);
  if (jugador.esteTiro.chip) {
    sonar('trampolin', 0.5 * seOye(p, jugador));
  }

  if (esDeAca(jugador)) {
    if (fuerza > TIRO_VELOZ && !CALMO) {
      escena.imagen.acelerar((fuerza - TIRO_VELOZ) / (1 - TIRO_VELOZ));
    }

    preferencias.visto = true;
    guardarPreferencias();
    hoyo.girado = false;
  }
}

/** bueno: quedó cerca del hoyo. empujado: no la movió su tiro */
export function quedarQuieta({ j: jugador, bueno, empujado }: Datos<'quieta'>) {
  const { escena, partida, hoyo } = juego;
  if (esDeAca(jugador) && !hoyo.girado && !partida.config.turnos && !empujado) {
    escena.cam.encarar(jugador.bola.p);
  }

  if (bueno) {
    escena.animar('emocion', 1.8, 1, jugador.bola.p);
  } else if (esDeAca(jugador) && jugador.golpes > partida.mundo.par) {
    escena.animar('lamento', 1.7, 0.6, jugador.bola.p);
  }
}

/** suma: los golpes que agrega la copa, en las canchas con varias */
export function embocar({ j: jugador, suma }: Datos<'embocada'>) {
  const { escena, partida, demo, hud } = juego;
  const { golpes } = jugador;
  const { par } = partida.mundo;
  const copa = copaCerca(partida.mundo, jugador.bola.p);
  const enUno = golpes === 1;
  const bien = golpes <= par;
  const papelitos = bien ? 70 : 36;
  escena.confeti(copa, enUno ? 150 : papelitos);
  pintarPiso(copa, 2.2, colorVivo(jugador), 0.8);
  escena.animar('festejo', bien ? 4.5 : 2.6, 1, copa);
  if (demo) {
    return;
  }

  sonar(enUno ? 'uno' : 'hoyo', Math.max(0.35, seOye(copa, jugador)));
  const agrega = suma ? `, con +${suma} por la copa` : '';
  hud.anotar({ hoyo: partida.iTarjeta + 1, texto: `{a} ${uno(EMBOCO)} en ${golpes}${agrega}`, a: jugador });
  if (esDeAca(jugador)) {
    celebrar(jugador, suma, copa);
  }
}
function celebrar(jugador: Datos<'embocada'>['j'], suma: number, copa: V3) {
  const { escena, partida, hoyo } = juego;
  const { golpes } = jugador;
  const { par } = partida.mundo;
  const quien = partida.config.turnos ? `${jugador.nombre} · ` : '';
  const cuantos = golpes === 1 ? 'Hoyo en uno' : `${golpes} golpes`;
  const agrega = suma ? ` (+${suma} por la copa)` : '';
  anuncio(
    nombreGolpe(golpes, par),
    `${quien}${cuantos}${agrega}, par ${par}`,
    golpes <= par ? '#ffc83d' : '#fff'
  );
  hoyo.fijo = { p: copa, t: 1.9 };
  escena.cam.golpe(0.4);
  if (golpes < par || golpes === 1) {
    juego.alrededor.festejar();
  }
}

/** Se cayó al vacío. sola: por su propio tiro, sin que la tirara nadie */
export function caer({ j: jugador, p, sola }: Datos<'caida'>) {
  sonar('caida', seOye(p, jugador));
  juego.escena.animar('lamento', 2, esDeAca(jugador) ? 1 : 0.4, p);
  if (esDeAca(jugador)) {
    aviso(`${sola ? 'Caíste' : 'Te tiraron'} al vacío: volvés a donde estabas`);
  }
}

/** Vuelve a donde estaba después de caerse */
export function aparecer({ j: jugador }: Datos<'vuelve'>) {
  juego.escena.chispas.emitir(20, {
    p: jugador.bola.p,
    colores: ['#ffffff', colorVivo(jugador)],
    velocidad: 1.8,
    sube: 2.8,
    vida: 0.55,
    tamano: 0.1,
    luz: 2
  });
  olvidarCamino(jugador.i);
}

/** Con Super Size no entra: queda en la boca del hoyo hasta que se le va el efecto */
export function trabarse({ j: jugador }: Datos<'trabada'>) {
  const { escena, demo, hud, partida } = juego;
  escena.animar('emocion', 1.6, 0.7, jugador.bola.p);
  if (demo) {
    return;
  }

  sonar('traba', Math.max(0.3, seOye(jugador.bola.p, jugador)));
  if (esDeAca(jugador)) {
    aviso('Así de grande no entrás: esperá a que se te vaya Super Size');
  }

  hud.anotar({ hoyo: partida.iTarjeta + 1, texto: '{a} quedó en la boca del hoyo: no entra', a: jugador });
}
/** Se le fue el efecto y cae adentro */
export function soltarse({ j: jugador }: Datos<'suelta'>) {
  juego.escena.chispas.emitir(26, {
    p: jugador.bola.p,
    colores: ['#ffffff', colorVivo(jugador)],
    velocidad: 3,
    sube: 2.6,
    vida: 0.5,
    tamano: 0.12,
    luz: 2
  });
  if (!juego.demo) {
    sonar('achica', Math.max(0.3, seOye(jugador.bola.p, jugador)));
  }
}

/** A alguien se le acabó el reloj del hoyo */
export function sinTiempo({ j: jugador }: Datos<'limite'>) {
  const { demo, partida, hud, escena } = juego;
  if (demo) {
    return;
  }

  if (esDeAca(jugador)) {
    const anota = partida.config.turnos ? `${jugador.nombre} anota` : 'Anotás';
    anuncio('Se acabó el tiempo', `${anota} ${jugador.golpes}`);
    sonar('malo');
  }

  hud.anotar({
    hoyo: partida.iTarjeta + 1,
    texto: `{a} se quedó sin tiempo (${jugador.golpes})`,
    a: jugador
  });
  escena.animar('lamento', 2);
}
