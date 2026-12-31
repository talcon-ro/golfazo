/* Ventana "Mis mapas": abrirlos, jugarlos, copiarlos, bajarlos, borrarlos y empezar uno nuevo */

import { CANCHAS } from '../../canchas/indice';
import type { DatosCancha } from '../../canchas/tipos';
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
import { cuadro, nota, titulo } from './campos';
import { bajar, elegirArchivo } from './mapa';

/** Qué hacer con lo que se elige: la abren el menú y también el creador */
export interface Biblio {
  editar(mapa: Mapa): void;
  jugar(mapa: Mapa): void;
  volver(): void;
  /** el que se está editando: no se puede borrar */
  abierto?: string;
}

/** Desde el creador */
export function panelMisMapas(ed: Editor) {
  cerrarHoja(ed);
  retratarMapa(ed);
  armarHoyo(ed);
  modal(
    panelBiblioteca({
      abierto: ed.mapa.id,
      editar: mapa => {
        cerrarModal();
        if (mapa.id !== ed.mapa.id || mapa.rev !== ed.mapa.rev) {
          ed.abrir(mapa);
        }
      },
      jugar: mapa => {
        cerrarModal();
        ed.pausar();
        ed.casa.jugar(mapa);
      },
      volver: cerrarModal
    })
  );
}
/** empezarNuevo: va directo a elegir cómo arrancar uno */
export function panelBiblioteca(biblio: Biblio, empezarNuevo = false): HTMLElement {
  const { n: nodo, cuerpo } = ventana('Mis mapas', 860, biblio.volver);
  const mostrar = (nombre: string, ...contenido: HTMLElement[]) => {
    nodo.querySelector('h2')!.textContent = nombre;
    cuerpo.replaceChildren(...contenido);
  };

  const verMisMapas = () => {
    const mapas = misMapas();
    const cartas = mapas.map(mapa => cartaDe(mapa, biblio, verMisMapas));
    mostrar(
      'Mis mapas',
      botonesDeArriba(biblio, verNuevo),
      mapas.length
        ? cuadro('canchas ed-bib', ...cartas)
        : nota('Todavía no hiciste ninguno. Los mapas quedan guardados en este navegador.')
    );
  };

  const verNuevo = () => {
    const volver = el('<div><button class="b s">Volver a mis mapas</button></div>');
    volver.firstElementChild!.addEventListener('click', verMisMapas);
    mostrar(
      'Mapa nuevo',
      botonDesdeCero(biblio),
      titulo('O arrancá con una copia de una cancha del juego'),
      cuadro('canchas', ...CANCHAS.map(cancha => botonCancha(cancha, () => biblio.editar(copiaDe(cancha))))),
      ...(misMapas().length ? [volver] : [])
    );
  };

  if (empezarNuevo) {
    verNuevo();
  } else {
    verMisMapas();
  }

  return nodo;
}

/* ---------- mis mapas ---------- */
function botonesDeArriba(biblio: Biblio, alCrear: () => void): HTMLElement {
  const nodo = el(
    `<div class="fila"><button class="b p g">${ICONO.mas}<span>Mapa nuevo</span></button><button class="b">${E.abrir}<span>Abrir un archivo</span></button></div>`
  );
  const [nuevo, abrir] = nodo.querySelectorAll('button');
  nuevo.onclick = alCrear;
  abrir.onclick = () => elegirArchivo(biblio.editar);
  return nodo;
}
function cartaDe(mapa: Mapa, biblio: Biblio, alCambiar: () => void): HTMLElement {
  const cuantos = mapa.hoyos.length;
  const lema = `${cuantos} hoyo${cuantos > 1 ? 's' : ''}`;
  const foto = botonCancha({ ...canchaDe({ i: 0, m: mapa }), lema }, () => biblio.editar(mapa));
  const accion = (dibujo: string, nombre: string, hacer: () => void) => {
    const nodo = el(
      `<button class="cu" aria-label="${nombre}: ${txt(mapa.nombre)}" title="${nombre}">${dibujo}</button>`
    );
    nodo.onclick = hacer;
    return nodo;
  };

  const duplicar = () => {
    guardarMapa({
      ...structuredClone(mapa),
      id: nuevoId(),
      nombre: `${mapa.nombre} (copia)`.slice(0, 28),
      rev: Date.now(),
      creado: Date.now()
    });
    alCambiar();
  };

  const borrar = accion(E.basura, 'Borrar', () =>
    pedirOtroToque(borrar, E.basura, () => {
      borrarMapa(mapa.id);
      sonar('caida', 0.5);
      alCambiar();
    })
  );
  const acciones = cuadro(
    'ed-acc',
    accion(ICONO.lapiz, 'Editar', () => biblio.editar(mapa)),
    accion(E.probar, 'Jugar', () => biblio.jugar(mapa)),
    accion(E.descargar, 'Descargar', () => bajar(mapa)),
    accion(E.copiar, 'Duplicar', duplicar),
    mapa.id === biblio.abierto ? null : borrar
  );
  return cuadro('ed-carta', foto, acciones);
}
/** El primer toque pregunta "¿Sí?"; el segundo, si llega enseguida, lo hace */
function pedirOtroToque(nodo: HTMLElement, dibujo: string, hacer: () => void) {
  if (nodo.dataset.ok) {
    hacer();
    return;
  }

  nodo.dataset.ok = '1';
  nodo.innerHTML = '¿Sí?';
  nodo.classList.add('rojo');
  setTimeout(() => {
    if (nodo.isConnected) {
      delete nodo.dataset.ok;
      nodo.innerHTML = dibujo;
      nodo.classList.remove('rojo');
    }
  }, 3500);
}

/* ---------- mapa nuevo ---------- */
function botonDesdeCero(biblio: Biblio): HTMLElement {
  const nodo = el(
    `<button class="ed-vacio">${ICONO.mas}<span>Desde cero<small>Un hoyo cortito para empezar a armar</small></span></button>`
  );
  nodo.onclick = () => biblio.editar(mapaNuevo(nombreLibre()));
  return nodo;
}
/** "Mi mapa", o "Mi mapa 2", "Mi mapa 3"… si ya está usado */
function nombreLibre(): string {
  const usados = new Set(misMapas().map(mapa => mapa.nombre));
  let nombre = 'Mi mapa';
  for (let i = 2; usados.has(nombre); i++) {
    nombre = `Mi mapa ${i}`;
  }

  return nombre;
}
/** Una cancha del juego convertida en un mapa que se puede editar */
export function copiaDe(cancha: DatosCancha): Mapa {
  const mapa = mapaNuevo(`${cancha.nombre} (copia)`.slice(0, 28));
  mapa.lema = cancha.lema;
  mapa.hoyos = cancha.hoyos.map(deDatos);
  mapa.amb = ambienteNuevo(cancha.id in TEMAS ? cancha.id : 'plaza');
  mapa.amb.musica = CANCHAS.indexOf(cancha);
  if (cancha.amb) {
    mapa.amb = structuredClone(cancha.amb) as Ambiente;
  } else if (cancha.clima) {
    Object.assign(mapa.amb, structuredClone(cancha.clima));
  }

  return mapa;
}
