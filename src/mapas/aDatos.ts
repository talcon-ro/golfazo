/* Del mapa del creador a los datos de un hoyo que se puede jugar */

import { GRADO } from '../comun/numeros';
import type { Adorno, DatosHoyo, Piso } from '../canchas/tipos';
import { alturaDe } from './altura';
import { caras, type Cara } from './caras';
import { medio } from './conectar';
import { aHoyo, BRAZOS, con, esCamino, r3, type PiezaCompleta } from './piezas';
import type { HoyoMapa, Par, Tipo } from './tipos';

/** Los datos mientras se arman: con todas las listas, aunque después queden vacías */
type EnArmado = DatosHoyo &
  Required<
    Pick<
      DatosHoyo,
      | 'suma'
      | 'abiertos'
      | 'muros'
      | 'cajas'
      | 'bumpers'
      | 'trampolines'
      | 'ventiladores'
      | 'aspas'
      | 'portales'
      | 'impulsos'
      | 'moviles'
      | 'bloques'
      | 'negros'
      | 'tornados'
      | 'vientos'
      | 'torres'
      | 'adornos'
      | 'gradas'
      | 'deCubo'
    >
  >;

/** Datos del hoyo tal como está. borrador: para verlo mientras se edita, aunque le falten cosas */
export function aDatos(h: HoyoMapa, borrador = false): DatosHoyo {
  const d = enBlanco(h);
  const piezas = h.piezas.map(con);
  for (const p of piezas) {
    if (esCamino(p)) {
      agregarCamino(d, p);
    } else {
      AGREGAR[p.t]?.(d, p);
    }
  }

  unirPortales(d, piezas, borrador);
  apoyarAdornos(d, piezas);
  completar(d, piezas, borrador);
  return d;
}

function enBlanco(hoyo: HoyoMapa): EnArmado {
  return {
    nombre: hoyo.nombre || 'Sin nombre',
    par: hoyo.par || 3,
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
    deCubo: [],
    ...(hoyo.hielo ? { hielo: true } : {}),
    ...(hoyo.moco ? { moco: true } : {}),
    ...(hoyo.suelo !== undefined ? { suelo: hoyo.suelo } : {}),
    ...(hoyo.poderes?.length ? { poderes: hoyo.poderes } : {}),
    ...(hoyo.reloj ? { reloj: hoyo.reloj } : {}),
    ...(hoyo.col && Object.keys(hoyo.col).length ? { colores: { ...hoyo.col } } : {})
  };
}

/* ---------- los caminos ---------- */
function agregarCamino(d: EnArmado, p: PiezaCompleta) {
  const sinPared = new Set(p.ab ?? []);
  for (const cara of caras(p)) {
    if (sinSuperficie(cara)) {
      continue;
    }

    const piso: Piso = { p: cara.puntos.flat(), h: cara.alturas };
    if (p.col) {
      piso.c = p.col;
    }

    if (p.cw) {
      piso.w = p.cw;
    }

    if (p.hie) {
      piso.f = true;
    }

    d.pisos.push(piso);
    cara.bordes.forEach((borde, i) => {
      if (borde && sinPared.has(borde)) {
        d.abiertos.push([...cara.puntos[i], ...cara.puntos[(i + 1) % cara.puntos.length]]);
      }
    });
  }
}
function sinSuperficie({ puntos: p }: Cara): boolean {
  let area = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(area) < 0.01;
}

