import {
  distSeg,
  adentro,
  celdasDe,
  cruzar,
  giroPaso,
  M,
  Mat,
  distNav,
  enCaja,
  enImpulso,
  posMovil,
  suelo,
  type Mundo,
  type Ventilador
} from './mundo';
import type { Bola, Evento, Mods, Resultado, V3 } from './tipos';

/** Constantes de juego (unidades y segundos) */
export const F = {
  G: M.G,
  VMAX: 20,
  MU: 1.9,
  K: 0.27, // rodamiento: una parte constante y otra proporcional a la velocidad
  PATINA: 8.5, // roce mientras desliza sin rodar: es lo que la hace girar
  GIRO0: 0.55, // giro con el que sale del golpe (1 = ya rodando)
  REBOTE: 0.74,
  PIQUE: 0.44,
  TANG: 0.985,
  VCAP: 8.6, // más rápido que esto, el borde del hoyo la puede escupir
  PLANO: 0.012, // pendiente (seno) desde la que la gravedad siempre le gana al roce
  HIELO: { mu: 0.56, k: 0.72, patina: 0.34 }, // cuánto queda del roce normal con Ice Rink
  DT: 1 / 240, // paso fijo; además se subdivide si avanza más de medio radio
  SOPLO: 1.35, // cuánto empuja todo el viento: ventiladores, Wind y el del creador
  ARRASTRE: 0.5, // Wind: a qué velocidad lleva a una pelota, por cada unidad de fuerza
  T_FRENO: 9,
  T_MAX: 16,
  MAX_PORTALES: 6,
  R_NEGRO: 3.2,
  R_TORNADO: 2.3,
  R_REPELE: 4.4,
  REPELE: 78
};

/** Bumper puesto por un jugador: desaparece al tercer golpe */
export interface Puesto {
  id: number;
  tipo: 'bumper' | 'negro';
  p: V3;
  golpes: number;
  de: number;
  /** viene con el mapa: no se rompe */ fijo?: boolean;
}
export interface Torbellino {
  p: V3;
  t0: number;
  fin: number;
  de: number;
}
/** Wind: un chorro fino que nace en (x, z) y llega hasta el final del mapa. Sin lugar, sopla en toda la cancha: así es el viento del creador de mapas */
export interface Rafaga {
  dx: number;
  dz: number;
  fuerza: number;
  fin: number;
  de: number;
  x?: number;
  z?: number;
}
export const enChorro = (f: Rafaga, p: V3) => {
  if (f.x === undefined) {
    return true;
  }

  const x = p.x - f.x;
  const z = p.z - f.z!;
  return x * f.dx + z * f.dz > 0 && Math.abs(x * f.dz - z * f.dx) < M.ANCHO_AIRE / 2;
};

export interface Entorno {
  /** reloj del hoyo: mueve aspas, bloques y tornados */
  t: number;
  puestos: Puesto[];
  tornados: Torbellino[];
  rafagas: Rafaga[];
  /** Sticky Walls y Ice Rink */
  moco: boolean;
  hielo: boolean;
  /** pelotas con Unlovaball activo */
  repelen: { de: number; p: V3 }[];
}
export const nuevoEntorno = (t = 0): Entorno => ({
  t,
  puestos: [],
  tornados: [],
  rafagas: [],
  moco: false,
  hielo: false,
  repelen: []
});
/** El entorno con que arranca un hoyo: los poderes que vienen puestos en el mapa no se terminan nunca */
export const entornoDe = (m: Mundo, t = 0): Entorno => {
  const d = m.datos;
  const y = (x: number, v: number) => {
    const h = suelo(m, x, -v);
    return h === h ? h : m.salida.y;
  };

  const l = (q?: [number, number][]) => (q ?? []).map(([x, v]) => ({ x, y: y(x, v), z: -v }));
  const S = 1e9;
  return {
    ...nuevoEntorno(t),
    hielo: !!d.hielo,
    moco: !!d.moco,
    puestos: l(d.negros).map((p, i) => ({
      id: -1 - i,
      tipo: 'negro' as const,
      p,
      golpes: 0,
      de: -9,
      fijo: true
    })),
    tornados: l(d.tornados).map((p, i) => ({ p, t0: -7.3 * (i + 1), fin: S, de: -9 })),
    rafagas: (d.vientos ?? []).map(([a, f]) => ({
      dx: Math.cos((a * Math.PI) / 180),
      dz: -Math.sin((a * Math.PI) / 180),
      fuerza: f,
      fin: S,
      de: -9
    }))
  };
};

/** ¿El piso está helado acá? Todo (Ice Rink) o solo la parte congelada del mapa */
const frio = (m: Mundo, b: Bola, en: Entorno) =>
  en.hielo ||
  (m.helados.length > 0 && m.helados.some(P => Math.abs(P[0].y - b.p.y) < 4 && adentro(P, b.p.x, b.p.z)));
export const copiaEntorno = (e: Entorno): Entorno => ({
  ...e,
  puestos: e.puestos.map(p => ({ ...p })),
  tornados: [...e.tornados],
  rafagas: [...e.rafagas],
  repelen: e.repelen.map(r => ({ de: r.de, p: { ...r.p } }))
});

export const nuevaBola = (s: V3, de = -1): Bola => ({
  p: { x: s.x, y: s.y + M.RB, z: s.z },
  v: { x: 0, y: 0, z: 0 },
  w: { x: 0, y: 0, z: 0 },
  r: M.RB,
  t: 0,
  enPiso: true,
  portal: -1,
  saltosPortal: 0,
  empujes: 0,
  pad: -1,
  inc: 0,
  botes: 0,
  toca: false,
  refX: 0,
  refZ: 0,
  refT: 0,
  espera: 0,
  mods: {},
  de
});
export const copiaBola = (b: Bola): Bola => ({
  ...b,
  p: { ...b.p },
  v: { ...b.v },
  w: { ...b.w },
  mods: { ...b.mods }
});

/** Deja la pelota lista para un movimiento nuevo */
function preparar(b: Bola, mods: Mods) {
  b.t = 0;
  b.saltosPortal = 0;
  b.empujes = 0;
  b.pad = -1;
  b.botes = 0;
  b.toca = false;
  b.mods = mods;
  b.refX = b.p.x;
  b.refZ = b.p.z;
  b.refT = 0;
  b.espera = 0;
}

export function golpear(b: Bola, dx: number, dz: number, fuerza: number, mods: Mods) {
  const l = Math.hypot(dx, dz) || 1;
  const v = F.VMAX * fuerza * (mods.zany ? 1.1 + Math.random() * 0.45 : 1);
  preparar(b, mods);
  dx /= l;
  dz /= l;
  if (mods.chip) {
    b.v.x = dx * v * 0.6;
    b.v.z = dz * v * 0.6;
    b.v.y = v * 0.7 + 1;
    b.enPiso = false;
    b.w.x = (-dz * v * 0.5) / b.r;
    b.w.z = (dx * v * 0.5) / b.r;
    b.w.y = 0;
    return;
  } // globo con efecto hacia atrás

  b.v.x = dx * v;
  b.v.y = 0;
  b.v.z = dz * v;
  b.w.x = (b.v.z / b.r) * F.GIRO0;
  b.w.y = 0;
  b.w.z = (-b.v.x / b.r) * F.GIRO0;
}

