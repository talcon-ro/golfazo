/* Qué cambia al tirar de cada manija */

import { GRADO, clamp } from '../../comun/numeros';
import { ADORNOS } from '../../escena/adornos/adornos';
import { mover } from '../../mapas/mover';
import { aHoyo, aPieza, con, esCamino, type PiezaCompleta } from '../../mapas/piezas';
import { conCola } from '../../mapas/puntas';
import type { Pieza } from '../../mapas/tipos';
import { armarHoyo } from '../armar';
import { aLaGrilla } from '../acomodar';
import { puntoDelHoyo } from '../camara';
import type { Editor } from '../editor';
import { r2, type GestoManija } from '../tipos';
import { girarSobreElPiso } from './girar';

/** Lo que necesita saber una manija mientras se tira de ella */
interface Tiron {
  ed: Editor;
  pieza: Pieza;
  /** cómo era la pieza antes de tirar, con todas sus medidas */
  antes: PiezaCompleta;
  /** todas las del hoyo */
  piezas: Pieza[];
  /** dónde está el dedo: en el hoyo [x, v] y en la pieza [l a la derecha, s adelante] */
  en: [number, number];
  l: number;
  s: number;
  /** cuánto se movió hacia el costado, en píxeles, y hacia arriba, en metros */
  costado: number;
  subio: number;
  /** cuánto giró alrededor de la pieza, en grados */
  giro: number;
  /** sin imán ni grilla */
  libre: boolean;
  /** los caminos enganchados a este lo acompañan */
  acompanan: boolean;
}

export function tirarDelAsa(ed: Editor, g: GestoManija, x: number, y: number, libre: boolean) {
  // siempre se parte de cómo estaba todo al empezar: así volver con el dedo deja las cosas como estaban
  const piezas = JSON.parse(g.antes) as Pieza[];
  ed.hoyo.piezas = piezas;
  const p = piezas.find(q => q.i === g.pieza)!;
  const en = puntoDelHoyo(ed, x, y, g.altura);
  if (!en) {
    return;
  }

  const [l, s] = aPieza(p, en[0], en[1]);
  const tiron: Tiron = {
    ed,
    pieza: p,
    antes: con(p),
    piezas,
    en,
    l,
    s,
    costado: x - g.x0,
    subio: (g.y - y) / g.pixelesPorMetro,
    giro: Math.atan2(en[1] - p.v, en[0] - p.x) / GRADO - g.anguloInicial,
    libre,
    acompanan: ed.arrastraLoQueSigue || ed.facil
  };
  if (g.manija in AL_TIRAR) {
    AL_TIRAR[g.manija](tiron);
  } else if (g.manija[0] === 'v') {
    llevarVertice(tiron, +g.manija.slice(1));
  }

  g.faltaMirar = true;
  mostrar(ed);
}
/** Rearma el hoyo mientras se tira, pero sin trabar: si tarda, espera un poco antes de volver a hacerlo */
function mostrar(ed: Editor) {
  const t = performance.now();
  if (t <= ed.proximoArmado) {
    ed.armadoPendiente = ed.proximoArmado;
    return;
  }

  armarHoyo(ed);
  ed.proximoArmado = performance.now() + Math.max(30, (performance.now() - t) * 1.6);
  ed.armadoPendiente = 0;
}

/* ---------- medidas redondeadas ---------- */
const medida = ({ ed, libre }: Tiron, n: number, minimo: number) => Math.max(minimo, aLaGrilla(ed, n, libre));
/** Las alturas van de a pasos más chicos que la grilla */
function altura({ ed, libre }: Tiron, n: number): number {
  if (libre) {
    return r2(n);
  }

  const paso = pasoDeAltura(ed);
  return r2(Math.round(n / paso) * paso);
}
function pasoDeAltura({ facil, paso }: Editor): number {
  if (facil) {
    return 0.3;
  }

  return paso ? Math.min(0.25, paso) : 0.01;
}
const conLoQueSigue = ({ pieza: p, piezas, acompanan }: Tiron, cambiar: () => void) => {
  if (acompanan) {
    conCola(p, piezas, cambiar);
  } else {
    cambiar();
  }
};

