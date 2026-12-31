/* Camino dibujado a mano, goma y paredes */

import { encima } from '../mapas/altura';
import { libreId } from '../mapas/arreglar';
import { bordes, caras, type Borde } from '../mapas/caras';
import { esCamino } from '../mapas/piezas';
import { puntaDe, puntas } from '../mapas/puntas';
import type { Pieza } from '../mapas/tipos';
import { distSeg } from '../mundo/geometria';
import { sonar } from '../sonido/sonar';
import { llevarHoyoALaPunta } from './agregar';
import { altoDePieza, alturaDelPiso, armarHoyo } from './armar';
import { alturaBase, levantarPolvo } from './acomodar';
import { enPantalla, puntoDelHoyo } from './camara';
import { copiaDelHoyo } from './cambios';
import { piezaDebajo, type BordeDebajo } from './debajo';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { yaVioLaMano } from './mano/ayuda';
import { ponerAlDia } from './paneles';
import { sePuedeQuitar } from './quitar';
import { dentroDe } from './rayos';
import { emprolijar, largoDe, type Linea } from './suavizar';
import { r2 } from './tipos';

/* ---------------- camino dibujado ---------------- */
/** A qué altura se empieza a dibujar: la del camino que esté debajo del dedo, o la de la punta más cercana */
export function empezarTrazo(ed: Editor, x: number, y: number): number {
  const camino = piezaDebajo(ed, x, y);
  const altura = camino && esCamino(camino) ? alturaDebajo(ed, x, y, altoDePieza(ed, camino)) : null;
  return altura ?? alturaDeLaPuntaCercana(ed, x, y) ?? alturaBase(ed);
}
/** El lugar del piso depende de la altura y la altura, del lugar: en unas pocas vueltas se encuentran los dos */
function alturaDebajo(ed: Editor, x: number, y: number, desde: number): number | null {
  let h = desde;
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const lugar = puntoDelHoyo(ed, x, y, h);
    if (!lugar) {
      return null;
    }

    const piso = alturaDelPiso(ed, ...lugar);
    if (Number.isNaN(piso)) {
      return h;
    }

    if (Math.abs(piso - h) < 0.01) {
      return piso;
    }

    h = piso;
  }

  return null;
}
function alturaDeLaPuntaCercana(ed: Editor, x: number, y: number): number | null {
  let menor = 60;
  let altura: number | null = null;
  for (const pieza of ed.hoyo.piezas.filter(esCamino)) {
    for (const k of puntas(pieza).keys()) {
      const punta = puntaDe(pieza, k)!;
      const lugar = enPantalla(ed, punta.x, punta.v, punta.h);
      const distancia = Math.hypot(lugar.x - x, lugar.y - y);
      if (distancia < menor) {
        menor = distancia;
        altura = punta.h;
      }
    }
  }

  return altura;
}

/** La pieza que sale de lo dibujado, desde la altura h. Demasiado corto: null */
export function trazoAPieza(ed: Editor, dibujado: Linea, h: number): Pieza | null {
  if (largoDe(dibujado) < 1.5) {
    return null;
  }

  const final = enganchar(ed, dibujado.at(-1)!);
  const principio = enganchar(ed, dibujado[0]);
  const linea = [...dibujado];
  if (final.entrada) {
    sacarCercanos(linea, final.entrada[1], 'final');
    linea.push(final.entrada[1], final.entrada[0]);
  }

  if (principio.entrada) {
    sacarCercanos(linea, principio.entrada[1], 'principio');
    linea.unshift(...principio.entrada);
  }

  const ancho = ed.facil ? 4.4 : ed.anchoDeTrazo;
  const puntos = emprolijar(linea, ancho);
  const x = r2(puntos.reduce((s, p) => s + p[0], 0) / puntos.length);
  const v = r2(puntos.reduce((s, p) => s + p[1], 0) / puntos.length);
  const largo = largoDe(puntos) || 1;
  const sube = (final.altura ?? h) - h;
  return {
    i: libreId(ed.hoyo),
    t: 'trazo',
    x,
    v,
    h,
    g: 0,
    an: ancho,
    // sube parejo de una punta a la otra
    pts: puntos.flatMap((p, i) => [
      r2(p[0] - x),
      r2(p[1] - v),
      r2((sube * largoDe(puntos.slice(0, i + 1))) / largo)
    ])
  };
}
interface Enganche {
  altura?: number;
  /** dos puntos para entrar derecho al borde: uno apenas adentro del otro camino y uno afuera */
  entrada?: [number[], number[]];
}
/** La punta que arranca o termina sobre un camino toma su altura; la que queda cerca, se engancha a su borde */
function enganchar(ed: Editor, [x, v]: number[]): Enganche {
  const altura = alturaDelPiso(ed, x, v);
  if (!Number.isNaN(altura)) {
    return { altura };
  }

  let menor = 2.6;
  let borde: Borde | null = null;
  for (const b of ed.hoyo.piezas.filter(esCamino).flatMap(bordes)) {
    const distancia = distSeg(x, v, b.a[0], b.a[1], b.b[0], b.b[1]);
    if (distancia < menor) {
      menor = distancia;
      borde = b;
    }
  }

  if (!borde) {
    return {};
  }

  const { a, b, alturaA: ha, alturaB: hb, afueraX: nx, afueraV: nv } = borde;
  const [mx, mv] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return {
    altura: (ha + hb) / 2,
    entrada: [
      [mx - nx * 0.3, mv - nv * 0.3],
      [mx + nx * 1.6, mv + nv * 1.6]
    ]
  };
}
/** Lo dibujado muy cerca de la entrada la haría entrar torcida */
function sacarCercanos(linea: Linea, a: number[], por: 'principio' | 'final') {
  const punta = () => (por === 'final' ? linea[linea.length - 1] : linea[0]);
  while (linea.length > 2 && Math.hypot(punta()[0] - a[0], punta()[1] - a[1]) < 1.6) {
    if (por === 'final') {
      linea.pop();
    } else {
      linea.shift();
    }
  }
}

