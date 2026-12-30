/* La cámara del creador: moverla, acercarla, girarla y encuadrar el hoyo */

import type * as THREE from 'three';
import { caras } from '../mapas/caras';
import { esCamino, esVista } from '../mapas/piezas';
import { tocarMusica } from '../sonido/musica/musica';
import { altoDePieza, armarHoyo } from './armar';
import { mirarSiTapa } from './arrastrar';
import { dibujarAyudas } from './dibujos/ayudas';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';
import { CERO, clamp, G } from './tipos';

export function limitesDelHoyo(ed: Editor) {
  let x0 = 1e9;
  let x1 = -1e9;
  let v0 = 1e9;
  let v1 = -1e9;
  let y = 0;
  let n = 0;
  for (const p of ed.hoyo.piezas) {
    const lados = esCamino(p) ? caras(p) : [];
    for (const { alturas: h } of lados) {
      y += h[0];
      n++;
    }

    const puntos = esCamino(p) || esVista(p) ? lados.flatMap(c => c.puntos) : [[p.x, p.v]];
    for (const [x, v] of puntos) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
    }
  }

  return x0 > x1 ? { x0: -8, x1: 8, v0: -8, v1: 8, y: 0 } : { x0, x1, v0, v1, y: n ? y / n : 0 };
}
export function encuadrar(ed: Editor, ya = false) {
  // acerca o aleja hasta que el hoyo entra justo en el lugar que dejan libre los botones
  const l: number[][] = [];
  for (const p of ed.hoyo.piezas) {
    if (esCamino(p)) {
      for (const c of caras(p)) {
        c.puntos.forEach((q, i) => l.push([q[0], c.alturas[i] + 0.4, -q[1]]));
      }
    } else if (!esVista(p)) {
      l.push([p.x, altoDePieza(ed, p) + (p.t === 'hoyo' ? 2.8 : 0), -p.v]);
    }
  }

  if (!l.length) {
    l.push([-8, 0, -8], [8, 0, 8]);
  }

  const M = ed.camaraDeseada;
  const c = (s: string) => ed.raiz.querySelector(s)!.getBoundingClientRect();
  const W = innerWidth;
  const H = innerHeight;
  const ma = W < 700 ? 8 : 16;
  const x0 = c('.ed-lado.iz').right + ma;
  const x1 = Math.max(x0 + 80, (ed.hojaAbierta && W > 700 ? c('.ed-hoja').left : c('.ed-lado.de').left) - ma);
  const y0 = c('.ed-arriba').bottom + 14;
  const y1 = Math.max(y0 + 60, c('.ed-abajo').top - (H < 481 ? 14 : 34));
  const t = Math.tan((M.fov * G) / 2);
  const cx = (x0 + x1 - W) / H;
  const cy = (H - y0 - y1) / H;
  const an = ((x1 - x0) / H) * 2 * 0.94;
  const al = ((y1 - y0) / H) * 2 * 0.94;
  M.yaw = Math.PI / 2;
  const cp = Math.cos(M.pitch);
  const F = [0, -Math.sin(M.pitch), -cp];
  const U = [0, cp, -Math.sin(M.pitch)];
  let C = [0, 0, 0];
  let d = 20;
  for (let k = 0; k < 40; k++) {
    let a = 9;
    let b = -9;
    let e = 9;
    let f = -9;
    for (const q of l) {
      const x = q[0] - C[0];
      const y = q[1] - C[1];
      const z = q[2] - C[2];
      const w = Math.max(0.1, d + y * F[1] + z * F[2]) * t;
      const u = x / w;
      const v = (y * U[1] + z * U[2]) / w;
      a = Math.min(a, u);
      b = Math.max(b, u);
      e = Math.min(e, v);
      f = Math.max(f, v);
    }

    const s = ((a + b) / 2 - cx) * d * t;
    const r = ((e + f) / 2 - cy) * d * t;
    C = [C[0] + s, C[1] + U[1] * r, C[2] + U[2] * r];
    d = clamp(d * clamp(Math.max((b - a) / an, (f - e) / al), 0.5, 2), (9 * 0.62) / t, (240 * 0.49) / t);
  }

  M.x = C[0];
  M.y = C[1];
  M.z = C[2];
  M.dist = d;
  if (ya) {
    ed.cam = { ...M };
  }
}
export function cambiarVista(ed: Editor, arriba = !ed.arriba) {
  const M = ed.camaraDeseada;
  const k = Math.tan((M.fov * G) / 2) * M.dist;
  M.pitch = arriba ? 1.5698 : 0.98;
  M.fov = arriba ? 24 : 52;
  M.dist = (k / Math.tan((M.fov * G) / 2)) * (arriba ? 1 : 1.05);
  ponerAlDia(ed);
}
/** Punto del hoyo que está debajo de la pantalla, a una altura */
export function puntoDelHoyo(ed: Editor, x: number, y: number, h = 0): [number, number] | null {
  const { o, d } = ed.casa.escena.rayo(x, y);
  const t = (h - o.y) / d.y;
  return t > 0 && t < 900 ? [o.x + d.x * t, -(o.z + d.z * t)] : null;
}
export function correrVista(ed: Editor, x0: number, y0: number, x1: number, y1: number) {
  const a = puntoDelHoyo(ed, x0, y0, ed.nivel);
  const b = puntoDelHoyo(ed, x1, y1, ed.nivel);
  if (!a || !b) {
    return;
  }

  const dx = clamp(a[0] - b[0], -30, 30);
  const dv = clamp(a[1] - b[1], -30, 30);
  for (const c of [ed.cam, ed.camaraDeseada]) {
    c.x += dx;
    c.z -= dv;
  }

  ed.casa.escena.cam.actualizar(0, CERO, false);
}
export function acercarVista(ed: Editor, k: number, x = innerWidth / 2, y = innerHeight / 2) {
  const M = ed.camaraDeseada;
  const d = clamp(M.dist * k, 5, ed.arriba ? 460 : 240);
  const q = puntoDelHoyo(ed, x, y, ed.nivel);
  k = d / M.dist;
  if (q) {
    M.x += (q[0] - M.x) * (1 - k);
    M.z += (-q[1] - M.z) * (1 - k);
  }

  M.dist = d;
}
export function girarVista(ed: Editor, dx: number, dy: number) {
  const M = ed.camaraDeseada;
  M.yaw -= dx * 0.0062;
  if (!ed.arriba || dy < -3) {
    if (ed.arriba) {
      cambiarVista(ed, false);
    }

    M.pitch = clamp(M.pitch + dy * 0.005, 0.25, 1.45);
  }
}
/** Si algo quedó fuera de la vista, la cámara lo busca */
export function mirarLugar(ed: Editor, x: number, v: number, y = 0) {
  const s = ed.casa.escena.aPantalla({ x, y, z: -v });
  const mx = innerWidth * 0.16;
  const my = innerHeight * 0.22;
  if (s.z > 1 || s.x < mx || s.x > innerWidth - mx || s.y < my || s.y > innerHeight - my * 1.25) {
    ed.camaraDeseada.x += (x - ed.camaraDeseada.x) * 0.7;
    ed.camaraDeseada.z += (-v - ed.camaraDeseada.z) * 0.7;
  }
}
/* ---------------- cada cuadro ---------------- */
export function cuadroDelEditor(ed: Editor, dt: number) {
  const { escena: esc } = ed.casa;
  const k = 1 - Math.exp(-dt * 12);
  const c = ed.cam;
  const M = ed.camaraDeseada;
  if (ed.previa && ed.gesto?.tipo !== 'camara') {
    ed.giro += dt * 0.07;
  }

  for (const q of ['x', 'y', 'z', 'yaw', 'pitch', 'fov'] as const) {
    c[q] += (M[q] - c[q]) * k;
  }

  c.dist = Math.exp(Math.log(c.dist) + (Math.log(M.dist) - Math.log(c.dist)) * k);
  if (ed.previa) {
    const C = esc.campo;
    const o = C.origenDe(C.actual);
    esc.cam.libre = {
      x: C.centro.x - o.x,
      y: -o.y,
      z: C.centro.z - o.z,
      yaw: ed.giro,
      pitch: 0.62,
      dist: Math.max(24, C.radio * (innerWidth < innerHeight ? 3.3 : 2.1)),
      fov: 52
    };
    if (innerWidth < 700) {
      esc.cam.libre.y -= esc.cam.libre.dist * 0.3;
    }
  } else {
    esc.cam.libre = c;
  }

  const u = (ed.piso.material as THREE.ShaderMaterial).uniforms;
  ed.piso.position.set(c.x, ed.nivel - 0.03, c.z);
  u.o.value.set(c.x, c.z);
  u.R.value = 14 + Math.tan((c.fov * G) / 2) * c.dist * 1.5;
  ed.latido += dt;
  ed.entorno.t += dt;
  esc.poderes.actualizar(ed.entorno, dt);
  if (ed.fantasma) {
    ed.fantasma.c.actualizar(dt, esc.reloj, {
      tiempo: ed.entorno.t,
      cajas: [],
      cerca: [],
      camara: esc.cam.lente.position
    });
  }

  esc.dibujar(dt, { foco: CERO, rapida: false, tiempo: ed.entorno.t, cajas: [], cerca: [] });
  dibujarAyudas(ed);
  tocarMusica();
  // pide otro armado si un arrastre lo dejó pendiente
  if (ed.armadoPendiente && performance.now() > ed.armadoPendiente) {
    ed.armadoPendiente = 0;
    armarHoyo(ed);
  }

  const g = ed.gesto;
  if (
    (g?.tipo === 'mover' || g?.tipo === 'manija') &&
    g.faltaMirar &&
    performance.now() > ed.proximaRevision
  ) {
    mirarSiTapa(ed, g);
  }
}
/* ---------------- dibujo encima: contornos, manijas y ayudas ---------------- */
export function enPantalla(ed: Editor, x: number, v: number, y: number) {
  return ed.casa.escena.aPantalla({ x, y, z: -v });
}
