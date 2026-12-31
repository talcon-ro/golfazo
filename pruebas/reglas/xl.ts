/* Super Size: no entra en el hoyo. Se traba en la boca, espera a que se le vaya el efecto, se achica y recién
   ahí cae y cuenta, sin sumar golpes */

import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { SEGUNDOS_TRABADA } from '../../src/configuracion/reglas';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { simular } from '../../src/fisica/simular';
import { copaCerca } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { recibirAviso } from '../../src/partida/enRed';
import { ajustarTamano } from '../../src/partida/movimiento';
import type { Partida } from '../../src/partida/partida';
import type { Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { partidaDeEquipo } from '../comun/enLinea';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn, hayCamino } from '../comun/lugares';
import { pelotaXL } from '../comun/pelotas';
import { partidaNueva } from '../comun/partida';
import { enPlena } from '../comun/rampas';
import '../comun/azar';

/** Tiros que se quieren ver trabados en cada hoyo, y desde cuántos lugares se prueba */
const TRABADAS_POR_HOYO = 3;
const INTENTOS = 24;

/* ---------- trabada en la boca ---------- */

/** Un lugar alrededor de la copa, a uno o dos pasos, desde donde se la puede empujar derecho. null: ahí no se puede */
function lugarCercaDeLaCopa(mundo: Mundo, intento: number) {
  const [copa] = mundo.hoyos;
  const angulo = intento * 2.4;
  const distancia = 1.3 + (intento % 3) * 0.4;
  const lugar = apoyoEn(mundo, copa.x + Math.cos(angulo) * distancia, copa.z + Math.sin(angulo) * distancia);
  const desnivel = enPlena(mundo, lugar.x, lugar.z) ? 0.5 : 0.1;
  const sirve =
    Math.abs(lugar.y - copa.y) <= desnivel &&
    copaCerca(mundo, lugar) === copa &&
    hayCamino(mundo, lugar) &&
    !acomodar(mundo, nuevaBola(lugar));
  return sirve ? lugar : null;
}
/** ¿Está justo arriba de la copa y sin meterse? */
function estaApoyadaEnLaBoca({ mundo }: Partida, { bola }: Jugador): boolean {
  const copa = copaCerca(mundo, bola.p);
  const alCostado = Math.hypot(bola.p.x - copa.x, bola.p.z - copa.z);
  return bola.r > MEDIDAS.RADIO_HOYO && alCostado <= 0.3 && bola.p.y - copa.y >= 0.1;
}

/** Un toque despacito hacia la copa. Devuelve cuántos segundos estuvo trabada (null: no llegó) y lo que haya salido mal */
function empujarHaciaLaCopa(iCancha: number, iHoyo: number, intento: number) {
  const { partida, avisos } = partidaNueva(1, { iCancha, iHoyo });
  const { mundo } = partida;
  const [j] = partida.jugadores;
  const [copa] = mundo.hoyos;
  const problemas: string[] = [];
  const lugar = lugarCercaDeLaCopa(mundo, intento);
  if (!lugar) {
    return { trabada: null, problemas };
  }

  partida.entorno.t = intento * 1.7;
  Object.assign(j, { bola: nuevaBola(lugar), salio: true, reloj: 1e6, golpes: 2 });
  j.proximoTiro.super = true;
  ajustarTamano(partida, j);
  if (j.bola.r <= MEDIDAS.RADIO_HOYO) {
    problemas.push('no creció');
  }

  partida.disparar(j, Math.atan2(-(copa.z - j.bola.p.z), copa.x - j.bola.p.x), 0.26);
  let seTrabo: number | null = null;
  let trabada: number | null = null;
  for (let t = 0; t < 9 && j.fase !== 'listo' && j.fase !== 'apunta'; t += FISICA.PASO) {
    partida.paso();
    for (const { a } of avisos.splice(0)) {
      if (a === 'trabada') {
        if (seTrabo !== null) {
          problemas.push('se trabó dos veces');
        }

        if (!estaApoyadaEnLaBoca(partida, j)) {
          problemas.push('mal apoyada');
        }

        seTrabo = t;
      }

      if (a === 'embocada') {
        if (seTrabo === null) {
          problemas.push('entró siendo XL');
        } else {
          trabada = t - seTrabo;
        }

        if (j.bola.r !== MEDIDAS.RADIO_PELOTA) {
          problemas.push('cayó sin achicarse');
        }
      }
    }
  }

  if (seTrabo === null) {
    return { trabada: null, problemas };
  }

  // dos que ya tenía, el del tiro y lo que sume la copa
  if (j.fase !== 'listo' || !j.embocada || j.golpes !== 3 + copaCerca(mundo, j.bola.p).suma) {
    problemas.push(`${j.fase} con ${j.golpes} golpes`);
  }

  return { trabada, problemas };
}

