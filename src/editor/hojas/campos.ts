/* Los controles que usan todos los paneles: botones, llaves, listas y textos. Los de números y colores tienen su propio archivo */

import { el, txt } from '../../interfaz/dom';

export type Opcion = [valor: string, nombre: string];

export const titulo = (texto: string) => el(`<h3>${texto}</h3>`);
export const nota = (texto: string) => el(`<p class="nota">${texto}</p>`);
/** Una caja con esa clase y todo eso adentro. Lo que venga vacío se saltea */
export const cuadro = (clase: string, ...adentro: (HTMLElement | null)[]) => {
  const caja = el(`<div class="${clase}"></div>`);
  caja.append(...adentro.filter(nodo => nodo !== null));
  return caja;
};
export const boton = (dibujo: string, texto: string, alTocar: () => void) => {
  const b = el<HTMLButtonElement>(`<button class="ed-op">${dibujo}<span>${texto}</span></button>`);
  b.onclick = alTocar;
  return b;
};
/** Un botón que queda prendido o apagado */
export const llave = (
  texto: string,
  dibujo: string,
  prendida: boolean,
  alCambiar: (prendida: boolean) => void
) => {
  const nodo = el(`<button class="ed-op" aria-pressed="${prendida}">${dibujo}<span>${texto}</span></button>`);
  nodo.onclick = () => {
    const ahora = nodo.getAttribute('aria-pressed') !== 'true';
    nodo.setAttribute('aria-pressed', String(ahora));
    alCambiar(ahora);
  };

  return nodo;
};
/** Una lista desplegable */
export const elegidor = (
  nombre: string,
  opciones: Opcion[],
  elegida: string,
  alElegir: (valor: string) => void
) => {
  const lista = opciones.map(
    ([valor, texto]) =>
      `<option value="${valor}"${valor === elegida ? ' selected' : ''}>${txt(texto)}</option>`
  );
  const nodo = el(`<label class="ed-eli"><span>${nombre}</span><select>${lista.join('')}</select></label>`);
  nodo.querySelector('select')!.onchange = e => alElegir((e.target as HTMLSelectElement).value);
  return nodo;
};
/** Un renglón para escribir */
export const texto = (nombre: string, largo: number, valor: string, alEscribir: (valor: string) => void) => {
  const nodo = el(
    `<label class="ed-txt"><span>${nombre}</span><input maxlength="${largo}" autocomplete="off" spellcheck="false"></label>`
  );
  const campo = nodo.querySelector('input')!;
  campo.value = valor;
  campo.oninput = () => alEscribir(campo.value);
  return { nodo, campo };
};

/** Evita rearmar la cancha en cada movimiento de una perilla */
export const calma = (hacer: () => void, ms = 90) => {
  let espera = 0;
  return () => {
    clearTimeout(espera);
    espera = window.setTimeout(hacer, ms);
  };
};
/** Quita la clave si queda vacía: el archivo guarda solo lo que se tocó */
export function pon<T extends object>(objeto: T, clave: keyof T, valor: unknown) {
  if (valor === undefined || valor === false) {
    delete objeto[clave];
  } else {
    objeto[clave] = valor as T[keyof T];
  }
}
