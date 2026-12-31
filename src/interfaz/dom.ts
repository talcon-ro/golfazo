/* Atajos para armar y buscar elementos de la página. */

export const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
/** Todos los elementos que cumplen con un selector de CSS */
export const todos = <T extends HTMLElement = HTMLElement>(q: string, en: ParentNode = document) => [
  ...en.querySelectorAll<T>(q)
];

/** Texto que escribió una persona, listo para meter en HTML sin peligro */
export const txt = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** Saca los renglones y la sangría que el HTML lleva en el código solo para que se lea bien */
const sinSangria = (html: string) =>
  html
    .trim()
    .replace(/>\s*\n\s*/g, '>')
    .replace(/\s*\n\s*</g, '<');

/** Crea un elemento desde HTML propio. Los nombres de jugadores pasan siempre por txt() */
export function el<T extends HTMLElement = HTMLElement>(html: string): T {
  const t = document.createElement('template');
  t.innerHTML = sinSangria(html);
  return t.content.firstElementChild as T;
}

/** Deja marcado o no un botón de los que se eligen */
export const marcar = (boton: HTMLElement, si: boolean) => boton.setAttribute('aria-pressed', String(si));

/** Repite desde el principio la animación de una clase */
export function reanimar(nodo: HTMLElement, clase: string) {
  nodo.classList.remove(clase);
  void nodo.offsetWidth;
  nodo.classList.add(clase);
}
