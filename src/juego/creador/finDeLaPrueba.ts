/* La ventana que aparece al terminar de probar un mapa */

import { cara } from '../../interfaz/cara';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { pantalla, ventana } from '../../interfaz/ventanas';
import { nombreGolpe } from '../../partida/resultados';
import type { Jugador } from '../../partida/tipos';
import { juego } from '../estado';
import { sacarBarra } from './barra';
import { cambiarPrueba, probar, volverAEditar } from './probar';

/** Cómo le fue a quien probó el hoyo, y qué hacer ahora */
export function finDeLaPrueba() {
  const { partida } = juego;
  const [quien] = partida.jugadores;
  sacarBarra();
  const { n: nodo, cuerpo } = ventana(titulo(quien), 560);
  const nombre = partida.datos.nombre || `Hoyo ${partida.iHoyo + 1}`;
  cuerpo.append(el(`<p class="lema">${txt(nombre)}: ${detalle(quien)}.</p>`));
  if (partida.jugadores.length > 1) {
    cuerpo.append(tablaDelHoyo(quien));
  }

  const fila = el('<div class="fila"></div>');
  fila.append(...botones(quien.tipo === 'bot'));
  cuerpo.append(fila);
  pantalla(nodo, true);
}
function titulo({ embocada, golpes, tipo }: Jugador): string {
  if (embocada) {
    return nombreGolpe(golpes, juego.partida.mundo.par);
  }

  return tipo === 'bot' ? 'No llegó' : 'No llegaste';
}
function detalle({ embocada, golpes, tipo }: Jugador): string {
  const esBot = tipo === 'bot';
  if (embocada) {
    return `${esBot ? 'el bot embocó' : 'embocaste'} en ${golpes}, par ${juego.partida.mundo.par}`;
  }

  return esBot ? 'el bot no encontró cómo embocar. Quizás esté muy difícil.' : 'se acabó el tiempo';
}
/** Primero los que embocaron, y de esos, los de menos golpes */
function tablaDelHoyo(quien: Jugador) {
  const orden = [...juego.partida.jugadores].sort(
    (jugador, b) => Number(b.embocada) - Number(jugador.embocada) || jugador.golpes - b.golpes
  );
  const renglones = orden.map(
    jugador => `<li${jugador === quien ? ' class="yo"' : ''}>
      ${cara(jugador.color, jugador.i)}<span>${txt(jugador.nombre)}</span><b>${jugador.embocada ? jugador.golpes : '—'}</b>
    </li>`
  );
  return el(`<ul class="rivales">${renglones.join('')}</ul>`);
}

function botones(probaElBot: boolean): HTMLElement[] {
  const { iHoyo: hoyo, config: cfg, ultimoHoyo } = juego.partida;
  const mapa = cfg.canchas[0].m!;
  const otroQuePruebe = probaElBot
    ? boton('Probarlo yo', ICONO.solo, () => probar(mapa, hoyo, false))
    : boton('Que lo pruebe un bot', ICONO.bots, () => probar(mapa, hoyo, true));
  const siguiente = boton('Siguiente hoyo', ICONO.bandera, () => probar(mapa, hoyo + 1, probaElBot));
  return [
    boton('Seguir editando', ICONO.lapiz, volverAEditar, 'p'),
    boton('Otra vez', ICONO.turnos, () => probar(mapa, hoyo, probaElBot)),
    ...(ultimoHoyo ? [] : [siguiente]),
    otroQuePruebe,
    boton('Bots y poderes', ICONO.ajustes, cambiarPrueba)
  ];
}
function boton(texto: string, icono: string, alTocar: () => void, clase = 's') {
  const nodo = el(`<button class="b ${clase}">${icono}<span>${texto}</span></button>`);
  nodo.onclick = alTocar;
  return nodo;
}