function trabadaEnLaBoca() {
  const problemas: string[] = [];
  const nuncaSeTrabo: string[] = [];
  const segundos: number[] = [];
  for (const { iCancha, iHoyo, nombre } of HOYOS) {
    let aca = 0;
    for (let intento = 0; intento < INTENTOS && aca < TRABADAS_POR_HOYO; intento++) {
      const tiro = empujarHaciaLaCopa(iCancha, iHoyo, intento);
      problemas.push(...tiro.problemas.map(q => `${nombre}: ${q}`));
      if (tiro.trabada !== null) {
        segundos.push(tiro.trabada);
        aca++;
      }
    }

    if (!aca) {
      nuncaSeTrabo.push(nombre);
    }
  }

  const menos = Math.min(...segundos);
  const mas = Math.max(...segundos);
  const texto = `Super Size: ${segundos.length} pelotas trabadas en la boca de los ${HOYOS.length} hoyos; todas caen entre ${menos.toFixed(2)} y ${mas.toFixed(2)} s después, sin sumar golpes`;
  sinProblemas(
    [...problemas, ...nuncaSeTrabo.map(nombre => `${nombre}: en ningún tiro se trabó`)],
    texto,
    menos >= SEGUNDOS_TRABADA - 0.01 && mas < SEGUNDOS_TRABADA + 0.3
  );
}

/* ---------- tirada a cualquier lado ---------- */

/** Ni se trepa a las paredes ni termina en un lugar imposible. A fondo en las lomas de Neón puede volar, como cualquier pelota */
function aCualquierLado() {
  let tiros = 0;
  let sinTerminar = 0;
  const saltaron: string[] = [];
  for (const { nombre, mundo } of HOYOS) {
    const cerrado = !mundo.falsos.length && mundo.costados.every(costado => costado.pared);
    for (let i = 0; i < 40; i++) {
      const angulo = Math.random() * 6.283;
      const fuerza = 0.3 + Math.random() * 0.7;
      const entorno = nuevoEntorno(Math.random() * 30);
      const tiro = simular(
        mundo,
        pelotaXL(mundo.salida),
        Math.cos(angulo),
        Math.sin(angulo),
        fuerza,
        {},
        entorno
      );
      const { x, y, z } = tiro.b.p;
      tiros++;
      if (!Number.isFinite(x + y + z) || tiro.fin === 'rueda') {
        sinTerminar++;
      }

      if (tiro.fin === 'caida' && cerrado) {
        saltaron.push(nombre);
      }
    }
  }

  const donde = saltaron.length ? ` (${saltaron.join(', ')})` : '';
  comprobar(
    !sinTerminar && saltaron.length <= tiros * 0.003,
    `Super Size: ${tiros} tiros a cualquier lado, ${sinTerminar} sin terminar y ${saltaron.length} por arriba de una pared${donde}`
  );
}

/* ---------- en línea ---------- */

/** Las demás pantallas también la ven trabarse, achicarse y caer */
function enLinea() {
  const vistos: string[] = [];
  const otra = partidaDeEquipo(1, 2, {}, () => {});
  const mia = partidaDeEquipo(0, 2, {}, aviso => {
    vistos.push(aviso.a);
    recibirAviso(otra, aviso);
  });
  const [j] = mia.jugadores;
  const [remota] = otra.jugadores;
  const [copa] = mia.mundo.hoyos;
  Object.assign(j, {
    bola: nuevaBola({ x: copa.x, y: copa.y, z: copa.z + 1.5 }),
    salio: true,
    reloj: 1e6
  });
  j.proximoTiro.super = true;
  ajustarTamano(mia, j);
  mia.disparar(j, Math.PI / 2, 0.24);
  let laVioTrabada = false;
  for (let t = 0; t < 9 && j.fase !== 'listo'; t += FISICA.PASO) {
    mia.paso();
    otra.paso();
    laVioTrabada ||= remota.quedaTrabada > 0 && !!remota.esteTiro.super;
  }

  const enOrden = ['trabada', 'suelta', 'embocada'].map(a => vistos.indexOf(a));
  const loVioIgual =
    remota.fase === 'listo' &&
    remota.embocada &&
    remota.bola.r === MEDIDAS.RADIO_PELOTA &&
    remota.golpes === j.golpes;
  comprobar(
    laVioTrabada && loVioIgual && enOrden[0] >= 0 && enOrden[0] < enOrden[1] && enOrden[1] < enOrden[2],
    `Super Size en red: a la otra pantalla le llegó ${vistos.join(', ')}`
  );
}

trabadaEnLaBoca();
aCualquierLado();
enLinea();