/** Empujón que no cuenta como golpe */
export function empujar(b: Bola, x: number, y: number, z: number) {
  preparar(b, {});
  b.v.x = x;
  b.v.y = y;
  b.v.z = z;
  b.w.x = z / b.r;
  b.w.y = 0;
  b.w.z = -x / b.r;
  if (y > 0) {
    b.enPiso = false;
  }
}

/** Cambia el tamaño sin que la pelota quede hundida en el piso */
export function cambiarRadio(b: Bola, r: number) {
  b.p.y += r - b.r;
  b.r = r;
}

// punto más cercano de un triángulo (Ericson), resultado en qx/qy/qz
let qx = 0;
let qy = 0;
let qz = 0;

function cercanoTri(t: Float64Array, i: number, px: number, py: number, pz: number) {
  const ax = t[i];
  const ay = t[i + 1];
  const az = t[i + 2];
  const abx = t[i + 3] - ax;
  const aby = t[i + 4] - ay;
  const abz = t[i + 5] - az;
  const acx = t[i + 6] - ax;
  const acy = t[i + 7] - ay;
  const acz = t[i + 8] - az;
  const apx = px - ax;
  const apy = py - ay;
  const apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) {
    qx = ax;
    qy = ay;
    qz = az;
    return;
  }

  const bpx = apx - abx;
  const bpy = apy - aby;
  const bpz = apz - abz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) {
    qx = ax + abx;
    qy = ay + aby;
    qz = az + abz;
    return;
  }

  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    qx = ax + abx * v;
    qy = ay + aby * v;
    qz = az + abz * v;
    return;
  }

  const cpx = apx - acx;
  const cpy = apy - acy;
  const cpz = apz - acz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) {
    qx = ax + acx;
    qy = ay + acy;
    qz = az + acz;
    return;
  }

  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    qx = ax + acx * w;
    qy = ay + acy * w;
    qz = az + acz * w;
    return;
  }

  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + d5 - d6);
    qx = ax + abx + (acx - abx) * w;
    qy = ay + aby + (acy - aby) * w;
    qz = az + abz + (acz - abz) * w;
    return;
  }

  const den = 1 / (va + vb + vc);
  const v = vb * den;
  const w = vc * den;
  qx = ax + abx * v + acx * w;
  qy = ay + aby * v + acy * w;
  qz = az + abz * v + acz * w;
}

/** Un tornado pasea alrededor de donde lo pusieron */
export const posTornado = (q: Torbellino, t: number) => {
  const s = t - q.t0;
  return { x: q.p.x + Math.sin(s * 0.8) * 1.1, y: q.p.y, z: q.p.z + Math.sin(s * 1.27) * 1.1 };
};

/** Roce en un contacto de normal n: cambia velocidad y giro hasta que el punto de apoyo deja de resbalar */
function roce(b: Bola, nx: number, ny: number, nz: number, tope: number) {
  const { v, w, r } = b;
  const vn = v.x * nx + v.y * ny + v.z * nz;
  // velocidad del punto de contacto, sin la parte normal
  const ux = v.x - vn * nx - r * (w.y * nz - w.z * ny);
  const uy = v.y - vn * ny - r * (w.z * nx - w.x * nz);
  const uz = v.z - vn * nz - r * (w.x * ny - w.y * nx);
  const u = Math.hypot(ux, uy, uz);
  if (u < 1e-7) {
    return;
  }

  const j = Math.min(tope, (u * 2) / 7);
  const k = j / u;
  const g = (2.5 * k) / r;
  v.x -= ux * k;
  v.y -= uy * k;
  v.z -= uz * k;
  w.x += (ny * uz - nz * uy) * g;
  w.y += (nz * ux - nx * uz) * g;
  w.z += (nx * uy - ny * ux) * g;
}

const rodar = (b: Bola, k = 1) => {
  b.w.x = (b.v.z / b.r) * k;
  b.w.y *= 0.5;
  b.w.z = (-b.v.x / b.r) * k;
};

type Aviso = (e: Evento) => void;

const nada: Aviso = () => {};
let ax = 0;
let az = 0;

/** Viento, tornados, agujeros negros, imán y rechazo: suma en ax/az */
function fuerzas(m: Mundo, b: Bola, en: Entorno) {
  const p = b.p;
  ax = az = 0;
  const liviana = b.r < 0.15 ? 1.7 : b.r > 0.3 ? 0.6 : 1;
  const sopla = (f: Ventilador) => {
    const dx = p.x - f.x;
    const dz = p.z - f.z;
    const l = dx * f.dx + dz * f.dz;
    if (
      l > 0 &&
      l < f.largo &&
      Math.abs(dx * f.dz - dz * f.dx) < f.ancho / 2 &&
      p.y > f.y - 0.5 &&
      p.y < f.y + M.ALTO_AIRE
    ) {
      const q = f.fuerza * F.SOPLO * liviana * (1 - (0.45 * l) / f.largo);
      ax += f.dx * q;
      az += f.dz * q;
    }
  };

  for (const f of m.ventiladores) {
    sopla(f);
  }

  // Wind: a todas las pelotas que toca. En el piso las arrastra a una velocidad pareja hasta que algo las frena; a las que ya van más rápido les ahorra una parte del roce
  if (en.rafagas.length) {
    const h = Math.hypot(b.v.x, b.v.z);
    for (const f of en.rafagas) {
      if (en.t < f.fin && f.fuerza && enChorro(f, p)) {
        const q = Math.abs(f.fuerza) * F.SOPLO * liviana;
        const g = Math.sign(f.fuerza);
        const dx = f.dx * g;
        const dz = f.dz * g;
        if (!b.enPiso) {
          ax += dx * q;
          az += dz * q;
          continue;
        }

        const va = q * F.ARRASTRE;
        const roce = (F.MU + F.K * h) * (frio(m, b, en) ? F.HIELO.mu : 1);
        const tope = h < va ? roce + 3 * (va - h) : roce * (1 - 0.2 * Math.min(2, h - va));
        const l = h > 0.3 ? (dx * b.v.x + dz * b.v.z) / h : 1;
        const k = Math.min(q * l, tope) - q * l;
        if (h > 0.3) {
          ax += dx * q + (b.v.x / h) * k;
          az += dz * q + (b.v.z / h) * k;
        } else {
          const e = Math.min(q, tope);
          if (e > F.MU * 1.05 || frio(m, b, en)) {
            ax += dx * e;
            az += dz * e;
          }
        }
      }
    }
  }

  for (const q of en.puestos) {
    if (q.tipo === 'negro') {
      const dx = q.p.x - p.x;
      const dz = q.p.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < F.R_NEGRO && d > 0.01 && Math.abs(p.y - q.p.y) < 1.5) {
        const k = 19 * (1 - d / F.R_NEGRO) + 3;
        ax += (dx / d) * k;
        az += (dz / d) * k;
      }
    }
  }

  for (const q of en.repelen) {
    if (q.de !== b.de) {
      const dx = p.x - q.p.x;
      const dz = p.z - q.p.z;
      const d = Math.hypot(dx, dz);
      if (d < F.R_REPELE && d > 0.01 && Math.abs(p.y - q.p.y) < 1.8) {
        const k = F.REPELE * Math.pow(1 - d / F.R_REPELE, 0.8);
        ax += (dx / d) * k;
        az += (dz / d) * k;
      }
    }
  }

  if (b.mods.magnet) {
    for (const h of m.hoyos) {
      const dx = h.x - p.x;
      const dz = h.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 4 && d > 0.01 && Math.abs(p.y - h.y) < 1.2) {
        const v = b.v;
        const q = 30 * (1 - d / 6);
        const lat = (v.x * dz - v.z * dx) / d;
        const fr = Math.min(1, F.DT * 7);
        v.x -= (dz / d) * lat * fr;
        v.z += (dx / d) * lat * fr;
        ax += (dx / d) * q;
        az += (dz / d) * q;
      }
    }
  }

  if (b.t > F.T_FRENO) {
    const q = Math.max(0, 1 - (b.t - F.T_FRENO) * 0.5);
    ax *= q;
    az *= q;
  }
}

