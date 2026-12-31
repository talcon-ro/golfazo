/* Una pelota quieta donde pasa un aspa o un bloque: siempre la corre, nunca la atraviesa, y si la tira al vacío
   no suma golpe y vuelve donde ya no la alcanza */

import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar, barrido, laEmpujan } from '../../src/fisica/lugares';
import type { Bola } from '../../src/fisica/tipos';
import type { Aspa, Movil, Mundo } from '../../src/mundo/tipos';
import type { Partida } from '../../src/partida/partida';
import type { Aviso, Jugador } from '../../src/partida/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn, hayCamino } from '../comun/lugares';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Segundos que se mira a cada pelota */
const DURA = 9;
const problemas: string[] = [];
let pelotas = 0;
let corridas = 0;
let laQueMasEspero = 0;
let cayeron = 0;
let peorAtravesada = 0;

/** Deja pelotas en catorce lugares alrededor de cada aspa y de cada bloque del hoyo */
function probarHoyo(iCancha: number, iHoyo: number, nombre: string) {
  const nueva = () => partidaNueva(1, { iCancha, iHoyo });
  let { partida, avisos } = nueva();
  const { mundo } = partida;
  for (const lugarNumero of [...mundo.aspas.map(enElAspa), ...mundo.moviles.map(enElBloque)]) {
    for (let k = 0; k < 14; k++) {
      const { x, z } = lugarNumero(k);
      if (!estaLibre(mundo, x, z)) {
        continue;
      }

      // la pelota anterior embocó y terminó el hoyo
      if (partida.estado !== 'juego') {
        ({ partida, avisos } = nueva());
      }

      pelotas++;
      probarPelota(partida, avisos, { x, z, t: k * 1.31, nombre });
    }
  }
}
/** Catorce lugares alrededor del eje, a distintas distancias, hasta donde llegan los brazos */
function enElAspa(aspa: Aspa) {
  const cerca = MEDIDAS.RADIO_EJE + MEDIDAS.RADIO_PELOTA + 0.05;
  const lejos = aspa.largo + MEDIDAS.RADIO_ASPA;
  return (k: number) => {
    const distancia = cerca + (lejos - cerca) * ((k * 0.37) % 1);
    return {
      x: aspa.x + Math.cos(k * 2.4) * distancia,
      z: aspa.z + Math.sin(k * 2.4) * distancia
    };
  };
}
/** Catorce lugares del recorrido de un bloque */
function enElBloque(bloque: Movil) {
  return (k: number) => ({
    x: bloque.x + bloque.recorridoX * Math.cos(k * 2.4),
    z: bloque.z + bloque.recorridoZ * Math.cos(k * 2.4)
  });
}
/** Un lugar donde una pelota puede quedar quieta sin que otra cosa la moleste */
function estaLibre(mundo: Mundo, x: number, z: number): boolean {
  const lugar = apoyoEn(mundo, x, z);
  const lejosDe = (cosas: { x: number; z: number }[], metros: number) =>
    cosas.every(q => Math.hypot(q.x - x, q.z - z) >= metros);
  return (
    !Number.isNaN(lugar.y) &&
    hayCamino(mundo, lugar) &&
    !acomodar(mundo, nuevaBola(lugar)) &&
    lejosDe(mundo.bumpers, MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA) &&
    lejosDe(mundo.hoyos, 1) &&
    lejosDe(mundo.trampolines, 1.2) &&
    lejosDe(mundo.portales, 1)
  );
}

