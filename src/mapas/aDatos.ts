/* Del mapa del creador a los datos de un hoyo que se puede jugar */

import { GRADO } from '../comun/numeros';
import type { Adorno, DatosHoyo, Piso } from '../canchas/tipos';
import { alturaDe } from './altura';
import { type Cara, caras, dobleDelArea } from './caras';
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
      | 'pasos'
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
export function aDatos(hoyo: HoyoMapa, borrador = false): DatosHoyo {
  const armado = enBlanco(hoyo);
  const piezas = hoyo.piezas.map(con);
  for (const completa of piezas) {
    if (esCamino(completa)) {
      agregarCamino(armado, completa);
    } else {
      AGREGAR[completa.t]?.(armado, completa);
    }
  }

  for (const [a, b] of deADos(piezas, 'portal', borrador)) {
    armado.portales.push([a.x, a.v, 90 + a.g, b.x, b.v, 90 + b.g]);
  }

  for (const [a, b] of deADos(piezas, 'paso', borrador)) {
    armado.pasos.push([...lasDosPuntas(a), ...lasDosPuntas(b), a.par]);
  }

  apoyarAdornos(armado, piezas);
  completar(armado, piezas, borrador);
  return armado;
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
    pasos: [],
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
function agregarCamino(armado: EnArmado, completa: PiezaCompleta) {
  const sinPared = new Set(completa.ab ?? []);
  for (const cara of caras(completa)) {
    if (sinSuperficie(cara)) {
      continue;
    }

    const piso: Piso = { p: cara.puntos.flat(), h: cara.alturas };
    if (completa.col) {
      piso.c = completa.col;
    }

    if (completa.cw) {
      piso.w = completa.cw;
    }

    if (completa.hie) {
      piso.f = true;
    }

    if (completa.fan) {
      piso.i = true;
    }

    if (completa.fal) {
      piso.n = true;
    }

    armado.pisos.push(piso);
    cara.bordes.forEach((borde, i) => {
      if (borde && sinPared.has(borde)) {
        armado.abiertos.push([...cara.puntos[i], ...cara.puntos[(i + 1) % cara.puntos.length]]);
      }
    });
  }
}
const sinSuperficie = ({ puntos }: Cara) => Math.abs(dobleDelArea(puntos)) < 0.01;

/* ---------- lo demás: cómo se anota cada pieza en los datos del hoyo ---------- */
const AGREGAR: Partial<Record<Tipo, (armado: EnArmado, completa: PiezaCompleta) => void>> = {
  hoyo: (armado, { x, v, mas }) => {
    armado.hoyos.push([x, v]);
    armado.suma.push(mas);
  },
  bumper: (armado, { x, v }) => {
    armado.bumpers.push([x, v]);
  },
  muro: (armado, completa) => {
    const mitad = completa.la / 2;
    const brazos = BRAZOS[completa.as ?? 0];
    if (!brazos) {
      armado.muros.push([...aHoyo(completa, -mitad, 0), ...aHoyo(completa, mitad, 0)]);
      return;
    }

    for (const a of brazos) {
      armado.muros.push([
        completa.x,
        completa.v,
        ...aHoyo(completa, mitad * Math.cos(a * GRADO), mitad * Math.sin(a * GRADO))
      ]);
    }
  },
  caja: (armado, { x, v, an: ancho, la: largo, al, g, as }) => {
    armado.cajas.push([x, v, ancho, largo, al, g, as]);
  },
  salto: (armado, completa) => {
    const destino: Par =
      completa.dx === undefined ? [completa.x, completa.v] : aHoyo(completa, completa.dx, completa.dv ?? 0);
    armado.trampolines.push([completa.x, completa.v, ...destino, completa.al]);
  },
  ventilador: (armado, { x, v, g, la: largo, an: ancho, fz }) => {
    armado.ventiladores.push([x, v, 90 + g, largo, ancho, fz]);
  },
  impulso: (armado, { x, v, g, la: largo, an: ancho }) => {
    armado.impulsos.push([x, v, 90 + g, largo, ancho]);
  },
  aspa: (armado, { x, v, g, n, la: largo, per, fase }) => {
    armado.aspas.push([x, v, Math.max(1, Math.round(n)), largo, per || 6, fase + g / 360]);
  },
  movil: (armado, { x, v, an: ancho, la: largo, al, g, rx, rv, per, fase, as }) => {
    const recorrido = aHoyo({ x: 0, v: 0, g }, rx, rv);
    armado.moviles.push([x, v, ancho, largo, al, g, ...recorrido, Math.max(0.4, Math.abs(per)), fase, as]);
  },
  cubo: (armado, { x, v, po }) => {
    armado.bloques.push([x, v]);
    armado.deCubo.push(po?.length ? po : null);
  },
  negro: (armado, { x, v }) => {
    armado.negros.push([x, v]);
  },
  tornado: (armado, { x, v }) => {
    armado.tornados.push([x, v]);
  },
  viento: (armado, { g, fz }) => {
    armado.vientos.push([90 + g, fz]);
  },
  torre: (armado, { x, v, an: ancho, la: largo, h, g, c, col }) => {
    armado.torres.push(col ? [x, v, ancho, largo, h, g, c, col] : [x, v, ancho, largo, h, g, c]);
  },
  adorno: (armado, { q, x, v, h, g, s, c }) => {
    armado.adornos.push([q, x, v, h, g, s, c]);
  },
  gente: (armado, { x, v, h }) => {
    armado.gradas.push([x, v, h]);
  }
};

/** Las parejas de portales o de bordes portal, en el orden en que se pusieron. En el borrador, el que quedó solo va
    consigo mismo: así se ve igual */
function deADos(piezas: PiezaCompleta[], tipo: 'portal' | 'paso', borrador: boolean) {
  const porPareja = new Map<number, PiezaCompleta[]>();
  for (const completa of piezas.filter(({ t }) => t === tipo)) {
    porPareja.set(completa.par, [...(porPareja.get(completa.par) ?? []), completa]);
  }

  const parejas: [PiezaCompleta, PiezaCompleta][] = [];
  for (const iguales of porPareja.values()) {
    for (let i = 0; i < iguales.length; i += 2) {
      const primera = iguales[i];
      const segunda = iguales[i + 1] ?? (borrador ? primera : null);
      if (segunda) {
        parejas.push([primera, segunda]);
      }
    }
  }

  return parejas;
}
/** De dónde a dónde va un borde portal, de izquierda a derecha si se mira para afuera */
const lasDosPuntas = (paso: PiezaCompleta): [...Par, ...Par] => [
  ...aHoyo(paso, -paso.la / 2, 0),
  ...aHoyo(paso, paso.la / 2, 0)
];
/** Un adorno apoyado en el camino estorba de verdad: la pelota rebota contra él */
function apoyarAdornos(armado: EnArmado, piezas: PiezaCompleta[]) {
  const radios = piezas.filter(completa => completa.t === 'adorno').map(completa => completa.r ?? 0);
  armado.adornos.forEach((adorno: Adorno, i) => {
    const [, x, v, , giro, tamano] = adorno;
    const altura = alturaDe(armado.pisos, x, v);
    if (Number.isNaN(altura)) {
      return;
    }

    adorno[3] = altura;
    if (radios[i]) {
      const lado = r3(radios[i] * tamano * 1.15);
      armado.cajas.push([x, v, lado, lado, 1.4, giro, -1]);
    }
  });
}
/** Lo que todavía no se puso queda en algún lugar razonable, para que el hoyo se pueda armar igual */
function completar(armado: EnArmado, piezas: PiezaCompleta[], borrador: boolean) {
  const puesta = piezas.filter(completa => completa.t === 'salida').at(-1);
  const salida: Par | undefined = puesta && [puesta.x, puesta.v];
  if (borrador) {
    armado.falta = (salida ? '' : 's') + (armado.hoyos.length ? '' : 'h');
  }

  if (!armado.pisos.length && !borrador) {
    const [x, v] = salida ?? armado.hoyos[0] ?? [0, 0];
    armado.pisos.push({
      p: [x - 2.2, v - 2.2, x + 2.2, v - 2.2, x + 2.2, v + 2.2, x - 2.2, v + 2.2],
      h: [0, 0, 0, 0]
    });
  }

  armado.salida = salida ?? medio(armado.pisos[0]);
  if (!armado.hoyos.length) {
    armado.hoyos.push(medio(armado.pisos.at(-1)));
  }
}
