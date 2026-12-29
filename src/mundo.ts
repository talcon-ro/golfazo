import type { DatosHoyo, V3 } from './tipos';

/** Medidas del mundo (1 unidad ≈ 1 baldosa chica) */
export const M = {
  RB: 0.2,          // radio de la pelota
  RH: 0.38,         // radio del hoyo
  PROF: 0.7,        // profundidad del hoyo
  ALTO_PARED: 0.44, ANCHO_PARED: 0.36, ANCHO_MURO: 0.3,
  R_BUMPER: 0.5, ALTO_BUMPER: 0.8,
  R_TRAMPOLIN: 0.68,
  R_ASPA: 0.16, ALTO_ASPA: 0.24, R_EJE: 0.32,
  R_PORTAL: 0.62
};
export const enum Mat { PISO = 0, BORDE = 1, MURO = 2 }

export interface Pared {
  /** tira continua: puntos internos (sobre el borde del piso) y externos */
  ix: number[]; iz: number[]; ox: number[]; oz: number[]; y: number[];
  cerrada: boolean;
}
export interface Caja { x: number; z: number; y: number; w: number; d: number; h: number; ang: number; muro: boolean; esq: [number, number][] }
export interface Bumper { x: number; y: number; z: number }
export interface Trampolin { x: number; y: number; z: number; destino: V3; arco: number }
export interface Ventilador { x: number; y: number; z: number; dx: number; dz: number; largo: number; ancho: number; fuerza: number }
export interface Aspa { x: number; y: number; z: number; n: number; largo: number; w: number; fase: number }
export interface Portal { x: number; y: number; z: number; dx: number; dz: number; par: number; color: number }
export interface Terreno { x0: number; z0: number; nx: number; nz: number; paso: number; y: Float32Array; d: Float32Array }

export interface Mundo {
  datos: DatosHoyo;
  par: number;
  salida: V3;
  hoyos: V3[];
  /** triángulos físicos: 9 números cada uno */
  tri: Float64Array; mat: Uint8Array; nTri: number;
  /** triángulos de piso, para consultas de altura y dibujo */
  piso: number[];
  /** contornos de cada piso, en el mundo */
  polis: V3[][];
  costados: number[];
  paredes: Pared[];
  cajas: Caja[];
  bumpers: Bumper[]; trampolines: Trampolin[]; ventiladores: Ventilador[]; aspas: Aspa[]; portales: Portal[]; bloques: V3[];
  /** cada cuántos segundos se repite la posición de las aspas */
  ciclo: number;
  caja: { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number };
  celdas: Int32Array[]; cx: number; cz: number; nx: number; nz: number;
  terreno: Terreno;
  nav: Nav;
}
export interface Nav { x0: number; z0: number; nx: number; nz: number; paso: number; d: Float64Array }

const area2 = (p: V3[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * -q.z - q.x * -p[i].z; } return a; };

/** Triangulación por orejas en planta (los contornos son simples y chicos) */
export function triangular(p: { x: number; z: number }[]): number[] {
  const idx = p.map((_, i) => i), res: number[] = [];
  const cr = (a: number, b: number, c: number) => (p[b].x - p[a].x) * -(p[c].z - p[a].z) + (p[b].z - p[a].z) * (p[c].x - p[a].x);
  let guarda = 0;
  while (idx.length > 3 && guarda++ < 500) {
    let ok = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
      if (cr(a, b, c) <= 1e-9) continue;
      if (idx.some(k => k !== a && k !== b && k !== c && cr(a, b, k) >= -1e-9 && cr(b, c, k) >= -1e-9 && cr(c, a, k) >= -1e-9)) continue;
      res.push(a, b, c); idx.splice(i, 1); ok = true; break;
    }
    if (!ok) break;
  }
  if (idx.length === 3) res.push(idx[0], idx[1], idx[2]);
  return res;
}

