/* Una XL trabada en la boca tapa el hoyo: nadie entra hasta que se achica y cae */

import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { SEGUNDOS_TRABADA } from '../../src/configuracion/reglas';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar, barrido } from '../../src/fisica/lugares';
import { copaCerca } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { recibirAviso } from '../../src/partida/enRed';
import { motivoNoLugar } from '../../src/partida/lugares';
import type { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import type { Efectos, Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { partidaDeEquipo } from '../comun/enLinea';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn } from '../comun/lugares';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Deja una XL trabada en la boca del primer hoyo, como si recién hubiera llegado */
function tapar({ hoyos: [hoyo] }: Mundo, jugador: Jugador) {
  const r = MEDIDAS.RADIO_SUPER_SIZE;
  jugador.bola = nuevaBola(hoyo, jugador.i);
  jugador.bola.r = r;
  jugador.bola.p.y = hoyo.y + Math.sqrt(r * r - MEDIDAS.RADIO_HOYO * MEDIDAS.RADIO_HOYO);
  Object.assign(jugador, {
    salio: true,
    golpes: 1,
    fase: 'rueda',
    esteTiro: { super: true },
    quedaTrabada: SEGUNDOS_TRABADA
  });
}

/** Un lugar a `metros` de la copa, para ese lado y con piso parejo hasta ella. undefined: ahí no se puede */
function lugarParaTirar(mundo: Mundo, angulo: number, metros: number) {
  const [hoyo] = mundo.hoyos;
  const lugar = apoyoEn(mundo, hoyo.x - Math.cos(angulo) * metros, hoyo.z + Math.sin(angulo) * metros);
  const sirve =
    Math.abs(lugar.y - hoyo.y) < 0.05 &&
    !barrido(mundo, lugar.x, lugar.z, lugar.y) &&
    !acomodar(mundo, nuevaBola(lugar));
  return sirve ? lugar : undefined;
}

/** El mismo tiro al hoyo, tapado o libre. Devuelve si entró mientras la XL seguía ahí */
function tirarAlHoyo(
  { iCancha, iHoyo }: { iCancha: number; iHoyo: number },
  { angulo, metros, fuerza, efectos }: { angulo: number; metros: number; fuerza: number; efectos: Efectos },
  tapado: boolean
) {
  const { partida } = partidaNueva(2, { iCancha, iHoyo });
  const { mundo } = partida;
  const [xl, tira] = partida.jugadores;
  const lugar = lugarParaTirar(mundo, angulo, metros);
  if (!lugar) {
    return;
  }

  for (const jugador of partida.jugadores) {
    jugador.reloj = 1e6;
  }

  if (tapado) {
    tapar(mundo, xl);
  }

  tira.bola = nuevaBola(lugar, tira.i);
  tira.salio = true;
  tira.proximoTiro = efectos;
  partida.disparar(tira, angulo, fuerza);
  correr(partida, SEGUNDOS_TRABADA - 0.1);
  const [hoyo] = mundo.hoyos;
  // en la cascada hay varias copas: en las otras sí se puede
  const entro = tira.embocada && copaCerca(mundo, tira.bola.p) === hoyo;
  const seMovio = tapado && Math.hypot(xl.bola.p.x - hoyo.x, xl.bola.p.z - hoyo.z) > 0.01;
  correr(partida, 1);
  return { entro, seMovio, cayoLaXL: xl.embocada, golpes: xl.golpes };
}

const EFECTOS: [nombre: string, efectos: Efectos][] = [
  ['rodando', {}],
  ['con Chip Shot', { chip: true }],
  ['con Ball Magnet', { magnet: true }],
  ['con Ghost Ball', { ghost: true }],
  ['con Fun Size', { fun: true }]
];
for (const [nombre, efectos] of EFECTOS) {
  const problemas: string[] = [];
  let tiros = 0;
  let entrabanLibre = 0;
  for (const hoyo of HOYOS) {
    for (let caso = 0; caso < 5; caso++) {
      const tiro = {
        angulo: Math.random() * 6.3,
        metros: 1 + Math.random() * 2,
        fuerza: 0.12 + Math.random() * 0.35,
        efectos
      };
      const tapado = tirarAlHoyo(hoyo, { ...tiro, efectos: { ...efectos } }, true);
      const libre = tapado && tirarAlHoyo(hoyo, { ...tiro, efectos: { ...efectos } }, false);
      if (!tapado || !libre) {
        continue;
      }

      tiros++;
      entrabanLibre += Number(libre.entro);
      if (tapado.entro) {
        problemas.push(`${hoyo.nombre}: entró con el hoyo tapado`);
      }

      if (tapado.seMovio || !tapado.cayoLaXL) {
        problemas.push(`${hoyo.nombre}: la XL no terminó bien`);
      }
    }
  }
  sinProblemas(
    problemas,
    `hoyo tapado, ${nombre}: ${tiros} tiros y ninguno entra (${entrabanLibre} entraban si estaba libre)`,
    entrabanLibre > 20
  );
}

/* ---------- jugando de verdad ---------- */

/** Una partida donde uno usa Super Size, la rival tira al hoyo y él tira en cualquier momento. En línea, cada uno en su
    equipo */
function armarPartidas(enLinea: boolean, hoyo: { iCancha: number; iHoyo: number }) {
  if (!enLinea) {
    const { partida } = partidaNueva(2, hoyo);
    return { mia: partida, suya: partida };
  }

  let conectados = false;
  const mia: Partida = partidaDeEquipo(0, 2, hoyo, aviso => conectados && recibirAviso(suya, aviso));
  const suya: Partida = partidaDeEquipo(1, 2, hoyo, aviso => conectados && recibirAviso(mia, aviso));
  conectados = true;
  return { mia, suya };
}
/** Cada tantos pasos, el equipo de la rival cuenta dónde va su pelota */
const PASOS_ENTRE_NOTICIAS = 14;
const alHoyo = ({ mundo: { hoyos } }: Partida, { bola: { p } }: Jugador) =>
  Math.hypot(p.x - hoyos[0].x, p.z - hoyos[0].z);

/** Devuelve a cuántos metros de la copa estaba la XL cuando la otra pasó el borde para entrar. undefined: no entró, o
    entró cuando ya no había ninguna XL */
function llegarDeVerdad(enLinea: boolean, hoyo: { iCancha: number; iHoyo: number }) {
  const { mia, suya } = armarPartidas(enLinea, hoyo);
  const angulo = Math.random() * 6.3;
  const suAngulo = angulo + 1 + Math.random() * 4;
  const miLugar = lugarParaTirar(mia.mundo, angulo, 1.6);
  const suLugar = lugarParaTirar(mia.mundo, suAngulo, 1.8);
  if (!miLugar || !suLugar) {
    return { sirvio: false };
  }

  for (const jugador of new Set([...mia.jugadores, ...suya.jugadores])) {
    Object.assign(jugador, {
      bola: nuevaBola(jugador.i ? suLugar : miLugar, jugador.i),
      salio: true,
      reloj: 1e6
    });
  }

  const [yo, comoLaVeo] = mia.jugadores;
  const rival = suya.jugadores[1];
  yo.poderes = ['super'];
  usarPoder(mia, yo, 0);
  suya.disparar(rival, suAngulo, 0.24);
  const cuando = Math.random() * 2.6;
  let distanciaDeLaXL: number | undefined;
  let estabaEnLaBoca = false;
  for (let paso = 0; paso < 5 / FISICA.PASO && !yo.embocada; paso++) {
    new Set([mia, suya]).forEach(partida => partida.paso());
    if (enLinea && paso % PASOS_ENTRE_NOTICIAS === 0 && rival.fase === 'rueda') {
      Object.assign(comoLaVeo.bola, { p: { ...rival.bola.p }, v: { ...rival.bola.v } });
    }

    if (!yo.golpes && paso * FISICA.PASO > cuando && mia.puede(yo)) {
      const { x, z } = yo.bola.p;
      const [copa] = mia.mundo.hoyos;
      mia.disparar(yo, -Math.atan2(copa.z - z, copa.x - x), 0.2 + Math.random() * 0.15);
    }

    const enLaBoca = yo.golpes > 0 && alHoyo(mia, yo) < MEDIDAS.RADIO_HOYO;
    if (enLaBoca && !estabaEnLaBoca) {
      const esXL = comoLaVeo.bola.r > MEDIDAS.RADIO_HOYO && !comoLaVeo.embocada;
      distanciaDeLaXL = esXL ? alHoyo(mia, comoLaVeo) : undefined;
    }

    estabaEnLaBoca = enLaBoca;
  }

  return { sirvio: true, entro: yo.embocada, distanciaDeLaXL };
}

for (const enLinea of [false, true]) {
  let tiros = 0;
  let entraron = 0;
  const problemas: string[] = [];
  for (const hoyo of HOYOS.filter(({ mundo }) => mundo.hoyos.length === 1)) {
    for (let caso = 0; caso < 6; caso++) {
      const { sirvio, entro, distanciaDeLaXL } = llegarDeVerdad(enLinea, hoyo);
      tiros += Number(sirvio);
      entraron += Number(!!entro);
      // si la XL recién venía llegando, la otra pudo entrar antes por el lado libre
      if (entro && distanciaDeLaXL !== undefined && distanciaDeLaXL < MEDIDAS.RADIO_HOYO) {
        problemas.push(`${hoyo.nombre}: entró con la XL a ${distanciaDeLaXL.toFixed(2)} de la copa`);
      }
    }
  }

  sinProblemas(
    problemas,
    `Super Size de verdad${enLinea ? ', en línea' : ''}: ${tiros} tiros en cualquier momento, ninguno pasa a través de la XL desde que llega al hoyo (${entraron} entraron antes o después)`,
    entraron > 20
  );
}

/* ---------- casos sueltos ---------- */

/** Apenas cae la XL, el mismo tiro entra */
function despuesSeEntra() {
  const { partida } = partidaNueva(2);
  const [xl, tira] = partida.jugadores;
  const angulos = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);
  const angulo = angulos.find(a => lugarParaTirar(partida.mundo, a, 1.6)) ?? 0;
  tapar(partida.mundo, xl);
  tira.bola = nuevaBola(lugarParaTirar(partida.mundo, angulo, 1.6)!, tira.i);
  tira.salio = true;
  correr(partida, SEGUNDOS_TRABADA + 0.6);
  partida.disparar(tira, angulo, 0.22);
  correr(partida, 1.5);
  comprobar(
    xl.embocada && tira.embocada && tira.golpes === 1,
    'cuando la XL se achica y cae, el hoyo queda libre'
  );
}

