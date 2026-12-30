/* Mouse y dedos: lo que pasa al bajar, mover y soltar */

import { caras } from '../mapas/caras';
import { esCamino } from '../mapas/piezas';
import { foto } from '../mapas/tapar';
import { sonar } from '../sonido/sonar';
import { hacerAccion } from './acciones';
import { agregarFicha } from './agregar';
import { altoDePieza, armarHoyo, revisarHoyo } from './armar';
import { agarrarFicha, agarrarPiezas, arrastrarPiezas, mirarSiTapa, soltarPiezas } from './arrastrar';
import { ponerVertice, quitarVertice, tirarDelAsa } from './asas';
import { acercarVista, correrVista, enPantalla, girarVista, puntoDelHoyo } from './camara';
import { avisarCambio, copiaDelHoyo, despejarHoyos, marcarQueNoTapa } from './cambios';
import { asaDebajo, bordeDebajo, piezaDebajo } from './debajo';
import type { Editor } from './editor';
import { conSuGrupo, elegirHerramienta, elegirPieza } from './elegir';
import { abrirArchivo } from './hojas/mapa';
import { irAlHoyo } from './hoyos';
import { FICHAS } from './paleta';
import { cerrarHoja, elegirCajon, marcarOrillas, ponerAlDia, ponerMano } from './paneles';
import { G, type Herr } from './tipos';
import { agregarTrazo, borrarDebajo, cambiarPared, empezarTrazo } from './trazo';