/** Altura del triángulo de piso t en (x, z), o NaN si cae afuera */
function yTri(t: number[], i: number, x: number, z: number): number {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], bx = t[i + 3], by = t[i + 4], bz = t[i + 5], cx = t[i + 6], cy = t[i + 7], cz = t[i + 8];
  const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
  return u >= -1e-6 && v >= -1e-6 && w >= -1e-6 ? u * ay + v * by + w * cy : NaN;
}
/** Piso más alto en (x, z), opcionalmente por debajo de yMax */
export function alturaPiso(piso: number[], x: number, z: number, yMax = Infinity): number {
  let m = NaN;
  for (let i = 0; i < piso.length; i += 9) { const y = yTri(piso, i, x, z); if (y <= yMax && !(y <= m)) m = y; }
  return m;
}
export const distSeg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - dx * t, z - az - dz * t);
};

/** Versión espejada de un hoyo (para torneos de 9 canchas) */
export function espejar(d: DatosHoyo): DatosHoyo {
  const s = <T extends number[]>(l: T[] | undefined, xs: number[], ang: number[] = [], per: number[] = []) =>
    l?.map(a => a.map((n, i) => xs.includes(i) ? -n : ang.includes(i) ? 180 - n : per.includes(i) ? -n : n) as T);
  return {
    ...d, salida: [-d.salida[0], d.salida[1]], hoyos: s(d.hoyos, [0])!, pisos: d.pisos.map(p => ({ h: p.h, p: p.p.map((n, i) => i % 2 ? n : -n) })),
    abiertos: s(d.abiertos, [0, 2]), muros: s(d.muros, [0, 2]), cajas: s(d.cajas, [0, 5]), bumpers: s(d.bumpers, [0]),
    trampolines: s(d.trampolines, [0, 2]), ventiladores: s(d.ventiladores, [0], [2]), aspas: s(d.aspas, [0], [], [4])?.map(a => [a[0], a[1], a[2], a[3], a[4], -a[5]]),
    portales: s(d.portales, [0, 3], [2, 5]), bloques: s(d.bloques, [0])
  };
}

