/* Qué hacer con lo que pasa en una sala en línea */

import { aviso } from '../../interfaz/avisos';
import { el } from '../../interfaz/dom';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { fotoDeLaPartida, retirarJugador } from '../../partida/enRed';
import type { Sala } from '../../red/sala';
import { juego } from '../estado';
import { ir } from '../ir';
import { avisados, datosDeLaPartida, eleccion } from './empezar';
import { atenderMensaje } from './mensajes';
import { salaDeEspera } from './salaDeEspera';

/** Qué se hace cuando alguien entra, se va, manda algo o se corta la conexión */
export function atenderSala(sala: Sala) {
  sala.alCambio = () => {
    // el mapa propio no va: es pesado, y se manda recién al empezar
    const que = { ...eleccion, mapa: undefined };
    sala.enviar({ k: 'gente', g: sala.gente, s: que, j: juego.jugandoEnSala });
    if (!juego.jugandoEnSala) {
      salaDeEspera();
    } else {
      recibirALosQueLlegan(sala);
    }
  };

  sala.alSalir = quien => {
    const { partida, hud } = juego;
    const jugador = partida.jugadores.find(otro => otro.red === quien);
    if (jugador && juego.jugandoEnSala) {
      hud.anotar({ hoyo: partida.iTarjeta + 1, texto: '{a} se desconectó', a: jugador });
      retirarJugador(partida, jugador);
    }
  };

  sala.alMensaje = (mensaje, de) => {
    try {
      atenderMensaje(mensaje, de);
    } catch (error) {
      console.warn('Mensaje de red descartado', error);
    }
  };

  sala.alCerrar = motivo => {
    juego.sala = null;
    ir.alInicio();
    avisarFin(motivo);
  };
}
/** Quien entra con la partida empezada la mira, y juega en la próxima ronda */
function recibirALosQueLlegan(sala: Sala) {
  const { partida } = juego;
  for (const { id, nombre } of sala.gente) {
    const juega = id === sala.yo || partida.jugadores.some(jugador => jugador.red === id);
    if (!juega && !avisados.has(id)) {
      avisados.add(id);
      sala.enviarA(id, { ...datosDeLaPartida(), f: fotoDeLaPartida(partida) });
      aviso(`${nombre} entró a mirar`);
    }
  }
}
function avisarFin(motivo: string) {
  const { n: nodo, cuerpo } = ventana('Fin de la conexión', 420);
  cuerpo.append(el('<p></p>'), el('<button class="b p">Entendido</button>'));
  nodo.querySelector('p')!.textContent = motivo;
  nodo.querySelector<HTMLElement>('.b')!.onclick = cerrarModal;
  modal(nodo);
}