/** Avanza una pelota un paso fijo. No conoce turnos, gráficos ni sonido. */
/** A un paso de una copa: ahí no se la frena por más que venga rodando hace rato */
const llegando = (m: Mundo, p: V3) => m.hoyos.some(h => Math.hypot(h.x - p.x, h.z - p.z) < 1.2);
export function paso(m: Mundo, b: Bola, en: Entorno, aviso: Aviso = nada): Resultado {
  if (b.mods.ghost) {
    return pasoFantasma(m, b, en);
  }

  const p = b.p;
  const v = b.v;
  const R0 = b.r;
  const mods = b.mods;
  b.t += F.DT;
  if (b.espera > 0) {
    b.espera -= F.DT;
  }

  fuerzas(m, b, en);
  const fx = ax;
  const fz = az;
  v.x += fx * F.DT;
  v.z += fz * F.DT;
  v.y -= F.G * F.DT;

  // --- tornados: arrastran en espiral y en el centro la revolean ---
  if (b.espera <= 0) {
    for (const q of en.tornados) {
      if (q.de === b.de || en.t > q.fin) {
        continue;
      }

      const c = posTornado(q, en.t);
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d > F.R_TORNADO || p.y - c.y > 4 || p.y < c.y - 0.6) {
        continue;
      }

      if (d < 0.85) {
        const a = en.t * 7 + b.de;
        v.x = Math.cos(a) * 7.5;
        v.z = Math.sin(a) * 7.5;
        v.y = 7;
        b.enPiso = false;
        b.espera = 1.1;
        aviso({ tipo: 'tornado', p: { ...p } });
      } else {
        const k = (1 - d / F.R_TORNADO) * F.DT;
        v.x += ((-dz / d) * 34 - (dx / d) * 24) * k;
        v.z += ((dx / d) * 34 - (dz / d) * 24) * k;
      }
    }
  }

  // --- roce con el piso: primero patina, después rueda y frena de a poco ---
  if (b.enPiso) {
    const hi = frio(m, b, en);
    roce(b, 0, 1, 0, F.PATINA * (hi ? F.HIELO.patina : 1) * F.DT);
    let mu = F.MU * (mods.sticky ? 1.5 : mods.zany ? 0.65 : 1) * (hi ? F.HIELO.mu : 1);
    let k = F.K * (hi ? F.HIELO.k : 1);
    if (b.r < 0.15) {
      mu *= 1.35;
      k *= 1.5;
    }

    if (b.t > F.T_FRENO && !llegando(m, p)) {
      mu += (b.t - F.T_FRENO) * 4;
    }

    if (b.inc > F.PLANO) {
      mu = Math.min(mu, 0.3 * F.G * b.inc);
    } // en una rampa el roce frena, pero nunca sostiene: siempre termina cayendo hacia abajo

    const h = Math.hypot(v.x, v.z);
    const n = Math.max(0, h - (mu + k * h) * F.DT);
    if (h > 0) {
      const q = n / h;
      v.x *= q;
      v.z *= q;
      b.w.x *= q;
      b.w.z *= q;
    }

    b.w.y *= 1 - F.DT * 3;
    // --- aceleradores ---
    let pad = -1;
    if (b.t < F.T_FRENO) {
      for (let i = 0; i < m.impulsos.length; i++) {
        const c = m.impulsos[i];
        const dx = p.x - c.x;
        const dz = p.z - c.z;
        const l = dx * c.dx + dz * c.dz;
        const w = dx * c.dz - dz * c.dx;
        if (Math.abs(l) > c.largo / 2 || Math.abs(w) > c.ancho / 2) {
          continue;
        }

        const [y, sl] = enImpulso(c, l, w);
        if (Math.abs(p.y - y - R0) > 0.6) {
          continue;
        }

        // empuja a lo largo del piso: en una rampa, cuesta arriba o cuesta abajo
        pad = i;
        const e = 1 / Math.hypot(1, sl);
        const s = (v.x * c.dx + v.z * c.dz + v.y * sl) * e;
        if (s < 15.5) {
          const q = Math.min(15.5 - s, 105 * F.DT) * e;
          v.x += c.dx * q;
          v.z += c.dz * q;
          v.y += sl * q;
          rodar(b);
        }

        if (b.pad !== i) {
          aviso({ tipo: 'impulso', p: { x: c.x, y: c.y, z: c.z }, i });
        }

        break;
      }
    }

    b.pad = pad;
  }

  const sp = Math.hypot(v.x, v.y, v.z);
  const n = Math.max(1, Math.ceil((sp * F.DT) / (R0 * 0.45)));
  const h = F.DT / n;
  const xl = R0 > M.RH;
  const baja = xl ? R0 - M.RB : 0;
  const celdas = celdasDe(m, R0);
  let piso = false;
  let pend = 1;
  let toca = false;
  let wx = 0;
  let wz = 0;
  for (let k = 0; k < n; k++) {
    const x0 = p.x;
    const z0 = p.z;
    wx = wz = 0;
    p.x += v.x * h;
    p.y += v.y * h;
    p.z += v.z * h;
    const r = b.r;

    // --- hoyo: sin piso debajo cae; el borde la frena, la desvía o la escupe ---
    let copa = -1;
    for (let i = 0; i < m.hoyos.length; i++) {
      const c = m.hoyos[i];
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const d = Math.hypot(dx, dz);
      const dy = p.y - c.y;
      if (d >= M.RH || dy > 1 || dy < -M.PROF) {
        continue;
      }

      copa = i;
      const s = Math.hypot(v.x, v.z);
      const vc = mods.magnet ? 30 : F.VCAP;
      if (!xl && dy < -r * 0.5) {
        return 'hoyo';
      }

      if (dy < r + 0.06 && s < vc) {
        const f = mods.magnet ? 1 : 1 - Math.pow(s / vc, 4);
        v.y -= 62 * f * h;
        const q = 1 - 9 * f * h;
        v.x = v.x * q - dx * 42 * f * h;
        v.z = v.z * q - dz * 42 * f * h;
        if (mods.magnet && s > 5) {
          v.x *= 0.97;
          v.z *= 0.97;
        }
      }

      const hd = M.RH - d;
      const dist = Math.hypot(hd, dy);
      // la XL es más ancha que el hoyo: se hunde hasta donde le da el borde y se queda ahí, trabada en el medio
      if (xl && d < 0.04 && s < 1.5 && dy < r) {
        p.x = c.x;
        p.z = c.z;
        p.y = c.y + Math.sqrt(r * r - M.RH * M.RH);
        v.x = v.y = v.z = 0;
        piso = true;
        continue;
      }

      if (dist < r && d > 1e-6) {
        const nx = ((-dx / d) * hd) / dist;
        const nz = ((-dz / d) * hd) / dist;
        const ny = dy / dist;
        const vn = v.x * nx + v.y * ny + v.z * nz;
        const e = r - dist;
        p.x += nx * e;
        p.y += ny * e;
        p.z += nz * e;
        if (vn < 0) {
          v.x -= 1.25 * vn * nx;
          v.y -= 1.25 * vn * ny;
          v.z -= 1.25 * vn * nz;
          if (v.y > 2.4) {
            v.y = 2.4;
          } // salta un poco, sin llegar a pasar las paredes

          if (vn < -2) {
            aviso({ tipo: 'labio', p: { ...p } });
          }
        }
      }
    }

    // --- triángulos: resuelve siempre el contacto más profundo primero ---
    const ci = Math.floor(p.x - m.cx);
    const cj = Math.floor(p.z - m.cz);
    if (ci >= 0 && cj >= 0 && ci < m.nx && cj < m.nz) {
      const lista = celdas[cj * m.nx + ci];
      for (let it = 0; it < 4; it++) {
        let peor = r * r;
        let bx = 0;
        let by = 0;
        let bz = 0;
        let bm = -1;
        let py = p.y;
        for (let q = 0; q < lista.length; q++) {
          const i = lista[q];
          const mt = m.mat[i];
          let y = p.y;
          // el centro de una XL queda más alto que las paredes: contra ellas choca a la altura de una pelota normal, así no se les trepa. El costado de un borde abierto queda todo debajo de la pelota: ese no la frena
          if (xl && mt !== Mat.PISO) {
            cercanoTri(m.tri, i * 9, p.x, p.y - baja, p.z);
            if (p.y - baja - qy < r * 0.5 && qy > p.y - r + 0.06) {
              y = p.y - baja;
            } else {
              cercanoTri(m.tri, i * 9, p.x, p.y, p.z);
            }
          } else {
            cercanoTri(m.tri, i * 9, p.x, p.y, p.z);
          }

          const dx = p.x - qx;
          const dy = y - qy;
          const dz = p.z - qz;
          const d = dx * dx + dy * dy + dz * dz;
          if (d >= peor) {
            continue;
          }

          if (mt === Mat.PISO && copa >= 0 && Math.hypot(qx - m.hoyos[copa].x, qz - m.hoyos[copa].z) < M.RH) {
            continue;
          }

          peor = d;
          bx = qx;
          by = qy;
          bz = qz;
          bm = mt;
          py = y;
        }

        if (bm < 0 || peor < 1e-12) {
          break;
        }

        const d = Math.sqrt(peor);
        const nx = (p.x - bx) / d;
        const ny = (py - by) / d;
        const nz = (p.z - bz) / d;
        const e = r - d;
        p.x += nx * e;
        p.y += ny * e;
        p.z += nz * e;
        const vn = v.x * nx + v.y * ny + v.z * nz;
        if (bm === Mat.PISO && ny > 0.4) {
          piso = true;
          pend = Math.min(pend, ny);
          if (vn < 0) {
            const s = Math.hypot(v.x, v.y, v.z);
            if (-vn > 1.6 && -vn / s > 0.3) {
              // caída: pica y el roce le cambia el giro
              if (b.pad === -2) {
                b.pad = -1;
                v.x *= 0.8;
                v.z *= 0.8;
                b.w.x *= 0.8;
                b.w.z *= 0.8;
              } // al aterrizar de un salto pierde algo de envión

              if (mods.sticky) {
                v.x = v.y = v.z = 0;
                aviso({ tipo: 'pegote', p: { x: bx, y: by, z: bz }, pared: false });
              } else {
                const el = mods.zany ? 0.82 : F.PIQUE;
                roce(b, nx, ny, nz, 0.32 * (1 + el) * -vn);
                const vm = v.x * nx + v.y * ny + v.z * nz;
                v.x -= vm * nx + vn * el * nx;
                v.y -= vm * ny + vn * el * ny;
                v.z -= vm * nz + vn * el * nz;
                aviso({ tipo: 'pique', p: { x: bx, y: by, z: bz }, fuerza: -vn });
              }
            } else {
              // rueda: acompaña la pendiente sin perder velocidad
              v.x -= vn * nx;
              v.y -= vn * ny;
              v.z -= vn * nz;
              if (vn < -0.3 && s > 2.5) {
                const s2 = Math.hypot(v.x, v.y, v.z);
                if (s2 > 0) {
                  const q = Math.min(1.08, s / s2);
                  v.x *= q;
                  v.y *= q;
                  v.z *= q;
                }
              }
            }
          }
        } else if (((toca = true), ny < 0.4 && ((wx = nx), (wz = nz)), vn < 0)) {
          if (mods.sticky) {
            v.x = v.y = v.z = 0;
            aviso({ tipo: 'pegote', p: { x: bx, y: by, z: bz }, pared: false });
          } else if (en.moco && ny < 0.5) {
            v.x = (v.x - vn * nx) * 0.12 - vn * 0.05 * nx;
            if (v.y > 0) {
              v.y = 0;
            }

            v.z = (v.z - vn * nz) * 0.12 - vn * 0.05 * nz;
            if (vn < -0.5) {
              aviso({ tipo: 'pegote', p: { x: bx, y: by, z: bz }, pared: true });
            }

            rodar(b);
          } else {
            let el = F.REBOTE;
            if (mods.zany) {
              el = b.t < 6 ? 0.9 + Math.random() * 0.35 : 0.5;
            }

            v.x = (v.x - vn * nx) * F.TANG - vn * el * nx;
            v.y = (v.y - vn * ny) * F.TANG - vn * el * ny;
            v.z = (v.z - vn * nz) * F.TANG - vn * el * nz;
            if (mods.zany && vn < -1) {
              const a = (Math.random() - 0.5) * 0.9;
              const c = Math.cos(a);
              const s = Math.sin(a);
              const x = v.x;
              v.x = x * c - v.z * s;
              v.z = x * s + v.z * c;
            }

            const q = Math.hypot(v.x, v.z);
            if (q > 24) {
              v.x *= 24 / q;
              v.z *= 24 / q;
            }

            if (ny < 0.5) {
              rodar(b, 0.92);
            }

            if (vn < -0.5) {
              aviso({ tipo: 'rebote', p: { x: bx, y: by, z: bz }, fuerza: -vn });
            }
          }

          if (ny > 0.5) {
            const s = suelo(m, p.x + 0.5, p.z);
            const u = s !== s ? -1 : 1;
            v.x += u * 1.2;
          } // no se queda arriba de una pared
        }
      }
    }

    // --- bumpers de la cancha y los puestos por jugadores ---
    const choca = (cx: number, cy: number, cz: number, ev: (p: V3) => Evento) => {
      const dx = p.x - cx;
      const dz = p.z - cz;
      const d = Math.hypot(dx, dz);
      const R = M.R_BUMPER + r;
      if (d >= R || d < 1e-6 || p.y - cy > M.ALTO_BUMPER + r || p.y < cy - 0.2) {
        return;
      }

      toca = true;
      const nx = dx / d;
      const nz = dz / d;
      p.x = cx + nx * R;
      p.z = cz + nz * R;
      const vn = v.x * nx + v.z * nz;
      if (vn >= 0) {
        return;
      }

      if (mods.sticky) {
        v.x = v.y = v.z = 0;
        aviso({ tipo: 'pegote', p: { ...p }, pared: false });
        return;
      }

      const sale = Math.max(-vn * 0.95, 9 * Math.pow(0.84, b.empujes));
      v.x += (sale - vn) * nx;
      v.z += (sale - vn) * nz;
      rodar(b);
      b.empujes++;
      aviso(ev({ x: cx + nx * M.R_BUMPER, y: p.y, z: cz + nz * M.R_BUMPER }));
    };

    for (let i = 0; i < m.bumpers.length; i++) {
      const c = m.bumpers[i];
      choca(c.x, c.y, c.z, q => ({ tipo: 'bumper', p: q, i }));
    }

    for (let i = en.puestos.length - 1; i >= 0; i--) {
      const c = en.puestos[i];
      if (c) {
        choca(c.p.x, c.p.y, c.p.z, q => ({ tipo: 'puesto', p: q, id: c.id }));
      }
    }

    // --- aspas: cápsulas que giran con el reloj del hoyo ---
    const ta = en.t + (k + 1) * h;
    for (const a of m.aspas) {
      const dx = p.x - a.x;
      const dz = p.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d > a.largo + 1 || Math.abs(p.y - baja - a.y - M.ALTO_ASPA) > 0.55) {
        continue;
      }

      toca = true;
      let R = M.R_EJE + r;
      if (d < R && d > 1e-6) {
        const nx = dx / d;
        const nz = dz / d;
        const vn = v.x * nx + v.z * nz;
        p.x = a.x + nx * R;
        p.z = a.z + nz * R;
        if (vn < 0) {
          v.x -= 1.7 * vn * nx;
          v.z -= 1.7 * vn * nz;
          rodar(b);
          aviso({ tipo: 'rebote', p: { ...p }, fuerza: -vn });
        }
      }

      R = M.R_ASPA + r;
      for (let i = 0; i < a.n; i++) {
        const an = a.fase + a.w * ta + (i * Math.PI * 2) / a.n;
        const ux = Math.cos(an);
        const uz = -Math.sin(an);
        const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
        const ex = p.x - a.x - ux * s;
        const ez = p.z - a.z - uz * s;
        const dd = Math.hypot(ex, ez);
        if (dd >= R || dd < 1e-6) {
          continue;
        }

        const nx = ex / dd;
        const nz = ez / dd;
        p.x += nx * (R - dd);
        p.z += nz * (R - dd);
        // velocidad del punto de contacto: giro antihorario visto desde arriba
        const sx = -Math.sin(an) * a.w * s;
        const sz = -Math.cos(an) * a.w * s;
        const vn = (v.x - sx) * nx + (v.z - sz) * nz;
        if (vn < 0) {
          const q = mods.sticky ? 1 : 1.6;
          v.x -= q * vn * nx;
          v.z -= q * vn * nz;
          rodar(b);
          if (vn < -0.8) {
            aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
          }
        }
      }
    }

    // --- bloques que se deslizan ---
    for (const c of m.moviles) {
      if (p.y - c.y > c.h + r || p.y < c.y - 0.3) {
        continue;
      }

      const q = posMovil(c, ta);
      const dx = p.x - q.x;
      const dz = p.z - q.z;
      if (Math.hypot(dx, dz) > Math.hypot(c.w, c.d) / 2 + r) {
        continue;
      }

      const co = Math.cos(c.ang);
      const si = Math.sin(c.ang);
      const u = dx * co - dz * si;
      const w = -dx * si - dz * co;
      const cu = Math.max(-c.w / 2, Math.min(c.w / 2, u));
      const cw = Math.max(-c.d / 2, Math.min(c.d / 2, w));
      let nu = u - cu;
      let nw = w - cw;
      let d = Math.hypot(nu, nw);
      let e = r - d;
      if (d >= r) {
        continue;
      }

      if (d < 1e-6) {
        const a = c.w / 2 - Math.abs(u);
        const f = c.d / 2 - Math.abs(w);
        nu = a < f ? Math.sign(u) || 1 : 0;
        nw = a < f ? 0 : Math.sign(w) || 1;
        d = 1;
        e = r + Math.min(a, f);
      }

      nu /= d;
      nw /= d;
      const nx = nu * co - nw * si;
      const nz = -nu * si - nw * co;
      if (xl && nx * wx + nz * wz < -0.3) {
        v.x = v.z = 0;
        continue;
      } // la XL no entra entre el bloque y la pared: se queda apretada hasta que el bloque vuelve

      p.x += nx * e;
      p.z += nz * e;
      const vn = (v.x - q.vx) * nx + (v.z - q.vz) * nz;
      if (vn < 0) {
        const g = mods.sticky ? 1 : 1.66;
        v.x -= g * vn * nx;
        v.z -= g * vn * nz;
        rodar(b);
        if (vn < -0.8) {
          aviso({ tipo: 'aspa', p: { ...p }, fuerza: -vn });
        }
      }
    }

    // --- apretada entre un bumper, un aspa o un bloque móvil y una pared: nunca termina del otro lado ---
    if (toca) {
      for (const c of m.cajas) {
        if (p.y - baja > c.y + c.h || p.y < c.y - 0.3) {
          continue;
        }

        const [u, w] = enCaja(c, p.x, p.z);
        if (Math.abs(u) >= c.w / 2 || Math.abs(w) >= c.d / 2) {
          continue;
        }

        const [u0, w0] = enCaja(c, x0, z0);
        if (Math.abs(u0) < c.w / 2 && Math.abs(w0) < c.d / 2) {
          const q = (c.w / 2 - Math.abs(u) + r) * (Math.sign(u) || 1);
          const s = (c.d / 2 - Math.abs(w) + r) * (Math.sign(w) || 1);
          const [x1, z1] = enCaja({ x: 0, z: 0, ang: c.ang }, 1, 0);
          const [x2, z2] = enCaja({ x: 0, z: 0, ang: c.ang }, 0, 1);
          const porU = Math.abs(q) < Math.abs(s);
          p.x += porU ? x1 * q : z1 * s;
          p.z += porU ? x2 * q : z2 * s;
        } else {
          p.x = x0;
          p.z = z0;
        }

        v.x *= -0.5;
        v.z *= -0.5;
        rodar(b);
        break;
      }
    }

    // --- saltadores: impulso hacia arriba; hacia adelante sigue con el rumbo y la velocidad que traía ---
    if (piso && b.espera <= 0) {
      for (let i = 0; i < m.trampolines.length; i++) {
        const c = m.trampolines[i];
        if (
          Math.abs(p.x - c.x) > M.R_TRAMPOLIN ||
          Math.abs(p.z - c.z) > M.R_TRAMPOLIN ||
          Math.abs(p.y - c.y - r) > 0.3
        ) {
          continue;
        }

        if (b.botes >= 4) {
          break;
        }

        v.x *= 1.06;
        v.z *= 1.06;
        v.y = c.vy * Math.pow(0.74, b.botes);
        b.botes++;
        rodar(b, 0.6);
        piso = false;
        b.espera = 0.12;
        b.pad = -2;
        aviso({ tipo: 'trampolin', p: { x: c.x, y: c.y, z: c.z }, i });
        break;
      }
    }

    // --- pasos: el que cruza un borde pintado sigue de largo por el borde gemelo ---
    for (let i = 0; i < m.pasos.length; i++) {
      const c = m.pasos[i];
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const n = dx * c.nx + dz * c.nz;
      if (n <= 0 || n > 1 || (x0 - c.x) * c.nx + (z0 - c.z) * c.nz > 0.02) {
        continue;
      }

      const s = dx * c.tx + dz * c.tz;
      const y = c.y + c.sube * s;
      if (Math.abs(s) > c.largo / 2 + 0.1 || p.y - y < -0.4 || p.y - y > 4) {
        continue;
      }

      const q = m.pasos[c.par];
      const a = { ...p };
      const l = cruzar(c, q, Math.max(-c.largo / 2, Math.min(c.largo / 2, s)), n + 0.005);
      const [co, si] = giroPaso(c, q);
      const g = (u: V3) => {
        const x = u.x;
        u.x = x * co - u.z * si;
        u.z = x * si + u.z * co;
      };

      p.x = l.x;
      p.z = l.z;
      p.y += q.y + q.sube * ((l.x - q.x) * q.tx + (l.z - q.z) * q.tz) - y;
      g(v);
      g(b.w);
      b.portal = -1;
      b.saltosPortal++;
      b.refX = p.x;
      b.refZ = p.z;
      b.refT = 0;
      aviso({ tipo: 'paso', de: i, a: c.par, p: a, q: { ...p } });
      break;
    }

    // --- portales ---
    if (b.portal >= 0) {
      const c = m.portales[b.portal];
      if (Math.hypot(p.x - c.x, p.z - c.z) > M.R_PORTAL + 0.25) {
        b.portal = -1;
      }
    }

    if (b.saltosPortal < F.MAX_PORTALES) {
      for (let i = 0; i < m.portales.length; i++) {
        const c = m.portales[i];
        if (
          i === b.portal ||
          Math.hypot(p.x - c.x, p.z - c.z) > M.R_PORTAL - 0.08 ||
          Math.abs(p.y - c.y) > 1.2
        ) {
          continue;
        }

        const o = m.portales[c.par];
        const s = Math.max(2.8, Math.hypot(v.x, v.z));
        p.x = o.x;
        p.y = o.y + r;
        p.z = o.z;
        v.x = o.dx * s;
        v.y = 0;
        v.z = o.dz * s;
        rodar(b);
        b.portal = c.par;
        b.saltosPortal++;
        b.refX = p.x;
        b.refZ = p.z;
        aviso({ tipo: 'portal', de: i, a: c.par });
        break;
      }
    }
  }

  b.enPiso = piso;
  b.inc = piso ? Math.sqrt(Math.max(0, 1 - pend * pend)) : 0;
  if (toca) {
    b.toca = true;
  }

  if (p.y < m.caja.y0 - 6) {
    return 'caida';
  }

  // --- detenerse: por velocidad, o porque no avanza (viento contra una pared, rincones) ---
  const s = Math.hypot(v.x, v.y, v.z);
  const tope = F.MU * (frio(m, b, en) ? F.HIELO.mu : 1);
  const llano = b.inc < F.PLANO;
  if (piso && s < 0.11 && llano && fx * fx + fz * fz < tope * tope) {
    return detener(b);
  }

  if (mods.sticky && s < 0.3 && b.t > 0.1 && llano) {
    return detener(b);
  }

  b.refT += F.DT;
  if (b.refT > 0.8) {
    const d = Math.hypot(p.x - b.refX, p.z - b.refZ);
    if (piso && (llano ? d < 0.2 : d < 0.06 && b.toca && s < 0.25)) {
      return detener(b);
    }

    b.refT = 0;
    b.refX = p.x;
    b.refZ = p.z;
    b.toca = false;
  } // en una rampa solo se queda si algo la traba

  if (b.t > F.T_MAX && (llano || b.t > F.T_MAX * 2) && !llegando(m, p)) {
    if (piso) {
      return detener(b);
    }

    if (b.t > F.T_MAX * 3) {
      return 'caida';
    }
  } // en el aire se espera a que apoye, y llegando a la copa se la deja entrar

  return 'rueda';
}