export function compilar(d: DatosHoyo): Mundo {
  const tri: number[] = [], mat: number[] = [];
  const T = (m: Mat, ...n: number[]) => { tri.push(...n); mat.push(m); };
  const Q = (m: Mat, a: V3, b: V3, c: V3, e: V3) => { T(m, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); T(m, a.x, a.y, a.z, c.x, c.y, c.z, e.x, e.y, e.z); };

  // --- pisos ---
  const polis = d.pisos.map(q => {
    const p: V3[] = q.h.map((y, i) => ({ x: q.p[i * 2], y, z: -q.p[i * 2 + 1] }));
    return area2(p) < 0 ? p.reverse() : p;
  });
  const piso: number[] = [], porPoli: number[][] = [];
  for (const p of polis) {
    const mio: number[] = [];
    const ix = triangular(p);
    for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const v = p[ix[i + k]]; mio.push(v.x, v.y, v.z); }
    porPoli.push(mio); piso.push(...mio);
  }
  for (let i = 0; i < piso.length; i += 9) T(Mat.PISO, ...piso.slice(i, i + 9));

  // --- bordes: pared donde no hay otro piso al lado ---
  const abierto = (x: number, z: number) => (d.abiertos || []).some(a => x >= Math.min(a[0], a[2]) - .01 && x <= Math.max(a[0], a[2]) + .01 && -z >= Math.min(a[1], a[3]) - .01 && -z <= Math.max(a[1], a[3]) + .01);
  const costados: number[] = [];
  type Seg = { a: V3; b: V3 };
  const segs: Seg[] = [];
  polis.forEach((p, k) => {
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / .25));
      const nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      const en = (t: number): V3 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
      let ini = 0, est = -1, baja = 0;
      const cerrar = (fin: number) => {
        if (est < 0 || fin === ini) return;
        const s = { a: en(ini / n), b: en(fin / n) };
        if (est === 1) segs.push(s);
        if (est !== 3) {      // cara lateral visible y sólida
          const h = est === 2 ? Math.max(.5, baja + .2) : .5;
          const a2 = { ...s.a, y: s.a.y - h }, b2 = { ...s.b, y: s.b.y - h };
          costados.push(s.a.x, s.a.y, s.a.z, a2.x, a2.y, a2.z, b2.x, b2.y, b2.z, s.a.x, s.a.y, s.a.z, b2.x, b2.y, b2.z, s.b.x, s.b.y, s.b.z);
          Q(Mat.BORDE, s.a, a2, b2, s.b);
        }
      };
      for (let j = 0; j <= n; j++) {
        let e = -1, dif = 0;
        if (j < n) {
          const m = en((j + .5) / n), x = m.x + nx * .07, z = m.z + nz * .07; let v = NaN;
          for (let q = 0; q < polis.length; q++) if (q !== k) { const y = alturaPiso(porPoli[q], x, z); if (!Number.isNaN(y) && (Number.isNaN(v) || Math.abs(y - m.y) < Math.abs(v - m.y))) v = y; }
          // 1 pared · 2 borde abierto o escalón hacia abajo · 3 piso continuo · 4 al pie de un escalón
          if (Number.isNaN(v) || v < m.y - 3.2) e = abierto(m.x, m.z) ? 2 : 1;
          else if (Math.abs(v - m.y) <= .12) e = 3;
          else if (v < m.y) { e = 2; dif = m.y - v; }
          else e = 3;
        }
        if (e !== est) { cerrar(j); ini = j; est = e; baja = dif; } else baja = Math.max(baja, dif);
      }
    }
  });

  // --- encadenar segmentos de pared en tiras con ingletes ---
  const clave = (v: V3) => `${Math.round(v.x * 50)},${Math.round(v.z * 50)},${Math.round(v.y * 8)}`;
  const desde = new Map<string, Seg[]>(), llega = new Set<string>();
  for (const s of segs) { const c = clave(s.a); if (!desde.has(c)) desde.set(c, []); desde.get(c)!.push(s); llega.add(clave(s.b)); }
  const usados = new Set<Seg>(), paredes: Pared[] = [];
  const cadena = (s0: Seg) => {
    const pts: V3[] = [s0.a]; let s: Seg | undefined = s0, cerrada = false;
    while (s) {
      usados.add(s); pts.push(s.b);
      if (clave(s.b) === clave(s0.a)) { cerrada = true; pts.pop(); break; }
      s = desde.get(clave(s.b))?.find(q => !usados.has(q));
    }
    const n = pts.length, w: Pared = { ix: [], iz: [], ox: [], oz: [], y: [], cerrada };
    const norm = (a: V3, b: V3) => { const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [-(b.z - a.z) / l, (b.x - a.x) / l]; };
    for (let i = 0; i < n; i++) {
      const pre = i > 0 ? norm(pts[i - 1], pts[i]) : cerrada ? norm(pts[n - 1], pts[0]) : null;
      const sig = i < n - 1 ? norm(pts[i], pts[i + 1]) : cerrada ? norm(pts[n - 1], pts[0]) : null;
      const a = pre || sig!, b = sig || pre!; const k = Math.max(.35, 1 + a[0] * b[0] + a[1] * b[1]);
      w.ix.push(pts[i].x); w.iz.push(pts[i].z); w.y.push(pts[i].y);
      w.ox.push(pts[i].x + (a[0] + b[0]) / k * M.ANCHO_PARED); w.oz.push(pts[i].z + (a[1] + b[1]) / k * M.ANCHO_PARED);
    }
    paredes.push(w);
  };
  for (const s of segs) if (!usados.has(s) && !llega.has(clave(s.a))) cadena(s);
  for (const s of segs) if (!usados.has(s)) cadena(s);
  for (const w of paredes) {
    const n = w.ix.length, P = (i: number, o: boolean, y: number): V3 => ({ x: o ? w.ox[i] : w.ix[i], y: w.y[i] + y, z: o ? w.oz[i] : w.iz[i] });
    const H = M.ALTO_PARED;
    for (let i = 0; i < (w.cerrada ? n : n - 1); i++) {
      const j = (i + 1) % n;
      Q(Mat.BORDE, P(i, false, -.1), P(j, false, -.1), P(j, false, H), P(i, false, H));
      Q(Mat.BORDE, P(i, false, H), P(j, false, H), P(j, true, H), P(i, true, H));
      Q(Mat.BORDE, P(j, true, -.3), P(i, true, -.3), P(i, true, H), P(j, true, H));
    }
    if (!w.cerrada) for (const i of [0, n - 1]) Q(Mat.BORDE, P(i, false, -.1), P(i, true, -.1), P(i, true, H), P(i, false, H));
  }

  const yEn = (x: number, v: number) => { const y = alturaPiso(piso, x, -v); if (Number.isNaN(y)) throw new Error(`${d.nombre}: no hay piso en (${x}, ${v})`); return y; };
  const en = (x: number, v: number): V3 => ({ x, y: yEn(x, v), z: -v });

  // --- cajas y muros interiores ---
  const cajas: Caja[] = [];
  const agregarCaja = (x: number, v: number, w: number, l: number, h: number, ang: number, muro: boolean) => {
    const y = yEn(x, v), c = Math.cos(ang), s = Math.sin(ang);
    const esq = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => { const ex = a * w / 2, ev = b * l / 2; return [x + ex * c - ev * s, -(v + ex * s + ev * c)] as [number, number]; });
    cajas.push({ x, y, z: -v, w, d: l, h, ang, muro, esq });
    for (let i = 0; i < 4; i++) {
      const a = esq[i], b = esq[(i + 1) % 4];
      Q(Mat.MURO, { x: a[0], y: y - .3, z: a[1] }, { x: b[0], y: y - .3, z: b[1] }, { x: b[0], y: y + h, z: b[1] }, { x: a[0], y: y + h, z: a[1] });
    }
    Q(Mat.MURO, ...esq.map(e => ({ x: e[0], y: y + h, z: e[1] })) as [V3, V3, V3, V3]);
  };
  for (const c of d.cajas || []) agregarCaja(c[0], c[1], c[2], c[3], c[4], c[5] * Math.PI / 180, false);
  for (const m of d.muros || []) { const l = Math.hypot(m[2] - m[0], m[3] - m[1]); agregarCaja((m[0] + m[2]) / 2, (m[1] + m[3]) / 2, l, M.ANCHO_MURO, M.ALTO_PARED, Math.atan2(m[3] - m[1], m[2] - m[0]), true); }

  // --- mecanismos ---
  const rad = Math.PI / 180;
  const portales: Portal[] = [];
  (d.portales || []).forEach((p, i) => {
    portales.push({ ...en(p[0], p[1]), dx: Math.cos(p[2] * rad), dz: -Math.sin(p[2] * rad), par: i * 2 + 1, color: i });
    portales.push({ ...en(p[3], p[4]), dx: Math.cos(p[5] * rad), dz: -Math.sin(p[5] * rad), par: i * 2, color: i });
  });
  const aspas: Aspa[] = (d.aspas || []).map(a => ({ ...en(a[0], a[1]), n: a[2], largo: a[3], w: Math.PI * 2 / a[4], fase: a[5] * Math.PI * 2 }));
  let ciclo = 0; for (const a of d.aspas || []) ciclo = Math.max(ciclo, Math.abs(a[4]) / a[2]);

  // --- límites, celdas de búsqueda ---
  const c = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i < piso.length; i += 3) { c.x0 = Math.min(c.x0, piso[i]); c.x1 = Math.max(c.x1, piso[i]); c.y0 = Math.min(c.y0, piso[i + 1]); c.y1 = Math.max(c.y1, piso[i + 1]); c.z0 = Math.min(c.z0, piso[i + 2]); c.z1 = Math.max(c.z1, piso[i + 2]); }
  const cx = Math.floor(c.x0 - 2), cz = Math.floor(c.z0 - 2), nx = Math.ceil(c.x1 + 2) - cx, nz = Math.ceil(c.z1 + 2) - cz;
  const tmp: number[][] = Array.from({ length: nx * nz }, () => []), g = M.RB + .06;
  for (let i = 0; i < mat.length; i++) {
    const k = i * 9, xa = Math.min(tri[k], tri[k + 3], tri[k + 6]) - g, xb = Math.max(tri[k], tri[k + 3], tri[k + 6]) + g, za = Math.min(tri[k + 2], tri[k + 5], tri[k + 8]) - g, zb = Math.max(tri[k + 2], tri[k + 5], tri[k + 8]) + g;
    for (let z = Math.max(0, Math.floor(za - cz)); z <= Math.min(nz - 1, Math.floor(zb - cz)); z++) for (let x = Math.max(0, Math.floor(xa - cx)); x <= Math.min(nx - 1, Math.floor(xb - cx)); x++) tmp[z * nx + x].push(i);
  }

  const m: Mundo = {
    datos: d, par: d.par, salida: en(...d.salida), hoyos: d.hoyos.map(h => en(...h)),
    tri: Float64Array.from(tri), mat: Uint8Array.from(mat), nTri: mat.length, piso, polis, costados, paredes, cajas,
    bumpers: (d.bumpers || []).map(b => en(...b)),
    trampolines: (d.trampolines || []).map(t => ({ ...en(t[0], t[1]), destino: en(t[2], t[3]), arco: t[4] })),
    ventiladores: (d.ventiladores || []).map(f => {
      const dx = Math.cos(f[2] * rad), dz = -Math.sin(f[2] * rad); let y = NaN;
      for (let k = 0; k < f[3] && Number.isNaN(y); k += .5) y = alturaPiso(piso, f[0] + dx * k, -f[1] + dz * k);
      return { x: f[0], y: Number.isNaN(y) ? 0 : y, z: -f[1], dx, dz, largo: f[3], ancho: f[4], fuerza: f[5] };
    }),
    aspas, portales, bloques: (d.bloques || []).map(b => en(...b)), ciclo, caja: c,
    celdas: tmp.map(l => Int32Array.from(l)), cx, cz, nx, nz,
    terreno: null as unknown as Terreno, nav: null as unknown as Nav
  };
  m.terreno = hacerTerreno(m);
  m.nav = navegar(m, []);
  return m;
}

