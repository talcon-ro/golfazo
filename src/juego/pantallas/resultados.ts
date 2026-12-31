/* La tabla que se ve entre un hoyo y el siguiente */

import { el } from '../../interfaz/dom';
import { tablaPuntos } from '../../interfaz/tablas';
import { pantalla, ventana } from '../../interfaz/ventanas';
import { canchaDe } from '../../mapas/cancha';
import { fotoDeLaPartida } from '../../partida/enRed';
import { nombreGolpe } from '../../partida/resultados';
import { cancelarLoProgramado, programar } from '../espera';
import { esDeAca, juego } from '../estado';

/** En línea no se espera a nadie: a los tantos segundos se sigue */
const ESPERA_EN_LINEA = 12;

/** La tabla al terminar cada hoyo */
export function resultados() {
  const { partida, sala, escena } = juego;
  const { datos, iTarjeta: iT, hoyos } = partida;
  const { n: nodo, cuerpo } = ventana('', 820);
  nodo.querySelector('h2')!.textContent = comoFue() || 'Puntajes';
  cuerpo.append(
    el(
      `<p class="lema">${datos.nombre} · ${escena.tema.anime ? 'Episodio' : 'Hoyo'} ${iT + 1} de ${hoyos.length}</p>`
    ),
    tablaPuntos(partida, false),
    el(`<div class="fila entre">
      <span class="nota pie"></span>
      <button class="b p g">Siguiente hoyo</button>
    </div>`)
  );
  const seguir = nodo.querySelector<HTMLButtonElement>('.b.p')!;
  const nota = nodo.querySelector<HTMLElement>('.pie')!;
  nota.textContent = loQueSigue();
  seguir.hidden = !!sala && !sala.anfitrion;
  seguir.onclick = pasarDeHoyo;
  if (sala?.anfitrion) {
    programar(ESPERA_EN_LINEA, pasarDeHoyo);
  }

  pantalla(nodo, true);
}

/** El título. Con una persona, cómo le fue; con varias, quién ganó */
function comoFue(): string {
  const { jugadores, mundo } = juego.partida;
  const personas = jugadores.filter(esDeAca);
  if (personas.length === 1) {
    const [{ embocada, golpes }] = personas;
    return embocada ? nombreGolpe(golpes, mundo.par) : 'Esta se escapó';
  }

  if (jugadores.length < 2) {
    return '';
  }

  const menos = Math.min(...jugadores.map(jugador => jugador.golpes));
  const mejores = jugadores.filter(jugador => jugador.golpes === menos);
  return mejores.length === 1 ? `${mejores[0].nombre} ganó el hoyo` : `Empate en ${menos}`;
}
function loQueSigue(): string {
  const { partida, sala, escena } = juego;
  if (sala) {
    return sala.anfitrion
      ? `Sigue solo en ${ESPERA_EN_LINEA} segundos.`
      : 'El anfitrión pasa al siguiente hoyo.';
  }

  const otra = partida.config.canchas[partida.iCancha + 1];
  if (otra) {
    return `Sigue ${canchaDe(otra).nombre}. Conservás tus poderes.`;
  }

  if (escena.tema.anime) {
    return partida.iTarjeta + 1 < partida.hoyos.length ? 'Continuará…' : 'Fin';
  }

  return '';
}

function pasarDeHoyo() {
  const { partida, sala } = juego;
  cancelarLoProgramado();
  pantalla(null);
  partida.siguienteHoyo();
  if (sala?.anfitrion) {
    sala.enviar({ k: 'hoyo', f: fotoDeLaPartida(partida) });
  }
}
