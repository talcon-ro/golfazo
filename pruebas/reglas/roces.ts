/* Las pelotas no se enciman: la quieta le hace lugar a la que llega, sin que nadie pierda nada por eso */

import type { V3 } from '../../src/comun/tipos';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar, barrido, enRampa, enUnMecanismo } from '../../src/fisica/lugares';
import { laLleva } from '../../src/fisica/simular';
import { suelo } from '../../src/mundo/suelo';
import type { Partida } from '../../src/partida/partida';
import type { Aviso, Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn, puntoAlAzar } from '../comun/lugares';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Se tocan sin encimarse. Se perdona un centímetro */
const JUNTAS = MEDIDAS.RADIO_PELOTA * 2 - 0.01;
const distancia = ({ bola: { p: a } }: Jugador, { bola: { p: b } }: Jugador) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const cuantos = (avisos: Aviso[], clase: Aviso['a']) => avisos.filter(({ a }) => a === clase).length;

/** ¿Ahí una pelota se queda quieta y no la molesta nada más que la otra? y: cerca de qué altura */
function esQuieto({ mundo, entorno }: Partida, x: number, z: number, y = Infinity) {
  const apoyo = { x, y: suelo(mundo, x, z), z };
  const bola = nuevaBola(apoyo);
  const lejosDe = (cosas: { x: number; z: number }[], metros: number) =>
    cosas.every(cosa => Math.hypot(cosa.x - x, cosa.z - z) > metros);
  return (
    (y === Infinity || Math.abs(bola.p.y - y) < 0.05) &&
    lejosDe(mundo.hoyos, 0.6) &&
    lejosDe(mundo.bumpers, 0.8) &&
    !enRampa(mundo, apoyo) &&
    !enUnMecanismo(mundo, x, z) &&
    !barrido(mundo, x, z, apoyo.y) &&
    !acomodar(mundo, bola) &&
    !laLleva(mundo, bola, entorno)
  );
}
function lugarQuieto(partida: Partida): V3 | undefined {
  for (let intento = 0; intento < 300; intento++) {
    const { x, z } = puntoAlAzar(partida.mundo);
    if (esQuieto(partida, x, z)) {
      return apoyoEn(partida.mundo, x, z);
    }
  }
}
/** Deja su pelota ahí, como si ya hubiera jugado */
function dejarEn(jugador: Jugador, apoyo: V3) {
  jugador.bola = nuevaBola(apoyo, jugador.i);
  jugador.salio = true;
  jugador.reloj = 1e6;
}

/** En cada hoyo, varias quietas en el mismo lugar y un tiro que les pasa por encima */
const problemas: string[] = [];
let grupos = 0;
let encimadas = 0;
let masLejos = 0;
for (const { iCancha, iHoyo, nombre } of HOYOS) {
  for (let caso = 0; caso < 4; caso++) {
    const { partida, avisos } = partidaNueva(4, { iCancha, iHoyo });
    const apoyo = lugarQuieto(partida);
    if (!apoyo) {
      continue;
    }

    grupos++;
    const angulo = Math.random() * 6.3;
    partida.jugadores.forEach((jugador, i) => {
      const x = apoyo.x + Math.cos(angulo) * 0.1 * i;
      const z = apoyo.z + Math.sin(angulo) * 0.1 * i;
      const entra = esQuieto(partida, x, z, apoyo.y + MEDIDAS.RADIO_PELOTA);
      dejarEn(jugador, entra ? apoyoEn(partida.mundo, x, z) : apoyo);
    });
    const antes = partida.jugadores.map(({ bola: { p } }) => ({ ...p }));
    correr(partida, 5);

    partida.jugadores.forEach(({ bola: { p }, golpes, fase }, i) => {
      masLejos = Math.max(masLejos, Math.hypot(p.x - antes[i].x, p.z - antes[i].z));
      if (golpes || fase !== 'apunta') {
        problemas.push(`${nombre}: J${i} terminó con ${golpes} golpes, ${fase}`);
      }
    });
    for (const clase of ['caida', 'embocada'] as const) {
      if (cuantos(avisos, clase)) {
        problemas.push(`${nombre}: al separarse hubo ${clase}`);
      }
    }

    const hayEncimadas = partida.jugadores.some(uno =>
      partida.jugadores.some(otro => otro.i > uno.i && distancia(uno, otro) < JUNTAS)
    );
    encimadas += hayEncimadas ? 1 : 0;
  }
}
sinProblemas(
  problemas,
  `cuatro pelotas en el mismo lugar, ${grupos} veces: se separan sin golpes, sin caerse y sin embocar`
);
comprobar(encimadas <= grupos * 0.03, `quedaron encimadas ${encimadas} de ${grupos}`);
comprobar(masLejos < 2, `la que más se corrió, ${masLejos.toFixed(2)} m`);