interface Caso {
  x: number;
  z: number;
  /** en qué momento del giro se la deja */
  t: number;
  nombre: string;
}
function probarPelota(partida: Partida, avisos: Aviso[], { x, z, t, nombre }: Caso) {
  const lugar = apoyoEn(partida.mundo, x, z);
  partida.entorno.t = t;
  // la dejamos cuando no hay nada encima
  for (let i = 0; i < 400; i++) {
    const bola = nuevaBola(lugar);
    if (!laEmpujan(partida.mundo, bola, partida.entorno.t) && !atravesada(partida, bola, 0)) {
      break;
    }

    partida.entorno.t += 0.05;
  }

  const jugador = partida.jugadores[0];
  Object.assign(jugador, {
    bola: nuevaBola(lugar),
    salio: true,
    reloj: 1e6,
    golpes: 2,
    fase: 'apunta',
    empujado: false
  });
  avisos.length = 0;
  const donde = `${nombre} (${x.toFixed(1)}, ${(-z).toFixed(1)})`;
  const { empujon, atravesadaPor, cayo } = mirarla(partida, jugador, avisos, nombre);
  if (empujon >= 0) {
    corridas++;
    laQueMasEspero = Math.max(laQueMasEspero, empujon);
  } else {
    problemas.push(`${donde}: no la corrió`);
  }

  if (cayo) {
    cayeron++;
  }

  peorAtravesada = Math.max(peorAtravesada, atravesadaPor);
  if (atravesadaPor > 0.12) {
    problemas.push(`${donde}: el brazo le pasó por adentro ${atravesadaPor.toFixed(2)} s`);
  }
}
/** Deja correr la partida y anota qué le pasó: cuándo la empujaron (-1: nunca) y cuánto tiempo tuvo un brazo adentro */
function mirarla(partida: Partida, jugador: Jugador, avisos: Aviso[], nombre: string) {
  let empujon = -1;
  let seguido = 0;
  let atravesadaPor = 0;
  let cae = false;
  let vuelve = false;
  let t = 0;
  for (; t < DURA && !jugador.embocada; t += FISICA.PASO) {
    partida.paso();
    const nuevos = avisos.splice(0);
    if (empujon < 0 && nuevos.some(aviso => aviso.a === 'empuje' && aviso.por === 'aspa')) {
      empujon = t;
    }

    if (nuevos.some(aviso => aviso.a === 'caida')) {
      cae = true;
      if (jugador.golpes > 2) {
        problemas.push(`${nombre}: sumó golpe`);
      }
    }

    if (nuevos.some(aviso => aviso.a === 'vuelve')) {
      vuelve = true;
      const { p: lugar, r } = jugador.bola;
      if (barrido(partida.mundo, lugar.x, lugar.z, lugar.y - r)) {
        problemas.push(`${nombre}: vuelve donde la alcanza`);
      }
    }

    if (jugador.fase !== 'cae' && jugador.fase !== 'listo') {
      seguido = atravesada(partida, jugador.bola, 0.09) ? seguido + FISICA.PASO : 0;
      atravesadaPor = Math.max(atravesadaPor, seguido);
    }
  }

  // si se cayó recién al final, no hubo tiempo de verla volver
  return { empujon, atravesadaPor, cayo: cae && (vuelve || t <= DURA - 1.5) };
}
/** ¿Algún brazo le está pasando por adentro? tolera: cuánto se perdona, en metros */
function atravesada({ mundo, entorno }: Partida, bola: Bola, tolera: number): boolean {
  return mundo.aspas.some(aspa => {
    const dx = bola.p.x - aspa.x;
    const dz = bola.p.z - aspa.z;
    if (Math.abs(bola.p.y - aspa.y - MEDIDAS.ALTO_ASPA) > 0.3) {
      return false;
    }

    return Array.from({ length: aspa.brazos }).some((_, i) => {
      const angulo = aspa.fase + aspa.velocidad * entorno.t + (i * Math.PI * 2) / aspa.brazos;
      const [ux, uz] = [Math.cos(angulo), -Math.sin(angulo)];
      const alcance = Math.max(0, Math.min(aspa.largo, dx * ux + dz * uz));
      return Math.hypot(dx - ux * alcance, dz - uz * alcance) < MEDIDAS.RADIO_ASPA + bola.r - tolera;
    });
  });
}

for (const { iCancha, iHoyo, nombre } of HOYOS) {
  probarHoyo(iCancha, iHoyo, nombre);
}

sinProblemas(
  problemas,
  `aspas: ${pelotas} pelotas quietas en el camino de aspas y bloques, ${corridas} corridas (la que más esperó, ${laQueMasEspero.toFixed(1)} s) y ${cayeron} al vacío sin sumar golpe; un brazo encima de la pelota, ${peorAtravesada.toFixed(3)} s como mucho`,
  corridas === pelotas
);