/** Ghost Ball: pasa por paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae. */
function pasoFantasma(m: Mundo, b: Bola, en: Entorno): Resultado {
  const p = b.p;
  const v = b.v;
  b.t += F.DT;
  if (b.mods.magnet) {
    fuerzas(m, b, { ...en, puestos: [], tornados: [], rafagas: [], repelen: [] });
    v.x += ax * F.DT;
    v.z += az * F.DT;
  }

  const s = Math.hypot(v.x, v.z);
  const n = Math.max(0, s - (F.MU + F.K * s) * F.DT);
  if (s > 0) {
    v.x *= n / s;
    v.z *= n / s;
  }

  rodar(b);
  p.x += v.x * F.DT;
  p.z += v.z * F.DT;
  const y = suelo(m, p.x, p.z);
  if (y === y) {
    const q = y + b.r - p.y;
    const k = 9 * F.DT;
    p.y += Math.max(-k, Math.min(k, q));
  }

  v.y = 0;
  b.enPiso = y === y;
  if (
    m.hoyos.some(h => Math.hypot(h.x - p.x, h.z - p.z) < M.RH && Math.abs(p.y - h.y - b.r) < 0.2) &&
    (s < F.VCAP || b.mods.magnet)
  ) {
    b.mods = { ...b.mods, ghost: false };
  }

  if (n < 0.11 || b.t > F.T_MAX) {
    if (y === y && Math.abs(p.y - y - b.r) < 0.3) {
      acomodar(m, b);
      if (!enRampa(m, p)) {
        return detener(b);
      }

      b.mods = { ...b.mods, ghost: false };
    }

    if (y !== y) {
      b.mods = { ...b.mods, ghost: false };
    }
  }

  return 'rueda';
}