/* ---------- un tiro que pasa por donde hay una quieta ---------- */

/** Tira y anota el camino. La quieta, si hay, se pone en `estorba` */
function tirar(hoyo: { iCancha: number; iHoyo: number }, angulo: number, fuerza: number, estorba?: V3) {
  const { partida, avisos } = partidaNueva(estorba ? 2 : 1, hoyo);
  const [tira, quieta] = partida.jugadores;
  if (estorba) {
    dejarEn(quieta, estorba);
  }

  tira.reloj = 1e6;
  partida.disparar(tira, angulo, fuerza);
  const camino: { p: V3; rapidez: number }[] = [];
  let muyEncimadas = 0;
  while (tira.fase === 'rueda' && camino.length < 20 / FISICA.PASO) {
    partida.paso();
    const { p, v } = tira.bola;
    camino.push({ p: { ...p }, rapidez: Math.hypot(v.x, v.y, v.z) });
    muyEncimadas += estorba && distancia(tira, quieta) < JUNTAS / 2 ? FISICA.PASO : 0;
  }

  return { partida, avisos, tira, quieta, camino, muyEncimadas };
}

const distintos: string[] = [];
const perjudicadas: string[] = [];
let choques = 0;
let muchoEncimadas = 0;
const corridas: number[] = [];
for (const hoyo of HOYOS) {
  for (let caso = 0; caso < 6; caso++) {
    const angulo = Math.random() * 6.3;
    const fuerza = 0.15 + Math.random() * 0.85;
    const solo = tirar(hoyo, angulo, fuerza);
    const dondePasa = solo.camino.filter(
      ({ p, rapidez }) =>
        rapidez > 1 &&
        esQuieto(solo.partida, p.x, p.z, p.y) &&
        Math.hypot(p.x - solo.camino[0].p.x, p.z - solo.camino[0].p.z) > 0.6
    );
    if (!dondePasa.length) {
      continue;
    }

    const { p } = dondePasa[(Math.random() * dondePasa.length) | 0];
    const conOtra = tirar(hoyo, angulo, fuerza, apoyoEn(solo.partida.mundo, p.x, p.z));
    correr(conOtra.partida, 3);
    choques++;
    muchoEncimadas += Number(conOtra.muyEncimadas > 0.25);
    // el último paso no cuenta: ahí ya frenó, y si quedó encima de la otra se están separando
    const seSepara = solo.camino.slice(0, -1).findIndex(({ p: a }, i) => {
      const b = conOtra.camino[i]?.p;
      return !b || a.x !== b.x || a.y !== b.y || a.z !== b.z;
    });
    if (seSepara >= 0 || solo.tira.embocada !== conOtra.tira.embocada) {
      distintos.push(hoyo.nombre);
    }

    const { quieta, avisos } = conOtra;
    corridas.push(Math.hypot(quieta.bola.p.x - p.x, quieta.bola.p.z - p.z));
    const leFueMal = avisos.some(
      aviso => (aviso.a === 'caida' || aviso.a === 'embocada') && aviso.j === quieta
    );
    if (quieta.golpes || leFueMal || quieta.fase !== 'apunta') {
      perjudicadas.push(`${hoyo.nombre} ${quieta.fase}`);
    }
  }
}
sinProblemas(distintos, `${choques} tiros que pasan por una quieta: salen idénticos a si no hubiera nadie`);
sinProblemas(perjudicadas, 'la quieta se corre sin sumar golpes, sin caerse y sin embocar');
corridas.sort((a, b) => a - b);
const comun = corridas[corridas.length >> 1];
const casiTodas = corridas[(corridas.length * 0.95) | 0];
comprobar(
  comun < 0.6 && casiTodas < 1,
  `es leve: se corre ${comun.toFixed(2)} m, y 95 de cada 100 veces menos de ${casiTodas.toFixed(2)} m`
);
comprobar(
  muchoEncimadas <= choques * 0.01,
  `van muy encimadas más de un cuarto de segundo ${muchoEncimadas} veces de ${choques}`
);

