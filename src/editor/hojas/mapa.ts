/* Panel del mapa: nombre, archivo y descarga */

import { aviso } from '../../interfaz/avisos';
import { el, txt } from '../../interfaz/dom';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { escribir, leer } from '../../mapas/archivo';
import { guardarMapa, traerMapa } from '../../mapas/guardado';
import { nuevoId } from '../../mapas/nuevo';
import type { Mapa } from '../../mapas/tipos';
import { sonar } from '../../sonido/sonar';
import { armarHoyo } from '../armar';
import { retratarMapa } from '../cambios';
import type { Editor } from '../editor';
import { E } from '../iconos';
import { abrirHoja, cerrarHoja } from '../paneles';
import { panelAtajos } from './atajos';
import { panelMisMapas } from './biblioteca';
import { cuadro } from './campos';

/* ---------- el mapa: nombre, autor y archivo ---------- */
export function panelMapa(ed: Editor) {
  if (ed.hojaAbierta === 'mapa') {
    cerrarHoja(ed);
    return;
  }

  const m = ed.mapa;
  const g = cuadro('ed-pan');
  for (const [k, n, l] of [
    ['nombre', 'Nombre', 28],
    ['autor', 'Lo hizo', 24],
    ['lema', 'Frase', 60]
  ] as const) {
    const f = el(
      `<label class="ed-txt"><span>${n}</span><input maxlength="${l}" autocomplete="off" spellcheck="false"></label>`
    );
    const i = f.querySelector('input')!;
    i.value = m[k];
    i.oninput = () =>
      ed.hacer(() => {
        ed.mapa[k] = i.value;
      }, 'm' + k);
    i.onblur = () => {
      if (k === 'nombre' && !i.value.trim()) {
        i.value = 'Mapa sin nombre';
        ed.hacer(() => {
          ed.mapa.nombre = i.value;
        });
      }
    };

    g.append(f);
  }

  const A = (ic: string, t: string, f: () => void) => {
    const b = el(`<button class="ed-op">${ic}<span>${t}</span></button>`);
    b.onclick = f;
    return b;
  };

  g.append(
    cuadro(
      'ed-ops',
      A(E.descargar, 'Descargar el mapa', () => void descargar(ed)),
      A(E.carpeta, 'Mis mapas', () => panelMisMapas(ed)),
      A(E.teclas, 'Atajos de teclado', () => panelAtajos(ed))
    ),
    el(
      '<p class="nota">Se guarda solo en este navegador. Descargalo para tener una copia, pasárselo a alguien o convertirlo en una cancha oficial.</p>'
    )
  );
  abrirHoja(ed, 'mapa', 'El mapa', g);
}
const archivo = (m: Mapa) =>
  (m.nombre || 'mapa')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'mapa';
export function bajar(m: Mapa) {
  const a = document.createElement('a');
  const u = URL.createObjectURL(new Blob([escribir(m)], { type: 'application/octet-stream' }));
  a.href = u;
  a.download = `${archivo(m)}.golfazo`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
  sonar('bloque');
  aviso(`Se descargó ${a.download}`);
}
export async function descargar(ed: Editor) {
  cerrarHoja(ed);
  retratarMapa(ed);
  bajar(ed.mapa);
  armarHoyo(ed);
}
/** Lee un archivo elegido por la persona. Si ya hay un mapa con la misma identidad y cambió, pregunta */
export async function traer(f: File, listo: (m: Mapa) => void) {
  let m: Mapa;
  try {
    if (f.size > 2e7) {
      throw new Error('Ese archivo es demasiado grande para ser un mapa.');
    }

    m = leer(await f.text());
  } catch (e) {
    const { n, cuerpo } = ventana('No se pudo abrir', 440, cerrarModal);
    const b = el('<button class="b p">Entendido</button>');
    cuerpo.append(el(`<p>${txt((e as Error).message)}</p>`), b);
    b.onclick = cerrarModal;
    modal(n);
    return;
  }

  const ya = traerMapa(m.id);
  const sin = (q: Mapa) => {
    const { foto: _, rev: __, ...r } = q;
    return JSON.stringify(r);
  };

  const fin = (q: Mapa) => {
    cerrarModal();
    if (!guardarMapa(q)) {
      aviso('No entró en el navegador: borrá algún mapa viejo.');
    }

    listo(q);
  };

  if (!ya || sin(ya) === sin(m)) {
    fin(ya ? { ...m, rev: ya.rev } : { ...m, rev: Date.now() });
    return;
  }

  const { n, cuerpo } = ventana('Ya tenés este mapa', 480, cerrarModal);
  const F = el(
    `<div class="fila"><button class="b p">Guardar como copia</button><button class="b s">Reemplazar el mío</button></div>`
  );
  const [c, r] = F.querySelectorAll('button');
  cuerpo.append(
    el(
      `<p>En este navegador hay otra versión de <b>${txt(ya.nombre)}</b>. ¿Qué hago con la del archivo?</p>`
    ),
    F
  );
  c.onclick = () => fin({ ...m, id: nuevoId(), nombre: `${m.nombre} (copia)`.slice(0, 28), rev: Date.now() });
  r.onclick = () => fin({ ...m, rev: Date.now() });
  modal(n);
}
export function elegirArchivo(listo: (m: Mapa) => void) {
  const i = document.createElement('input');
  i.type = 'file';
  i.onchange = () => {
    if (i.files?.[0]) {
      void traer(i.files[0], listo);
    }
  };

  i.click();
}
export const abrirArchivo = (ed: Editor, f: File) =>
  traer(f, m => {
    ed.abrir(m);
    aviso(`Se abrió ${m.nombre}`);
  });