/** Una pelota XL no entra en el hoyo: ¿está trabada en la boca? */
export const enBoca = (m: Mundo, b: Bola) =>
  b.r > M.RH &&
  m.hoyos.some(h => {
    const y = b.p.y - h.y;
    return y > 0 && y < b.r - 0.02 && Math.hypot(h.x - b.p.x, h.z - b.p.z) < M.RH;
  });

function detener(b: Bola): Resultado {
  b.v.x = b.v.y = b.v.z = b.w.x = b.w.y = b.w.z = 0;
  return 'quieta';
}

/** Ya embocó: sigue cayendo adentro del hoyo, choca contra la pared del cilindro y se queda en el fondo. No afecta las reglas */
export function pasoCopa(h: V3, b: Bola) {
  const p = b.p;
  const v = b.v;
  const r = b.r;
  const R = Math.max(0.02, M.RH - r);
  v.y -= F.G * F.DT;
  p.x += v.x * F.DT;
  p.y += v.y * F.DT;
  p.z += v.z * F.DT;
  const dx = p.x - h.x;
  const dz = p.z - h.z;
  const d = Math.hypot(dx, dz);
  if (d > R) {
    const nx = dx / d;
    const nz = dz / d;
    const vn = v.x * nx + v.z * nz;
    p.x = h.x + nx * R;
    p.z = h.z + nz * R;
    if (vn > 0) {
      v.x -= 1.55 * vn * nx;
      v.z -= 1.55 * vn * nz;
      rodar(b, 0.8);
    }
  }

  const f = h.y - M.PROF + r;
  if (p.y < f) {
    p.y = f;
    if (v.y < 0) {
      v.y = v.y < -1.2 ? -v.y * 0.36 : 0;
    }

    const q = 1 - 3.5 * F.DT;
    v.x *= q;
    v.z *= q;
    rodar(b);
  }
}