/* ---------- casos sueltos ---------- */

function laQueNoSalioNoSeMueve() {
  const { partida } = partidaNueva(3);
  const antes = partida.jugadores.map(({ bola: { p } }) => ({ ...p }));
  partida.disparar(partida.jugadores[0], 0, 0.5);
  correr(partida, 2);
  const sinMoverse = partida.jugadores
    .slice(1)
    .every(({ bola: { p } }, i) => p.x === antes[i + 1].x && p.z === antes[i + 1].z);
  comprobar(sinMoverse, 'en la salida todas comparten el lugar: nadie corre a nadie hasta el primer tiro');
}

function sePuedeTirarIgual() {
  const { partida, avisos } = partidaNueva(2);
  const [uno, otro] = partida.jugadores;
  const { x, z } = partida.mundo.salida;
  dejarEn(uno, apoyoEn(partida.mundo, x + 1, z));
  dejarEn(otro, apoyoEn(partida.mundo, x + 1.1, z));
  correr(partida, 0.05);
  const laCorrian = otro.fase === 'rueda' && otro.empujado;
  partida.disparar(otro, 0, 0.4);
  comprobar(
    laCorrian && otro.golpes === 1 && !otro.empujado && cuantos(avisos, 'golpe') === 1,
    'mientras la corren, su dueño puede tirar igual'
  );
}

/** La de otro equipo llega de a saltos, varias veces por segundo: igual corre a la que tiene en el camino */
function laQueLlegaPorLaRed() {
  const { partida } = partidaNueva(2);
  const [mia, ajena] = partida.jugadores;
  const { x, z } = partida.mundo.salida;
  const apoyo = apoyoEn(partida.mundo, x + 1.5, z);
  dejarEn(mia, apoyo);
  dejarEn(ajena, partida.mundo.salida);
  Object.assign(ajena, { tipo: 'remoto', fase: 'rueda' });
  const RAPIDEZ = 9;
  const ENTRE_MENSAJES = 0.06;
  for (let t = 0; t < 0.4; t += ENTRE_MENSAJES) {
    ajena.bola.p.x = x + 0.2 + RAPIDEZ * t;
    ajena.bola.v.x = RAPIDEZ;
    correr(partida, ENTRE_MENSAJES);
  }

  correr(partida, 2);
  const seCorrio = Math.hypot(mia.bola.p.x - apoyo.x, mia.bola.p.z - apoyo.z);
  comprobar(
    seCorrio > 0.15 && seCorrio < 1 && mia.fase === 'apunta',
    `una de otro equipo la corre ${seCorrio.toFixed(2)} m`
  );
}

/** Pegada a una pared con Sticky Walls, y otra que le pasa rozando: la corre, pero no en cada paso */
function sinRepetirse() {
  const masRoces = HOYOS.map(({ iCancha, iHoyo }) => {
    let mas = 0;
    for (let caso = 0; caso < 6; caso++) {
      const { partida, avisos } = partidaNueva(4, { iCancha, iHoyo });
      partida.entorno.moco = true;
      const lugar = lugarQuieto(partida);
      if (lugar) {
        partida.jugadores.forEach(jugador => dejarEn(jugador, lugar));
        partida.jugadores.slice(0, 2).forEach(jugador => {
          partida.disparar(jugador, Math.random() * 6.3, 0.2 + Math.random() * 0.5);
        });
        correr(partida, 4);
        mas = Math.max(mas, cuantos(avisos, 'empuje') / partida.jugadores.length);
      }
    }

    return mas;
  });
  const mas = Math.max(...masRoces);
  comprobar(
    mas <= 6,
    `con Sticky Walls tampoco se repite: como mucho ${mas.toFixed(1)} roces por pelota en 4 s`
  );
}

laQueNoSalioNoSeMueve();
sinRepetirse();
sePuedeTirarIgual();
laQueLlegaPorLaRed();
