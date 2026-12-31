/* Al revés: de los datos de un hoyo a un mapa que se puede editar */

import { giroCorto, GRADO } from '../comun/numeros';
import type { DatosHoyo, Piso } from '../canchas/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { compilar } from '../mundo/compilar';
import { distSeg } from '../mundo/geometria';
import { aHoyo, r3 } from './piezas';
import type { HoyoMapa, Pieza, Tipo } from './tipos';

/** Una pieza sin número. Lo que no se diga de x, v, h y g es cero */
type Suelta = Partial<Pieza> & { t: Tipo };

/** Un hoyo ya hecho convertido en piezas, para usar una cancha del juego como punto de partida */
export function deDatos(datos: DatosHoyo): HoyoMapa {
  const sueltas: Suelta[] = [
    ...datos.pisos.map(piso => piezaDePiso(piso, datos.abiertos ?? [])),
    ...salidaYHoyos(datos),
    ...obstaculos(datos),
    ...mecanismos(datos),
    ...poderesPuestos(datos),
    ...decorado(datos)
  ];
  return {
    nombre: datos.nombre,
    par: datos.par,
    piezas: sueltas.map((q, i): Pieza => ({ i: i + 1, x: 0, v: 0, h: 0, g: 0, ...q })),
    ...(datos.colores ? { col: { ...datos.colores } } : {}),
    ...(datos.hielo ? { hielo: true } : {}),
    ...(datos.moco ? { moco: true } : {}),
    ...(datos.suelo !== undefined ? { suelo: datos.suelo } : {}),
    ...(datos.poderes ? { poderes: datos.poderes as IdPoder[] } : {}),
    ...(datos.reloj ? { reloj: datos.reloj } : {})
  };
}
/** Los datos cuentan los grados desde la derecha y las piezas desde adelante. Queda entre -180 y 180 */
const giroDePieza = (grados: number) => r3(giroCorto(grados - 90));

/* ---------- los pisos ---------- */
/** [x, v, altura] */
type Vertice = number[];
type Abiertos = NonNullable<DatosHoyo['abiertos']>;

const sinPared = (abiertos: Abiertos, x: number, v: number) =>
  abiertos.some(s => distSeg(x, v, s[0], s[1], s[2], s[3]) < 0.12);

/** Cada piso es una forma libre: así se puede tocar cualquier vértice */
function piezaDePiso(piso: Piso, abiertos: Abiertos): Suelta {
  const contorno = conVerticesEnLasAberturas(
    piso.h.map((h, i) => [piso.p[i * 2], piso.p[i * 2 + 1], h]),
    abiertos
  );
  const x = r3(contorno.reduce((s, a) => s + a[0], 0) / contorno.length);
  const v = r3(contorno.reduce((s, a) => s + a[1], 0) / contorno.length);
  const h = Math.min(...contorno.map(a => a[2]));
  const ab = contorno.flatMap((a, i) => {
    const b = contorno[(i + 1) % contorno.length];
    const suyos = abiertos.filter(abierto => vanParaElMismoLado(a, b, abierto));
    return sinPared(suyos, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) ? ['e' + i] : [];
  });
  return {
    t: 'forma',
    x,
    v,
    h: r3(h),
    pts: contorno.flatMap(a => [r3(a[0] - x), r3(a[1] - v), r3(a[2] - h)]),
    ...(ab.length ? { ab } : {}),
    ...(piso.c ? { col: piso.c } : {}),
    ...(piso.w ? { cw: piso.w } : {}),
    ...(piso.f ? { hie: true } : {}),
    ...(piso.i ? { fan: true } : {}),
    ...(piso.n ? { fal: true } : {})
  };
}
/** Donde el borde se abre a mitad de camino hace falta un vértice más */
function conVerticesEnLasAberturas(vertices: Vertice[], abiertos: Abiertos): Vertice[] {
  return vertices.flatMap((a, i) => {
    const b = vertices[(i + 1) % vertices.length];
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const suyos = abiertos.filter(abierto => vanParaElMismoLado(a, b, abierto));
    const cortes = largo > 0.1 && suyos.length ? cortesDelBorde(a, b, largo, suyos) : [];
    const separados = cortes.filter((k, j) => !j || (k - cortes[j - 1]) * largo > 0.05);
    return [a, ...separados.map(k => a.map((e, m) => e + (b[m] - e) * k))];
  });
}
/** Una abertura que solo toca el borde con una punta, como la de un sendero que sale de una sala, no lo abre: es de
    otro piso */