/** Camino por el aire de un Chip Shot, con la misma física del tiro: hasta que toca algo. Lo dibuja la mira */
export function vuelo(
  m: Mundo,
  b0: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  en: Entorno
): V3[] {
  const b = copiaBola(b0);
  const e = { ...en };
  const l: V3[] = [{ ...b.p }];
  let fin = false;
  golpear(b, dx, dz, fuerza, { ...mods, zany: false });
  for (let k = 1; k < 900 && !fin; k++) {
    const r = paso(m, b, e, q => {
      if (q.tipo !== 'impulso') {
        fin = true;
      }
    });
    e.t += F.DT;
    if (r !== 'rueda' || b.enPiso) {
      fin = true;
    }

    if (fin || k % 6 === 0) {
      l.push({ ...b.p });
    }
  }

  return l;
}

const tranquilo = (m: Mundo, x: number, z: number, y: number) => {
  const s = suelo(m, x, z, y + 0.5);
  return (
    Math.abs(s - y) < 0.7 &&
    !barrido(m, x, z, s) &&
    !enRampa(m, { x, y: s, z }) &&
    !m.bumpers.some(b => Math.hypot(b.x - x, b.z - z) < M.R_BUMPER + M.RB + 0.05) &&
    !m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < M.RH + M.RB) &&
    !m.costados.some(c => !c.pared && distSeg(x, z, c.a.x, c.a.z, c.b.x, c.b.z) < M.RB + 0.1)
  );
};

