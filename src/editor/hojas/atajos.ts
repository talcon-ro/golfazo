/* La lista de atajos de teclado */

import { el } from '../../interfaz/dom';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';

/** Las teclas, separadas con comas, y qué hacen. Si cambia una, se cambia también en teclado.ts */
const ATAJOS: [teclas: string, hace: string][] = [
  ['Botón derecho', 'girar la cámara'],
  ['Rueda', 'acercar y alejar'],
  ['Espacio + arrastrar', 'mover la cámara'],
  ['Shift + clic', 'elegir varias, o un recuadro desde el vacío'],
  ['Alt', 'mover sin cuadrícula ni imán'],
  ['Tab', 'desde arriba o en 3D'],
  ['F', 'ver todo'],
  ['V, B, W, E', 'mover, dibujar, paredes, goma'],
  ['R', 'girar; con Shift, para el otro lado'],
  ['Flechas', 'mover un paso; con Shift, diez'],
  ['Re Pág, Av Pág', 'subir y bajar'],
  ['Ctrl + Z, Ctrl + Y', 'deshacer y rehacer'],
  ['Ctrl + C, X, V', 'copiar, cortar y pegar, también en otro hoyo o mapa'],
  ['Ctrl + D', 'duplicar'],
  ['Ctrl + G', 'agrupar o separar'],
  ['Ctrl + A', 'elegir todo'],
  ['Ctrl + S', 'descargar el mapa'],
  ['M', 'espejar'],
  ['L', 'trabar; con Alt + clic se elige igual'],
  ['G, I', 'cuadrícula, imán'],
  ['N', 'números'],
  ['P', 'probar'],
  ['Supr', 'borrar la pieza o la punta elegida']
];

export function panelAtajos() {
  const { n: nodo, cuerpo } = ventana('Atajos del creador', 640, cerrarModal);
  const renglones = ATAJOS.map(([teclas, hace]) => {
    const dibujadas = teclas.split(', ').map(tecla => `<kbd>${tecla}</kbd>`);
    return `<dt>${dibujadas.join(' ')}</dt><dd>${hace}</dd>`;
  });
  cuerpo.append(el(`<dl class="ed-ata">${renglones.join('')}</dl>`));
  modal(nodo);
}
