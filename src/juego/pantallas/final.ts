/* La tabla final y los botones para seguir */

import { el } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { tablaFinal } from '../../interfaz/tablas';
import { pantalla } from '../../interfaz/ventanas';
import { posicionesFinales } from '../../partida/resultados';
import { comenzar } from '../comenzar';
import { empezarEnLinea } from '../enLinea/empezar';
import { salaDeEspera } from '../enLinea/salaDeEspera';
import { esDeAca, juego } from '../estado';
import { ir } from '../ir';
import { elegirCancha, sortearCanchas } from '../sorteos';
import { nombreDeLaPartida } from './ceremonia';
import { votar } from './votar';

/** La tabla que entra al terminar la ceremonia. Nada sigue solo: espera a que alguien elija */
export function mostrarFinal() {
  const { partida } = juego;
  juego.tablaFinal = true;
  const nodo = el(`<section class="vent final" aria-label="Resultado final">
    <header><h2></h2></header>
    <div class="cuerpo"><p class="lema"></p></div>
    <footer class="salidas"></footer>
  </section>`);
  const par = partida.pares.reduce((suma, uno) => suma + uno, 0);
  nodo.querySelector('h2')!.textContent = quienGano();
  nodo.querySelector('.lema')!.textContent = `${nombreDeLaPartida()} · Par ${par}`;
  nodo.querySelector('.cuerpo')!.append(tablaFinal(partida));
  nodo.querySelector('.salidas')!.append(...salidas());
  pantalla(nodo);
  mostrarMiMedalla(nodo);
}
/** En una pantalla muy baja la tabla puede no entrar entera: arranca con la medalla propia a la vista */
function mostrarMiMedalla(nodo: HTMLElement) {
  const miLugar = posicionesFinales(juego.partida).findIndex(({ jugador }) => esDeAca(jugador));
  const mia = nodo.querySelectorAll<HTMLElement>('.con-medalla')[miLugar];
  const cuerpo = nodo.querySelector('.cuerpo')!;
  const faltaBajar = mia ? mia.getBoundingClientRect().bottom - cuerpo.getBoundingClientRect().bottom : 0;
  cuerpo.scrollTop = Math.max(0, faltaBajar + 8);
}
function quienGano(): string {
  const { jugadores } = juego.partida;
  const posiciones = posicionesFinales(juego.partida);
  if (jugadores.length === 1) {
    return `${posiciones[0].total} golpes`;
  }

  const ganadores = posiciones.filter(x => x.puesto === 1).map(x => x.jugador);
  if (ganadores.length > 1) {
    return `Empate: ${ganadores.map(jugador => jugador.nombre).join(' y ')}`;
  }

  const [ganador] = ganadores;
  const juegaUnaSola = jugadores.filter(esDeAca).length === 1;
  return esDeAca(ganador) && juegaUnaSola ? '¡Ganaste!' : `¡Ganó ${ganador.nombre}!`;
}

/** En línea, cómo sigue lo elige el anfitrión */
function salidas(): HTMLElement[] {
  const { sala } = juego;
  const alMenu = boton('Volver al menú', ICONO.casa, ir.alInicio);
  if (sala && !sala.anfitrion) {
    return [
      el('<p class="nota">El anfitrión elige cómo sigue: votar, repetir o volver a la sala.</p>'),
      alMenu
    ];
  }

  const votarOtra = () => votar({ alVolver: mostrarFinal });
  const aLaSala = boton('Volver a la sala', ICONO.red, () => {
    juego.sala!.enviar({ k: 'sala' });
    salaDeEspera();
  });
  return [
    boton('Votar siguiente campo', ICONO.bandera, votarOtra, 'p'),
    boton('Jugar de nuevo', ICONO.turnos, repetir),
    ...(sala ? [aLaSala] : []),
    alMenu
  ];
}
function boton(texto: string, icono: string, alTocar: () => void, clase = 's') {
  const nodo = el(`<button class="b ${clase}">${icono}<span>${texto}</span></button>`);
  nodo.onclick = alTocar;
  return nodo;
}

/** Los mismos jugadores y el mismo modo. En Torneo se sortean hoyos nuevos */
function repetir() {
  const { sala, partida, anterior } = juego;
  const { modo, canchas } = partida.config;
  const [{ i, m: mapa }] = canchas;
  const cuantas = canchas.length;
  if (sala) {
    empezarEnLinea({ modo, cancha: i, cuantas, mapa });
    return;
  }

  comenzar({
    ...anterior!,
    canchas:
      modo === 'torneo'
        ? sortearCanchas({ modo, cancha: 0, cuantas })
        : canchas.map(c => elegirCancha(c.i, { mapa: c.m }))
  });
}