function vanParaElMismoLado(a: Vertice, b: Vertice, [x0, v0, x1, v1]: Abiertos[number]) {
  const [dx, dv] = [b[0] - a[0], b[1] - a[1]];
  const [ox, ov] = [x1 - x0, v1 - v0];
  const seno = (dx * ov - dv * ox) / (Math.hypot(dx, dv) * Math.hypot(ox, ov));
  return Math.abs(seno) < 0.3;
}
/** En qué partes del borde, de 0 a 1, empieza o termina una abertura */
function cortesDelBorde(a: Vertice, b: Vertice, largo: number, abiertos: Abiertos): number[] {
  const n = Math.ceil(largo / 0.05);
  const abiertoEn = (k: number) => sinPared(abiertos, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
  const cortes: number[] = [];
  let estaba = abiertoEn(0.5 / n);
  for (let j = 1; j < n; j++) {
    const esta = abiertoEn((j + 0.5) / n);
    const lejosDeLasPuntas = (j / n) * largo > 0.12 && (1 - j / n) * largo > 0.12;
    if (esta !== estaba && lejosDeLasPuntas) {
      cortes.push(j / n);
    }

    estaba = esta;
  }

  return cortes;
}

/* ---------- lo que va encima ---------- */
const salidaYHoyos = ({ salida, hoyos, suma }: DatosHoyo): Suelta[] => [
  { t: 'salida', x: salida[0], v: salida[1] },
  ...hoyos.map(([x, v], i): Suelta => ({ t: 'hoyo', x, v, ...(suma?.[i] ? { mas: suma[i] } : {}) }))
];

const obstaculos = ({ muros = [], cajas = [], bumpers = [], trampolines = [] }: DatosHoyo): Suelta[] => [
  ...muros.map(([a, b, c, e]): Suelta => ({
    t: 'muro',
    x: r3((a + c) / 2),
    v: r3((b + e) / 2),
    la: r3(Math.hypot(c - a, e - b)),
    g: r3(Math.atan2(e - b, c - a) / GRADO)
  })),
  ...cajas.map(([x, v, ancho, largo, al, g, as]): Suelta => ({
    t: 'caja',
    x,
    v,
    an: ancho,
    la: largo,
    al,
    g,
    as: as ?? 0
  })),
  ...bumpers.map(([x, v]): Suelta => ({ t: 'bumper', x, v })),
  ...trampolines.map(([x, v, x2, v2, al]): Suelta => ({
    t: 'salto',
    x,
    v,
    al,
    dx: r3(x2 - x),
    dv: r3(v2 - v)
  }))
];

function mecanismos(datos: DatosHoyo): Suelta[] {
  const { ventiladores, pasos } = compilar(datos, true);
  const alturas = ventiladores.map(ventilador => ventilador.y);
  return [
    ...(datos.ventiladores ?? []).map(([x, v, dir, largo, ancho, fz], i): Suelta => ({
      t: 'ventilador',
      x,
      v,
      h: r3(alturas[i]),
      g: giroDePieza(dir),
      la: largo,
      an: ancho,
      fz
    })),
    ...(datos.aspas ?? []).map(([x, v, n, largo, per, fase]): Suelta => ({
      t: 'aspa',
      x,
      v,
      n,
      la: largo,
      per,
      fase
    })),
    ...(datos.portales ?? []).flatMap(([x, v, dir, x2, v2, dir2], par): Suelta[] => [
      { t: 'portal', x, v, g: giroDePieza(dir), par },
      { t: 'portal', x: x2, v: v2, g: giroDePieza(dir2), par }
    ]),
    ...pasos.map(({ x, z, nx, nz, largo, color }): Suelta => ({
      t: 'paso',
      x: r3(x),
      v: r3(-z),
      g: giroDePieza(Math.atan2(-nz, nx) / GRADO),
      la: r3(largo),
      par: color
    })),
    ...(datos.impulsos ?? []).map(([x, v, dir, largo, ancho]): Suelta => ({
      t: 'impulso',
      x,
      v,
      g: giroDePieza(dir),
      la: largo,
      an: ancho
    })),
    ...(datos.moviles ?? []).map(([x, v, ancho, largo, al, g, haciaX, haciaV, per, fase, as]): Suelta => {
      const [rx, rv] = aHoyo({ x: 0, v: 0, g: -g }, haciaX, haciaV);
      return { t: 'movil', x, v, an: ancho, la: largo, al, g, rx, rv, per, fase, as: as ?? 0 };
    })
  ];
}

const poderesPuestos = (datos: DatosHoyo): Suelta[] => [
  ...(datos.bloques ?? []).map(([x, v], i): Suelta => ({
    t: 'cubo',
    x,
    v,
    ...(datos.deCubo?.[i] ? { po: datos.deCubo[i] as IdPoder[] } : {})
  })),
  ...(datos.negros ?? []).map(([x, v]): Suelta => ({ t: 'negro', x, v })),
  ...(datos.tornados ?? []).map(([x, v]): Suelta => ({ t: 'tornado', x, v })),
  ...(datos.vientos ?? []).map(([dir, fz]): Suelta => ({
    t: 'viento',
    x: datos.salida[0] - 4,
    v: datos.salida[1],
    g: giroDePieza(dir),
    fz
  }))
];

const decorado = ({ torres = [], adornos = [], gradas = [] }: DatosHoyo): Suelta[] => [
  ...torres.map(([x, v, ancho, largo, h, g, c, col]): Suelta => ({
    t: 'torre',
    x,
    v,
    an: ancho,
    la: largo,
    h,
    g,
    c,
    ...(col ? { col } : {})
  })),
  ...adornos.map(([q, x, v, h, g, s, c]): Suelta => ({ t: 'adorno', q, x, v, h, g, s, c })),
  ...gradas.map(([x, v, h]): Suelta => ({ t: 'gente', x, v, h }))
];
