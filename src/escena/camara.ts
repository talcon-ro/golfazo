import * as THREE from 'three';
import { copaCerca } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { V3 } from '../tipos';
import { clamp, giro, mezcla } from './comun/numeros';

export const suave = (t: number) => t * t * (3 - 2 * t);
/** Hacia dónde conviene mirar desde un punto: sigue el camino real al hoyo unas unidades */
export function rumbo(m: Mundo, p: { x: number; z: number }): number {
  const n = m.nav;
  const q = (x: number, z: number): [number, number] => [
    Math.round((x - n.x0) / n.paso),
    Math.round((z - n.z0) / n.paso)
  ];
  const D = (i: number, j: number) =>
    i < 0 || j < 0 || i >= n.nx || j >= n.nz ? Infinity : n.d[j * n.nx + i];
  let [i, j] = q(p.x, p.z);
  let rec = 0;
  if (D(i, j) === Infinity) {
    for (let r = 1; r < 5 && D(i, j) === Infinity; r++) {
      for (let a = -r; a <= r; a++) {
        for (let b = -r; b <= r; b++) {
          if (D(i + a, j + b) < D(i, j)) {
            i += a;
            j += b;
          }
        }
      }
    }
  }

  const i0 = i;
  const j0 = j;
  let d = D(i, j);
  while (rec < 7 && d > 0.1) {
    let bi = i;
    let bj = j;
    let bd = d;
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) {
        const k = D(i + a, j + b);
        if (k < bd) {
          bd = k;
          bi = i + a;
          bj = j + b;
        }
      }
    }

    if (bi === i && bj === j) {
      break;
    }

    rec += Math.hypot(bi - i, bj - j) * n.paso;
    i = bi;
    j = bj;
    d = bd;
  }

  if (Math.hypot(i - i0, j - j0) * n.paso < 0.6) {
    for (const t of m.trampolines) {
      if (Math.hypot(t.x - p.x, t.z - p.z) < 3) {
        return Math.atan2(-(t.destino.z - p.z), t.destino.x - p.x);
      }
    }

    const h = copaCerca(m, p);
    return Math.atan2(-(h.z - p.z), h.x - p.x);
  }

  return Math.atan2(-(j - j0), i - i0);
}
/** Cámara 1: orbital, sigue la pelota. Cámara 2: panorámica del hoyo. Al cambiar de hoyo vuela de una torre a la otra. */
export class Camara {
  c = new THREE.PerspectiveCamera(52, 1, 0.1, 500);
  modo: 1 | 2 = 1;
  yaw = Math.PI / 2;
  pitch = 0.5;
  dist = 8.5;
  yaw2 = Math.PI / 2;
  pitch2 = 1.02;
  zoom2 = 1;
  private mix = 1;
  private ob = new THREE.Vector3();
  private centro = new THREE.Vector3();
  private m!: Mundo;
  private yawMeta: number | null = null;
  private yaw2Base = Math.PI / 2;
  private intro = 0;
  private dur = 1;
  private vuelo = false;
  private sacude = 0;
  private de = new THREE.Vector3();
  private yawDe = 0;
  private pitchDe = 0.5;
  private distDe = 8;
  /** El creador de mapas maneja la cámara a mano: a qué punto mira, desde dónde y con cuánta lente */
  libre: { x: number; y: number; z: number; yaw: number; pitch: number; dist: number; fov: number } | null =
    null;
  /** franjas de pantalla tapadas por la interfaz, en fracción */
  margen = { arriba: 0.1, abajo: 0.1 };

