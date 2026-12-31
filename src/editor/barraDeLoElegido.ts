/* La barra con lo que se puede hacer con las piezas elegidas: girar, agrandar, pintar, borrar… */

import { esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import type { Editor } from './editor';
import { E } from './iconos';

type Tipo = Pieza['t'];
/** Las que tienen siempre el mismo tamaño */
const TAMANO_FIJO = new Set<Tipo>([
  'salida',
  'hoyo',
  'bumper',
  'cubo',
  'portal',
  'negro',
  'tornado',
  'gente'
]);
/** Las que giradas quedan igual. Un borde portal mira siempre para afuera de su camino */
const NO_GIRAN = new Set<Tipo>([
  'paso',
  'salida',
  'hoyo',
  'bumper',
  'cubo',
  'negro',
  'tornado',
  'salto',
  'aspa',
  'gente'
]);
/** Además de los caminos */
const SUBEN = new Set<Tipo>(['torre', 'gente', 'salto']);
/** Las que tienen otra forma u otro aspecto para elegir */
const CAMBIAN = new Set<Tipo>(['caja', 'movil', 'adorno', 'torre', 'aspa', 'curva', 'esquina']);

export function ponerBarraDeLoElegido(ed: Editor) {
  const { elegidas } = ed;
  const barra = ed.raiz.querySelector<HTMLElement>('.ed-sel')!;
  barra.hidden = !elegidas.length || ed.herramienta !== 'mano';
  if (!barra.hidden) {
    barra.innerHTML = botonesPara(elegidas, ed.facil);
  }
}

function botonesPara(elegidas: Pieza[], facil: boolean) {
  const [primera] = elegidas;
  const varias = elegidas.length > 1;
  const alguna = (tipos: Set<Tipo>) => elegidas.some(pieza => tipos.has(pieza.t));
  const hayCamino = elegidas.some(esCamino);
  const botones: string[] = [];

  if (varias || !NO_GIRAN.has(primera.t)) {
    botones.push(boton('girar', E.girar, 'Girar'));
  }

  if (elegidas.some(pieza => !TAMANO_FIJO.has(pieza.t))) {
    botones.push(boton('mayor', E.mayor, 'Más grande'), boton('menor', E.menor, 'Más chico'));
  }

  if (hayCamino || alguna(SUBEN)) {
    botones.push(boton('subir', E.subir, 'Subir'), boton('bajar', E.bajar, 'Bajar'));
  }

  if (!varias && CAMBIAN.has(primera.t)) {
    botones.push(boton('cambiar', E.cambiar, 'Cambiar'));
  }

  if (hayCamino || elegidas.some(pieza => pieza.t === 'torre')) {
    botones.push(boton('pintar', E.pintar, 'Pintar'));
  }

  if (elegidas.every(pieza => pieza.t === 'cubo')) {
    botones.push(botonDePoderes(elegidas));
  }

  botones.push(boton('copiar', E.copiar, 'Duplicar'));
  if (!facil) {
    botones.push(boton('espejo', E.espejo, 'Espejar'));
    if (varias) {
      botones.push(boton('grupo', E.grupo, 'Agrupar o separar'));
    }

    botones.push(boton('candado', E.candado, 'Trabar en su lugar'));
  }

  botones.push(boton('basura', E.basura, 'Borrar'));
  return botones.join('');
}

/** accion: su nombre en acciones.ts */
const boton = (accion: string, icono: string, nombre: string) =>
  `<button class="cu" data-a="${accion}" aria-label="${nombre}" title="${nombre}">${icono}</button>`;

function botonDePoderes(cajas: Pieza[]) {
  const pregunta = cajas.length > 1 ? 'Qué dan' : 'Qué da';
  const propios = cajas.some(pieza => pieza.po?.length) ? ': propios' : '';
  return `<button class="cu ed-que" data-a="poderes" title="Qué poderes da">${E.poder}<span>${pregunta}${propios}</span></button>`;
}
