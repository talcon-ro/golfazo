/* Swap Places: las dos pelotas cambian de lugar, también en línea y con demora */

import type { V3 } from '../../src/comun/tipos';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { cambiarRadio, nuevaBola } from '../../src/fisica/bola';
import { acomodar } from '../../src/fisica/lugares';
import type { Mundo } from '../../src/mundo/tipos';
import { recibirAviso } from '../../src/partida/enRed';
import type { Partida } from '../../src/partida/partida';
import { motivoNoUsar, usarPoder } from '../../src/partida/poderes';
import type { AvisoRed, Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { partidaDeEquipo } from '../comun/enLinea';
import { HOYOS } from '../comun/hoyos';
import { lugarAlAzar } from '../comun/lugares';
import { correr, partidaNueva } from '../comun/partida';
import { enPlena } from '../comun/rampas';
import '../comun/azar';

/** El punto del piso donde se apoya su pelota */
const apoyoDe = ({ bola }: Jugador): V3 => ({ x: bola.p.x, y: bola.p.y - bola.r, z: bola.p.z });
const mismoLugar = (a: V3, b: V3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.02;

/** Un lugar donde una pelota se queda quieta: lejos de las copas, sin nada que la corra y en piso plano */
const lugarQuieto = (mundo: Mundo) =>
  lugarAlAzar(
    mundo,
    ({ x, y, z }) =>
      !mundo.hoyos.some(copa => Math.hypot(copa.x - x, copa.z - z) < 1) &&
      !acomodar(mundo, nuevaBola({ x, y, z })) &&
      !enPlena(mundo, x, z)
  );

/** Un lugar así para cada uno, lejos entre ellos: si no, las pelotas se harían lugar una a la otra */
function lugaresQuietos(mundo: Mundo, cuantos: number): V3[] {
  const lugares: V3[] = [];
  while (lugares.length < cuantos) {
    const lugar = lugarQuieto(mundo);
    if (lugares.every(otro => Math.hypot(otro.x - lugar.x, otro.z - lugar.z) > 1.2)) {
      lugares.push(lugar);
    }
  }

  return lugares;
}

/** Deja al jugador esperando su tiro en ese lugar, con tiempo de sobra */
const dejarEn = (jugador: Jugador, lugar: V3) =>
  Object.assign(jugador, { bola: nuevaBola(lugar, jugador.i), salio: true, reloj: 1e6 });

/* ---------- en todos los hoyos ---------- */

/** De los seis casos de cada hoyo, los impares son por turnos, y en este la rival tiene Super Size */
const CON_RIVAL_XL = 2;

/** Cada una queda donde estaba la otra, sin golpes, sin moverse después y con su propio tamaño */
function cambiarUnaVez(iCancha: number, iHoyo: number, caso: number): string[] {
  const { partida, avisos } = partidaNueva(3, { iCancha, iHoyo, turnos: caso % 2 === 1 });
  const [yo, rival] = partida.jugadores;
  const lugares = lugaresQuietos(partida.mundo, 3);
  partida.jugadores.forEach((jugador, i) => dejarEn(jugador, lugares[i]));

  if (partida.config.turnos) {
    partida.turno = yo;
  }

  yo.golpes = 3;
  rival.golpes = 1;
  yo.poderes = ['ice', 'swap'];
  if (caso === CON_RIVAL_XL) {
    rival.proximoTiro.super = true;
    cambiarRadio(rival.bola, MEDIDAS.RADIO_SUPER_SIZE);
  }

  const miLugar = apoyoDe(yo);
  const suLugar = apoyoDe(rival);
  const problemas: string[] = [];
  if (!usarPoder(partida, yo, 1, { otro: rival })) {
    problemas.push('no se pudo');
  }

  // una pelota grande puede tener que correrse un poco para entrar en el lugar de una chica
  if (!mismoLugar(apoyoDe(yo), suLugar) || (caso !== CON_RIVAL_XL && !mismoLugar(apoyoDe(rival), miLugar))) {
    problemas.push('no quedaron cambiadas');
  }

  if (yo.golpes !== 3 || rival.golpes !== 1 || yo.poderes.join() !== 'ice') {
    problemas.push('cambió los golpes o gastó otro poder');
  }

  if (caso === CON_RIVAL_XL && rival.bola.r !== MEDIDAS.RADIO_SUPER_SIZE) {
    problemas.push('la rival perdió su Super Size');
  }

  if (!avisos.some(aviso => aviso.a === 'poder' && aviso.id === 'swap' && aviso.otro === rival)) {
    problemas.push('no avisó');
  }

  // donde hay cosas que empujan, después se puede mover
  if (!partida.mundo.moviles.length && !partida.mundo.aspas.length) {
    correr(partida, 1.5);
    if (!mismoLugar(apoyoDe(yo), suLugar)) {
      problemas.push('después se movió');
    }
  }

  return problemas;
}

function enTodosLosHoyos() {
  const problemas: string[] = [];
  let cambios = 0;
  for (const { iCancha, iHoyo, nombre } of HOYOS) {
    for (let caso = 0; caso < 6; caso++) {
      cambios++;
      problemas.push(...cambiarUnaVez(iCancha, iHoyo, caso).map(q => `${nombre}/${caso} ${q}`));
    }
  }

  sinProblemas(problemas, `Swap Places: ${cambios} cambios en los ${HOYOS.length} hoyos`);
}

/* ---------- con quién no se puede ---------- */

/** Rodando, embocada, sin salir todavía o uno mismo: no se puede, y el poder no se gasta */
function conQuienNo() {
  const { partida } = partidaNueva(2);
  const [yo, rival] = partida.jugadores;
  for (const jugador of partida.jugadores) {
    dejarEn(jugador, lugarQuieto(partida.mundo));
  }

  yo.poderes = ['swap'];
  const sePudo: string[] = [];
  const situaciones: [nombre: string, rival: Partial<Jugador>][] = [
    ['rodando', { fase: 'rueda' }],
    ['cayendo', { fase: 'cae' }],
    ['embocada', { fase: 'listo' }],
    ['sin salir', { fase: 'apunta', salio: false }]
  ];
  for (const [nombre, situacion] of situaciones) {
    Object.assign(rival, situacion);
    const usado = usarPoder(partida, yo, 0, { otro: rival });
    if (usado || yo.poderes.length !== 1 || !motivoNoUsar(partida, yo, 'swap')) {
      sePudo.push(nombre);
    }
  }

  rival.salio = true;
  if (usarPoder(partida, yo, 0, { otro: yo }) || usarPoder(partida, yo, 0)) {
    sePudo.push('sin rival');
  }

  yo.fase = 'listo';
  if (usarPoder(partida, yo, 0, { otro: rival })) {
    sePudo.push('después de embocar');
  }

  yo.fase = 'apunta';
  const alFinalSi = usarPoder(partida, yo, 0, { otro: rival });
  sinProblemas(
    sePudo,
    'Swap Places no deja elegir una pelota rodando, cayendo, embocada o sin salir, y no se gasta',
    alFinalSi
  );
}

/* ---------- en línea ---------- */

const EQUIPOS = [0, 1, 2];

/** Tres equipos conectados: lo que avisa uno les llega a los otros un rato después */
function conectar(iCancha: number, iHoyo: number, demora: number) {
  const enCamino: { llega: number; a: number; aviso: AvisoRed }[] = [];
  let reloj = 0;
  const partidas = EQUIPOS.map(equipo =>
    partidaDeEquipo(equipo, EQUIPOS.length, { iCancha, iHoyo }, aviso => {
      for (const otro of EQUIPOS.filter(e => e !== equipo)) {
        // todo pasa por el anfitrión, que es el 0: entre los otros dos tarda el doble
        const tramos = equipo === 0 || otro === 0 ? 1 : 2;
        enCamino.push({ llega: reloj + demora * tramos, a: otro, aviso });
      }
    })
  );
  enCamino.length = 0;

  const avanzar = (segundos: number) => {
    for (let i = 0; i < segundos / FISICA.PASO; i++) {
      reloj += FISICA.PASO;
      for (const partida of partidas) {
        partida.paso();
      }

      for (let k = 0; k < enCamino.length; k++) {
        if (enCamino[k].llega <= reloj) {
          const [{ a, aviso }] = enCamino.splice(k--, 1);
          recibirAviso(partidas[a], aviso);
        }
      }
    }
  };
  return { partidas, avanzar };
}

/** Todo lo que tienen que ver igual los tres equipos. Una pelota embocada puede ir hundiéndose con unas décimas de diferencia */
const comoLaVe = (partida: Partida) =>
  partida.jugadores
    .map(jugador => {
      const { x, y, z } = apoyoDe(jugador);
      const lugar = [x, y, z].map(n => n.toFixed(2).replace('-0.00', '0.00')).join();
      return `${jugador.golpes} ${jugador.fase} ${jugador.fase === 'listo' ? '' : lugar}`;
    })
    .join(' | ');

/** Un cambio en línea. Devuelve si al final los tres equipos ven lo mismo */
function cambiarEnLinea(vez: number, { tiraALaVez, seCruzan }: { tiraALaVez: boolean; seCruzan: boolean }) {
  const demora = 0.05 + Math.random() * 0.25;
  const { partidas, avanzar } = conectar(vez % 6, Math.floor(vez / 6) % 6, demora);
  const { mundo } = partidas[0];
  const lugares = EQUIPOS.map(() => lugarQuieto(mundo));
  for (const partida of partidas) {
    for (const jugador of partida.jugadores) {
      dejarEn(jugador, lugares[jugador.i]).golpes = 2;
    }
  }

  const equipo = vez % 3;
  const otro = (equipo + 1) % 3;
  const yo = partidas[equipo].jugadores[equipo];
  const rival = partidas[otro].jugadores[otro];
  yo.poderes = ['swap'];
  // el rival todavía no se enteró: tira, o usa el suyo
  if (tiraALaVez) {
    partidas[otro].disparar(rival, Math.random() * 6.28, 0.5);
  }

  if (seCruzan) {
    rival.poderes = ['swap'];
  }

  if (!usarPoder(partidas[equipo], yo, 0, { otro: partidas[equipo].jugadores[otro] })) {
    return false;
  }

  if (seCruzan && rival.fase === 'apunta') {
    const aQuien = vez % 14 ? equipo : (otro + 1) % 3;
    usarPoder(partidas[otro], rival, 0, { otro: partidas[otro].jugadores[aQuien] });
  }

  // tiempo de sobra para que lleguen todos los avisos y no quede ninguna rodando
  avanzar(5);
  // con aspas o bloques, cada equipo puede tenerlos en otro punto del recorrido
  const seMueveAlgo = mundo.moviles.length > 0 || mundo.aspas.length > 0;
  return seMueveAlgo || new Set(partidas.map(comoLaVe)).size === 1;
}

function enLinea() {
  const VECES = 300;
  let aLaVez = 0;
  let cruzados = 0;
  let distintas = 0;
  for (let vez = 0; vez < VECES; vez++) {
    const tiraALaVez = vez % 2 === 1;
    const seCruzan = vez % 7 === 0;
    aLaVez += Number(tiraALaVez);
    cruzados += Number(seCruzan);
    if (!cambiarEnLinea(vez, { tiraALaVez, seCruzan })) {
      distintas++;
    }
  }

  comprobar(
    !distintas,
    `Swap Places en línea: ${VECES} cambios con demora, ${aLaVez} con el rival tirando a la vez y ${cruzados} cruzados; ${distintas} partidas distintas entre equipos`
  );
}

enTodosLosHoyos();
conQuienNo();
enLinea();
