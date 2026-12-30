/* Dibuja las fichas de la paleta del creador, todas en una sola imagen (la arma fichas.cjs): solo se usa en desarrollo */

import * as THREE from 'three';
import { TEMAS } from '../src/configuracion/colores/canchas';
import { COLS, FICHAS, LADO } from '../src/editor/paleta';
import { ADORNOS, geoAdorno } from '../src/escena/adornos/adornos';
import { Escena } from '../src/escena/escena';
import { entornoDe } from '../src/fisica/entorno';
import { aDatos } from '../src/mapas/aDatos';
import { bordes, caras } from '../src/mapas/caras';
import { con, esCamino, esVista } from '../src/mapas/piezas';
import type { HoyoMapa, Pieza } from '../src/mapas/tipos';
import { compilar } from '../src/mundo/compilar';
import '@fontsource/bungee/latin-400.css';

await document.fonts.load('40px Bungee');
const e = new Escena(document.querySelector('canvas')!);
e.imagen.ponerCalidad('alta');
const FONDO = '#b4cbf2';
const T = { ...TEMAS.plaza, cielo: [FONDO, FONDO] as [string, string], fuerzaSol: 2.7, ambiente: 0.85 };
const A = LADO * 2;
const corte = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hoja = document.createElement('canvas');
hoja.width = COLS * A;
hoja.height = Math.ceil(FICHAS.length / COLS) * A;
const x = hoja.getContext('2d')!;
x.fillStyle = FONDO;
x.fillRect(0, 0, hoja.width, hoja.height);
const tam = (p: Pieza): [number, number] => {
  const a = con(p);
  switch (p.t) {
    case 'muro':
      return [(a.la / 2) * (a.as ? 1.15 : 1), 0.5];
    case 'caja':
      return [Math.max(a.an, a.la) / 2, a.al * (p.as ? 1.4 : 1)];
    case 'movil':
      return [2, 0.9];
    case 'aspa':
      return [2, 0.8];
    case 'ventilador':
      return [1.5, 2.2];
    case 'adorno':
      return [(ADORNOS[a.q]?.radio ?? 1) * a.s, 0];
    case 'torre':
      return [a.an * 0.7, 0];
    case 'gente':
      return [1.5, 1.6];
    case 'hoyo':
      return p.mas ? [1, 0] : [0.9, 2.5];
    case 'negro':
      return [2.2, 0.4];
    case 'tornado':
      return [1.5, 2];
    case 'impulso':
      return [1.3, 0.2];
    case 'salto':
      return [1, 0.5];
    case 'viento':
      return [1.4, 0.5];
    default:
      return [0.85, 0.7];
  }
};
Object.assign(window, {
  ficha: (i: number) => {
    const f = FICHAS[i];
    const p = { i: 1, t: f.t, x: 0, v: 0, h: 0, g: 0, ...structuredClone(f.p) } as Pieza;
    const cam = esCamino(p);
    const P: Pieza[] = [p];
    let R = 1;
    let H = 0;
    if (cam) {
      const l = caras(p).flatMap(c => c.p);
      const xs = l.map(q => q[0]);
      const vs = l.map(q => q[1]);
      p.x = -(Math.min(...xs) + Math.max(...xs)) / 2;
      p.v = -(Math.min(...vs) + Math.max(...vs)) / 2;
      R = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...vs) - Math.min(...vs)) * 0.9) / 2 + 0.7;
    } else {
      const [r, h] = tam(p);
      R = r;
      H = h;
      if (!esVista(p)) {
        const d: Pieza = { i: 2, t: 'disco', x: 0, v: 0, h: 0, g: 0, r: Math.max(1.3, r + 0.55), n: 32 };
        d.ab = bordes(d).map(b => b.k);
        P.unshift(d);
        R = d.r!;
      }

      if (p.t === 'viento') {
        p.fz = 0;
      }
    }

    const h: HoyoMapa = { nombre: '', par: 3, piezas: P };
    const da = aDatos(h, true);
    if (p.mas) {
      da.salida = [0, -1];
    }

    const m = compilar(da, true); // la copa que suma muestra su cartel de frente y va sin bandera
    e.cargar({
      mundos: [m],
      hoyo: 0,
      cancha: {
        id: 'x',
        nombre: '',
        lema: '',
        hoyos: [],
        tema: f.id === 'a-mando' ? { ...T, cielo: ['#f4f7ff', '#f4f7ff'] } : T,
        clima: { hora: 'dia', torres: 0, gente: 1, bicho: false, musica: 0, sucesos: [], cada: 40 }
      },
      clave: 'f' + i,
      semilla: 1,
      solo: true
    });
    if (p.mas) {
      (e.campo as unknown as { banderas: { g: THREE.Group }[] }).banderas.forEach(b => {
        b.g.visible = false;
      });
    }

    // encuadre justo: los puntos que hay que ver, proyectados
    const pts: number[][] = [];
    if (cam) {
      for (const c of caras(p)) {
        c.p.forEach((q, k) => {
          for (const y of [-0.9, 0.45]) {
            pts.push([q[0], c.h[k] + y, -q[1]]);
          }
        });
      }
    } else if (p.t === 'adorno') {
      const g = geoAdorno(p.q!, p.c ?? 0).attributes.position;
      const V = ADORNOS[p.q!].anima === 'vapor';
      for (let k = 0; k < g.count; k++) {
        pts.push(
          V
            ? [g.getX(k) * 1.15 + 0.65, g.getY(k) * 1.15 + 2, g.getZ(k) * 1.15]
            : [g.getX(k), g.getY(k), g.getZ(k)]
        );
      }
    } else {
      const r = p.t === 'torre' ? p.an! / 2 : R;
      const w = Math.min(r, Math.max(0.4, tam(p)[0]));
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8;
        pts.push([Math.cos(a) * r, p.t === 'torre' ? -1 : -0.35, Math.sin(a) * r]);
        if (H) {
          pts.push([Math.cos(a) * w * 0.75, H, Math.sin(a) * w * 0.75]);
        }
      }

      if (p.t === 'hoyo' && !p.mas) {
        pts.push([1.3, 3.2, 0]);
      }

      if (p.t === 'gente') {
        pts.push([0, 3, 0], [0, -1.6, 0]);
      }
    }

    const cuesta = ['sube', 'baja', 'escalera', 'loma'].includes(f.id);
    const plano =
      ['muro', 'impulso', 'negro', 'portal', 'aspa', 'movil', 'salto', 'salida', 'viento'].includes(p.t) ||
      !!p.mas ||
      (p.t === 'adorno' && !!ADORNOS[p.q!].plano);
    const yaw = Math.PI / 2 + (cuesta ? -0.85 : cam ? 0 : -0.5);
    const pitch = cuesta ? 0.42 : cam ? 0.98 : plano ? 0.8 : p.t === 'torre' ? 0.6 : 0.42;
    const t = Math.tan((17 * Math.PI) / 180) * 0.9;
    const cp = Math.cos(pitch);
    const F = [Math.cos(yaw) * cp, -Math.sin(pitch), -Math.sin(yaw) * cp];
    const L = Math.hypot(F[0], F[2]);
    const Rg = [-F[2] / L, 0, F[0] / L];
    const U = [Rg[1] * F[2] - Rg[2] * F[1], Rg[2] * F[0] - Rg[0] * F[2], Rg[0] * F[1] - Rg[1] * F[0]];
    const C = [0, 0, 0];
    let d = 12;
    const por = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let k = 0; k < 30; k++) {
      let x0 = 9;
      let x1 = -9;
      let y0 = 9;
      let y1 = -9;
      for (const q of pts) {
        const r = [q[0] - C[0], q[1] - C[1], q[2] - C[2]];
        const z = Math.max(0.1, d + por(r, F));
        const u = por(r, Rg) / z;
        const w = por(r, U) / z;
        x0 = Math.min(x0, u);
        x1 = Math.max(x1, u);
        y0 = Math.min(y0, w);
        y1 = Math.max(y1, w);
      }

      for (let j = 0; j < 3; j++) {
        C[j] += ((Rg[j] * (x0 + x1)) / 2 + (U[j] * (y0 + y1)) / 2) * d;
      }

      d *= Math.max(0.5, Math.min(2, Math.max(x1 - x0, y1 - y0) / 2 / t));
    }

    corte.constant = cam || p.t === 'torre' ? 1.1 : 0.45;
    e.imagen.renderer.clippingPlanes = p.t === 'adorno' || p.t === 'gente' ? [] : [corte];
    e.cam.libre = { x: C[0], y: C[1], z: C[2], yaw, pitch, dist: d, fov: 34 };
    const en = entornoDe(m);
    en.t = p.t === 'movil' ? 1 : 0.6;
    e.reloj =
      p.t === 'adorno' && ADORNOS[p.q!].anima === 'vapor'
        ? 2.5
        : p.t === 'adorno' && ADORNOS[p.q!].anima === 'flota'
          ? 0
          : 3;
    e.poderes.actualizar(en, 3);
    e.poderes.actualizar(en, 0.3);
    const im = new Image();
    const u = e.foto(A, A, 0.95);
    return new Promise<string>(ok => {
      im.onload = () => {
        x.drawImage(im, (i % COLS) * A, ((i / COLS) | 0) * A);
        ok(f.id);
      };

      im.src = u;
    });
  },
  total: FICHAS.length,
  imagen: () => {
    const c = document.createElement('canvas');
    c.width = (hoja.width / 2) * 1.5;
    c.height = (hoja.height / 2) * 1.5;
    const y = c.getContext('2d')!;
    y.imageSmoothingQuality = 'high';
    y.drawImage(hoja, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.86);
  }
});
document.title = 'listo';