/** Punto libre del recorrido más cercano a (x, z). Con la altura y, además queda lejos de aspas, bloques, bumpers y rampas */
export function lugarLibre(m: Mundo, x: number, z: number, y = NaN): V3 {
  const n = m.nav;
  let d = Infinity;
  let bx = m.salida.x;
  let bz = m.salida.z;
  for (let i = 0; i < n.d.length; i++) {
    if (n.d[i] === Infinity) {
      continue;
    }

    const px = n.x0 + (i % n.nx) * n.paso;
    const pz = n.z0 + ((i / n.nx) | 0) * n.paso;
    const q = Math.hypot(px - x, pz - z);
    if (
      q < d &&
      !m.trampolines.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_TRAMPOLIN + 0.1) &&
      !m.portales.some(t => Math.hypot(t.x - px, t.z - pz) < M.R_PORTAL + 0.1) &&
      (y !== y || tranquilo(m, px, pz, y))
    ) {
      d = q;
      bx = px;
      bz = pz;
    }
  }

  return { x: bx, y: suelo(m, bx, bz), z: bz };
}

/** ¿Hay pendiente en (x, z)? Una pelota quieta ahí se tiene que ir para abajo */
export function enRampa(m: Mundo, p: V3): boolean {
  const y = suelo(m, p.x, p.z, p.y + 0.1);
  if (y !== y) {
    return false;
  }

  let mx = 0;
  for (const [a, b] of [
    [0.05, 0],
    [-0.05, 0],
    [0, 0.05],
    [0, -0.05]
  ]) {
    const q = suelo(m, p.x + a, p.z + b, p.y + 0.1);
    if (q === q && Math.abs(q - y) < 0.06) {
      mx = Math.max(mx, Math.abs(q - y) / 0.05);
    }
  }

  return mx > F.PLANO * 1.5;
}

