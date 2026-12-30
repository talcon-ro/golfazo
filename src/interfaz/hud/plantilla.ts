/* El HTML del HUD.
   El HUD está armado con piezas de la cancha: el marcador es un tramo de torre que flota, los números van en
   cubos como los de los "?", el hoyo en su bandera, y las esquinas de abajo son torres que suben del vacío.
   data-q: pieza que cambia durante el juego (las maneja `Piezas`)
   data-h: botón, con el nombre de su acción en `AccionesHud` */

import { ICONO } from '../iconos';

const BANDERA = `<svg viewBox="0 0 56 48" aria-hidden="true">
  <path class="as" d="M4 2.500a2.500 2.500 0 0 1 5 0V48H4z"/>
  <path class="pa" d="M8 4h44l-9.500 14.500L52 33H8z"/>
  <circle cx="25" cy="18.500" r="11.500"/>
</svg>`;

const MARCADOR = `<div class="barra" role="status">
  <span class="hoyo"><i>HOLE</i><span class="band">${BANDERA}<b data-q="hoyo"></b></span></span>
  <span><i>PAR</i><b data-q="par"></b></span>
  <span><i>STROKE</i><b data-q="golpes"></b></span>
  <span class="tiempo"><i>TIMER</i><b data-q="reloj" role="timer"></b></span>
</div>`;

const ESQUINAS = `<div class="esq iz">
  <button class="cu" data-h="camara" aria-label="Cambiar de cámara" title="Cambiar cámara (C)">${ICONO.camara}<sub data-q="cam">1</sub></button>
  <button class="cu" data-h="ojo" data-q="ojo" aria-label="Ocultar o mostrar la interfaz" title="Vista limpia (H)">${ICONO.ojo}</button>
</div>
<div class="esq de">
  <button class="cu" data-h="centrar" aria-label="Centrar la cámara detrás de la pelota" title="Centrar cámara (F)">${ICONO.centro}</button>
  <button class="cu" data-h="ajustes" aria-label="Ajustes y ayuda" title="Ajustes y ayuda (Esc)">${ICONO.ajustes}</button>
</div>`;

const TARJETA = `<div class="ficha">
  <div class="feed" data-q="feed" aria-live="polite" hidden></div>
  <div class="torre">
    <div class="tit">
      <button data-a="abre" aria-expanded="false" aria-label="Desplegar la tarjeta">SCORECARD</button>
      <button class="mc" data-h="tabla" aria-label="Ver la tabla completa" title="Tabla completa (T)">${ICONO.copa}</button>
      <button class="mc flecha" data-a="abre" tabindex="-1" aria-hidden="true">${ICONO.sube}</button>
    </div>
    <div class="mini" data-q="mini" hidden></div>
    <label class="ver">Show Players<button class="llave" role="switch" aria-checked="true" aria-label="Show Players"><i>OFF</i><i>ON</i></button></label>
  </div>
</div>`;

const casillero = (k: number) =>
  `<button class="ran" data-k="${k}"><i class="base"></i><span class="alza"></span><kbd>${k + 1}</kbd></button>`;
const PODERES = `<div class="pista" data-q="pista" hidden></div>
<div class="reserva" data-q="reserva" hidden></div>
<div class="ranuras" data-q="ranuras">${[0, 1, 2].map(casillero).join('')}</div>
<div class="globo" data-q="globo" role="status" hidden></div>`;

export const PLANTILLA = `<div>
  ${MARCADOR}
  ${ESQUINAS}
  <div class="males" data-q="males"></div>
  ${TARJETA}
  ${PODERES}
</div>`;
