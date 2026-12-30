/* Del mapa del creador a los datos de un hoyo que se puede jugar */

import type { Adorno, DatosHoyo, Piso } from '../canchas/tipos';
import { alturaDe } from './altura';
import { caras } from './caras';
import { medio } from './conectar';
import { aHoyo, BRAZOS, con, esCamino, G, r3 } from './piezas';
import type { HoyoMapa, Par, Pieza } from './tipos';

/* ---------- de piezas a hoyo ---------- */
/** Datos del hoyo tal como está. borrador: para verlo mientras se edita, aunque le falten cosas */
export function aDatos(h: HoyoMapa, borrador = false): DatosHoyo {
  const d: DatosHoyo = {
    nombre: h.nombre || 'Sin nombre',
    par: h.par || 3,
    salida: [0, 0],
    hoyos: [],
    suma: [],
    pisos: [],
    abiertos: [],
    muros: [],
    cajas: [],
    bumpers: [],
    trampolines: [],
    ventiladores: [],
    aspas: [],
    portales: [],
    impulsos: [],
    moviles: [],
    bloques: [],
    enlaces: [],
    negros: [],
    tornados: [],
    vientos: [],
    torres: [],
    adornos: [],
    gradas: [],
    deCubo: []
  };
  if (h.hielo) {
    d.hielo = true;
  }

  if (h.moco) {
    d.moco = true;
  }

  if (h.suelo !== undefined) {
    d.suelo = h.suelo;
  }

  if (h.poderes?.length) {
    d.poderes = h.poderes;
  }

  if (h.reloj) {
    d.reloj = h.reloj;
  }

  if (h.col && Object.keys(h.col).length) {
    d.colores = { ...h.col };
  }

  let sale: Par | null = null;
  const radios = new Map<Adorno, number>();
  const po = new Map<number, Pieza[]>();
  for (const z of h.piezas) {
    const p = con(z);
    const { x, v, g } = p;
    if (esCamino(p)) {
      const ab = new Set(p.ab ?? []);
      for (const c of caras(p)) {
        let A = 0;
        c.p.forEach((a, i) => {
          const b = c.p[(i + 1) % c.p.length];
          A += a[0] * b[1] - b[0] * a[1];
        });
        if (Math.abs(A) < 0.01) {
          continue;
        }

        const q: Piso = { p: c.p.flat(), h: c.h };
        if (p.col) {
          q.c = p.col;
        }

        if (p.cw) {
          q.w = p.cw;
        }

        if (p.hie) {
          q.f = true;
        }

        d.pisos.push(q);
        c.k.forEach((k, i) => {
          if (k && ab.has(k)) {
            d.abiertos!.push([...c.p[i], ...c.p[(i + 1) % c.p.length]]);
          }
        });
      }

      continue;
    }

    switch (p.t) {
      case 'salida':
        sale = [x, v];
        break;
      case 'hoyo':
        d.hoyos.push([x, v]);
        d.suma!.push(p.mas);
        break;
      case 'bumper':
        d.bumpers!.push([x, v]);
        break;
      case 'muro': {
        const r = p.la / 2;
        const B = BRAZOS[p.as ?? 0];
        if (!B) {
          d.muros!.push([...aHoyo(p, -r, 0), ...aHoyo(p, r, 0)]);
        } else {
          for (const a of B) {
            d.muros!.push([x, v, ...aHoyo(p, r * Math.cos(a * G), r * Math.sin(a * G))]);
          }
        }

        break;
      }
      case 'caja':
        d.cajas!.push([x, v, p.an, p.la, p.al, g, p.as]);
        break;
      case 'salto':
        d.trampolines!.push([
          x,
          v,
          ...(p.dx === undefined ? ([x, v] as Par) : aHoyo(p, p.dx, p.dv ?? 0)),
          p.al
        ]);
        break;
      case 'ventilador':
        d.ventiladores!.push([x, v, 90 + g, p.la, p.an, p.fz]);
        break;
      case 'impulso':
        d.impulsos!.push([x, v, 90 + g, p.la, p.an]);
        break;
      case 'aspa':
        d.aspas!.push([x, v, Math.max(1, Math.round(p.n)), p.la, p.per || 6, p.fase + g / 360]);
        break;
      case 'movil': {
        const [a, b] = aHoyo({ x: 0, v: 0, g }, p.rx, p.rv);
        d.moviles!.push([x, v, p.an, p.la, p.al, g, a, b, Math.max(0.4, Math.abs(p.per)), p.fase, p.as]);
        break;
      }
      case 'cubo':
        d.bloques!.push([x, v]);
        d.deCubo!.push(p.po?.length ? p.po : null);
        break;
      case 'portal':
        po.set(p.par, [...(po.get(p.par) ?? []), p]);
        break;
      case 'negro':
        d.negros!.push([x, v]);
        break;
      case 'tornado':
        d.tornados!.push([x, v]);
        break;
      case 'viento':
        d.vientos!.push([90 + g, p.fz]);
        break;
      case 'torre':
        d.torres!.push([x, v, p.an, p.la, p.h, g, p.c, ...(p.col ? ([p.col] as [string]) : ([] as []))]);
        break;
      case 'adorno': {
        const a = [p.q, x, v, p.h, g, p.s, p.c] as Adorno;
        if (z.r) {
          radios.set(a, z.r);
        }

        d.adornos!.push(a);
        break;
      }
      case 'gente':
        d.gradas!.push([x, v, p.h]);
        break;
    }
  }

  for (const l of po.values()) {
    for (let i = 0; i < l.length; i += 2) {
      const a = l[i];
      const b = l[i + 1] ?? (borrador ? a : null);
      if (b) {
        d.portales!.push([a.x, a.v, 90 + a.g, b.x, b.v, 90 + b.g]);
      }
    }
  }

  // un adorno apoyado en el camino estorba de verdad: la pelota rebota contra él
  for (const a of d.adornos!) {
    const y = alturaDe(d.pisos, a[1], a[2]);
    if (y !== y) {
      continue;
    }

    a[3] = y;
    const r = radios.get(a) ?? 0;
    if (r) {
      d.cajas!.push([a[1], a[2], r3(r * a[5] * 1.15), r3(r * a[5] * 1.15), 1.4, a[4], -1]);
    }
  }

  if (borrador) {
    d.falta = (sale ? '' : 's') + (d.hoyos.length ? '' : 'h');
  }

  if (!d.pisos.length && !borrador) {
    const [x, v] = sale ?? d.hoyos[0] ?? [0, 0];
    d.pisos.push({
      p: [x - 2.2, v - 2.2, x + 2.2, v - 2.2, x + 2.2, v + 2.2, x - 2.2, v + 2.2],
      h: [0, 0, 0, 0]
    });
  }

  if (!sale) {
    sale = medio(d.pisos[0]);
  }

  if (!d.hoyos.length) {
    d.hoyos.push(medio(d.pisos[d.pisos.length - 1]));
  }

  d.salida = sale;
  return d;
}
