/* Las copas que suman golpes: cada una agrega lo suyo y nada más, también en espejo, con Teleport, en un mapa
   del creador y en la otra pantalla de una partida en línea */

import { planear } from '../../src/bots/planear';
import { CANCHAS } from '../../src/canchas/indice';
import type { V3 } from '../../src/comun/tipos';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import { aDatos } from '../../src/mapas/aDatos';
import type { Pieza } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { copaCerca } from '../../src/mundo/suelo';
import { recibirAviso } from '../../src/partida/enRed';
import type { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import type { AvisoRed, Jugador } from '../../src/partida/tipos';
import { sinProblemas } from '../comun/comprobar';
import { partidaDeEquipo } from '../comun/enLinea';
import { correr } from '../comun/partida';
import '../comun/azar';

const problemas: string[] = [];

/* ---------- embocar en cada copa ---------- */

/** La primera cancha que tiene copas con puntaje */
const iCancha = CANCHAS.findIndex(cancha => cancha.hoyos.some(datos => datos.suma));
const COPAS = 5;

/** Emboca en esa copa: de un toque desde al lado, o con Teleport. De las dos formas queda con 2 golpes y lo que sume la copa */
function embocar(partida: Partida, jugador: Jugador, copa: V3, conTeleport: boolean) {
  Object.assign(jugador, { golpes: 2, salio: true, reloj: 1e6 });
  if (conTeleport) {
    jugador.poderes = ['teleport'];
    Object.assign(jugador.bola.p, { x: copa.x, y: copa.y + jugador.bola.r, z: copa.z + 2 });
    usarPoder(partida, jugador, 0, { p: { ...copa } });
  } else {
    jugador.golpes = 1;
    jugador.bola = nuevaBola({ x: copa.x, y: copa.y, z: copa.z + 0.9 });
    partida.disparar(jugador, Math.PI / 2, 0.2);
  }

  correr(partida, 3);
}

interface Caso {
  iHoyo: number;
  /** su lugar en los datos del hoyo: en la partida se ordenan por lo que suman */
  copa: number;
  espejo: boolean;
  conTeleport: boolean;
}
function probarCopa({ iHoyo, copa, espejo, conTeleport }: Caso): string[] {
  const datos = CANCHAS[iCancha].hoyos[iHoyo];
  const enviados: AvisoRed[] = [];
  const donde = { iCancha, iHoyo, espejo };
  const mia = partidaDeEquipo(0, 2, donde, aviso => enviados.push(aviso));
  const otra = partidaDeEquipo(1, 2, donde, () => {});
  enviados.length = 0;
  const x = datos.hoyos[copa][0] * (espejo ? -1 : 1);
  const esta = mia.mundo.hoyos.find(o => Math.abs(o.x - x) < 0.01)!;
  const [yo] = mia.jugadores;
  const [remota] = otra.jugadores;
  const mal: string[] = [];
  if (esta.suma !== datos.suma![copa]) {
    mal.push(`dice +${esta.suma}`);
  }

  embocar(mia, yo, esta, conTeleport);
  if (!yo.embocada || yo.golpes !== 2 + esta.suma) {
    mal.push(`${yo.fase}, ${yo.golpes} golpes`);
  }

  for (const aviso of enviados) {
    recibirAviso(otra, aviso);
  }

  if (!remota.embocada || remota.golpes !== yo.golpes) {
    mal.push(`en línea: ${remota.golpes}`);
  }

  return mal;
}

let casos = 0;
for (const iHoyo of CANCHAS[iCancha].hoyos.keys()) {
  for (const espejo of [false, true]) {
    for (let copa = 0; copa < COPAS; copa++) {
      for (const conTeleport of [false, true]) {
        casos++;
        const nombre = `${iHoyo + 1}${espejo ? ' en espejo' : ''} copa ${copa}${conTeleport ? ' con Teleport' : ''}`;
        problemas.push(...probarCopa({ iHoyo, copa, espejo, conTeleport }).map(q => `${nombre}: ${q}`));
      }
    }
  }
}

/* ---------- los bots ---------- */

/** Con tres copas a la misma distancia, los bots van a la que no suma */
function aCualVanLosBots() {
  const mundo = compilar({
    nombre: 'tres copas',
    par: 2,
    salida: [0, 1.5],
    hoyos: [
      [-1.6, 6],
      [0, 6],
      [1.6, 6]
    ],
    suma: [1, 0, 2],
    pisos: [{ p: [-4, 0, 4, 0, 4, 8, -4, 8], h: [0, 0, 0, 0] }]
  });
  if (mundo.hoyos[0].suma) {
    problemas.push('la primera copa no es la que menos suma');
  }

  let aLaMejor = 0;
  for (let k = 0; k < TIROS_DE_BOT; k++) {
    const bola = nuevaBola(mundo.salida);
    const { angulo, fuerza } = planear(mundo, bola, {}, nuevoEntorno(0));
    const tiro = simular(mundo, bola, Math.cos(angulo), -Math.sin(angulo), fuerza, {}, nuevoEntorno(0));
    aLaMejor += Number(tiro.fin === 'hoyo' && !copaCerca(mundo, tiro.b.p).suma);
  }

  if (aLaMejor < TIROS_DE_BOT * 0.9) {
    problemas.push(`los bots fueron a la del medio ${aLaMejor} de ${TIROS_DE_BOT}`);
  }

  return aLaMejor;
}
const TIROS_DE_BOT = 40;
const aLaMejor = aCualVanLosBots();

/* ---------- el creador ---------- */

const delCreador = compilar(
  aDatos({
    nombre: 'del creador',
    par: 2,
    piezas: [
      { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, an: 9, la: 12 },
      { i: 2, t: 'salida', x: 0, v: -4, h: 0, g: 0 },
      { i: 3, t: 'hoyo', x: -2, v: 3, h: 0, g: 0, mas: 2 },
      { i: 4, t: 'hoyo', x: 2, v: 3, h: 0, g: 0 }
    ] satisfies Pieza[]
  })
);
if (delCreador.hoyos.map(copa => copa.suma).join() !== '0,2') {
  problemas.push('el creador no guarda lo que suma cada copa');
}

sinProblemas(
  problemas,
  `copas que suman: ${casos} embocadas en las cinco copas, derecho y en espejo, rodando y con Teleport, iguales en las dos pantallas; los bots eligen la del medio ${aLaMejor} de ${TIROS_DE_BOT}`
);