/** Terreno de la isla alrededor de la cancha: grilla de alturas y distancia al piso */
function hacerTerreno(m: Mundo): Terreno {
  const paso = .7, mar = 3.4, x0 = m.caja.x0 - mar, z0 = m.caja.z0 - mar, nx = Math.ceil((m.caja.x1 + mar - x0) / paso) + 1, nz = Math.ceil((m.caja.z1 + mar - z0) / paso) + 1;
  const y = new Float32Array(nx * nz).fill(NaN), d = new Float32Array(nx * nz).fill(Infinity), t = m.piso;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * paso, z = z0 + j * paso; let cerca = Infinity, alto = Infinity, yc = 0;
    for (let k = 0; k < t.length; k += 9) {
      const yi = yTri(t, k, x, z); let dd = Infinity, yy = 0;
      if (!Number.isNaN(yi)) { dd = 0; yy = yi; }
      else for (let e = 0; e < 3; e++) {
        const a = k + e * 3, b = k + (e + 1) % 3 * 3, ex = t[b] - t[a], ez = t[b + 2] - t[a + 2], l = ex * ex + ez * ez;
        const u = Math.max(0, Math.min(1, ((x - t[a]) * ex + (z - t[a + 2]) * ez) / l)), q = Math.hypot(x - t[a] - ex * u, z - t[a + 2] - ez * u);
        if (q < dd) { dd = q; yy = t[a + 1] + (t[b + 1] - t[a + 1]) * u; }
      }
      if (dd < cerca) { cerca = dd; yc = yy; }
      if (dd < 1.15) alto = Math.min(alto, yy);
    }
    const borde = 1.9 + .55 * Math.sin(x * 1.3 + z * .7) + .45 * Math.sin(z * 1.9 - x * .6);
    if (cerca > borde) continue;
    // al lado de un borde abierto no hay pasto: se cae al vacío
    if (cerca > .05 && (m.datos.abiertos || []).some(q => Math.hypot(Math.max(0, Math.min(q[0], q[2]) - x, x - Math.max(q[0], q[2])), Math.max(0, Math.min(q[1], q[3]) + z, -z - Math.max(q[1], q[3]))) < 2.6)) continue;
    const copa = m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < 1.2) ? 1.1 : 0;   // lugar para el hoyo
    y[j * nx + i] = Math.min(yc, alto) - copa - .34 - (cerca > .5 ? .05 * Math.sin(x * 2.1) * Math.cos(z * 1.7) : 0); d[j * nx + i] = cerca;
  }
  return { x0, z0, nx, nz, paso, y, d };
}
export function alturaTerreno(t: Terreno, x: number, z: number): number {
  const i = Math.round((x - t.x0) / t.paso), j = Math.round((z - t.z0) / t.paso);
  return i < 0 || j < 0 || i >= t.nx || j >= t.nz ? NaN : t.y[j * t.nx + i];
}