/* ---------- una por manija ---------- */
const AL_TIRAR: Record<string, (t: Tiron) => void> = {
  /** el final de un tramo: el principio se queda donde está */
  fin: t => {
    const { pieza: p, antes, s, acompanan } = t;
    conLoQueSigue(t, () => {
      const largo = medida(t, s + antes.la / 2, 0.6);
      if (!acompanan) {
        [p.x, p.v] = aHoyo(p, 0, (largo - antes.la) / 2);
      }

      p.la = largo;
    });
  },
  ini: t => {
    const { pieza: p, antes, s } = t;
    const largo = medida(t, antes.la / 2 - s, 0.6);
    [p.x, p.v] = aHoyo(p, 0, (antes.la - largo) / 2);
    p.la = largo;
  },
  ancho: t => {
    t.pieza.an = medida(t, Math.abs(t.l) * 2, 0.3);
  },
  anchoT: t => {
    t.pieza.an = medida(t, Math.max(0.4, t.antes.an + t.costado * 0.02), 0.4);
  },
  largo: t => {
    t.pieza.la = medida(t, Math.abs(t.s) * 2, 0.3);
  },
  largo2: t => {
    t.pieza.la = medida(t, largoHastaElDedo(t), 0.6);
  },
  tam: ({ pieza: p, antes, l, s }) => {
    p.s = clamp(r2(Math.hypot(l, s) / (ADORNOS[antes.q]?.radio ?? 1)), 0.2, 12);
  },
  arco: t => {
    const { pieza: p, antes, l, s, libre } = t;
    const lado = Math.sign(antes.gr) || 1;
    const grados = Math.atan2(s, antes.r - l * lado) / GRADO + Math.abs(antes.gr) / 2;
    const deA15 = Math.round((grados < -60 ? grados + 360 : grados) / 15) * 15;
    conLoQueSigue(t, () => {
      p.gr = r2(clamp(libre ? grados : deA15, 5, 345) * lado);
    });
  },
  radio: t => {
    const { pieza: p, antes, l, s } = t;
    p.r = medida(t, Math.hypot(l, s), 0.6);
    if (p.t === 'anillo') {
      p.ri = Math.min(antes.ri, p.r - 0.5);
    }
  },
  radio2: t => {
    t.pieza.ri = clamp(medida(t, Math.hypot(t.l, t.s), 0.1), 0.1, t.antes.r - 0.5);
  },
  rampa: t => {
    conLoQueSigue(t, () => {
      t.pieza.su = altura(t, t.antes.su + t.subio);
    });
  },
  alza: t => subir(t, altura(t, t.pieza.h + t.subio) - t.pieza.h),
  salto: t => {
    t.pieza.al = Math.max(0.3, altura(t, t.antes.al + t.subio));
  },
  /** hasta dónde va un bloque móvil */
  va: ({ ed, pieza: p, l, s, libre }) => {
    p.rx = aLaGrilla(ed, l, libre);
    p.rv = aLaGrilla(ed, s, libre);
  },
  /** la altura del vértice elegido */
  vh: t => {
    const cual = t.ed.puntoElegido * 3 + 2;
    t.pieza.pts![cual] = altura(t, t.pieza.pts![cual] + t.subio);
  },
  punta0: t => llevarPuntaDelMuro(t, -1),
  punta1: t => llevarPuntaDelMuro(t, 1),
  gira: t => girarSobreElPiso(t.ed, t.pieza, t.piezas, gradosRedondos(t))
};

function largoHastaElDedo({ pieza: p, l, s }: Tiron): number {
  switch (p.t) {
    case 'aspa':
      return Math.hypot(l, s);
    case 'muro':
      return Math.hypot(l, s) * 2 - 1;
    default:
      return s;
  }
}
/** Una torre sube con los adornos que tenga encima */
function subir({ pieza: p, antes, piezas }: Tiron, cuanto: number) {
  if (esCamino(p)) {
    mover([p], 0, 0, 0, 0, 0, cuanto);
    return;
  }

  const encimaDeLaTorre = piezas.filter(b => {
    if (p.t !== 'torre' || b.t !== 'adorno' || Math.abs(b.h - antes.h) >= 0.02) {
      return false;
    }

    const [l, s] = aPieza(p, b.x, b.v);
    return Math.abs(l) <= antes.an / 2 && Math.abs(s) <= antes.la / 2;
  });
  for (const b of [p, ...encimaDeLaTorre]) {
    b.h = r2(b.h + cuanto);
  }
}
/** La otra punta se queda quieta. lado: 1 la derecha, -1 la izquierda */
function llevarPuntaDelMuro({ ed, pieza: p, antes, en, libre }: Tiron, lado: 1 | -1) {
  const quieta = aHoyo(p, (-lado * antes.la) / 2, 0);
  const movida = en.map(n => aLaGrilla(ed, n, libre));
  const [desde, hasta] = lado > 0 ? [quieta, movida] : [movida, quieta];
  const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1]);
  if (largo < 0.3) {
    return;
  }

  p.x = r2((desde[0] + hasta[0]) / 2);
  p.v = r2((desde[1] + hasta[1]) / 2);
  p.la = r2(largo);
  p.g = r2(Math.atan2(hasta[1] - desde[1], hasta[0] - desde[0]) / GRADO);
}
/** De a 15 grados y derecho a la grilla. Un camino suelto en modo experto, de a 5 desde donde esté */
function gradosRedondos({ pieza: p, giro, libre, acompanan }: Tiron): number {
  if (libre) {
    return r2(giro);
  }

  return acompanan || !esCamino(p) ? Math.round((p.g + giro) / 15) * 15 - p.g : Math.round(giro / 5) * 5;
}
function llevarVertice({ ed, pieza: p, en, libre }: Tiron, i: number) {
  if (!p.pts || i * 3 >= p.pts.length) {
    return;
  }

  const [l, s] = aPieza(p, aLaGrilla(ed, en[0], libre), aLaGrilla(ed, en[1], libre));
  p.pts[i * 3] = r2(l);
  p.pts[i * 3 + 1] = r2(s);
}
