/* El estante de abajo: las secciones y las piezas que se arrastran al hoyo */

import { el, txt } from '../interfaz/dom';
import type { Editor } from './editor';
import { ventanaCajas } from './hojas/poderes/cajas';
import { resumen } from './hojas/poderes/resumen';
import { cajasDelHoyo } from './hoyos';
import { E } from './iconos';
import { CAJONES, dibujo } from './paleta';
import { ponerAlDia } from './paneles';

/** Abre una sección y muestra sus piezas */
export function elegirCajon(ed: Editor, id: string) {
  ed.cajon = id;
  marcarSeccion(ed);
  const cajon = CAJONES.find(c => c.id === id)!;
  const tira = ed.raiz.querySelector<HTMLElement>('.ed-tira')!;
  tira.innerHTML = cajon.l
    .map(({ id: ficha, nombre }) => {
      const imagen = `<i style="${dibujo(ficha)}"></i>`;
      return `<button data-f="${ficha}" aria-label="${txt(nombre)}">${imagen}<span>${txt(nombre)}</span></button>`;
    })
    .join('');
  tira.scrollLeft = 0;
  if (id === 'poder') {
    tira.append(opcionesDePoderes(ed));
    decirCajas(ed);
  }

  marcarOrillas(ed);
}

/** La sección marcada: Ambiente mientras su panel está abierto, y si no la última elegida */
export function marcarSeccion(ed: Editor) {
  const enAmbiente = ed.hojaAbierta === 'ambiente';
  for (const boton of ed.raiz.querySelectorAll<HTMLElement>('.ed-cajones button')) {
    const { a: accion, c: cajon } = boton.dataset;
    const marcada = enAmbiente ? accion === 'ambiente' : cajon === ed.cajon;
    boton.setAttribute('aria-selected', String(marcada));
  }
}

/** Avisa si quedan piezas escondidas a los costados. No hay barra de desplazamiento: aparecía en unas secciones
    y en otras no, y cambiaba el alto de todo */
export function marcarOrillas(ed: Editor) {
  const tira = ed.raiz.querySelector<HTMLElement>('.ed-tira')!;
  const marco = tira.parentElement!;
  marco.classList.toggle('antes', tira.scrollLeft > 3);
  marco.classList.toggle('mas', tira.scrollLeft + tira.clientWidth < tira.scrollWidth - 3);
}

/** Los poderes que valen para todo el hoyo, y el botón para elegir qué dan las cajas */
function opcionesDePoderes(ed: Editor) {
  const opciones = el(`<div class="ed-ops"></div>`);
  const agregarOpcion = (nombre: string, icono: string, cual: 'hielo' | 'moco') => {
    const boton = el(
      `<button class="ed-op" aria-pressed="${!!ed.hoyo[cual]}">${icono}<span>${nombre}</span></button>`
    );
    boton.onclick = () => {
      ed.hacer(() => {
        // apagado no se guarda: así el mapa ocupa menos
        if (ed.hoyo[cual]) {
          delete ed.hoyo[cual];
        } else {
          ed.hoyo[cual] = true;
        }
      });
      elegirCajon(ed, 'poder');
    };

    opciones.append(boton);
  };

  agregarOpcion('Piso helado', E.hielo, 'hielo');
  agregarOpcion('Paredes pegajosas', E.pared, 'moco');

  const cajas = el(`<button class="ed-op" data-cajas>${E.lista}<span></span></button>`);
  cajas.onclick = () => {
    ed.seleccion.clear();
    ponerAlDia(ed);
    ventanaCajas(cajasDelHoyo(ed));
  };

  opciones.append(cajas);
  return opciones;
}

/** Escribe en el botón de las cajas "?" qué poderes dan */
export function decirCajas(ed: Editor) {
  const cartel = ed.raiz.querySelector('[data-cajas] span');
  if (cartel) {
    cartel.textContent = `Qué dan las cajas: ${resumen(ed.hoyo.poderes)}`;
  }
}
