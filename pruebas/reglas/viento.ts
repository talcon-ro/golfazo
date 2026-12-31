/* Wind es un chorro fino, del ancho de una hélice, que llega hasta el final del mapa: se lleva a las quietas
   que toca, también en la salida, hasta que algo las ataja, y no mueve a las de al lado */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { enChorro, nuevoEntorno, type Entorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { laLleva, simular } from '../../src/fisica/simular';
import { copaCerca } from '../../src/mundo/suelo';
import type { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import type { Aviso, Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { lugarAlAzar } from '../comun/lugares';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

/* ---------- pelotas quietas en el chorro ---------- */

const problemas: string[] = [];
let enElChorro = 0;
let deAfuera = 0;
let corridasPorOtraCosa = 0;
let movidas = 0;
let cayeron = 0;
let segundosRodando = 0;
let laQueMasRodo = 0;

/** Tres pelotas en lugares al azar y una en la salida. Wind sopla derecho hacia la número `caso` */
function soplar(iCancha: number, iHoyo: number, caso: number, nombre: string) {
  const { partida, avisos } = partidaNueva(4, { iCancha, iHoyo, turnos: caso === 3 });
  const [quienSopla] = partida.jugadores;
  repartirPelotas(partida);
  const antes = partida.jugadores.map(jugador => ({ ...jugador.bola.p }));
  partida.turno = partida.config.turnos ? quienSopla : null;
  quienSopla.poderes = ['wind'];
  const dir = (caso * Math.PI) / 2 + 0.35 + iHoyo;
  const elegida = antes[caso];
  const detras = {
    x: elegida.x - Math.cos(dir) * 2,
    y: elegida.y,
    z: elegida.z + Math.sin(dir) * 2
  };
  usarPoder(partida, quienSopla, 0, { dir, p: detras });
  const [chorro] = partida.entorno.rafagas;
  if (!chorro) {
    problemas.push(`${nombre}: no sopla`);
    return;
  }

  const lasToca = antes.map(p => enChorro(chorro, p));
  if (!lasToca[caso]) {
    problemas.push(`${nombre}: no llega a la pelota elegida`);
  }

  // hasta qué segundo rodó cada una
  const rodo = [0, 0, 0, 0];
  for (let t = 0; t < 27; t += FISICA.PASO) {
    partida.paso();
    for (const jugador of partida.jugadores) {
      if (jugador.fase === 'rueda') {
        rodo[jugador.i] = t;
      }
    }
  }

  for (const jugador of partida.jugadores) {
    const { x, z } = antes[jugador.i];
    const seMovio = Math.hypot(jugador.bola.p.x - x, jugador.bola.p.z - z);
    revisarPelota(partida, jugador, {
      avisos,
      laToca: lasToca[jugador.i],
      seMovio,
      rodo: rodo[jugador.i],
      nombre
    });
  }

  revisarQueTermine(partida, nombre);
}
/** Las tres primeras, en cualquier parte. Se acomodan sin nada puesto en la cancha, para que no las corra otra cosa */
function repartirPelotas(partida: Partida) {
  const suEntorno = partida.entorno;
  partida.entorno = nuevoEntorno();
  for (const jugador of partida.jugadores.slice(1)) {
    const lugar = lugarAlAzar(partida.mundo);
    jugador.salio = true;
    Object.assign(jugador.bola.p, { ...lugar, y: lugar.y + MEDIDAS.RADIO_PELOTA });
    acomodar(partida.mundo, jugador.bola);
  }

  partida.entorno = suEntorno;
}

interface LoQuePaso {
  avisos: Aviso[];
  laToca: boolean;
  /** a cuántos metros quedó de donde estaba, y cuántos segundos rodó */
  seMovio: number;
  rodo: number;
  nombre: string;
}
function revisarPelota(
  { mundo, entorno }: Partida,
  jugador: Jugador,
  { avisos, laToca, seMovio, rodo, nombre }: LoQuePaso
) {
  const cayo = avisos.some(aviso => aviso.a === 'caida' && aviso.j === jugador);
  const laMovioOtraCosa = avisos.some(
    aviso => aviso.a === 'empuje' && aviso.j === jugador && (aviso.por === 'aspa' || aviso.por === 'pelota')
  );
  if (laMovioOtraCosa) {
    corridasPorOtraCosa++;
    return;
  }

  if (!laToca) {
    deAfuera++;
    if (seMovio > 0.01 || cayo) {
      problemas.push(`${nombre}: movió una que estaba afuera del chorro`);
    }

    return;
  }

  enElChorro++;
  segundosRodando += rodo;
  laQueMasRodo = Math.max(laQueMasRodo, rodo);
  cayeron += Number(cayo);
  movidas += Number(seMovio > 0.3 || cayo);
  const golpesPosibles = jugador.embocada ? 1 + copaCerca(mundo, jugador.bola.p).suma : 0;
  if (jugador.golpes > golpesPosibles) {
    problemas.push(`${nombre}: le sumó ${jugador.golpes} golpes`);
  }

  if (jugador.fase === 'rueda' && rodo > 26) {
    problemas.push(`${nombre}: sigue rodando a los 27 s`);
  }

  const quedoSinMover =
    jugador.fase === 'apunta' &&
    !jugador.vecesQueLaLlevo &&
    enChorro(entorno.rafagas[0], jugador.bola.p) &&
    laLleva(mundo, jugador.bola, entorno);
  if (quedoSinMover) {
    problemas.push(
      `${nombre}: quedó una sin mover en ${jugador.bola.p.x.toFixed(1)}, ${jugador.bola.p.z.toFixed(1)}`
    );
  }
}
/** A los 30 segundos deja de soplar, y poco después no rueda nadie */
function revisarQueTermine(partida: Partida, nombre: string) {
  const alguienRueda = () => partida.jugadores.some(jugador => jugador.fase === 'rueda');
  correr(partida, 4);
  if (partida.entorno.rafagas.length) {
    problemas.push(`${nombre}: no para de soplar`);
  }

  if (alguienRueda()) {
    correr(partida, 6);
  }

  if (alguienRueda()) {
    problemas.push(`${nombre}: sin viento sigue rodando`);
  }
}

for (const { iCancha, iHoyo, nombre } of HOYOS) {
  for (let caso = 0; caso < 4; caso++) {
    soplar(iCancha, iHoyo, caso, nombre);
  }
}

sinProblemas(
  problemas,
  `Wind: ${enElChorro} pelotas quietas en el chorro en ${HOYOS.length} hoyos, ${movidas} se las llevó el viento y al resto la atajaba algo; ${deAfuera} de afuera, ninguna se movió; ${corridasPorOtraCosa} que movió un aspa, un bloque u otra pelota no cuentan; ${cayeron} cayeron al vacío, sin sumar golpes. Frenan a los ${(segundosRodando / enElChorro).toFixed(1)} s de media, la peor a los ${laQueMasRodo.toFixed(0)}`,
  movidas > enElChorro * 0.75 && deAfuera > enElChorro
);

/* ---------- un tiro con viento de costado ---------- */

function tiroCruzado() {
  const { mundo } = HOYOS[0];
  const { salida, hoyos } = mundo;
  const largo = Math.hypot(hoyos[0].x - salida.x, hoyos[0].z - salida.z);
  const dx = (hoyos[0].x - salida.x) / largo;
  const dz = (hoyos[0].z - salida.z) / largo;
  const tirar = (entorno: Entorno) => simular(mundo, nuevaBola(salida), dx, dz, 0.3, {}, entorno).b.p;
  const sinViento = tirar(nuevoEntorno());
  const seCorre = [1, -1].map(lado => {
    const soplaA = { dx: -dz * lado, dz: dx * lado };
    const conViento = tirar({
      ...nuevoEntorno(),
      rafagas: [{ ...soplaA, fuerza: 6, fin: 99, de: 0 }]
    });
    return (conViento.x - sinViento.x) * soplaA.dx + (conViento.z - sinViento.z) * soplaA.dz;
  });
  const menos = Math.min(...seCorre);
  comprobar(menos > 0.3, `Wind: un tiro corto se corre ${menos.toFixed(2)} hacia donde sopla`);
}

/* ---------- el ancho del aire ---------- */

/** El aire mide lo mismo que la hélice, en los ventiladores y en el poder */
function anchoDelAire() {
  const haciaLaDerecha = { dx: 1, dz: 0, fuerza: 6, fin: 9, de: 0, x: 0, z: 0 };
  const sopla = (x: number, z: number) => enChorro(haciaLaDerecha, { x, y: 0, z });
  const adentro = sopla(0.1, 0) && sopla(80, 1) && sopla(80, -1);
  const afuera = !sopla(5, 1.2) && !sopla(5, -1.2) && !sopla(-0.1, 0);
  const ventiladores = CANCHAS.flatMap(cancha => cancha.hoyos.flatMap(datos => datos.ventiladores ?? []));
  const todosIguales = ventiladores.every(([, , , , ancho]) => ancho === MEDIDAS.ANCHO_VIENTO);
  comprobar(
    adentro && afuera && todosIguales,
    `viento: el chorro mide ${MEDIDAS.ANCHO_VIENTO} de ancho en todos los ventiladores y en Wind, y Wind llega hasta el final`
  );
}

tiroCruzado();
anchoDelAire();