/** ¿Hay lugar para la pelota en (x, z)? (sin paredes interiores ni bumpers encima) */
function libre(m: Mundo, x: number, z: number, extra: { x: number; z: number }[]): boolean {
  const r = M.RB + .04;
  for (const c of m.cajas) {
    const dx = x - c.x, dz = z - c.z, u = dx * Math.cos(c.ang) - dz * Math.sin(c.ang), w = -dx * Math.sin(c.ang) - dz * Math.cos(c.ang);
    if (Math.hypot(Math.max(0, Math.abs(u) - c.w / 2), Math.max(0, Math.abs(w) - c.d / 2)) < r) return false;
  }
  for (const b of m.bumpers) if (Math.hypot(x - b.x, z - b.z) < M.R_BUMPER + r) return false;
  for (const b of extra) if (Math.hypot(x - b.x, z - b.z) < M.R_BUMPER + r) return false;
  return true;
}

/** Distancia de juego de cada celda al hoyo más cercano (Dijkstra inverso, con portales, trampolines y escalones) */
export function navegar(m: Mundo, extra: { x: number; z: number }[]): Nav {
  const paso = .4, x0 = m.caja.x0, z0 = m.caja.z0, nx = Math.ceil((m.caja.x1 - x0) / paso) + 1, nz = Math.ceil((m.caja.z1 - z0) / paso) + 1, N = nx * nz;
  const y = new Float32Array(N).fill(NaN), d = new Float64Array(N).fill(Infinity);
  const X = (i: number) => x0 + (i % nx) * paso, Z = (i: number) => z0 + (i / nx | 0) * paso;
  const pared: [number, number, number, number, number][] = [];
  for (const w of m.paredes) for (let i = 0; i < w.ix.length - (w.cerrada ? 0 : 1); i++) { const j = (i + 1) % w.ix.length; pared.push([w.ix[i], w.iz[i], w.ix[j], w.iz[j], w.y[i]]); }
  for (let i = 0; i < N; i++) {
    const a = alturaPiso(m.piso, X(i), Z(i));
    if (Number.isNaN(a) || !libre(m, X(i), Z(i), extra)) continue;
    if (pared.some(p => Math.abs(p[4] - a) < 1 && distSeg(X(i), Z(i), p[0], p[1], p[2], p[3]) < M.RB * .9)) continue;
    y[i] = a;
  }
  const cel = (x: number, z: number) => Math.max(0, Math.min(nz - 1, Math.round((z - z0) / paso))) * nx + Math.max(0, Math.min(nx - 1, Math.round((x - x0) / paso)));
  // enlaces especiales: al llegar a "destino" se puede venir de cualquiera de "origen"
  const enl = new Map<number, [number, number][]>();
  const unir = (dest: number, or: number, c: number) => { if (!enl.has(dest)) enl.set(dest, []); enl.get(dest)!.push([or, c]); };
  const bloqueada = new Set<number>();
  const cercanas = (x: number, z: number, r: number) => { const l: number[] = []; for (let i = 0; i < N; i++) if (!Number.isNaN(y[i]) && Math.hypot(X(i) - x, Z(i) - z) < r) l.push(i); return l; };
  const firme = (x: number, z: number) => { const l = cercanas(x, z, 1.2).sort((a, b) => Math.hypot(X(a) - x, Z(a) - z) - Math.hypot(X(b) - x, Z(b) - z)); return l[0] ?? cel(x, z); };
  for (const t of m.trampolines) { const a = firme(t.destino.x, t.destino.z); for (const o of cercanas(t.x, t.z, M.R_TRAMPOLIN - .1)) { unir(a, o, 2); bloqueada.add(o); } }
  for (const p of m.portales) { const q = m.portales[p.par], a = firme(q.x + q.dx * .9, q.z + q.dz * .9); for (const o of cercanas(p.x, p.z, M.R_PORTAL - .1)) { unir(a, o, 2); bloqueada.add(o); } }
  const cola: [number, number][] = [];
  const poner = (i: number, v: number) => { if (v >= d[i]) return; d[i] = v; let k = cola.length; cola.push([v, i]); while (k) { const p = k - 1 >> 1; if (cola[p][0] <= v) break; cola[k] = cola[p]; k = p; } cola[k] = [v, i]; };
  const sacar = () => { const r = cola[0], u = cola.pop()!; if (cola.length) { let k = 0; for (;;) { let h = 2 * k + 1; if (h >= cola.length) break; if (h + 1 < cola.length && cola[h + 1][0] < cola[h][0]) h++; if (cola[h][0] >= u[0]) break; cola[k] = cola[h]; k = h; } cola[k] = u; } return r; };
  for (const h of m.hoyos) { const i = cel(h.x, h.z); if (Number.isNaN(y[i])) y[i] = h.y; poner(i, 0); }
  while (cola.length) {
    const [v, i] = sacar(); if (v > d[i]) continue;
    for (const [o, c] of enl.get(i) || []) poner(o, v + c);
    const a = i % nx, b = i / nx | 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      if (!p && !q || a + p < 0 || a + p >= nx || b + q < 0 || b + q >= nz) continue;
      const j = (b + q) * nx + a + p; if (Number.isNaN(y[j]) || bloqueada.has(j)) continue;   // de un trampolín o portal no se sale caminando
      const dy = y[i] - y[j];                    // avanzar de j hacia i
      if (dy > .35 || dy < -3.3) continue;
      if (Math.abs(dy) <= .35 && p && q && (Number.isNaN(y[b * nx + a + p]) || Number.isNaN(y[(b + q) * nx + a]))) continue;
      poner(j, v + paso * Math.hypot(p, q) * (1 + Math.max(0, dy) * 1.5));
    }
  }
  // las celdas de trampolines y portales ya tienen distancia por su enlace
  return { x0, z0, nx, nz, paso, d };
}
export function distNav(n: Nav, x: number, z: number): number {
  const i = Math.round((x - n.x0) / n.paso), j = Math.round((z - n.z0) / n.paso); let m = Infinity;
  for (let r = 0; r <= 2 && m === Infinity; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
    if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue;
    const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= n.nx || q >= n.nz) continue;
    m = Math.min(m, n.d[q * n.nx + p] + r * n.paso);
  }
  return m;
}