/* ---------------- gestos ---------------- */
export function escucharPantalla(ed: Editor) {
  const l = ed.lz;
  l.addEventListener('pointerdown', e => alBajar(ed, e));
  l.addEventListener('pointermove', e => alMover(ed, e));
  l.addEventListener('pointerup', e => alSoltar(ed, e));
  l.addEventListener('pointercancel', e => alSoltar(ed, e, true));
  l.addEventListener('pointerleave', () => {
    if (!ed.gesto) {
      ed.cursor = null;
    }
  });
  l.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      acercarVista(ed, Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY);
    },
    { passive: false }
  );
  l.addEventListener('dblclick', e => {
    const p = ed.una;
    const a = asaDebajo(ed, e.clientX, e.clientY);
    if (p && a?.k[0] === 'v' && a.k !== 'vh' && a.k !== 'va') {
      quitarVertice(ed, p, +a.k.slice(1));
    }
  });
  const guia = (e: PointerEvent) => {
    if (ed.vivo) {
      ponerMano(ed, e);
    }
  };

  addEventListener('pointerdown', guia);
  addEventListener('pointermove', guia);
  addEventListener('pointerup', e => {
    setTimeout(guia, 0, e);
  });
  addEventListener('keydown', ed.tecla);
  addEventListener('keyup', ed.sube);
  addEventListener('pagehide', ed.yaSeVa);
  ed.n.addEventListener('dragover', e => e.preventDefault());
  ed.n.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer?.files[0];
    if (f) {
      void abrirArchivo(ed, f);
    }
  });
  ed.n.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a],[data-h],[data-c],[data-k],[data-m]');
    if (!b || b.closest('.ed-hoja')) {
      return;
    }

    if (b.dataset.h) {
      elegirHerramienta(ed, b.dataset.h as Herr);
    } else if (b.dataset.c) {
      if (ed.hojaAbierta === 'ambiente') {
        cerrarHoja(ed);
      }

      elegirCajon(ed, b.dataset.c);
    } else if (b.dataset.k) {
      irAlHoyo(ed, +b.dataset.k);
    } else if (b.dataset.m) {
      if (ed.facil !== (b.dataset.m === '1')) {
        hacerAccion(ed, 'modo');
      }
    } else {
      hacerAccion(ed, b.dataset.a!);
    }
  });
  const t = ed.n.querySelector<HTMLElement>('.ed-tira')!;
  t.addEventListener('scroll', () => marcarOrillas(ed), { passive: true });
  new ResizeObserver(() => marcarOrillas(ed)).observe(t);
  ed.n
    .querySelectorAll<HTMLElement>('[data-ir]')
    .forEach(
      b => (b.onclick = () => t.scrollBy({ left: +b.dataset.ir! * t.clientWidth * 0.8, behavior: 'smooth' }))
    );
  t.addEventListener(
    'wheel',
    e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        t.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false }
  );
  t.addEventListener('pointerdown', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-f]');
    if (!b || e.button) {
      return;
    }

    const f = FICHAS.find(q => q.id === b.dataset.f)!;
    ed.gesto = { t: 'ficha', f, x: e.clientX, y: e.clientY };
    const id = e.pointerId;
    const m = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }

      const g = ed.gesto;
      if (g?.t === 'ficha') {
        if (
          g.y - e.clientY > 14 ||
          (e.pointerType === 'mouse' && Math.hypot(g.x - e.clientX, g.y - e.clientY) > 8)
        ) {
          agarrarFicha(ed, g.f, e.clientX, e.clientY);
        }
      } else if (g?.t === 'mover') {
        arrastrarPiezas(ed, e.clientX, e.clientY, e.altKey);
      }
    };

    const s = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }

      removeEventListener('pointermove', m);
      removeEventListener('pointerup', s);
      removeEventListener('pointercancel', s);
      const g = ed.gesto;
      ed.gesto = null;
      if (g?.t === 'ficha') {
        if (e.type === 'pointerup') {
          agregarFicha(ed, g.f);
        }
      } else if (g?.t === 'mover') {
        soltarPiezas(ed, g, e.type !== 'pointerup');
      }
    };

    addEventListener('pointermove', m);
    addEventListener('pointerup', s);
    addEventListener('pointercancel', s);
  });
}
export function alBajar(ed: Editor, e: PointerEvent) {
  ed.lz.setPointerCapture(e.pointerId);
  if (ed.previa) {
    ed.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    ed.gesto = { t: 'camara', orbita: true };
    return;
  }

  (document.activeElement as HTMLElement | null)?.blur?.();
  ed.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  ed.cursor = { x: e.clientX, y: e.clientY };
  const x = e.clientX;
  const y = e.clientY;
  const dedo = e.pointerType !== 'mouse';
  if (ed.dedos.size === 2) {
    const g = ed.gesto;
    ed.gesto = null;
    if (g?.t === 'mover') {
      soltarPiezas(ed, g, true);
    } else if (g?.t === 'asa') {
      armarHoyo(ed);
    }

    const [a, b] = [...ed.dedos.values()];
    ed.pinza = {
      d: Math.hypot(a.x - b.x, a.y - b.y),
      a: Math.atan2(b.y - a.y, b.x - a.x),
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };
    return;
  }

  if (ed.dedos.size > 2) {
    return;
  }

  if (e.button === 2 || e.button === 1 || ed.espacio) {
    ed.gesto = { t: 'camara', orbita: e.button === 2 };
    return;
  }

  if (e.button) {
    return;
  }

  if (ed.herr === 'dibujo') {
    const h0 = empezarTrazo(ed, x, y);
    const q = puntoDelHoyo(ed, x, y, h0);
    if (q) {
      ed.gesto = { t: 'dibujo', l: [q], h: h0 };
    }

    return;
  }

  if (ed.herr === 'goma') {
    ed.gesto = { t: 'goma', n: 0 };
    borrarDebajo(ed, x, y, dedo);
    return;
  }

  if (ed.herr === 'pared') {
    const b = bordeDebajo(ed, x, y);
    if (b) {
      ed.gesto = { t: 'pared', pone: b.abierto, vistos: new Set() };
      cambiarPared(ed, b);
    } else {
      ed.gesto = { t: 'camara', orbita: false };
    }

    return;
  }

  const a = asaDebajo(ed, x, y, dedo);
  const p = ed.una;
  if (a && p) {
    let k = a.k;
    if (k[0] === 'm') {
      ed.pasado.push(copiaDelHoyo(ed));
      ed.futuro = [];
      const i = +k.slice(1);
      ponerVertice(p, i);
      k = 'v' + (i + 1);
      ed.vert = i + 1;
    } else if (k[0] === 'v' && k !== 'vh' && k !== 'va') {
      ed.vert = +k.slice(1);
      ponerAlDia(ed);
    }

    const s = enPantalla(ed, p.x, p.v, altoDePieza(ed, p));
    const s1 = enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 1);
    const q = puntoDelHoyo(ed, x, y, a.h) ?? [p.x, p.v];
    ed.gesto = {
      t: 'asa',
      k,
      ini: JSON.stringify(ed.hoyo.piezas),
      i: p.i,
      h: a.h,
      y,
      esc: Math.max(9, Math.hypot(s1.x - s.x, s1.y - s.y)),
      a0: Math.atan2(q[1] - p.v, q[0] - p.x) / G,
      x0: x,
      movio: a.k[0] === 'm'
    };
    return;
  }

  const suma = e.shiftKey || e.ctrlKey || e.metaKey;
  if (ed.herr === 'marco' || (!ed.facil && suma)) {
    const p = suma || ed.herr !== 'marco' ? piezaDebajo(ed, x, y, dedo, e.altKey) : null;
    if (p) {
      elegirPieza(ed, p, true);
      return;
    }

    ed.gesto = { t: 'marco', x, y, x1: x, y1: y, suma };
    return;
  }

  const q = piezaDebajo(ed, x, y, dedo, e.altKey);
  if (q) {
    const ya = ed.sel.has(q.i);
    ed.gesto = { t: 'toque', p: q, x, y, ya };
    if (!ya) {
      elegirPieza(ed, q);
    }

    return;
  }

  ed.gesto = { t: 'camara', orbita: false };
  if (ed.sel.size) {
    ed.sel.clear();
    ed.vert = -1;
    ponerAlDia(ed);
  }
}
export function alMover(ed: Editor, e: PointerEvent) {
  const a = ed.dedos.get(e.pointerId);
  ed.cursor = { x: e.clientX, y: e.clientY };
  if (!a) {
    ed.lz.classList.toggle(
      'sobre',
      !ed.previa &&
        ed.herr === 'mano' &&
        !!(asaDebajo(ed, e.clientX, e.clientY) || piezaDebajo(ed, e.clientX, e.clientY))
    );
    return;
  }

  const x0 = a.x;
  const y0 = a.y;
  a.x = e.clientX;
  a.y = e.clientY;
  if (ed.previa) {
    if (e.pointerId === [...ed.dedos.keys()][0]) {
      ed.giro -= (a.x - x0) * 0.0062;
    }

    return;
  }

  if (ed.dedos.size === 2 && ed.pinza) {
    const [p, q] = [...ed.dedos.values()];
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    const an = Math.atan2(q.y - p.y, q.x - p.x);
    const x = (p.x + q.x) / 2;
    const y = (p.y + q.y) / 2;
    const P = ed.pinza;
    let g = an - P.a;
    if (g > Math.PI) {
      g -= 2 * Math.PI;
    }

    if (g < -Math.PI) {
      g += 2 * Math.PI;
    }

    acercarVista(ed, P.d / Math.max(20, d), x, y);
    if (ed.arriba) {
      correrVista(ed, P.x, P.y, x, y);
    } else {
      girarVista(ed, (x - P.x) * 0.8, (y - P.y) * 0.8);
    }

    ed.meta.yaw += g;
    ed.pinza = { d, a: an, x, y };
    return;
  }

  if (ed.dedos.size > 1) {
    return;
  }

  const g = ed.gesto;
  const x = e.clientX;
  const y = e.clientY;
  if (!g) {
    return;
  }

  const dedo = e.pointerType !== 'mouse';
  switch (g.t) {
    case 'camara':
      if (g.orbita) {
        girarVista(ed, x - x0, y - y0);
      } else {
        correrVista(ed, x0, y0, x, y);
      }

      break;
    case 'marco':
      g.x1 = x;
      g.y1 = y;
      break;
    case 'dibujo': {
      const q = puntoDelHoyo(ed, x, y, g.h);
      const u = g.l[g.l.length - 1];
      if (q && Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.3) {
        g.l.push(q);
      }

      break;
    }
    case 'goma':
      borrarDebajo(ed, x, y, dedo);
      break;
    case 'pared': {
      const b = bordeDebajo(ed, x, y);
      if (b) {
        cambiarPared(ed, b);
      }

      break;
    }
    case 'toque':
      if (Math.hypot(x - g.x, y - g.y) > (dedo ? 9 : 5)) {
        if (g.p.fija && !e.altKey) {
          ed.gesto = null;
          break;
        }

        agarrarPiezas(ed, g.p, g.x, g.y);
        arrastrarPiezas(ed, x, y, e.altKey);
      }

      break;
    case 'mover':
      arrastrarPiezas(ed, x, y, e.altKey);
      break;
    case 'asa':
      g.movio = true;
      tirarDelAsa(ed, g, x, y, e.altKey);
      break;
  }
}
export function alSoltar(ed: Editor, e: PointerEvent, corte = false) {
  ed.dedos.delete(e.pointerId);
  if (ed.dedos.size < 2) {
    ed.pinza = null;
  }

  if (e.pointerType !== 'mouse') {
    ed.cursor = null;
  }

  if (ed.dedos.size) {
    ed.gesto = null;
    return;
  }

  const g = ed.gesto;
  ed.gesto = null;
  if (!g) {
    return;
  }

  switch (g.t) {
    case 'mover':
      soltarPiezas(ed, g, corte);
      break;
    case 'asa':
      ed.tArm = 0;
      if (g.movio) {
        mirarSiTapa(ed, g);
        if (g.tapa) {
          ed.hoyo.piezas = JSON.parse(g.ok ?? g.ini);
          marcarQueNoTapa(ed);
        }

        const l = JSON.stringify(ed.hoyo.piezas);
        if (l !== g.ini && g.k[0] !== 'm') {
          const f = ed.hoyo.piezas;
          ed.hoyo.piezas = JSON.parse(g.ini);
          const antes = copiaDelHoyo(ed);
          ed.hoyo.piezas = f;
          despejarHoyos(ed, foto(JSON.parse(g.ini)));
          if (ed.pasado[ed.pasado.length - 1] !== antes) {
            ed.pasado.push(antes);
          }

          ed.futuro = [];
          ed.ultClave = '';
        }

        avisarCambio(ed);
        sonar('bloque', 0.5);
      }

      break;
    case 'dibujo':
      if (!corte) {
        agregarTrazo(ed, g.l, g.h);
      }

      break;
    case 'goma':
      if (g.n) {
        avisarCambio(ed);
      }

      break;
    case 'pared':
      if (g.vistos.size) {
        avisarCambio(ed);
      }

      break;
    case 'toque':
      if (!corte && g.ya && ed.sel.size > 1 && !g.p.gru) {
        ed.sel.clear();
        elegirPieza(ed, g.p);
      }

      break;
    case 'marco': {
      const x0 = Math.min(g.x, g.x1);
      const x1 = Math.max(g.x, g.x1);
      const y0 = Math.min(g.y, g.y1);
      const y1 = Math.max(g.y, g.y1);
      if (!g.suma) {
        ed.sel.clear();
      }

      if (x1 - x0 > 5) {
        for (const p of ed.hoyo.piezas) {
          if (!p.fija) {
            const l = esCamino(p)
              ? caras(p).flatMap(c => c.p.map((q, i) => enPantalla(ed, q[0], q[1], c.h[i])))
              : [enPantalla(ed, p.x, p.v, altoDePieza(ed, p))];
            if (l.every(s => s.z < 1 && s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1)) {
              for (const q of conSuGrupo(ed, p)) {
                ed.sel.add(q.i);
              }
            }
          }
        }
      }

      if (ed.sel.size) {
        const s = new Set(ed.sel);
        elegirHerramienta(ed, 'mano');
        ed.sel = s;
      }

      ponerAlDia(ed);
      break;
    }
  }

  revisarLuego(ed);
}
export function revisarLuego(ed: Editor) {
  clearTimeout(ed.tAv);
  ed.tAv = window.setTimeout(() => revisarHoyo(ed), 150);
}
