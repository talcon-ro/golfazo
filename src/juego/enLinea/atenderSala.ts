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
    const j = partida.jugadores.find(q => q.red === quien);
    if (j && juego.jugandoEnSala) {
      hud.anotar({ hoyo: partida.iTarjeta + 1, texto: '{a} se desconectó', a: j });
      retirarJugador(partida, j);
    }
  };

  sala.alMensaje = (mensaje, de) => {
    try {
      atenderMensaje(mensaje, de);
    } catch (e) {
      console.warn('Mensaje de red descartado', e);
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
    const juega = id === sala.yo || partida.jugadores.some(j => j.red === id);
    if (!juega && !avisados.has(id)) {
      avisados.add(id);
      sala.enviarA(id, { ...datosDeLaPartida(), f: fotoDeLaPartida(partida) });
      aviso(`${nombre} entró a mirar`);
    }
  }
}
function avisarFin(motivo: string) {
  const { n, cuerpo } = ventana('Fin de la conexión', 420);
  cuerpo.append(el('<p></p>'), el('<button class="b p">Entendido</button>'));
  n.querySelector('p')!.textContent = motivo;
  n.querySelector<HTMLElement>('.b')!.onclick = cerrarModal;
  modal(n);
}
