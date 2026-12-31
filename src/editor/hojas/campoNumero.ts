/* Un número con sus botones − y + */

import { el } from '../../interfaz/dom';
import { LEJOS } from '../../mapas/archivo';

/** Hasta dónde puede llegar el número */
export interface Limites {
  /** cuánto suma o resta cada toque */
  paso: number;
  min?: number;
  max?: number;
  /** lo que se escribe al lado, como ° */
  unidad?: string;
}
/** El número armado, listo para poner en un panel */
export interface CampoNumero {
  nodo: HTMLElement;
  /** vuelve a mostrar el valor, por si cambió desde otro lado */
  ponerAlDia: () => void;
}

const escrito = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const entendido = (s: string) => parseFloat(s.replace(',', '.').replace(/[^\d.eE+-]/g, ''));

/** leer devuelve null si hay varias piezas con valores distintos */
export function numero(
  nombre: string,
  leer: () => number | null,
  poner: (valor: number) => void,
  limites: Limites
): CampoNumero {
  const { paso, min = -LEJOS, max = LEJOS, unidad = '' } = limites;
  const nodo = el(
    `<label class="ed-num"><span>${nombre}</span><button tabindex="-1" aria-label="Menos">−</button><input inputmode="decimal" autocomplete="off" spellcheck="false"><button tabindex="-1" aria-label="Más">+</button></label>`
  );
  const campo = nodo.querySelector('input')!;
  const [menos, mas] = nodo.querySelectorAll('button');
  const entreLimites = (v: number) => Math.max(min, Math.min(max, v));

  const ponerAlDia = () => {
    if (document.activeElement === campo) {
      return;
    }

    const valor = leer();
    campo.value = valor === null ? '' : escrito(valor) + unidad;
    campo.placeholder = valor === null ? 'varios' : '';
  };

  const tomarLoEscrito = () => {
    const valor = entendido(campo.value);
    if (!Number.isNaN(valor)) {
      poner(entreLimites(valor));
    }
  };

  const sumar = (veces: number) => {
    poner(entreLimites(Math.round(((leer() ?? 0) + veces * paso) * 1000) / 1000));
    ponerAlDia();
  };

  campo.onfocus = () => campo.select();
  campo.onchange = tomarLoEscrito;
  campo.onblur = () => setTimeout(ponerAlDia);
  campo.onkeydown = e => {
    if (e.key === 'Enter') {
      tomarLoEscrito();
      campo.select();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      tomarLoEscrito();
      sumar((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
      const valor = leer();
      if (valor !== null) {
        campo.value = escrito(valor);
      }
    }
  };

  alMantener(menos, () => sumar(-1));
  alMantener(mas, () => sumar(1));
  ponerAlDia();
  return { nodo, ponerAlDia };
}
/** Lo hace al tocar y, si se deja apretado, lo repite */
function alMantener(boton: HTMLButtonElement, hacer: () => void) {
  let espera = 0;
  boton.onpointerdown = e => {
    e.preventDefault();
    hacer();
    const repetir = () => {
      hacer();
      espera = window.setTimeout(repetir, 70);
    };

    espera = window.setTimeout(repetir, 420);
  };

  boton.onpointerup = boton.onpointerleave = boton.onpointercancel = () => clearTimeout(espera);
  // sin detail no hubo mouse ni dedo: fue el teclado o un lector de pantalla
  boton.onclick = e => {
    e.preventDefault();
    if (!e.detail) {
      hacer();
    }
  };
}
