/* Tiros al azar con bumpers apretados contra las paredes: nada las atraviesa ni queda atrapado */

import { VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno, type Puesto } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import type { Mundo } from '../../src/mundo/tipos';
import { apuntarLugar } from '../../src/partida/lugares';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { hayCamino, puntoAlAzar } from '../comun/lugares';
import { atravesoUnaPared, rodarHastaElFinal } from '../comun/pelotas';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

const TIROS = 90;

/** Hasta catorce bumpers en lugares al azar, donde el juego los deja poner */
function llenarDeBumpers(iCancha: number, iHoyo: number): Puesto[] {
  const { partida } = partidaNueva(1, { iCancha, iHoyo });
  const { puestos } = partida.entorno;
  for (let id = 0; id < 14; id++) {
    const apuntado = apuntarLugar(partida, partida.jugadores[0], 'bumper', {
      ...puntoAlAzar(partida.mundo),
      y: 0
    });
    if (!apuntado.motivo) {
      puestos.push({ id, tipo: id % 3 ? 'bumper' : 'negro', p: apuntado.lugar, golpes: 0, de: 0 });
    }
  }

  return puestos;
}

/** Tiros encadenados: cada uno sale de donde quedó el anterior */
function tirarEntreBumpers(mundo: Mundo, bumpers: Puesto[]) {
  let cruzaron = 0;
  let atrapadas = 0;
  let elMasLargo = 0;
  let bola = nuevaBola(mundo.salida);
  for (let k = 0; k < TIROS; k++) {
    const entorno = nuevoEntorno(Math.random() * 16);
    entorno.puestos = bumpers.map(puesto => ({ ...puesto, golpes: 0 }));
    const angulo = Math.random() * 6.283;
    golpear(bola, Math.cos(angulo), Math.sin(angulo), 0.1 + Math.random() * 0.9, {});
    let cruzo = false;
    const { estado } = rodarHastaElFinal(mundo, bola, entorno, {
      alAvisar: evento => {
        // como en una partida: al tercer golpe se rompe
        const i =
          evento.tipo === 'puesto' ? entorno.puestos.findIndex(puesto => puesto.id === evento.id) : -1;
        if (i >= 0 && ++entorno.puestos[i].golpes >= VIDAS_DEL_BUMPER) {
          entorno.puestos.splice(i, 1);
        }
      },
      enCadaPaso: antes => {
        cruzo ||= atravesoUnaPared(mundo, bola, antes);
      }
    });
    cruzaron += Number(cruzo);
    elMasLargo = Math.max(elMasLargo, bola.t);
    if (estado === 'quieta') {
      acomodar(mundo, bola);
      atrapadas += Number(!hayCamino(mundo, bola.p));
    } else {
      bola = nuevaBola(mundo.salida);
    }
  }

  return { cruzaron, atrapadas, elMasLargo };
}

const problemas: string[] = [];
let elMasLargo = 0;
for (const { iCancha, iHoyo, nombre, mundo } of HOYOS) {
  const hoyo = tirarEntreBumpers(mundo, llenarDeBumpers(iCancha, iHoyo));
  elMasLargo = Math.max(elMasLargo, hoyo.elMasLargo);
  if (hoyo.cruzaron) {
    problemas.push(`${nombre}: ${hoyo.cruzaron} cruzaron una pared`);
  }

  if (hoyo.atrapadas) {
    problemas.push(`${nombre}: ${hoyo.atrapadas} atrapadas`);
  }
}

sinProblemas(
  problemas,
  `paredes: ${HOYOS.length * TIROS} tiros entre bumpers pegados a las paredes, ninguno las cruza ni queda atrapado. El más largo, ${elMasLargo.toFixed(1)} s`
);
