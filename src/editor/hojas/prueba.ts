/* Con qué bots y poderes se prueba un mapa, y qué dan las cajas de cada hoyo */

import { colorDe, IDS, MAX_PODERES, PODERES, type IdPoder } from '../../configuracion/poderes';
import { cubo } from '../../interfaz/cubo';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import type { HoyoMapa, Pieza } from '../../mapas/tipos';

/** Cómo se prueba un mapa propio: cuántos bots juegan con vos. Lo que dan las cajas no va acá: es parte del mapa */
export interface Prueba {
  bots: number;
}
export const MAX_BOTS = 7;
/** Lo guardado puede venir de otra versión: se queda solo con lo que sirve (antes también guardaba poderes, y tapaban a los del mapa) */
export const pruebaSana = (q: Partial<Prueba> | undefined): Prueba => ({
  bots: Math.max(0, Math.min(MAX_BOTS, Math.round(Number(q?.bots) || 0)))
});
/** Las cajas del hoyo que se está armando. cambiar pasa por el creador, así se puede deshacer y se guarda solo */
export interface Cajas {
  hoyo(): HoyoMapa;
  /** cajas elegidas en el creador; ninguna: se habla de todas */ elegidas(): Pieza[];
  cambiar(f: () => void): void;
  bots(): number;
}
const todas = (c: Cajas) => c.hoyo().piezas.filter(p => p.t === 'cubo');
const propias = (c: Cajas) => todas(c).filter(p => p.po?.length);
const firma = (c: Cajas) => JSON.stringify([c.hoyo().poderes ?? [], ...todas(c).map(p => p.po ?? [])]);
/** En pocas palabras, para los botones que abren la lista */
export const resumen = (l?: IdPoder[]) => {
  if (!l?.length) {
    return 'cualquiera';
  }

  if (l.length === 1) {
    return PODERES[l[0]].nombre;
  }

  return `${l.length} poderes`;
};
/** Qué hay que saber antes de probar: si faltan cajas o rivales. Vacío si está todo bien */
function falta(c: Cajas): string {
  const l = todas(c);
  if (!l.length) {
    return 'Este hoyo no tiene cajas “?”. Agregale una desde Juego para que den poderes.';
  }

  const r = c.bots()
    ? []
    : IDS.filter(k => !PODERES[k].solo && l.some(p => (p.po?.length ? p.po : c.hoyo().poderes)?.includes(k)));
  return r.length
    ? `${r.map(k => PODERES[k].nombre).join(', ')}: ${r.length > 1 ? 'necesitan' : 'necesita'} un rival. Para probarlo${r.length > 1 ? 's' : ''}, sumá al menos un bot.`
    : '';
}
/** Qué dan las cajas. Es la única lista de poderes del creador y vive en el mapa: la abren la sección Poderes, la caja elegida y la prueba. volver: qué se abre al cerrarla */
export function ventanaCajas(c: Cajas, volver?: () => void) {
  const { n, cuerpo } = ventana('Qué dan las cajas', 640, cerrarModal);
  const S = c.elegidas();
  const varias = S.length > 1;
  n.classList.add('v-prueba');
  let solo = S.some(p => p.po?.length);
  const lee = () => (solo ? S.find(p => p.po?.length)?.po : c.hoyo().poderes) ?? [];
  const pone = (l: IdPoder[]) =>
    c.cambiar(() => {
      for (const o of solo ? S : [c.hoyo()]) {
        const k = (solo ? 'po' : 'poderes') as 'po';
        if (l.length) {
          (o as Pieza)[k] = [...l];
        } else {
          delete (o as Pieza)[k];
        }
      }
    });
  const seg = el(
    `<div class="seg"><button data-s="0">Como las demás</button><button data-s="1">Propios</button></div>`
  );
  const cab = el(
    `<div class="fila entre"><h3 class="grupo">${!S.length ? 'Todas las de este hoyo' : varias ? `Estas ${S.length} cajas dan` : 'Esta caja da'}</h3></div>`
  );
  const cual = el(`<button class="b s" data-v="cualquiera">${ICONO.turnos}<span>Cualquiera</span></button>`);
  const L = el('<div class="ed-pods"></div>');
  const nota = el('<p class="nota" role="status"></p>');
  const ojo = el('<p class="nota ojo"></p>');
  const ap = el(
    `<div class="fila aparte"><span></span><button class="b s" data-v="igualar">Que den lo mismo</button></div>`
  );
  for (const id of IDS) {
    const b = el(
      `<button data-p="${id}" style="--c:${colorDe(id)}" title="${txt(PODERES[id].desc)}">${cubo(id)}<span>${PODERES[id].nombre}</span></button>`
    );
    b.onclick = () => {
      const l = lee();
      pone(l.includes(id) ? l.filter(k => k !== id) : [...l, id]);
      ver();
    };

    L.append(b);
  }

  const ver = () => {
    const l = lee();
    const m = l.length;
    const q = propias(c);
    const f = falta(c);
    L.querySelectorAll<HTMLElement>('[data-p]').forEach(b =>
      b.setAttribute('aria-pressed', String(l.includes(b.dataset.p as IdPoder)))
    );
    seg
      .querySelectorAll<HTMLElement>('[data-s]')
      .forEach(b => b.setAttribute('aria-pressed', String((b.dataset.s === '1') === solo)));
    cual.hidden = solo;
    cual.setAttribute('aria-pressed', String(!m));
    const cuantos = m > 1 ? `solo estos ${m}` : `solo ${resumen(l)}`;
    nota.textContent = solo
      ? m
        ? `${varias ? 'Estas cajas dan' : 'Esta caja da'} ${cuantos}, sin importar lo que den las demás.`
        : 'Elegí los poderes. Mientras no haya ninguno, da lo mismo que las demás.'
      : m
        ? `Las cajas de este hoyo dan ${cuantos}.`
        : `Las cajas dan cualquier poder${c.bots() ? '' : '. Jugando sin rivales, solo los que no necesitan uno; con un bot salen los ' + IDS.length}.`;
    ojo.hidden = !f;
    ojo.textContent = f;
    ap.hidden = !!S.length || !q.length;
    ap.firstElementChild!.textContent =
      q.length > 1
        ? `${q.length} cajas tienen poderes propios y no siguen esta lista.`
        : 'Una caja tiene poderes propios y no sigue esta lista.';
  };

  seg.querySelectorAll<HTMLElement>('[data-s]').forEach(
    b =>
      (b.onclick = () => {
        const v = b.dataset.s === '1';
        if (v === solo) {
          return;
        }

        if (v) {
          const l = c.hoyo().poderes ?? [];
          solo = true;
          if (l.length) {
            pone(l);
          }
        } else {
          pone([]);
          solo = false;
        }

        ver();
      })
  );
  cual.onclick = () => {
    pone([]);
    ver();
  };

  ap.querySelector('button')!.onclick = () => {
    c.cambiar(() => {
      for (const p of propias(c)) {
        delete p.po;
      }
    });
    ver();
  };

  cab.append(S.length ? seg : cual);
  const pie = el(`<div class="fila fin pegada"><button class="b p g"><span>Listo</span></button></div>`);
  pie.querySelector('button')!.onclick = cerrarModal;
  cuerpo.append(cab, ...(S.length ? [cual] : []), nota, ap, ojo, L, pie);
  ver();
  modal(n, volver);
}
/** Mientras se prueba: poderes a la mano sin buscar cajas. No cambia el mapa. solo: no hay rivales. tocar: da o saca ese poder; si devuelve false hay que cerrar */
export function ventanaMano(mano: () => IdPoder[], solo: boolean, tocar: (id: IdPoder) => boolean) {
  const { n, cuerpo } = ventana('Darme poderes', 640, cerrarModal);
  const L = el('<div class="ed-pods"></div>');
  const ver = () =>
    L.querySelectorAll<HTMLElement>('[data-p]').forEach(b =>
      b.setAttribute('aria-pressed', String(mano().includes(b.dataset.p as IdPoder)))
    );
  n.classList.add('v-prueba');
  for (const id of IDS) {
    const b = el(
      `<button data-p="${id}" style="--c:${colorDe(id)}" title="${txt(PODERES[id].desc)}">${cubo(id)}<span>${PODERES[id].nombre}</span></button>`
    );
    b.onclick = () => {
      if (tocar(id)) {
        ver();
      } else {
        cerrarModal();
      }
    };

    L.append(b);
  }

  const pie = el(`<div class="fila fin pegada"><button class="b p g"><span>Listo</span></button></div>`);
  pie.querySelector('button')!.onclick = cerrarModal;
  cuerpo.append(
    el(
      `<p class="nota">Tocá los que quieras probar: los tenés al instante, hasta ${MAX_PODERES} a la vez. No cambia lo que dan las cajas.</p>`
    ),
    ...(solo
      ? [
          el(
            '<p class="nota ojo">Estás sin rivales. Si elegís un poder que necesita uno, se suma un bot y el hoyo empieza de nuevo.</p>'
          )
        ]
      : []),
    L,
    pie
  );
  ver();
  modal(n);
}
/** Ventana para elegir los bots de la prueba, con un resumen de lo que dan las cajas. listo: hay que empezar (o empezar de nuevo) */
export function opcionesPrueba(
  q: Prueba,
  op: { corriendo: boolean; cajas: Cajas },
  listo: (q: Prueba) => void
) {
  const e = pruebaSana(q);
  const c: Cajas = { ...op.cajas, bots: () => e.bots };
  const antes = firma(c);
  let ya = false;
  const abrir = () => {
    const { n, cuerpo } = ventana('Bots y poderes', 640, cerrarModal);
    n.classList.add('v-prueba');
    const f = el(
      `<div class="fila entre"><b>Bots que juegan con vos</b><span class="mm"><button class="b s i" data-b="-1" aria-label="Menos bots">−</button><output class="num"></output><button class="b s i" data-b="1" aria-label="Más bots">+</button></span></div>`
    );
    const h = c.hoyo().poderes ?? [];
    const q = propias(c).length;
    const ojo = el('<p class="nota ojo" role="status"></p>');
    const r = el(
      `<div class="fila entre"><h3 class="grupo">Qué dan las cajas</h3><button class="b s" data-v="cajas">${ICONO.lapiz}<span>Cambiar</span></button></div>`
    );
    const l = el(
      `<div class="res-cajas">${h.length ? h.map(k => `<span title="${PODERES[k].nombre}">${cubo(k)}<small>${PODERES[k].nombre}</small></span>`).join('') : '<b>Cualquier poder</b>'}</div>`
    );
    const nota = el(
      `<p class="nota">${q ? `${q > 1 ? `${q} cajas tienen` : 'Una caja tiene'} poderes propios. ` : ''}Se guarda en el mapa.</p>`
    );
    const ver = () => {
      const t = falta(c);
      f.querySelector('output')!.textContent = String(e.bots);
      f.querySelectorAll<HTMLButtonElement>('[data-b]').forEach(b => {
        b.disabled = e.bots + +b.dataset.b! < 0 || e.bots + +b.dataset.b! > MAX_BOTS;
      });
      ojo.hidden = !t;
      ojo.textContent = t;
    };

    f.querySelectorAll<HTMLElement>('[data-b]').forEach(
      b =>
        (b.onclick = () => {
          e.bots += +b.dataset.b!;
          ver();
        })
    );
    r.querySelector('button')!.onclick = () => ventanaCajas(c, abrir);
    const pie = el(
      `<div class="fila fin pegada"><button class="b p g">${op.corriendo ? ICONO.turnos : ICONO.solo}<span>${op.corriendo ? 'Empezar de nuevo así' : 'Probar así'}</span></button></div>`
    );
    pie.querySelector('button')!.onclick = () => {
      ya = true;
      cerrarModal();
      listo(e);
    };

    cuerpo.append(f, r, l, nota, ojo, pie);
    ver();
    modal(n, () => {
      if (!ya && op.corriendo && firma(c) !== antes) {
        ya = true;
        listo(e);
      }
    }); // cambiar poderes a mitad de la prueba la empieza de nuevo, aunque se cierre con la cruz
  };

  abrir();
}
