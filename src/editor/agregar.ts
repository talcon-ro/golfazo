/* Agregar piezas tocando su ficha, y que el camino se arme solo, como vías de tren */

import { aviso } from '../interfaz/avisos';
import { aDatos } from '../mapas/aDatos';
import { encima } from '../mapas/altura';
import { caras, type Cara } from '../mapas/caras';
import { aHoyo, aPieza, con, esCamino, esVista } from '../mapas/piezas';
import { pegar, puntaDe, puntas, puntasLibres } from '../mapas/puntas';
import { pisoCerca } from '../mapas/tapar';
import type { Par, Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { sonar } from '../sonido/sonar';
import { altoDePieza, alturaDelPiso, torreDebajo } from './armar';
import { alturaBase, colorDeParLibre, crearPieza, darleTorre, levantarPolvo, parejaDe } from './arrastrar';
import { limitesDelHoyo, mirarLugar, puntoDelHoyo } from './camara';
import { huellaDe } from './dibujos/huella';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import type { Ficha } from './paleta';
import { ponerAlDia, quitarDemostracion, yaVioLaMano } from './paneles';
import { dentroDe } from './rayos';
import { G, r2 } from './tipos';

export function agregarFicha(ed: Editor, ficha: Ficha) {
  const salida = ed.hoyo.piezas.find(p => p.t === 'salida');
  if (ficha.tipo === 'salida' && salida) {
    mostrarLaQueYaEsta(ed, salida);
    return;
  }

  // apenas arriba del medio: abajo están las fichas
  const centro = puntoDelHoyo(ed, innerWidth / 2, innerHeight * 0.45, alturaBase(ed)) ?? [0, 0];
  const p = crearPieza(ed, ficha);
  quitarDemostracion(ed);
  elegirHerramienta(ed, 'mano');
  ed.hacer(() => {
    if (esCamino(p)) {
      sumarCamino(ed, p, centro);
    } else if (esVista(p)) {
      sumarDecorado(ed, p, centro);
    } else if (p.t === 'viento') {
      sumarViento(ed, p);
    } else {
      sumarObjeto(ed, p, centro);
    }

    if (!ed.seleccion.has(p.i)) {
      ed.seleccion = new Set([p.i]);
    }
  });
  ed.ultimaElegida = p.i;
  sonar('bloque', 0.8);
  levantarPolvo(ed, p);
  mirarLugar(ed, p.x, p.v, altoDePieza(ed, p));
  yaVioLaMano(ed);
}
function mostrarLaQueYaEsta(ed: Editor, salida: Pieza) {
  elegirHerramienta(ed, 'mano');
  ed.seleccion = new Set([salida.i]);
  ponerAlDia(ed);
  mirarLugar(ed, salida.x, salida.v, altoDePieza(ed, salida));
  aviso('Ya hay una salida: arrastrala adonde quieras.');
}
/** La última que se eligió o se agregó: lo nuevo va cerca de ella */
const ultimaElegida = (ed: Editor) => (ed.ultimaElegida ? ed.pieza(ed.ultimaElegida) : undefined);

/* ---------- caminos ---------- */
/** Se engancha a la primera punta libre donde entre, empezando por la última pieza elegida */
function sumarCamino(ed: Editor, p: Pieza, centro: Par) {
  const { piezas } = ed.hoyo;
  const caminos = piezas.filter(esCamino);
  const base = engancharDondeEntre(ed, p, caminos);
  if (!base) {
    const { x1, v0, v1 } = limitesDelHoyo(ed);
    p.g = 0;
    p.x = r2(caminos.length ? x1 + 8 : centro[0]);
    p.v = r2(caminos.length ? (v0 + v1) / 2 : centro[1]);
    p.h = alturaBase(ed);
  }

  piezas.push(p);
  if (base) {
    llevarHoyoALaPunta(ed, base, p);
  }
}
/** Devuelve a cuál quedó enganchada, si a alguna */
function engancharDondeEntre(ed: Editor, p: Pieza, caminos: Pieza[]): Pieza | null {
  const ultima = ultimaElegida(ed);
  const candidatas = [...caminos].reverse();
  if (ultima && esCamino(ultima)) {
    candidatas.unshift(ultima);
  }

  const punta = puntaDeAtras(p);
  for (const base of candidatas) {
    for (const libre of puntasEnOrden(base, ed.hoyo.piezas)) {
      pegar(p, punta, base, libre);
      if (!caminos.some(q => seEnciman(p, q))) {
        return base;
      }
    }
  }

  return null;
}
/** Con qué punta se engancha una pieza nueva: la que mira para atrás */
function puntaDeAtras(p: Pieza): number {
  const todas = puntas(p);
  if (todas.length <= 2) {
    return 0;
  }

  const lejosDeAtras = (k: number) => Math.abs(Math.abs(todas[k].a) - 180);
  return todas.reduce((mejor, _, k) => (lejosDeAtras(k) < lejosDeAtras(mejor) ? k : mejor), 0);
}
/** Primero la que sigue para adelante */
function puntasEnOrden(base: Pieza, piezas: Pieza[]): number[] {
  const todas = puntas(base);
  return puntasLibres(base, piezas).sort((a, b) =>
    todas.length === 2 ? b - a : Math.abs(todas[a].a) - Math.abs(todas[b].a)
  );
}
const centroDe = ({ puntos: p }: Cara): Par => [
  p.reduce((s, z) => s + z[0], 0) / p.length,
  p.reduce((s, z) => s + z[1], 0) / p.length
];
const seEnciman = (nueva: Pieza, otra: Pieza) =>
  caras(nueva).some(a => caras(otra).some(b => dentroDe(b.puntos, ...centroDe(a))));

/* ---------- decorado: torres, público y adornos ---------- */
function sumarDecorado(ed: Editor, p: Pieza, centro: Par) {
  const { piezas } = ed.hoyo;
  const radio = Math.max(...huellaDe({ ...p, h: 0 }).slice(0, 2));
  const torre = p.t === 'adorno' ? torreVacia(ed, radio) : undefined;
  if (torre) {
    Object.assign(p, { x: torre.x, v: torre.v, h: torre.h });
  } else {
    p.h = r2(alturaBase(ed) - 0.6);
    const lugar = lugarAfuera(ed, centro, radio);
    if (lugar) {
      [p.x, p.v] = lugar;
    }
  }

  piezas.push(p);
  ed.seleccion = new Set([p.i]);
  if (p.t === 'adorno') {
    darleTorre(ed, p);
  }
}
/** Una torre sin nada encima donde entre un adorno de ese radio */
const torreVacia = (ed: Editor, radio: number) =>
  ed.hoyo.piezas.find(
    torre =>
      torre.t === 'torre' &&
      !ed.hoyo.piezas.some(a => a.t === 'adorno' && torreDebajo(ed, a.x, a.v) === torre) &&
      Math.min(con(torre).an, con(torre).la) / 2 >= radio * 0.8
  );
/** Busca en círculos cada vez más grandes un lugar que no toque el camino ni otras torres */
function lugarAfuera(ed: Editor, [x0, v0]: Par, radio: number): Par | null {
  for (let R = 0; R < 60; R++) {
    for (let k = 0; k < 16; k++) {
      const angulo = (k * Math.PI) / 8 + 0.3;
      const [x, v] = [x0 + Math.cos(angulo) * R, v0 + Math.sin(angulo) * R];
      if (estaLibreAfuera(ed, x, v, radio)) {
        return [r2(x), r2(v)];
      }
    }
  }

  return null;
}
function estaLibreAfuera(ed: Editor, x: number, v: number, radio: number): boolean {
  const margen = radio + 1.2;
  for (let k = 0; k < 12; k++) {
    const angulo = (k * Math.PI) / 6;
    for (const parte of [0, 0.5, 1]) {
      const [a, b] = [x + Math.cos(angulo) * margen * parte, v + Math.sin(angulo) * margen * parte];
      if (!Number.isNaN(alturaDelPiso(ed, a, b))) {
        return false;
      }
    }
  }

  return !ed.hoyo.piezas.some(t => {
    const { an = 2, la = 2 } = con(t);
    const estorba = t.t === 'torre' || t.t === 'gente';
    return estorba && Math.hypot(t.x - x, t.v - v) < radio + Math.max(an, la) * 0.7;
  });
}

/* ---------- lo que va sobre la cancha ---------- */
/** Los vientos no ocupan lugar: se ponen en fila al costado de la salida */
function sumarViento(ed: Editor, p: Pieza) {
  const { piezas } = ed.hoyo;
  const salida = piezas.find(q => q.t === 'salida') ?? { x: 0, v: 0 };
  p.x = r2(salida.x - 5 - piezas.filter(q => q.t === 'viento').length * 2.5);
  p.v = salida.v;
  piezas.push(p);
}
function sumarObjeto(ed: Editor, p: Pieza, centro: Par) {
  const ultima = ultimaElegida(ed);
  const cerca: Par = ultima && esCamino(ultima) ? [ultima.x, ultima.v] : centro;
  const [x, v] =
    buscarLugarLibre(ed, ...cerca) ??
    buscarLugarLibre(ed, ...centro) ??
    pisoCerca(ed.mundo, ...cerca) ??
    cerca;
  p.x = r2(x);
  p.v = r2(v);
  if (['muro', 'ventilador', 'impulso', 'portal'].includes(p.t)) {
    p.g = rumboDelCamino(ed, p.x, p.v);
  }

  if (p.t === 'portal') {
    p.par = colorDeParLibre(ed);
  }

  ed.hoyo.piezas.push(p);
  if (p.t === 'portal') {
    parejaDe(ed, p);
  }
}
/** Un lugar plano y despejado: primero con bastante aire alrededor y, si no hay, con menos */
export function buscarLugarLibre(
  ed: Editor,
  x: number,
  v: number,
  vale: (x: number, v: number) => boolean = () => true
): Par | null {
  const objetos = ed.hoyo.piezas.filter(p => !esCamino(p) && !esVista(p) && p.t !== 'viento');
  const buscar = (separacion: number, aire: number) =>
    pisoCerca(ed.mundo, x, v, aire, true, (a, b) => {
      const estorba = (p: Pieza) =>
        Math.hypot(p.x - a, p.v - b) < separacion + Math.max(...huellaDe(p).slice(0, 2)) * 0.5;
      return vale(a, b) && !objetos.some(estorba);
    });
  return buscar(1.7, 1) ?? buscar(1.1, 0.6);
}
/** Hacia dónde va el tramo recto que pasa por ahí */
export function rumboDelCamino(ed: Editor, x: number, v: number) {
  for (const p of ed.hoyo.piezas) {
    if (p.t === 'recto' || p.t === 'escalera') {
      const [l, s] = aPieza(p, x, v);
      if (Math.abs(l) < con(p).an / 2 && Math.abs(s) < con(p).la / 2) {
        return p.g;
      }
    }
  }

  return 0;
}
/** Al alargar el recorrido en modo fácil, el hoyo se va solo a la punta nueva */
export function llevarHoyoALaPunta(ed: Editor, base: Pieza, nueva: Pieza) {
  const hoyos = ed.hoyo.piezas.filter(q => q.t === 'hoyo');
  if (!ed.facil || hoyos.length !== 1 || !estabaAlFinal(ed, hoyos[0], base, nueva)) {
    return;
  }

  const m = compilar(aDatos(ed.hoyo, true), true);
  const lejosDeLaSalida = (x: number, v: number) => Math.hypot(x - m.salida.x, v + m.salida.z) > 1.5;
  const lugar = pisoCerca(m, ...lugarParaElHoyo(nueva), 0.95, true, lejosDeLaSalida);
  if (lugar) {
    [hoyos[0].x, hoyos[0].v] = lugar;
  }
}
/** El hoyo está en la pieza a la que se enganchó la nueva, o un poco antes si en el medio solo hay cuestas */
function estabaAlFinal(ed: Editor, hoyo: Pieza, base: Pieza, nueva: Pieza): boolean {
  const { piezas } = ed.hoyo;
  let tramo: Pieza | undefined = base;
  for (let atras = 0; tramo && !encima([tramo], piezas).includes(hoyo); atras++) {
    const esCuesta = !!con(tramo).su || tramo.t === 'escalera' || tramo.t === 'trazo';
    const entrada = puntaDe(tramo, 0);
    if (atras > 3 || !entrada || !esCuesta) {
      return false;
    }

    const afuera = correrse(entrada, 0.3);
    const actual: Pieza = tramo;
    tramo = piezas.find(
      q =>
        q !== actual &&
        q !== nueva &&
        esCamino(q) &&
        caras(q).some(c => dentroDe(c.puntos, afuera[0], afuera[1]))
    );
  }

  return !!tramo;
}
/** Cerca del final si la pieza tiene dos puntas; si no, en el medio */
function lugarParaElHoyo(p: Pieza): Par {
  if (puntas(p).length === 2) {
    return correrse(puntaDe(p, 1)!, -1.7);
  }

  return aHoyo(p, 0, p.t === 'anillo' ? (con(p).r + con(p).ri) / 2 : 0);
}
/** Tantos metros hacia afuera de una punta (negativo: hacia adentro) */
const correrse = ({ x, v, a }: { x: number; v: number; a: number }, metros: number): Par => {
  const angulo = (a + 90) * G;
  return [x + Math.cos(angulo) * metros, v + Math.sin(angulo) * metros];
};
