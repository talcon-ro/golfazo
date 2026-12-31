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

export function tirarDelAsa(ed: Editor, gesto: GestoManija, x: number, y: number, libre: boolean) {
  // siempre se parte de cómo estaba todo al empezar: así volver con el dedo deja las cosas como estaban
  const piezas = JSON.parse(gesto.antes) as Pieza[];
  ed.hoyo.piezas = piezas;
  const pieza = piezas.find(otra => otra.i === gesto.pieza)!;
  const en = puntoDelHoyo(ed, x, y, gesto.altura);
  if (!en) {
    return;
  }

  const [l, s] = aPieza(pieza, en[0], en[1]);
  const tiron: Tiron = {
    ed,
    pieza,
    antes: con(pieza),
    piezas,
    en,
    l,
    s,
    costado: x - gesto.x0,
    subio: (gesto.y - y) / gesto.pixelesPorMetro,
    giro: Math.atan2(en[1] - pieza.v, en[0] - pieza.x) / GRADO - gesto.anguloInicial,
    libre,
    acompanan: ed.arrastraLoQueSigue || ed.facil
  };
  if (gesto.manija in AL_TIRAR) {
    AL_TIRAR[gesto.manija](tiron);
  } else if (gesto.manija[0] === 'v') {
    llevarVertice(tiron, +gesto.manija.slice(1));
  }

  gesto.faltaMirar = true;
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
const conLoQueSigue = ({ pieza, piezas, acompanan }: Tiron, cambiar: () => void) => {
  if (acompanan) {
    conCola(pieza, piezas, cambiar);
  } else {
    cambiar();
  }
};

/* ---------- una por manija ---------- */
const AL_TIRAR: Record<string, (tiron: Tiron) => void> = {
  /** el final de un tramo: el principio se queda donde está */
  fin: tiron => {
    const { pieza, antes, s, acompanan } = tiron;
    conLoQueSigue(tiron, () => {
      const largo = medida(tiron, s + antes.la / 2, 0.6);
      if (!acompanan) {
        [pieza.x, pieza.v] = aHoyo(pieza, 0, (largo - antes.la) / 2);
      }

      pieza.la = largo;
    });
  },
  ini: tiron => {
    const { pieza, antes, s } = tiron;
    const largo = medida(tiron, antes.la / 2 - s, 0.6);
    [pieza.x, pieza.v] = aHoyo(pieza, 0, (antes.la - largo) / 2);
    pieza.la = largo;
  },
  ancho: tiron => {
    tiron.pieza.an = medida(tiron, Math.abs(tiron.l) * 2, 0.3);
  },
  anchoT: tiron => {
    tiron.pieza.an = medida(tiron, Math.max(0.4, tiron.antes.an + tiron.costado * 0.02), 0.4);
  },
  largo: tiron => {
    tiron.pieza.la = medida(tiron, Math.abs(tiron.s) * 2, 0.3);
  },
  largo2: tiron => {
    tiron.pieza.la = medida(tiron, largoHastaElDedo(tiron), 0.6);
  },
  /** el de un borde portal va a lo ancho */
  largo3: tiron => {
    tiron.pieza.la = medida(tiron, Math.abs(tiron.l) * 2, 0.9);
  },
  tam: ({ pieza, antes, l, s }) => {
    pieza.s = clamp(r2(Math.hypot(l, s) / (ADORNOS[antes.q]?.radio ?? 1)), 0.2, 12);
  },
  arco: tiron => {
    const { pieza, antes, l, s, libre } = tiron;
    const lado = Math.sign(antes.gr) || 1;
    const grados = Math.atan2(s, antes.r - l * lado) / GRADO + Math.abs(antes.gr) / 2;
    const deA15 = Math.round((grados < -60 ? grados + 360 : grados) / 15) * 15;
    conLoQueSigue(tiron, () => {
      pieza.gr = r2(clamp(libre ? grados : deA15, 5, 345) * lado);
    });
  },
  radio: tiron => {
    const { pieza, antes, l, s } = tiron;
    pieza.r = medida(tiron, Math.hypot(l, s), 0.6);
    if (pieza.t === 'anillo') {
      pieza.ri = Math.min(antes.ri, pieza.r - 0.5);
    }
  },
  radio2: tiron => {
    tiron.pieza.ri = clamp(medida(tiron, Math.hypot(tiron.l, tiron.s), 0.1), 0.1, tiron.antes.r - 0.5);
  },
  rampa: tiron => {
    conLoQueSigue(tiron, () => {
      tiron.pieza.su = altura(tiron, tiron.antes.su + tiron.subio);
    });
  },
  alza: tiron => subir(tiron, altura(tiron, tiron.pieza.h + tiron.subio) - tiron.pieza.h),
  salto: tiron => {
    tiron.pieza.al = Math.max(0.3, altura(tiron, tiron.antes.al + tiron.subio));
  },
  /** hasta dónde va un bloque móvil */
  va: ({ ed, pieza, l, s, libre }) => {
    pieza.rx = aLaGrilla(ed, l, libre);
    pieza.rv = aLaGrilla(ed, s, libre);
  },
  /** la altura del vértice elegido */
  vh: tiron => {
    const cual = tiron.ed.puntoElegido * 3 + 2;
    tiron.pieza.pts![cual] = altura(tiron, tiron.pieza.pts![cual] + tiron.subio);
  },
  punta0: tiron => llevarPuntaDelMuro(tiron, -1),
  punta1: tiron => llevarPuntaDelMuro(tiron, 1),
  gira: tiron => girarSobreElPiso(tiron.ed, tiron.pieza, tiron.piezas, gradosRedondos(tiron))
};

function largoHastaElDedo({ pieza, l, s }: Tiron): number {
  switch (pieza.t) {
    case 'aspa':
      return Math.hypot(l, s);
    case 'muro':
      return Math.hypot(l, s) * 2 - 1;
    default:
      return s;
  }
}
/** Una torre sube con los adornos que tenga encima */
function subir({ pieza, antes, piezas }: Tiron, cuanto: number) {
  if (esCamino(pieza)) {
    mover([pieza], 0, 0, 0, 0, 0, cuanto);
    return;
  }

  const encimaDeLaTorre = piezas.filter(b => {
    if (pieza.t !== 'torre' || b.t !== 'adorno' || Math.abs(b.h - antes.h) >= 0.02) {
      return false;
    }

    const [l, s] = aPieza(pieza, b.x, b.v);
    return Math.abs(l) <= antes.an / 2 && Math.abs(s) <= antes.la / 2;
  });
  for (const b of [pieza, ...encimaDeLaTorre]) {
    b.h = r2(b.h + cuanto);
  }
}
/** La otra punta se queda quieta. lado: 1 la derecha, -1 la izquierda */
function llevarPuntaDelMuro({ ed, pieza, antes, en, libre }: Tiron, lado: 1 | -1) {
  const quieta = aHoyo(pieza, (-lado * antes.la) / 2, 0);
  const movida = en.map(n => aLaGrilla(ed, n, libre));
  const [desde, hasta] = lado > 0 ? [quieta, movida] : [movida, quieta];
  const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1]);
  if (largo < 0.3) {
    return;
  }

  pieza.x = r2((desde[0] + hasta[0]) / 2);
  pieza.v = r2((desde[1] + hasta[1]) / 2);
  pieza.la = r2(largo);
  pieza.g = r2(Math.atan2(hasta[1] - desde[1], hasta[0] - desde[0]) / GRADO);
}
/** De a 15 grados y derecho a la grilla. Un camino suelto en modo experto, de a 5 desde donde esté */
function gradosRedondos({ pieza, giro, libre, acompanan }: Tiron): number {
  if (libre) {
    return r2(giro);
  }

  return acompanan || !esCamino(pieza)
    ? Math.round((pieza.g + giro) / 15) * 15 - pieza.g
    : Math.round(giro / 5) * 5;
}
function llevarVertice({ ed, pieza, en, libre }: Tiron, i: number) {
  if (!pieza.pts || i * 3 >= pieza.pts.length) {
    return;
  }

  const [l, s] = aPieza(pieza, aLaGrilla(ed, en[0], libre), aLaGrilla(ed, en[1], libre));
  pieza.pts[i * 3] = r2(l);
  pieza.pts[i * 3 + 1] = r2(s);
}
