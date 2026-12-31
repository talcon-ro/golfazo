/* Crear a quien juega y sacar las cuentas de lo que vale: su personaje, más los objetos, más lo que tenga activado */

import { MEDIDAS } from '../configuracion/medidas';
import { OBJETOS, type Mejora } from '../configuracion/objetos';
import { PERSONAJES, type IdHabilidad, type IdPersonaje } from '../configuracion/personajes';
import { GUARDIAN, PELEA, PREMIOS } from '../configuracion/ultimoHoyo';
import type { Jugador } from '../partida/tipos';
import type { BaseEnLaCancha, Luchador } from './tipos';

/** Cuántas veces más pesa una pelota gigante */
const PESO_GIGANTE = 1.8;

export function nuevoLuchador(jugador: Jugador, quien: IdPersonaje, base: BaseEnLaCancha): Luchador {
  const personaje = PERSONAJES[quien];
  const [, , definitiva] = personaje.habilidades;
  return {
    jugador,
    personaje,
    base,
    guardian: { vida: GUARDIAN.VIDA, caido: 0, respiro: 0, blanco: null, recarga: 0 },
    corazones: personaje.corazones,
    monedas: PREMIOS.INICIAL,
    objetos: [],
    // la definitiva no se puede usar apenas empieza
    esperas: [0, 0, definitiva.espera],
    activas: [0, 0, 0],
    armada: false,
    embiste: false,
    remata: false,
    protegido: 0,
    cura: PELEA.CURA,
    desdeElTiro: 9,
    cerradoHasta: 0,
    eliminado: false,
    puesto: 0,
    hizo: { bochitas: 0, rivales: 0, guardian: 0, hoyos: 0 }
  };
}

/** Lo que suman todos sus objetos a esa cuenta */
const deObjetos = ({ objetos }: Luchador, cual: keyof Mejora) =>
  objetos.reduce((suma, id) => suma + (OBJETOS[id].mejora[cual] ?? 0), 0);

export const corazonesMaximos = (luchador: Luchador) =>
  luchador.personaje.corazones + deObjetos(luchador, 'corazones');
export const fuerzaMaxima = (luchador: Luchador) => luchador.personaje.fuerza + deObjetos(luchador, 'fuerza');
export const pesoDe = (luchador: Luchador) =>
  (luchador.personaje.peso + deObjetos(luchador, 'peso')) * (estaCon(luchador, 'gigante') ? PESO_GIGANTE : 1);
/** Más despacio que esto ya puede volver a tirar */
export const yaPuedeTirar = (luchador: Luchador) => PELEA.YA_PUEDE_TIRAR + deObjetos(luchador, 'frena');
export const monedasDeMas = (luchador: Luchador) => deObjetos(luchador, 'monedas');
/** Lo que tarda en volver una habilidad suya */
export const esperaDe = (luchador: Luchador, casillero: number) =>
  luchador.personaje.habilidades[casillero].espera * (1 - deObjetos(luchador, 'prisa'));

/** ¿Le está durando esa habilidad? */
export const estaCon = ({ personaje, activas }: Luchador, id: IdHabilidad) =>
  personaje.habilidades.some((habilidad, i) => habilidad.id === id && activas[i] > 0);

/** Está en la cancha: ni eliminado, ni esperando para volver */
export const enLaCancha = ({ eliminado, jugador }: Luchador) =>
  !eliminado && (jugador.fase === 'apunta' || jugador.fase === 'rueda');
export const enSuBase = ({ base, jugador }: Luchador) =>
  Math.hypot(jugador.bola.p.x - base.salida.x, jugador.bola.p.z - base.salida.z) < PELEA.RADIO_BASE;
/** Cuánta vida le saca a un guardián si lo choca ahora */
export const golpeAlGuardian = (luchador: Luchador) =>
  deObjetos(luchador, 'golpe') +
  (luchador.embiste || luchador.remata || estaCon(luchador, 'gigante')
    ? GUARDIAN.GOLPE_CON_HABILIDAD
    : GUARDIAN.GOLPE_DE_PELOTA);
export const rapidezDe = ({ jugador }: Luchador) => Math.hypot(jugador.bola.v.x, jugador.bola.v.z);
export const radioDe = (luchador: Luchador) =>
  estaCon(luchador, 'gigante') ? MEDIDAS.RADIO_SUPER_SIZE : MEDIDAS.RADIO_PELOTA;
