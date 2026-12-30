/* Mis mapas: abrirlos, copiarlos, bajarlos y borrarlos */

import { CANCHAS } from '../../canchas/indice';
import { TEMAS } from '../../configuracion/colores/canchas';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { botonCancha } from '../../interfaz/tarjetaCancha';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { canchaDe } from '../../mapas/cancha';
import { deDatos } from '../../mapas/deDatos';
import { borrarMapa, guardarMapa, misMapas } from '../../mapas/guardado';
import { ambienteNuevo, mapaNuevo, nuevoId } from '../../mapas/nuevo';
import type { Ambiente, Mapa } from '../../mapas/tipos';
import { sonar } from '../../sonido/sonar';
import { armarHoyo } from '../armar';
import { retratarMapa } from '../cambios';
import type { Editor } from '../editor';
import { E } from '../iconos';
import { cerrarHoja } from '../paneles';
import { cuadro, titulo } from './campos';
import { bajar, elegirArchivo } from './mapa';

/* ---------- mis mapas ---------- */
export interface Biblio {
  editar(m: Mapa): void;
  jugar(m: Mapa): void;
  volver(): void;
  /** el que se está editando: no se puede borrar */ abierto?: string;
}
export function panelBiblioteca(b: Biblio, nuevo = false): HTMLElement {
  const { n, cuerpo } = ventana('Mis mapas', 860, b.volver);
  const tit = n.querySelector('h2')!;
  const ver = () => {
    tit.textContent = 'Mis mapas';
    const l = misMapas();
    const g = el('<div class="canchas ed-bib"></div>');
    const top = el(
      `<div class="fila"><button class="b p g">${ICONO.mas}<span>Mapa nuevo</span></button><button class="b">${E.abrir}<span>Abrir un archivo</span></button></div>`
    );
    const [nu, ab] = top.querySelectorAll('button');
    nu.onclick = crear;
    ab.onclick = () => elegirArchivo(b.editar);
    for (const m of l) {
      const c = canchaDe({ i: 0, m });
      const t = botonCancha({ ...c, lema: `${m.hoyos.length} hoyo${m.hoyos.length > 1 ? 's' : ''}` }, () =>
        b.editar(m)
      );
      const a = el('<div class="ed-acc"></div>');
      const A = (ic: string, n: string, f: (q: HTMLElement) => void) => {
        const q = el(`<button class="cu" aria-label="${n}: ${txt(m.nombre)}" title="${n}">${ic}</button>`);
        q.onclick = () => f(q);
        a.append(q);
      };

      A(ICONO.lapiz, 'Editar', () => b.editar(m));
      A(E.probar, 'Jugar', () => b.jugar(m));
      A(E.descargar, 'Descargar', () => bajar(m));
      A(E.copiar, 'Duplicar', () => {
        guardarMapa({
          ...structuredClone(m),
          id: nuevoId(),
          nombre: `${m.nombre} (copia)`.slice(0, 28),
          rev: Date.now(),
          creado: Date.now()
        });
        ver();
      });
      if (m.id !== b.abierto) {
        A(E.basura, 'Borrar', q => {
          if (!q.dataset.ok) {
            q.dataset.ok = '1';
            q.innerHTML = '¿Sí?';
            q.classList.add('rojo');
            setTimeout(() => {
              if (q.isConnected) {
                delete q.dataset.ok;
                q.innerHTML = E.basura;
                q.classList.remove('rojo');
              }
            }, 3500);
            return;
          }

          borrarMapa(m.id);
          sonar('caida', 0.5);
          ver();
        });
      }

      g.append(cuadro('ed-carta', t, a));
    }

    cuerpo.replaceChildren(
      top,
      l.length
        ? g
        : el('<p class="nota">Todavía no hiciste ninguno. Los mapas quedan guardados en este navegador.</p>')
    );
  };

  const crear = () => {
    tit.textContent = 'Mapa nuevo';
    const v = el(
      `<button class="ed-vacio">${ICONO.mas}<span>Desde cero<small>Un hoyo cortito para empezar a armar</small></span></button>`
    );
    const g = el('<div class="canchas"></div>');
    v.onclick = () => b.editar(mapaNuevo(nombreLibre()));
    for (const c of CANCHAS) {
      g.append(botonCancha(c, () => b.editar(copiaDe(c))));
    }

    const w = el('<div><button class="b s">Volver a mis mapas</button></div>');
    w.firstElementChild!.addEventListener('click', ver);
    cuerpo.replaceChildren(
      v,
      titulo('O arrancá con una copia de una cancha del juego'),
      g,
      ...(misMapas().length ? [w] : [])
    );
  };

  if (nuevo) {
    crear();
  } else {
    ver();
  }

  return n;
}
const nombreLibre = () => {
  const s = new Set(misMapas().map(m => m.nombre));
  for (let i = 1; ; i++) {
    const n = i > 1 ? `Mi mapa ${i}` : 'Mi mapa';
    if (!s.has(n)) {
      return n;
    }
  }
};
export function copiaDe(c: (typeof CANCHAS)[number]): Mapa {
  const m = mapaNuevo(`${c.nombre} (copia)`.slice(0, 28));
  m.lema = c.lema;
  m.hoyos = c.hoyos.map(deDatos);
  m.amb = ambienteNuevo(c.id in TEMAS ? c.id : 'plaza');
  m.amb.musica = CANCHAS.indexOf(c);
  if (c.amb) {
    m.amb = structuredClone(c.amb) as Ambiente;
  } else if (c.clima) {
    Object.assign(m.amb, structuredClone(c.clima));
  }

  return m;
}
export function panelMisMapas(ed: Editor) {
  cerrarHoja(ed);
  retratarMapa(ed);
  armarHoyo(ed);
  modal(
    panelBiblioteca({
      abierto: ed.mapa.id,
      editar: m => {
        cerrarModal();
        if (m.id !== ed.mapa.id || m.rev !== ed.mapa.rev) {
          ed.abrir(m);
        }
      },
      jugar: m => {
        cerrarModal();
        ed.pausar();
        ed.casa.jugar(m);
      },
      volver: cerrarModal
    })
  );
}