/** Agrega al hoyo el camino que se acaba de dibujar, a la altura h */
export function agregarTrazo(ed: Editor, l: number[][], h: number) {
  const pieza = trazoAPieza(ed, l, h);
  if (!pieza) {
    return;
  }

  const C = ed.hoyo.piezas.filter(esCamino);
  const H = ed.hoyo.piezas.filter(otra => otra.t === 'hoyo');
  const base = C.find(otra => H.length === 1 && encima([otra], ed.hoyo.piezas).includes(H[0]));
  const y = alturaDelPiso(ed, l[l.length - 1][0], l[l.length - 1][1]);
  ed.hacer(() => {
    ed.hoyo.piezas.push(pieza);
    const u = puntaDe(pieza, 0)!;
    if (base && Number.isNaN(y) && caras(base).some(cara => dentroDe(cara.puntos, u.x, u.v))) {
      llevarHoyoALaPunta(ed, base, pieza);
    }
  });
  ed.ultimaElegida = pieza.i;
  sonar('bloque');
  levantarPolvo(ed, pieza);
  if (ed.facil) {
    elegirHerramienta(ed, 'mano');
    ed.seleccion = new Set([pieza.i]);
    ponerAlDia(ed);
  }

  yaVioLaMano(ed);
}
/* ---------------- goma y paredes ---------------- */
/** La goma: borra la pieza que está debajo del dedo. Cada una, una sola vez por pasada */
export function borrarDebajo(ed: Editor, x: number, y: number, dedo: boolean) {
  const gesto = ed.gesto;
  if (gesto?.tipo !== 'goma') {
    return;
  }

  const p = piezaDebajo(ed, x, y, dedo);
  if (!p || !sePuedeQuitar(ed, [p])) {
    return;
  }

  if (!gesto.borradas) {
    ed.pasado.push(copiaDelHoyo(ed));
    ed.futuro = [];
  }

  gesto.borradas++;
  levantarPolvo(ed, p);
  ed.hoyo.piezas = ed.hoyo.piezas.filter(
    pieza => pieza !== p && !(p.t === 'portal' && pieza.t === 'portal' && pieza.par === p.par)
  );
  sonar('caida', 0.4);
  armarHoyo(ed);
}
/** Saca o pone la pared de un borde. En la misma pasada hace con todos lo mismo que con el primero */
export function cambiarPared(ed: Editor, b: BordeDebajo) {
  const gesto = ed.gesto;
  if (gesto?.tipo !== 'pared') {
    return;
  }

  const c = b.pieza.i + b.borde;
  if (gesto.vistos.has(c) || b.abierto !== gesto.pone) {
    return;
  }

  if (!gesto.vistos.size) {
    ed.pasado.push(copiaDelHoyo(ed));
    ed.futuro = [];
  }

  gesto.vistos.add(c);
  const s = new Set(b.pieza.ab ?? []);
  if (gesto.pone) {
    s.delete(b.borde);
  } else {
    s.add(b.borde);
  }

  b.pieza.ab = s.size ? [...s] : undefined;
  if (!b.pieza.ab) {
    delete b.pieza.ab;
  }

  armarHoyo(ed);
  sonar('pique', 0.6);
}