  /** Reinicia para un hoyo. corre: cuánto se movió el mundo, para volar desde el hoyo anterior sin cortes */
  nuevoHoyo(m: Mundo, p: V3, conIntro: boolean, corre?: V3) {
    this.vuelo = !!corre && conIntro;
    if (corre) {
      this.de.copy(this.ob).add(new THREE.Vector3(corre.x, corre.y, corre.z));
      this.yawDe = this.yaw;
      this.pitchDe = this.pitch;
      this.distDe = this.dist;
    }

    this.m = m;
    const c = m.caja;
    this.centro.set((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2);
    this.modo = 1;
    this.yaw = rumbo(m, p);
    this.yawMeta = null;
    this.pitch = 0.46;
    this.dist = this.distBase();
    this.zoom2 = 1;
    this.pitch2 = 1.02;
    this.sacude = 0;
    this.elegirYaw2();
    this.ob.set(p.x, p.y, p.z);
    this.dur = this.vuelo ? 3 : 2.8;
    this.intro = conIntro ? this.dur : 0;
    this.mix = conIntro && !this.vuelo ? 1 : 0;
  }

  /** El mundo se corrió (cambió el hoyo de la demo): se corre con él, sin que se note */
  mudar(m: Mundo, d: V3) {
    this.m = m;
    const c = m.caja;
    this.centro.set((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2);
    this.ob.x += d.x;
    this.ob.y += d.y;
    this.ob.z += d.z;
    this.intro = 0;
    this.modo = 1;
    this.mix = 0;
    this.elegirYaw2();
  }

  private distBase() {
    return this.c.aspect < 0.8 ? 10 : 7.6;
  }

  get enIntro() {
    return this.intro > 0;
  }

  saltarIntro() {
    this.vuelo = false;
    this.intro = Math.min(this.intro, 0.4);
  }

  /** Elige la orientación en la que el hoyo entra más grande en pantalla */
  private elegirYaw2() {
    let mejor = Math.PI / 2;
    let d = this.ajuste(mejor, this.pitch2) * 0.78;
    for (const y of [0, Math.PI]) {
      const q = this.ajuste(y, this.pitch2);
      if (q < d) {
        d = q;
        mejor = y;
      }
    }

    if (mejor === Math.PI) {
      mejor = 0;
    }

    this.yaw2 = this.yaw2Base = mejor;
  }

  private ajuste(yaw: number, pitch: number) {
    const c = this.m.caja;
    const tv = Math.tan((this.c.fov * Math.PI) / 360) * (1 - this.margen.arriba - this.margen.abajo);
    const th = Math.tan((this.c.fov * Math.PI) / 360) * this.c.aspect * 0.92;
    const f = new THREE.Vector3(
      Math.cos(yaw) * Math.cos(pitch),
      -Math.sin(pitch),
      -Math.sin(yaw) * Math.cos(pitch)
    );
    const r = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const u = new THREE.Vector3().crossVectors(r, f);
    const q = new THREE.Vector3();
    let d = 6;
    for (const x of [c.x0 - 0.8, c.x1 + 0.8]) {
      for (const y of [c.y0, c.y1 + 1.4]) {
        for (const z of [c.z0 - 0.8, c.z1 + 0.8]) {
          q.set(x, y, z).sub(this.centro);
          const k = q.dot(f);
          d = Math.max(d, Math.abs(q.dot(r)) / th - k, Math.abs(q.dot(u)) / tv - k);
        }
      }
    }

    return d;
  }

  private w = 1;
  private h = 1;
  private corrida = 0;

  /** Corre la imagen hacia la derecha (en la portada, para que el menú no tape las torres) */
  correr(k: number) {
    this.corrida = k;
    this.tamano(this.w, this.h);
  }

  tamano(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.c.aspect = w / h;
    if (this.corrida) {
      this.c.setViewOffset(w, h, -this.corrida * w, 0, w, h);
    } else {
      this.c.clearViewOffset();
    }

    this.c.updateProjectionMatrix();
    if (this.m) {
      this.elegirYaw2();
    }
  }

  cambiar(modo: 1 | 2 = this.modo === 1 ? 2 : 1) {
    this.modo = modo;
    if (modo === 2) {
      this.yaw2 = this.yaw2Base;
      this.zoom2 = 1;
      this.pitch2 = 1.02;
    }
  }

  get yawActual() {
    return this.modo === 1 ? this.yaw : this.yaw2;
  }

  girar(dx: number, dy: number) {
    this.yawMeta = null;
    if (this.modo === 1) {
      this.yaw -= dx * 0.0062;
      this.pitch = clamp(this.pitch + dy * 0.0046, 0.08, 1.45);
    } else {
      this.yaw2 -= dx * 0.0055;
      this.pitch2 = clamp(this.pitch2 + dy * 0.004, 0.4, 1.5);
    }
  }

  acercar(k: number) {
    if (this.modo === 1) {
      this.dist = clamp(this.dist * k, 2.8, 26);
    } else {
      this.zoom2 = clamp(this.zoom2 * k, 0.35, 1.8);
    }
  }

  /** Se reacomoda detrás de la pelota mirando hacia donde sigue el camino */
  encarar(p: V3) {
    this.yawMeta = rumbo(this.m, p);
  }

  /** Deja de acomodarse sola: mientras se apunta, la vista queda fija */
  quieta() {
    this.yawMeta = null;
  }

  get pitchActual() {
    return this.modo === 1 ? this.pitch : this.pitch2;
  }

  /** Se asoma desde arriba al hoyo, para ver caer la pelota hasta el fondo */
  picado = false;
  private pic = 0;

  golpe(f: number) {
    this.sacude = Math.max(this.sacude, f);
  }

  actualizar(dt: number, foco: V3, rapida: boolean) {
    const L = this.libre;
    const fov = L?.fov ?? 52;
    if (this.c.fov !== fov) {
      this.c.fov = fov;
      this.c.updateProjectionMatrix();
    }

    if (L) {
      const cp = Math.cos(L.pitch);
      this.c.up.set(0, 1, 0);
      this.c.position.set(
        L.x - Math.cos(L.yaw) * cp * L.dist,
        L.y + Math.sin(L.pitch) * L.dist,
        L.z + Math.sin(L.yaw) * cp * L.dist
      );
      this.c.lookAt(L.x, L.y, L.z);
      this.c.updateMatrixWorld();
      return;
    }

    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
    }

    if (this.yawMeta !== null) {
      this.yaw = giro(this.yaw, this.yawMeta, Math.min(1, dt * 3.2));
      if (Math.abs(giro(0, this.yawMeta - this.yaw, 1)) < 0.01) {
        this.yawMeta = null;
      }
    }

    const k = Math.min(1, dt * (rapida ? 9 : 6));
    this.ob.x += (foco.x - this.ob.x) * k;
    this.ob.y += (foco.y - this.ob.y) * k;
    this.ob.z += (foco.z - this.ob.z) * k;
    if (this.intro > 0) {
      this.mix = this.vuelo ? 0 : suave(clamp((this.intro - 0.1) / 1.6, 0, 1));
    } else {
      const m = this.modo === 2 ? 1 : 0;
      this.mix = clamp(this.mix + Math.sign(m - this.mix) * dt * 2.2, 0, 1);
      if (Math.abs(this.mix - m) < dt * 2.2) {
        this.mix = m;
      }
    }

    const t = this.intro > 0 ? this.mix : suave(this.mix);
    const aj = this.ajuste(this.yaw2, this.pitch2) * this.zoom2;
    let yaw = giro(this.yaw, this.yaw2, t);
    let pitch = mezcla(this.pitch, this.pitch2, t);
    let d = mezcla(this.dist, aj, t);
    let x = mezcla(this.ob.x, this.centro.x, t);
    let y = mezcla(this.ob.y + 0.45, this.centro.y, t);
    let z = mezcla(this.ob.z, this.centro.z, t);
    this.pic += ((this.picado ? 1 : 0) - this.pic) * Math.min(1, dt * 4.5);
    if (this.pic > 0.001) {
      const q = this.pic * (1 - t);
      pitch = mezcla(pitch, 1.3, q);
      d = mezcla(d, Math.min(d, this.c.aspect < 0.8 ? 7 : 5.4), q);
      y -= 0.45 * q;
    }

    if (this.vuelo && this.intro > 0) {
      const s = suave(clamp(1 - this.intro / this.dur, 0, 1));
      const g = Math.sin(s * Math.PI);
      x = mezcla(this.de.x, x, s);
      y = mezcla(this.de.y + 0.45, y, s) + g * 1.5;
      z = mezcla(this.de.z, z, s);
      yaw = giro(this.yawDe, yaw, s);
      pitch = mezcla(this.pitchDe, pitch, s) + g * 0.3;
      d = mezcla(this.distDe, d, s) + g * 12;
    }

    const cp = Math.cos(pitch);
    const c = this.c.position.set(
      x - Math.cos(yaw) * cp * d,
      y + Math.sin(pitch) * d,
      z + Math.sin(yaw) * cp * d
    );
    if (this.sacude > 0.01) {
      const q = this.sacude * 0.12;
      c.x += (Math.random() - 0.5) * q;
      c.y += (Math.random() - 0.5) * q;
      this.sacude *= Math.exp(-dt * 9);
    }

    this.c.up.set(0, 1, 0);
    this.c.lookAt(x, y, z);
    this.c.updateMatrixWorld();
  }
}