/** ¿Un aspa o un bloque que se desliza está llegando a esta pelota quieta? Es el mismo contacto que resuelve paso(), pero solo si viene hacia ella */
export function laEmpujan(m: Mundo, b: Bola, t: number): boolean {
  const p = b.p;
  const r = b.r;
  const baja = Math.max(0, r - M.RB);
  for (const a of m.aspas) {
    const dx = p.x - a.x;
    const dz = p.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d > a.largo + M.R_ASPA + r || Math.abs(p.y - baja - a.y - M.ALTO_ASPA) > 0.55) {
      continue;
    }

    for (let i = 0; i < a.n; i++) {
      const an = a.fase + a.w * t + (i * Math.PI * 2) / a.n;
      const ux = Math.cos(an);
      const uz = -Math.sin(an);
      const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
      const ex = dx - ux * s;
      const ez = dz - uz * s;
      if (Math.hypot(ex, ez) < M.R_ASPA + r && (-Math.sin(an) * ex - Math.cos(an) * ez) * a.w * s > 0) {
        return true;
      }
    }
  }

  for (const c of m.moviles) {
    if (p.y - c.y > c.h + r || p.y < c.y - 0.3) {
      continue;
    }

    const q = posMovil(c, t);
    const dx = p.x - q.x;
    const dz = p.z - q.z;
    if (Math.hypot(dx, dz) > Math.hypot(c.w, c.d) / 2 + r) {
      continue;
    }

    const co = Math.cos(c.ang);
    const si = Math.sin(c.ang);
    const u = dx * co - dz * si;
    const w = -dx * si - dz * co;
    const nu = u - Math.max(-c.w / 2, Math.min(c.w / 2, u));
    const nw = w - Math.max(-c.d / 2, Math.min(c.d / 2, w));
    const d = Math.hypot(nu, nw);
    if (d >= r) {
      continue;
    }

    if (d < 1e-6 || q.vx * (nu * co - nw * si) + q.vz * (-nu * si - nw * co) > 0) {
      return true;
    }
  }

  return false;
}

/** Hasta dónde llegan las aspas y los bloques: ahí una pelota quieta no puede esperar tranquila */
export function barrido(m: Mundo, x: number, z: number, y: number, r = M.RB): boolean {
  const g = r + M.R_ASPA + 0.12;
  if (m.aspas.some(a => Math.abs(y - a.y) < 0.6 && Math.hypot(a.x - x, a.z - z) < a.largo + g)) {
    return true;
  }

  return m.moviles.some(c => {
    if (Math.abs(y - c.y) > 0.6) {
      return false;
    }

    const co = Math.cos(c.ang);
    const si = Math.sin(c.ang);
    for (let k = -6; k <= 6; k++) {
      const dx = x - c.x - (c.mx * k) / 6;
      const dz = z - c.z - (c.mz * k) / 6;
      if (Math.abs(dx * co - dz * si) < c.w / 2 + g && Math.abs(-dx * si - dz * co) < c.d / 2 + g) {
        return true;
      }
    }

    return false;
  });
}

/** ¿El viento se lleva a una pelota quieta en (x, z), o algo la ataja? */
export function laLleva(m: Mundo, q: Bola, en: Entorno): boolean {
  const b = copiaBola(q);
  const e = copiaEntorno(en);
  const x = b.p.x;
  const z = b.p.z;
  empujar(b, 0, 0, 0);
  e.tornados = [];
  e.repelen = [];
  for (let t = 0; t < 0.8; t += F.DT) {
    e.t += F.DT;
    const r = paso(m, b, e);
    if (r === 'quieta') {
      break;
    }

    if (r !== 'rueda') {
      return true;
    }
  }

  return Math.hypot(b.p.x - x, b.p.z - z) > 0.35;
}

/** Si la pelota quedó en el aire, adentro de un muro o sobre una pared, la lleva al piso libre más cercano */
export function acomodar(m: Mundo, b: Bola): boolean {
  const y = suelo(m, b.p.x, b.p.z, b.p.y + 0.05);
  const ok =
    y === y &&
    b.p.y - y < b.r + 0.1 &&
    distNav(m.nav, b.p.x, b.p.z) < Infinity &&
    !m.cajas.some(c => {
      const [u, w] = enCaja(c, b.p.x, b.p.z);
      return Math.abs(u) < c.w / 2 + M.RB - 0.03 && Math.abs(w) < c.d / 2 + M.RB - 0.03 && b.p.y < c.y + c.h;
    });
  if (ok) {
    return false;
  }

  const q = lugarLibre(m, b.p.x, b.p.z);
  b.p.x = q.x;
  b.p.z = q.z;
  b.p.y = q.y + b.r;
  b.portal = -1;
  return true;
}

/** Tiro completo sobre una copia (lo usan los bots y las pruebas) */
export function simular(
  m: Mundo,
  b0: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  en: Entorno,
  aviso: Aviso = nada
): { b: Bola; fin: Resultado } {
  const b = copiaBola(b0);
  const e = { ...en };
  golpear(b, dx, dz, fuerza, { ...mods });
  let r: Resultado;
  let k = 0;
  do {
    r = paso(m, b, e, aviso);
    e.t += F.DT;
    k++;
  } while (r === 'rueda' && k < 8000);

  if (r === 'quieta' && enBoca(m, b)) {
    r = 'hoyo';
  } // trabada en la boca: cae apenas se le va el efecto, con los mismos golpes

  if (r === 'quieta') {
    b.mods = {};
    acomodar(m, b);
  }

  return { b, fin: r };
}

/** Saca a una pelota quieta de adentro de paredes y pisos (al crecer con Super Size) */
export function despegar(m: Mundo, b: Bola) {
  const p = b.p;
  const baja = b.r > M.RH ? b.r - M.RB : 0;
  for (let it = 0; it < 12; it++) {
    const i = Math.floor(p.x - m.cx);
    const j = Math.floor(p.z - m.cz);
    if (i < 0 || j < 0 || i >= m.nx || j >= m.nz) {
      return;
    }

    let peor = b.r * b.r - 1e-6;
    let x = 0;
    let y = 0;
    let z = 0;
    let py = 0;
    let hay = false;
    for (const k of celdasDe(m, b.r)[j * m.nx + i]) {
      const h = m.mat[k] === Mat.PISO ? p.y : p.y - baja;
      cercanoTri(m.tri, k * 9, p.x, h, p.z);
      const d = (p.x - qx) ** 2 + (h - qy) ** 2 + (p.z - qz) ** 2;
      if (d < peor && d > 1e-10) {
        peor = d;
        x = qx;
        y = qy;
        z = qz;
        py = h;
        hay = true;
      }
    }

    if (!hay) {
      return;
    }

    const d = Math.sqrt(peor);
    const e = (b.r - d) / d;
    p.x += (p.x - x) * e;
    p.y += (py - y) * e;
    p.z += (p.z - z) * e;
  }
}
