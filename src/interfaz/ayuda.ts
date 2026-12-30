/* Los textos de ayuda que se leen en la ventana de ajustes. */

import { CLASES, colorDe, IDS, PODERES, type Clase, type IdPoder } from '../configuracion/poderes';
import { GOLPES_DE_CASTIGO, MINIMO_SOBRE_EL_PAR } from '../configuracion/reglas';
import { cubo } from './cubo';
import { el } from './dom';
import { ICONO } from './iconos';

const CONTROLES = [
  {
    icono: ICONO.tirar,
    titulo: 'Tirar',
    texto:
      'Con el botón izquierdo o un dedo, arrastrá hacia atrás desde cualquier parte de la pantalla y soltá. Cada punta blanca es un poco más de fuerza: con una la pelota apenas se mueve y con 10 sale al máximo. Si soltás antes de la primera, no tirás. Clic derecho o Esc cancelan.'
  },
  {
    icono: ICONO.camara,
    titulo: 'Cámara',
    texto:
      'Arrastrá con el botón derecho, o con dos dedos. La tecla C alterna entre seguir la pelota y ver todo el hoyo.'
  },
  {
    icono: ICONO.zoom,
    titulo: 'Zoom',
    texto:
      'Con la rueda del mouse, o pellizcando la pantalla. F vuelve a centrar la cámara detrás de la pelota.'
  }
];
const REGLAS = [
  'La mira se mueve de lado a lado: el tirador dorado marca el centro y las puntas blancas van y vienen. La pelota sale para donde estén las puntas cuando soltás.',
  'Gana quien suma menos golpes en los 6 hoyos. No hay límite de tiros. Si caés al vacío, volvés a donde estabas y solo cuenta el tiro que hiciste.',
  `Si se te acaba el reloj sin embocar, anotás los golpes que llevabas más ${GOLPES_DE_CASTIGO}, con un mínimo de ${MINIMO_SOBRE_EL_PAR} sobre el par.`,
  'En las rampas la pelota siempre se va para abajo, y los saltadores la levantan hacia donde venía rodando.',
  'Si hay varias copas con un número pintado, embocar suma esos golpes: la verde (<b>+0</b>) es la buena, la naranja suma 1 y la roja, 2.',
  'Los cubos <b>?</b> dan un poder al azar. Podés llevar 3; con las manos llenas, el nuevo se pierde.'
];
const TECLAS: [teclas: string[], para: string][] = [
  [['←', '→'], 'apuntar'],
  [['Espacio'], 'mantené para cargar, soltá para tirar'],
  [['1', '2', '3'], 'elegir un poder; otra vez, activarlo'],
  [['Q', 'E'], 'girar la cámara'],
  [['C'], 'cambiarla'],
  [['F'], 'centrarla'],
  [['H'], 'ocultar interfaz'],
  [['T'], 'tabla'],
  [['Esc'], 'cancelar o abrir ajustes']
];

export function comoSeJuega(): HTMLElement {
  const controles = CONTROLES.map(
    ({ icono, titulo, texto }) => `<div>${icono}<b>${titulo}</b><p>${texto}</p></div>`
  );
  const reglas = REGLAS.map(regla => `<li>${regla}</li>`);
  const teclas = TECLAS.map(([l, para]) => `${l.map(t => `<kbd>${t}</kbd>`).join('')} ${para}`);
  return el(`<div class="como">
    <div class="tres">${controles.join('')}</div>
    <ul class="pasos">${reglas.join('')}</ul>
    <h3>Teclado</h3>
    <p class="teclas">${teclas.join(' ')}</p>
  </div>`);
}

const COMO_SE_USAN =
  'Se usan con la pelota quieta. El <b>primer clic</b> sobre el cubo lo elige: se levanta, crece y muestra qué hace. El <b>segundo clic</b> lo activa. Con las teclas <b>1</b>, <b>2</b> y <b>3</b> es igual. Si te arrepentís, tocá afuera o apretá <b>Esc</b>: no se gasta. Si el poder pide un lugar o un rival, lo elegís en la cancha. Después de embocar también podés usar los grupales, los de entorno y Steal Power Up, mientras el resto sigue jugando.';

/** Todos los poderes, agrupados por clase */
export function manualPoderes(): HTMLElement {
  const grupos = (Object.keys(CLASES) as Clase[]).map(clase => {
    const { nombre, color, desc } = CLASES[clase];
    const poderes = IDS.filter(id => PODERES[id].clase === clase);
    return `<h3 style="--c:${color}"><i></i>${nombre}<small>${desc}</small></h3>
      <div class="manual">${poderes.map(fichaDePoder).join('')}</div>`;
  });
  return el(`<div class="como"><p>${COMO_SE_USAN}</p>${grupos.join('')}</div>`);
}
const fichaDePoder = (id: IdPoder) =>
  `<div style="--c:${colorDe(id)}">${cubo(id)}<p><b>${PODERES[id].nombre}.</b> ${PODERES[id].desc}</p></div>`;
