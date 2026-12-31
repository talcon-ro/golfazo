/* Los poderes van justo donde se apunta: nunca se corren
   solos. Donde no entran, o taparían un hoyo, no se puede */

import { MEDIDAS } from '../../src/configuracion/medidas';
import type { IdPoder } from '../../src/configuracion/poderes';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { entradas } from '../../src/fisica/entradas';
import { simular } from '../../src/fisica/simular';
import { suelo } from '../../src/mundo/suelo';
import type { Copa, Mundo } from '../../src/mundo/tipos';
import { apuntarLugar, motivoNoLugar } from '../../src/partida/lugares';
import type { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn } from '../comun/lugares';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Los poderes que se ponen en un lugar */
const CON_LUGAR = ['bumper', 'negro', 'tornado', 'teleport'] as const satisfies IdPoder[];
const BUMPERS = ['bumper', 'negro'] as const;
/** Lo más cerca del centro de la copa que puede quedar un bumper: que pase una pelota por el medio */
const LO_MAS_CERCA = MEDIDAS.RADIO_HOYO + MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA;

const problemas: string[] = [];
/** Por poder: en cuántos puntos se lo quiso poner y en cuántos se pudo */
const cuenta = Object.fromEntries(CON_LUGAR.map(id => [id, { puntos: 0, entra: 0 }]));
let milisegundos = 0;
let elPunteroMasLento = 0;
let pegadosALaCopa = 0;
let puestosAlrededor = 0;
let rodeadas = 0;
let rodeadasQueEmbocan = 0;

/* ---------- justo donde se apunta ---------- */

/** Apunta un poder a (x, z): si entra, tiene que quedar ahí mismo; si no entra, no se tiene que poder usar */
function apuntarA(partida: Partida, id: (typeof CON_LUGAR)[number], x: number, z: number, donde: string) {
  const { mundo } = partida;
  const [j] = partida.jugadores;
  const [copa] = mundo.hoyos;
  if (id === 'teleport') {
    // Teleport tiene un alcance: la pelota espera al lado
    const alLado = suelo(mundo, x + 0.9, z);
    const piso = Number.isNaN(alLado) ? copa.y : alLado;
    Object.assign(j.bola.p, { x: x + 0.9, y: piso + MEDIDAS.RADIO_PELOTA, z });
  }

  const empieza = performance.now();
  const apuntado = apuntarLugar(partida, j, id, { x, y: copa.y, z });
  const tardo = performance.now() - empieza;
  milisegundos += tardo;
  elPunteroMasLento = Math.max(elPunteroMasLento, tardo);
  cuenta[id].puntos++;
  cuenta[id].entra += Number(!apuntado.motivo);

  // la única excepción: un Teleport sobre una copa va al centro, y la pelota emboca
  const copaDebajo = mundo.hoyos.find(o => Math.hypot(o.x - x, o.z - z) < MEDIDAS.RADIO_HOYO + 0.06);
  const esperado = (id === 'teleport' && !apuntado.motivo && copaDebajo) || { x, z };
  if (apuntado.lugar.x !== esperado.x || apuntado.lugar.z !== esperado.z || Number.isNaN(apuntado.lugar.y)) {
    problemas.push(
      `${id} ${donde}: se corrió a ${apuntado.lugar.x.toFixed(2)}, ${apuntado.lugar.z.toFixed(2)}`
    );
  }

  j.poderes = [id];
  if (apuntado.motivo && usarPoder(partida, j, 0, { p: apuntado.lugar })) {
    problemas.push(`${id} ${donde}: se pudo poner igual (${apuntado.motivo})`);
  }
}

/** Alrededor del hoyo, en una cuadrícula sobre todo el piso y en la salida */
function apuntarATodosLados(partida: Partida, nombre: string) {
  const { mundo } = partida;
  const [copa] = mundo.hoyos;
  const { x0, x1, z0, z1 } = mundo.caja;
  for (const id of CON_LUGAR) {
    for (const distancia of [0, 0.3, 0.6, 0.8, 1, 1.5]) {
      for (let k = 0; k < 8; k++) {
        const x = copa.x + Math.cos(k * 0.785) * distancia;
        const z = copa.z + Math.sin(k * 0.785) * distancia;
        apuntarA(partida, id, x, z, `en ${nombre}, a ${distancia} del hoyo`);
      }
    }

    for (let x = x0; x < x1; x += 1.13) {
      for (let z = z0; z < z1; z += 1.13) {
        if (!Number.isNaN(suelo(mundo, x, z))) {
          apuntarA(partida, id, x, z, `en ${nombre} (${x.toFixed(1)}, ${z.toFixed(1)})`);
        }
      }
    }

    apuntarA(partida, id, mundo.salida.x, mundo.salida.z, `en ${nombre}, en la salida`);
  }
}

/* ---------- contra el hoyo ---------- */