/* ---------- lo demás: cómo se anota cada pieza en los datos del hoyo ---------- */
const AGREGAR: Partial<Record<Tipo, (d: EnArmado, p: PiezaCompleta) => void>> = {
  hoyo: (d, { x, v, mas }) => {
    d.hoyos.push([x, v]);
    d.suma.push(mas);
  },
  bumper: (d, { x, v }) => {
    d.bumpers.push([x, v]);
  },
  muro: (d, p) => {
    const mitad = p.la / 2;
    const brazos = BRAZOS[p.as ?? 0];
    if (!brazos) {
      d.muros.push([...aHoyo(p, -mitad, 0), ...aHoyo(p, mitad, 0)]);
      return;
    }

    for (const a of brazos) {
      d.muros.push([p.x, p.v, ...aHoyo(p, mitad * Math.cos(a * GRADO), mitad * Math.sin(a * GRADO))]);
    }
  },
  caja: (d, { x, v, an, la, al, g, as }) => {
    d.cajas.push([x, v, an, la, al, g, as]);
  },
  salto: (d, p) => {
    const destino: Par = p.dx === undefined ? [p.x, p.v] : aHoyo(p, p.dx, p.dv ?? 0);
    d.trampolines.push([p.x, p.v, ...destino, p.al]);
  },
  ventilador: (d, { x, v, g, la, an, fz }) => {
    d.ventiladores.push([x, v, 90 + g, la, an, fz]);
  },
  impulso: (d, { x, v, g, la, an }) => {
    d.impulsos.push([x, v, 90 + g, la, an]);
  },
  aspa: (d, { x, v, g, n, la, per, fase }) => {
    d.aspas.push([x, v, Math.max(1, Math.round(n)), la, per || 6, fase + g / 360]);
  },
  movil: (d, { x, v, an, la, al, g, rx, rv, per, fase, as }) => {
    const recorrido = aHoyo({ x: 0, v: 0, g }, rx, rv);
    d.moviles.push([x, v, an, la, al, g, ...recorrido, Math.max(0.4, Math.abs(per)), fase, as]);
  },
  cubo: (d, { x, v, po }) => {
    d.bloques.push([x, v]);
    d.deCubo.push(po?.length ? po : null);
  },
  negro: (d, { x, v }) => {
    d.negros.push([x, v]);
  },
  tornado: (d, { x, v }) => {
    d.tornados.push([x, v]);
  },
  viento: (d, { g, fz }) => {
    d.vientos.push([90 + g, fz]);
  },
  torre: (d, { x, v, an, la, h, g, c, col }) => {
    d.torres.push(col ? [x, v, an, la, h, g, c, col] : [x, v, an, la, h, g, c]);
  },
  adorno: (d, { q, x, v, h, g, s, c }) => {
    d.adornos.push([q, x, v, h, g, s, c]);
  },
  gente: (d, { x, v, h }) => {
    d.gradas.push([x, v, h]);
  }
};

/** De a dos, en el orden en que se pusieron. En el borrador, el que quedó solo se ve igual */
function unirPortales(d: EnArmado, piezas: PiezaCompleta[], borrador: boolean) {
  const porPareja = new Map<number, PiezaCompleta[]>();
  for (const p of piezas) {
    if (p.t === 'portal') {
      porPareja.set(p.par, [...(porPareja.get(p.par) ?? []), p]);
    }
  }

  for (const portales of porPareja.values()) {
    for (let i = 0; i < portales.length; i += 2) {
      const a = portales[i];
      const b = portales[i + 1] ?? (borrador ? a : null);
      if (b) {
        d.portales.push([a.x, a.v, 90 + a.g, b.x, b.v, 90 + b.g]);
      }
    }
  }
}
/** Un adorno apoyado en el camino estorba de verdad: la pelota rebota contra él */
function apoyarAdornos(d: EnArmado, piezas: PiezaCompleta[]) {
  const radios = piezas.filter(p => p.t === 'adorno').map(p => p.r ?? 0);
  d.adornos.forEach((adorno: Adorno, i) => {
    const [, x, v, , giro, tamano] = adorno;
    const altura = alturaDe(d.pisos, x, v);
    if (Number.isNaN(altura)) {
      return;
    }

    adorno[3] = altura;
    if (radios[i]) {
      const lado = r3(radios[i] * tamano * 1.15);
      d.cajas.push([x, v, lado, lado, 1.4, giro, -1]);
    }
  });
}
/** Lo que todavía no se puso queda en algún lugar razonable, para que el hoyo se pueda armar igual */
function completar(d: EnArmado, piezas: PiezaCompleta[], borrador: boolean) {
  const puesta = piezas.filter(p => p.t === 'salida').at(-1);
  const salida: Par | undefined = puesta && [puesta.x, puesta.v];
  if (borrador) {
    d.falta = (salida ? '' : 's') + (d.hoyos.length ? '' : 'h');
  }

  if (!d.pisos.length && !borrador) {
    const [x, v] = salida ?? d.hoyos[0] ?? [0, 0];
    d.pisos.push({
      p: [x - 2.2, v - 2.2, x + 2.2, v - 2.2, x + 2.2, v + 2.2, x - 2.2, v + 2.2],
      h: [0, 0, 0, 0]
    });
  }

  d.salida = salida ?? medio(d.pisos[0]);
  if (!d.hoyos.length) {
    d.hoyos.push(medio(d.pisos.at(-1)));
  }
}
