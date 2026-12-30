/* Los paneles y botones del creador: abrirlos, cerrarlos y ponerlos al día */

import { el, txt } from '../interfaz/dom';
import { ICONO } from '../interfaz/iconos';
import { esCamino } from '../mapas/piezas';
import type { Editor } from './editor';
import { panelPropiedades } from './hojas/propiedades/panel';
import { ventanaCajas } from './hojas/poderes/cajas';
import { resumen } from './hojas/poderes/resumen';
import { cajasDelHoyo } from './hoyos';
import { E } from './iconos';
import type { Gesto as GestoDeLaMano } from './mano/puntero';
import { CAJONES, dibujo } from './paleta';
import { PREF } from './tipos';

/** Panel al costado (abajo en el celular). Volver a pedir el mismo lo cierra */
export function abrirHoja(
  ed: Editor,
  id: string,
  titulo: string,
  cuerpo: HTMLElement,
  alCerrar?: () => void
) {
  const h = ed.raiz.querySelector<HTMLElement>('.ed-hoja')!;
  if (ed.hojaAbierta && ed.hojaAbierta !== id) {
    cerrarHoja(ed);
  }

  ed.hojaAbierta = id;
  ed.alCerrar = alCerrar ?? null;
  const c = el(`<div class="cuerpo"></div>`);
  const H = el(
    `<header><h2>${titulo}</h2><button class="cierra" aria-label="Cerrar">${ICONO.x}</button></header>`
  );
  H.querySelector<HTMLElement>('.cierra')!.onclick = () => cerrarHoja(ed);
  c.append(cuerpo);
  const y = h.dataset.id === id ? (h.querySelector('.cuerpo')?.scrollTop ?? 0) : 0;
  h.dataset.id = id;
  h.replaceChildren(H, c);
  h.hidden = false;
  c.scrollTop = y;
  ed.raiz.classList.add('conhoja');
  marcarSeccion(ed);
  ponerAlDia(ed, false);
}
export function cerrarHoja(ed: Editor) {
  const f = ed.alCerrar;
  ed.alCerrar = null;
  ed.hojaAbierta = null;
  const h = ed.raiz.querySelector<HTMLElement>('.ed-hoja')!;
  h.hidden = true;
  h.replaceChildren();
  ed.raiz.classList.remove('conhoja');
  marcarSeccion(ed);
  f?.();
}
/** La sección marcada: Ambiente mientras su panel está abierto, y si no la última elegida */
export function marcarSeccion(ed: Editor) {
  const amb = ed.hojaAbierta === 'ambiente';
  ed.raiz
    .querySelectorAll<HTMLElement>('.ed-cajones button')
    .forEach(b =>
      b.setAttribute('aria-selected', String(amb ? b.dataset.a === 'ambiente' : b.dataset.c === ed.cajon))
    );
}
/** Avisa si quedan piezas escondidas a los costados. No hay barra de desplazamiento: aparecía en unas secciones y en otras no, y cambiaba el alto de todo */
export function marcarOrillas(ed: Editor) {
  const t = ed.raiz.querySelector<HTMLElement>('.ed-tira')!;
  const e = t.parentElement!;
  e.classList.toggle('antes', t.scrollLeft > 3);
  e.classList.toggle('mas', t.scrollLeft + t.clientWidth < t.scrollWidth - 3);
}
export function decirCajas(ed: Editor) {
  const b = ed.raiz.querySelector('[data-cajas] span');
  if (b) {
    b.textContent = `Qué dan las cajas: ${resumen(ed.hoyo.poderes)}`;
  }
}
export function elegirCajon(ed: Editor, id: string) {
  ed.cajon = id;
  marcarSeccion(ed);
  const c = CAJONES.find(q => q.id === id)!;
  const t = ed.raiz.querySelector<HTMLElement>('.ed-tira')!;
  t.innerHTML = c.l
    .map(
      f =>
        `<button data-f="${f.id}" aria-label="${txt(f.nombre)}"><i style="${dibujo(f.id)}"></i><span>${txt(f.nombre)}</span></button>`
    )
    .join('');
  t.scrollLeft = 0;
  if (id === 'poder') {
    const h = ed.hoyo;
    const x = el(`<div class="ed-ops"></div>`);
    const op = (n: string, ic: string, on: () => boolean, f: () => void) => {
      const b = el(`<button class="ed-op" aria-pressed="${on()}">${ic}<span>${n}</span></button>`);
      b.onclick = () => {
        ed.hacer(f);
        elegirCajon(ed, 'poder');
      };

      x.append(b);
    };

    op(
      'Piso helado',
      E.hielo,
      () => !!h.hielo,
      () => {
        if (h.hielo) {
          delete h.hielo;
        } else {
          h.hielo = true;
        }
      }
    );
    op(
      'Paredes pegajosas',
      E.pared,
      () => !!h.moco,
      () => {
        if (h.moco) {
          delete h.moco;
        } else {
          h.moco = true;
        }
      }
    );
    const b = el(`<button class="ed-op" data-cajas>${E.lista}<span></span></button>`);
    b.onclick = () => {
      ed.seleccion.clear();
      ponerAlDia(ed);
      ventanaCajas(cajasDelHoyo(ed));
    };

    x.append(b);
    t.append(x);
    decirCajas(ed);
  }

  marcarOrillas(ed);
}
/** Pone al día botones, pestañas y barra de lo elegido */
export function ponerAlDia(ed: Editor, conHoja = true) {
  const q = (s: string) => ed.raiz.querySelector<HTMLElement>(s)!;
  const S = ed.elegidas;
  const u = ed.una;
  const on = (s: string, v: boolean) => q(s).setAttribute('aria-pressed', String(v));
  ed.raiz.classList.toggle('experto', !ed.facil);
  q('.ed-nombre').textContent = ed.mapa.nombre;
  (q('[data-a=deshacer]') as HTMLButtonElement).disabled = !ed.pasado.length;
  (q('[data-a=rehacer]') as HTMLButtonElement).disabled = !ed.futuro.length;
  ed.raiz
    .querySelectorAll<HTMLElement>('[data-h]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.h === ed.herramienta)));
  q('[data-a=vista]').innerHTML = `<b>${ed.arriba ? '2D' : '3D'}</b>`;
  on('[data-a=modo]', !ed.facil);
  ed.raiz
    .querySelectorAll<HTMLElement>('[data-m]')
    .forEach(b => b.setAttribute('aria-pressed', String((b.dataset.m === '1') === ed.facil)));
  on('[data-a=grilla]', ed.grilla);
  on('[data-a=iman]', ed.iman);
  on('[data-a=datos]', ed.hojaAbierta === 'datos');
  const H = q('.ed-hoyos');
  H.innerHTML =
    ed.mapa.hoyos
      .map(
        (h, i) =>
          `<button role="tab" data-k="${i}" aria-selected="${i === ed.iHoyo}" aria-label="Hoyo ${i + 1}: ${txt(h.nombre)}">${i + 1}</button>`
      )
      .join('') + `<button data-a="mas-hoyo" class="mas" aria-label="Agregar un hoyo">${ICONO.mas}</button>`;
  H.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (S.length) {
    ed.ultimaElegida = S[0].i;
  }

  const B = q('.ed-sel');
  B.hidden = !S.length || ed.herramienta !== 'mano';
  if (!B.hidden) {
    const cam = S.some(esCamino);
    const tam = S.some(
      p => !['salida', 'hoyo', 'bumper', 'cubo', 'portal', 'negro', 'tornado', 'gente'].includes(p.t)
    );
    const gira =
      S.length > 1 ||
      !['salida', 'hoyo', 'bumper', 'cubo', 'negro', 'tornado', 'salto', 'aspa', 'gente'].includes(u!.t);
    const sube = cam || S.some(p => ['torre', 'gente', 'salto'].includes(p.t));
    const camb = u && ['caja', 'movil', 'adorno', 'torre', 'aspa', 'curva', 'esquina'].includes(u.t);
    const pinta = cam || S.some(p => p.t === 'torre');
    const b = (a: string, ic: string, t: string) =>
      `<button class="cu" data-a="${a}" aria-label="${t}" title="${t}">${ic}</button>`;
    B.innerHTML =
      (gira ? b('girar', E.girar, 'Girar') : '') +
      (tam ? b('mayor', E.mayor, 'Más grande') + b('menor', E.menor, 'Más chico') : '') +
      (sube ? b('subir', E.subir, 'Subir') + b('bajar', E.bajar, 'Bajar') : '') +
      (camb ? b('cambiar', E.cambiar, 'Cambiar') : '') +
      (pinta ? b('pintar', E.pintar, 'Pintar') : '') +
      (S.every(p => p.t === 'cubo')
        ? `<button class="cu ed-que" data-a="poderes" title="Qué poderes da">${E.poder}<span>${S.length > 1 ? 'Qué dan' : 'Qué da'}${S.some(p => p.po?.length) ? ': propios' : ''}</span></button>`
        : '') +
      b('copiar', E.copiar, 'Duplicar') +
      (ed.facil
        ? ''
        : b('espejo', E.espejo, 'Espejar') +
          (S.length > 1 ? b('grupo', E.grupo, 'Agrupar o separar') : '') +
          b('candado', E.candado, 'Trabar en su lugar')) +
      b('basura', E.basura, 'Borrar');
  }

  decirCajas(ed);
  if (conHoja && ed.hojaAbierta === 'datos') {
    panelPropiedades(ed, true);
  }
}
/** Un dedo que muestra cómo se arrastra una pieza: no hace falta leer nada */
export function demostrar(ed: Editor) {
  try {
    if (ed.facil && !localStorage.getItem(PREF + '-visto')) {
      ed.demo.empezar();
    }
  } catch {
    /* sin permiso */
  }
}
export function quitarDemostracion(ed: Editor) {
  ed.demo.parar();
}
/** Qué hace la mano del mouse según lo que tiene abajo */
export function ponerMano(ed: Editor, e: PointerEvent) {
  if (e.pointerType === 'mouse') {
    ed.guante.poner(gestoPara(ed, e.target as HTMLElement));
  }
}
function gestoPara(ed: Editor, debajo: HTMLElement): GestoDeLaMano {
  const g = ed.gesto;
  if (g?.tipo === 'mover' && g.enElTacho) {
    return 'tira';
  }

  if (g && ['camara', 'toque', 'mover', 'manija', 'ficha'].includes(g.tipo)) {
    return 'cierra';
  }

  if (debajo.closest?.('[data-f]')) {
    return 'lista';
  }

  const seAgarra = debajo === ed.lienzo && ed.herramienta === 'mano' && ed.lienzo.classList.contains('sobre');
  return seAgarra ? 'punta' : 'abre';
}
export function yaVioLaMano(ed: Editor) {
  quitarDemostracion(ed);
  try {
    localStorage.setItem(PREF + '-visto', '1');
  } catch {
    /* sin permiso */
  }
}
