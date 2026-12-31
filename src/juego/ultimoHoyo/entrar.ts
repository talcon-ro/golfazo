/* La puerta de Último Hoyo, un modo aparte del golf. Este archivo y todo lo que usa se baja recién cuando alguien lo elige:
   quien juega al golf no lo carga (ver pantallas/preparar.ts) */

import { colorLibre } from '../../interfaz/armado/armar';
import { nickLibre } from '../../interfaz/armado/nicks';
import { elegirPersonaje } from '../../interfaz/ultimoHoyo/eleccion';
import { uno } from '../../comun/azar';
import { IDS_PERSONAJES, type IdPersonaje } from '../../configuracion/personajes';
import type { Ficha } from '../../partida/tipos';
import { UltimoHoyo } from '../../ultimoHoyo/ultimoHoyo';
import { atender } from '../avisos/atender';
import { empezarCon } from '../comenzar';
import { ir } from '../ir';
import { preferencias } from '../preferencias';
import { ModoUltimoHoyo } from './modo';
import '../../estilos/ultimoHoyo.css';

/** Contra una persona los bots piensan más despacio: ella también tiene que mirar la cancha */
const CALMA_DE_LOS_BOTS = 1.7;
let ultimoElegido: IdPersonaje = 'bocha';

export function entrar() {
  elegirPersonaje({
    color: preferencias.color,
    elegido: ultimoElegido,
    jugar: quien => jugar(quien),
    volver: ir.alInicio
  });
}

/** Contra un bot, con un personaje al azar */
function jugar(quien: IdPersonaje) {
  ultimoElegido = quien;
  const jugadores: Ficha[] = [
    { nombre: preferencias.nombre || 'Vos', color: preferencias.color, tipo: 'humano' }
  ];
  jugadores.push({ nombre: nickLibre(jugadores), color: colorLibre(jugadores), tipo: 'bot' });
  const personajes = [quien, uno(IDS_PERSONAJES)];

  const partida = new UltimoHoyo(jugadores, atender, {
    personajes,
    calma: CALMA_DE_LOS_BOTS,
    contar: (luchador, suceso) => modo.contar(luchador, suceso)
  });
  const modo = new ModoUltimoHoyo(partida, { otra: () => jugar(quien), cambiar: entrar });
  empezarCon(partida, { aparte: modo });
}
