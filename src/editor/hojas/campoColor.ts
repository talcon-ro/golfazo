/* Un color: muestras a un toque, cualquier otro con la rueda y volver al de la cancha */

import { el } from '../../interfaz/dom';
import { E } from '../iconos';
import { calma } from './campos';

const MUESTRAS = [
  '#ffffff',
  '#d4d7e1',
  '#6b7090',
  '#17151f',
  '#ff4b45',
  '#ff8a1f',
  '#ffc83d',
  '#ffe23a',
  '#8fd04e',
  '#2fa84f',
  '#0f9c94',
  '#16c4de',
  '#2f7cf0',
  '#6a35d0',
  '#a02fe8',
  '#ff62c4',
  '#ff9fd0',
  '#f2c78a',
  '#b9724a',
  '#7a4a2f'
];
interface Datos {
  nombre: string;
  /** el elegido, si se eligió alguno */
  valor?: string;
  /** el que lleva la cancha si no se elige ninguno */
  base: string;
  /** sin las muestras, para poner muchos juntos */
  chico?: boolean;
}

/** alElegir sin color: volver al de la cancha */
export function color(
  { nombre, valor, base, chico = false }: Datos,
  alElegir: (color?: string) => void
): HTMLElement {
  const muestras = MUESTRAS.map(c => `<button data-c="${c}" style="--k:${c}" aria-label="${c}"></button>`);
  const nodo = el(
    `<div class="ed-col${chico ? ' chico' : ''}"><span>${nombre}</span><div>${chico ? '' : muestras.join('')}<label class="otro" style="--k:${valor ?? base}" title="Otro color"><input type="color" value="${valor ?? base}" aria-label="${nombre}: elegir color"></label><button class="base" aria-label="${nombre}: volver al color de la cancha" title="Como la cancha">${E.deshacer}</button></div></div>`
  );
  const rueda = nodo.querySelector('input')!;
  const otro = nodo.querySelector<HTMLElement>('.otro')!;
  const volver = nodo.querySelector<HTMLButtonElement>('.base')!;
  const botones = [...nodo.querySelectorAll<HTMLElement>('[data-c]')];
  let elegido = valor;

  const mostrar = () => {
    for (const b of botones) {
      b.setAttribute('aria-pressed', String(b.dataset.c === elegido));
    }

    volver.hidden = !elegido;
    otro.style.setProperty('--k', elegido ?? base);
    rueda.value = elegido ?? base;
    otro.classList.toggle('va', !!elegido && !MUESTRAS.includes(elegido));
  };

  const elegir = (c: string | undefined, avisar: () => void) => {
    elegido = c;
    mostrar();
    avisar();
  };

  const avisarYa = () => alElegir(elegido);
  const avisarLuego = calma(avisarYa);
  for (const b of botones) {
    b.onclick = () => elegir(b.dataset.c, avisarYa);
  }

  rueda.oninput = () => elegir(rueda.value, avisarLuego);
  volver.onclick = () => elegir(undefined, avisarYa);
  mostrar();
  return nodo;
}