function niConTeleport() {
  const { partida } = partidaNueva(2);
  const [xl, otro] = partida.jugadores;
  const [hoyo] = partida.mundo.hoyos;
  otro.bola = nuevaBola(apoyoEn(partida.mundo, hoyo.x - 1.5, hoyo.z), otro.i);
  otro.salio = true;
  const libre = motivoNoLugar(partida, otro, 'teleport', hoyo.x, hoyo.z);
  tapar(partida.mundo, xl);
  partida.paso();
  const tapado = motivoNoLugar(partida, otro, 'teleport', hoyo.x, hoyo.z);
  comprobar(!libre && !!tapado, `Teleport tampoco entra: "${tapado}"`);
}

/** La que esperaba en el borde del hoyo le hace lugar */
function laDelBordeSeCorre() {
  const problemas: string[] = [];
  let casos = 0;
  let sinLugar = 0;
  for (const { iCancha, iHoyo, nombre } of HOYOS) {
    const { partida } = partidaNueva(2, { iCancha, iHoyo });
    const [xl, quieta] = partida.jugadores;
    const lugar = lugarParaTirar(partida.mundo, Math.random() * 6.3, 0.66);
    if (!lugar) {
      continue;
    }

    casos++;
    quieta.bola = nuevaBola(lugar, quieta.i);
    quieta.salio = true;
    tapar(partida.mundo, xl);
    correr(partida, 1.5);
    const { p: a } = quieta.bola;
    const { p: b, r } = xl.bola;
    const separadas = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) - r - quieta.bola.r;
    // con viento o con otra copa al lado no hay adónde correrla: espera ahí
    sinLugar += Number(separadas < -0.02);
    if (quieta.golpes || quieta.fase !== 'apunta') {
      problemas.push(`${nombre} ${quieta.fase}`);
    }
  }

  sinProblemas(
    problemas,
    `${casos} quietas en el borde: ${casos - sinLugar} le hacen lugar a la XL, y ninguna se cae ni entra`,
    sinLugar <= casos * 0.08
  );
}

despuesSeEntra();
niConTeleport();
laDelBordeSeCorre();
