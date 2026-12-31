/* Las reglas (partida/) no dibujan ni suenan: cuentan lo que pasó con un aviso. Acá se decide qué se ve
   y qué se escucha con cada uno. Las canchas de fondo del menú usan lo mismo, sin carteles ni sonido. */

import { empacarAviso } from '../../partida/enRed';
import type { Aviso } from '../../partida/tipos';
import { juego } from '../estado';
import { chocar } from './choques';
import { empujar, romper } from './empujes';
import { empezarElJuego, empezarElTurno, terminarElHoyo } from './hoyo';
import { abrirCubo, verPoder } from './poder';
import { ponerHoyo } from './ponerHoyo';
import type { Datos } from './tipos';
import { aparecer, caer, embocar, golpear, quedarQuieta, sinTiempo, soltarse, trabarse } from './tiro';

const QUE_HACER: { [Nombre in Aviso['a']]?: (aviso: Datos<Nombre>) => void } = {
  hoyo: ponerHoyo,
  juego: empezarElJuego,
  turno: empezarElTurno,
  finHoyo: terminarElHoyo,

  golpe: golpear,
  fisica: chocar,
  quieta: quedarQuieta,
  embocada: embocar,
  caida: caer,
  vuelve: aparecer,
  trabada: trabarse,
  suelta: soltarse,
  limite: sinTiempo,

  empuje: empujar,
  rompe: romper,
  bloque: abrirCubo,
  poder: verPoder
};

export function atender(aviso: Aviso) {
  if (juego.aparte?.atender(aviso)) {
    return;
  }

  contarALosDemas(aviso);
  const hacer = QUE_HACER[aviso.a] as ((aviso: Aviso) => void) | undefined;
  hacer?.(aviso);
}

/** Los choques que se ven también en los otros equipos. Los demás son demasiados para mandarlos */
const CHOQUES_QUE_SE_MANDAN = [
  'bumper',
  'puesto',
  'trampolin',
  'portal',
  'paso',
  'impulso',
  'tornado',
  'pegote'
];
/** En línea, cada equipo cuenta lo que hacen sus jugadores */
function contarALosDemas(aviso: Aviso) {
  const { sala, demo, partida } = juego;
  if (!sala || demo || !partida || !('j' in aviso)) {
    return;
  }

  const meToca = partida.propio(aviso.j) || (sala.anfitrion && aviso.a === 'limite');
  if (meToca && (aviso.a !== 'fisica' || CHOQUES_QUE_SE_MANDAN.includes(aviso.e.tipo))) {
    sala.enviar({ k: 'av', r: empacarAviso(aviso) });
  }
}
