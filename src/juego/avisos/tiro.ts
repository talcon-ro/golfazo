/* De que se le pega a la pelota hasta que queda quieta, emboca o se cae */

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

/** Le pegaron: baldositas que saltan, sonido y a seguirla con la cámara */
export function golpear({ j, fuerza }: Datos<'golpe'>) {
  const { escena, hoyo } = juego;
  const { p, r: radio } = j.bola;
  const abajo = { ...p, y: p.y - radio * 0.7 };
  const vivo = colorVivo(j);
  sonar('golpe', fuerza * seOye(p, j) + (esDeAca(j) ? 0.1 : 0));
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
  if (j.esteTiro.chip) {
    sonar('trampolin', 0.5 * seOye(p, j));
  }

  if (esDeAca(j)) {
    preferencias.visto = true;
    guardarPreferencias();
    hoyo.girado = false;
  }
}

/** bueno: quedó cerca del hoyo. empujado: no la movió su tiro */
export function quedarQuieta({ j, bueno, empujado }: Datos<'quieta'>) {
  const { escena, partida, hoyo } = juego;
  if (esDeAca(j) && !hoyo.girado && !partida.config.turnos && !empujado) {
    escena.cam.encarar(j.bola.p);
  }

  if (bueno) {
    escena.animar('emocion', 1.8, 1, j.bola.p);
  } else if (esDeAca(j) && j.golpes > partida.mundo.par) {
    escena.animar('lamento', 1.7, 0.6, j.bola.p);
  }
}

/** suma: los golpes que agrega la copa, en las canchas con varias */
export function embocar({ j, suma }: Datos<'embocada'>) {
  const { escena, partida, demo, hud } = juego;
  const { golpes } = j;
  const { par } = partida.mundo;
  const copa = copaCerca(partida.mundo, j.bola.p);
  const enUno = golpes === 1;
  const bien = golpes <= par;
  const papelitos = bien ? 70 : 36;
  escena.confeti(copa, enUno ? 150 : papelitos);
  pintarPiso(copa, 2.2, colorVivo(j), 0.8);
  escena.animar('festejo', bien ? 4.5 : 2.6, 1, copa);
  if (demo) {
    return;
  }

  sonar(enUno ? 'uno' : 'hoyo', Math.max(0.35, seOye(copa, j)));
  const agrega = suma ? `, con +${suma} por la copa` : '';
  hud.anotar({ hoyo: partida.iTarjeta + 1, texto: `{a} embocó en ${golpes}${agrega}`, a: j });
  if (esDeAca(j)) {
    celebrar(j, suma, copa);
  }
}
function celebrar(j: Datos<'embocada'>['j'], suma: number, copa: V3) {
  const { escena, partida, hoyo } = juego;
  const { golpes } = j;
  const { par } = partida.mundo;
  const quien = partida.config.turnos ? `${j.nombre} · ` : '';
  const cuantos = golpes === 1 ? 'Hoyo en uno' : `${golpes} golpes`;
  const agrega = suma ? ` (+${suma} por la copa)` : '';
  anuncio(
    nombreGolpe(golpes, par),
    `${quien}${cuantos}${agrega}, par ${par}`,
    golpes <= par ? '#ffc83d' : '#fff'
  );
  hoyo.fijo = { p: copa, t: 1.9 };
  escena.cam.golpe(0.4);
}

/** Se cayó al vacío. sola: por su propio tiro, sin que la tirara nadie */
export function caer({ j, p, sola }: Datos<'caida'>) {
  sonar('caida', seOye(p, j));
  juego.escena.animar('lamento', 2, esDeAca(j) ? 1 : 0.4, p);
  if (esDeAca(j)) {
    aviso(`${sola ? 'Caíste' : 'Te tiraron'} al vacío: volvés a donde estabas`);
  }
}

/** Vuelve a donde estaba después de caerse */
export function aparecer({ j }: Datos<'vuelve'>) {
  juego.escena.chispas.emitir(20, {
    p: j.bola.p,
    colores: ['#ffffff', colorVivo(j)],
    velocidad: 1.8,
    sube: 2.8,
    vida: 0.55,
    tamano: 0.1,
    luz: 2
  });
  olvidarCamino(j.i);
}

/** Con Super Size no entra: queda en la boca del hoyo hasta que se le va el efecto */
export function trabarse({ j }: Datos<'trabada'>) {
  const { escena, demo, hud, partida } = juego;
  escena.animar('emocion', 1.6, 0.7, j.bola.p);
  if (demo) {
    return;
  }

  sonar('traba', Math.max(0.3, seOye(j.bola.p, j)));
  if (esDeAca(j)) {
    aviso('Así de grande no entrás: esperá a que se te vaya Super Size');
  }

  hud.anotar({ hoyo: partida.iTarjeta + 1, texto: '{a} quedó en la boca del hoyo: no entra', a: j });
}
/** Se le fue el efecto y cae adentro */
export function soltarse({ j }: Datos<'suelta'>) {
  juego.escena.chispas.emitir(26, {
    p: j.bola.p,
    colores: ['#ffffff', colorVivo(j)],
    velocidad: 3,
    sube: 2.6,
    vida: 0.5,
    tamano: 0.12,
    luz: 2
  });
  if (!juego.demo) {
    sonar('achica', Math.max(0.3, seOye(j.bola.p, j)));
  }
}

/** A alguien se le acabó el reloj del hoyo */
export function sinTiempo({ j }: Datos<'limite'>) {
  const { demo, partida, hud, escena } = juego;
  if (demo) {
    return;
  }

  if (esDeAca(j)) {
    const anota = partida.config.turnos ? `${j.nombre} anota` : 'Anotás';
    anuncio('Se acabó el tiempo', `${anota} ${j.golpes}`);
    sonar('malo');
  }

  hud.anotar({ hoyo: partida.iTarjeta + 1, texto: `{a} se quedó sin tiempo (${j.golpes})`, a: j });
  escena.animar('lamento', 2);
}