/** Un pelito más cerca de lo permitido, nunca. Un pelito más lejos se puede, si hay piso y nada en el medio */
function pegadosAlHoyo(partida: Partida, copa: Copa, nombre: string) {
  const [j] = partida.jugadores;
  for (let k = 0; k < 24; k++) {
    const angulo = (k * Math.PI) / 12;
    const motivoA = (id: IdPoder, distancia: number) =>
      motivoNoLugar(
        partida,
        j,
        id,
        copa.x + Math.cos(angulo) * distancia,
        copa.z + Math.sin(angulo) * distancia
      );
    for (const id of BUMPERS) {
      if (!motivoA(id, LO_MAS_CERCA - 0.01)) {
        problemas.push(`${nombre}: ${id} encima del hoyo`);
      }

      if (!motivoA(id, LO_MAS_CERCA + 0.01)) {
        pegadosALaCopa++;
      }
    }
  }
}

/** Siete bumpers tirados a propósito contra el hoyo, donde se pueda: siempre tiene que quedar una entrada */
function rodearElHoyo(partida: Partida, id: (typeof BUMPERS)[number], nombre: string) {
  const { mundo, entorno } = partida;
  const [j] = partida.jugadores;
  const [copa] = mundo.hoyos;
  entorno.puestos = [];
  for (let k = 0; k < 160 && entorno.puestos.length < 7; k++) {
    const angulo = Math.random() * 6.283;
    const distancia = LO_MAS_CERCA + Math.random() * 0.5;
    const apuntado = apuntarLugar(partida, j, id, {
      x: copa.x + Math.cos(angulo) * distancia,
      y: 0,
      z: copa.z + Math.sin(angulo) * distancia
    });
    if (!apuntado.motivo) {
      entorno.puestos.push({ id: 50 + k, tipo: id, p: apuntado.lugar, golpes: 0, de: 0 });
      puestosAlrededor++;
    }
  }

  const antes = entradas(mundo, []);
  const ahora = entradas(
    mundo,
    entorno.puestos.map(puesto => puesto.p)
  );
  ahora.forEach(({ rumbos }, k) => {
    if (antes[k].rumbos.length && !rumbos.length) {
      problemas.push(`${nombre}: siete ${id} cerraron la copa ${k + 1}`);
    }
  });

  // y por esa entrada, una pelota de verdad tiene que poder embocar (con cosas que empujan no se puede comparar)
  const nadaEmpuja =
    !mundo.aspas.length && !mundo.moviles.length && !mundo.ventiladores.length && !mundo.impulsos.length;
  if (ahora[0].rumbos.length && nadaEmpuja) {
    rodeadas++;
    if (ahora[0].rumbos.some(rumbo => embocaDesde(mundo, partida, rumbo))) {
      rodeadasQueEmbocan++;
    } else {
      problemas.push(`${nombre}: con siete ${id} no hay cómo embocar`);
    }
  }
}
/** ¿Algún tiro suave desde ese rumbo emboca? En una loma hay que apuntar un poquito al costado */
function embocaDesde(mundo: Mundo, { entorno }: Partida, [haciaX, haciaZ]: readonly number[]): boolean {
  const [copa] = mundo.hoyos;
  const lugar = apoyoEn(mundo, copa.x + haciaX * 1.9, copa.z + haciaZ * 1.9);
  if (Number.isNaN(lugar.y)) {
    return false;
  }

  const DESVIOS = [0, 0.05, -0.05, 0.1, -0.1, 0.16, -0.16, 0.24, -0.24];
  const FUERZAS = [0.12, 0.16, 0.2, 0.25, 0.3, 0.4];
  return DESVIOS.some(desvio => {
    const dx = haciaZ * Math.sin(desvio) - haciaX * Math.cos(desvio);
    const dz = -haciaZ * Math.cos(desvio) - haciaX * Math.sin(desvio);
    return FUERZAS.some(fuerza => {
      const conBumpers = { ...nuevoEntorno(0), puestos: entorno.puestos.map(puesto => ({ ...puesto })) };
      return simular(mundo, nuevaBola(lugar), dx, dz, fuerza, {}, conBumpers).fin === 'hoyo';
    });
  });
}

for (const { iCancha, iHoyo, nombre } of HOYOS) {
  const { partida } = partidaNueva(1, { iCancha, iHoyo });
  partida.jugadores[0].salio = true;
  apuntarATodosLados(partida, nombre);
  for (const copa of partida.mundo.hoyos) {
    pegadosAlHoyo(partida, copa, nombre);
  }

  for (const id of BUMPERS) {
    rodearElHoyo(partida, id, nombre);
  }
}

const puntos = CON_LUGAR.reduce((suma, id) => suma + cuenta[id].puntos, 0);
sinProblemas(
  problemas,
  `lugares: ${puntos} puntos en los ${HOYOS.length} hoyos, siempre justo donde se apunta; ${pegadosALaCopa} pegados al borde de una copa (a ${LO_MAS_CERCA.toFixed(2)} del centro) y ${puestosAlrededor} de a siete alrededor: la pelota emboca en ${rodeadasQueEmbocan} de ${rodeadas}. ${(milisegundos / puntos).toFixed(3)} ms por punto, el peor ${elPunteroMasLento.toFixed(1)}`,
  pegadosALaCopa > 1000
);
console.log(
  '  se puede poner en: ' +
    CON_LUGAR.map(id => `${id} ${((cuenta[id].entra / cuenta[id].puntos) * 100).toFixed(0)} %`).join(', ')
);
