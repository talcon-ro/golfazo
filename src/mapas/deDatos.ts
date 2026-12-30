/* Al revés: de los datos de un hoyo a un mapa que se puede editar */

import type { DatosHoyo } from '../canchas/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { compilar } from '../mundo/compilar';
import { distSeg } from '../mundo/geometria';
import { aHoyo, G, r3 } from './piezas';
import type { HoyoMapa, Pieza, Tipo } from './tipos';

/** Al revés: un hoyo ya hecho convertido en piezas, para usar una cancha del juego como punto de partida */
export function deDatos(d: DatosHoyo): HoyoMapa {
  const P: Pieza[] = [];
  const pon = (q: Partial<Pieza> & { t: Tipo }) => {
    P.push({ i: P.length + 1, x: 0, v: 0, h: 0, g: 0, ...q } as Pieza);
  };

  const libre = (x: number, v: number) =>
    (d.abiertos ?? []).some(s => distSeg(x, v, s[0], s[1], s[2], s[3]) < 0.12);
  for (const q of d.pisos) {
    const V: number[][] = [];
    const n = q.h.length;
    for (let i = 0; i < n; i++) {
      V.push([q.p[i * 2], q.p[i * 2 + 1], q.h[i]]);
    }

    // donde el borde se abre a mitad de camino hace falta un vértice más
    const W: number[][] = [];
    V.forEach((a, i) => {
      const b = V[(i + 1) % n];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t: number[] = [];
      if (L > 0.1 && d.abiertos?.length) {
        const n = Math.ceil(L / 0.05);
        const A = (k: number) => libre(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
        let u = A(0.5 / n);
        for (let j = 1; j < n; j++) {
          const w = A((j + 0.5) / n);
          if (w !== u) {
            u = w;
            if ((j / n) * L > 0.12 && (1 - j / n) * L > 0.12) {
              t.push(j / n);
            }
          }
        }
      }

      W.push(a);
      t.sort((x, y) => x - y).forEach((k, j) => {
        if (!j || (k - t[j - 1]) * L > 0.05) {
          W.push(a.map((e, m) => e + (b[m] - e) * k));
        }
      });
    });
    const x = r3(W.reduce((s, a) => s + a[0], 0) / W.length);
    const v = r3(W.reduce((s, a) => s + a[1], 0) / W.length);
    const h = Math.min(...W.map(a => a[2]));
    const ab = W.flatMap((a, i) => {
      const b = W[(i + 1) % W.length];
      const mx = (a[0] + b[0]) / 2;
      const mv = (a[1] + b[1]) / 2;
      return libre(mx, mv) ? ['e' + i] : [];
    });
    pon({
      t: 'forma',
      x,
      v,
      h: r3(h),
      pts: W.flatMap(a => [r3(a[0] - x), r3(a[1] - v), r3(a[2] - h)]),
      ...(ab.length ? { ab } : {}),
      ...(q.c ? { col: q.c } : {}),
      ...(q.w ? { cw: q.w } : {}),
      ...(q.f ? { hie: true } : {})
    });
  }

  const m = compilar(d, true);
  const giro = (g: number) => r3(((((g - 90 + 180) % 360) + 360) % 360) - 180);
  pon({ t: 'salida', x: d.salida[0], v: d.salida[1] });
  d.hoyos.forEach(([x, v], i) => pon({ t: 'hoyo', x, v, ...(d.suma?.[i] ? { mas: d.suma[i] } : {}) }));
  for (const [a, b, c, e] of d.muros ?? []) {
    pon({
      t: 'muro',
      x: r3((a + c) / 2),
      v: r3((b + e) / 2),
      la: r3(Math.hypot(c - a, e - b)),
      g: r3(Math.atan2(e - b, c - a) / G)
    });
  }

  for (const c of d.cajas ?? []) {
    pon({ t: 'caja', x: c[0], v: c[1], an: c[2], la: c[3], al: c[4], g: c[5], as: c[6] ?? 0 });
  }

  for (const [x, v] of d.bumpers ?? []) {
    pon({ t: 'bumper', x, v });
  }

  for (const t of d.trampolines ?? []) {
    pon({ t: 'salto', x: t[0], v: t[1], al: t[4], dx: r3(t[2] - t[0]), dv: r3(t[3] - t[1]) });
  }

  m.ventiladores.forEach((f, i) => {
    const q = d.ventiladores![i];
    pon({ t: 'ventilador', x: q[0], v: q[1], h: r3(f.y), g: giro(q[2]), la: q[3], an: q[4], fz: q[5] });
  });
  for (const a of d.aspas ?? []) {
    pon({ t: 'aspa', x: a[0], v: a[1], n: a[2], la: a[3], per: a[4], fase: a[5] });
  }

  (d.portales ?? []).forEach((p, i) => {
    pon({ t: 'portal', x: p[0], v: p[1], g: giro(p[2]), par: i });
    pon({ t: 'portal', x: p[3], v: p[4], g: giro(p[5]), par: i });
  });
  for (const q of d.impulsos ?? []) {
    pon({ t: 'impulso', x: q[0], v: q[1], g: giro(q[2]), la: q[3], an: q[4] });
  }

  for (const q of d.moviles ?? []) {
    const [rx, rv] = aHoyo({ x: 0, v: 0, g: -q[5] }, q[6], q[7]);
    pon({
      t: 'movil',
      x: q[0],
      v: q[1],
      an: q[2],
      la: q[3],
      al: q[4],
      g: q[5],
      rx,
      rv,
      per: q[8],
      fase: q[9],
      as: q[10] ?? 0
    });
  }

  (d.bloques ?? []).forEach(([x, v], i) =>
    pon({ t: 'cubo', x, v, ...(d.deCubo?.[i] ? { po: d.deCubo[i] as IdPoder[] } : {}) })
  );
  for (const [x, v] of d.negros ?? []) {
    pon({ t: 'negro', x, v });
  }

  for (const [x, v] of d.tornados ?? []) {
    pon({ t: 'tornado', x, v });
  }

  for (const [a, f] of d.vientos ?? []) {
    pon({ t: 'viento', x: d.salida[0] - 4, v: d.salida[1], g: giro(a), fz: f });
  }

  for (const t of d.torres ?? []) {
    pon({
      t: 'torre',
      x: t[0],
      v: t[1],
      an: t[2],
      la: t[3],
      h: t[4],
      g: t[5],
      c: t[6],
      ...(t[7] ? { col: t[7] } : {})
    });
  }

  for (const a of d.adornos ?? []) {
    pon({ t: 'adorno', q: a[0], x: a[1], v: a[2], h: a[3], g: a[4], s: a[5], c: a[6] });
  }

  for (const [x, v, y] of d.gradas ?? []) {
    pon({ t: 'gente', x, v, h: y });
  }

  return {
    nombre: d.nombre,
    par: d.par,
    piezas: P,
    ...(d.colores ? { col: { ...d.colores } } : {}),
    ...(d.hielo ? { hielo: true } : {}),
    ...(d.moco ? { moco: true } : {}),
    ...(d.suelo !== undefined ? { suelo: d.suelo } : {}),
    ...(d.poderes ? { poderes: d.poderes as IdPoder[] } : {}),
    ...(d.reloj ? { reloj: d.reloj } : {})
  };
}
