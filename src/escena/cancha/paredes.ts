/* Paredes, bordes sin pared y obstáculos macizos de cada hoyo */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MEDIDAS } from '../../configuracion/medidas';
import type { Costado, Pared } from '../../mundo/tipos';
import { ASPECTOS } from '../adornos/aspectos';
import type { Malla } from './malla';
import { aclara, ALTO_TORRE, enCancha, type HoyoEnObra, type Obra } from './obra';

/* Qué parte de la pared es, para el shader: por dentro, arriba o por fuera */
const POR_DENTRO = 1;
const ARRIBA = 2;
const POR_FUERA = 3;
/** Cuánto baja por debajo del piso una pared que flota: la de un piso fantasma, que no tiene torre */
const FLOTA = 0.3;

/** Tramos de una pared: de cada punto al que sigue */
const tramosDe = (pared: Pared) =>
  Array.from({ length: pared.cerrada ? pared.adentroX.length : pared.adentroX.length - 1 }, (_, i) => ({
    i,
    j: (i + 1) % pared.adentroX.length
  }));

/** Las dos puntas de una pared abierta, y si hay que dibujarla al revés para que mire hacia afuera */
const puntasDe = (pared: Pared) =>
  pared.cerrada
    ? []
    : [
        { i: 0, alReves: true },
        { i: pared.adentroX.length - 1, alReves: false }
      ];

/** Tapa una punta con un abanico de triángulos */
function cerrarPunta(malla: Malla, perfil: number[][], alReves: boolean, color: string, extras?: number[][]) {
  for (let a = 1; a < perfil.length - 1; a++) {
    const [b, c] = alReves ? [a + 1, a] : [a, a + 1];
    malla.triangulo(perfil[0], perfil[b], perfil[c], color, extras);
  }
}

/** Pared de siempre: canto biselado de los dos lados, y por fuera baja hasta el vacío */
function paredBiselada(malla: Malla, pared: Pared, hoyo: HoyoEnObra) {
  const { origen, numero, colorPared } = hoyo;
  const alto = MEDIDAS.ALTO_PARED;
  const canto = 0.06 * malla.bisel;
  /** el ancho de la pared, contado en cantos */
  const ancho = MEDIDAS.ANCHO_PARED / canto;
  const en = (i: number, cantos: number, y: number) => {
    const s = (cantos * canto) / MEDIDAS.ANCHO_PARED;
    return enCancha(
      origen,
      pared.adentroX[i] + (pared.afueraX[i] - pared.adentroX[i]) * s,
      pared.alturas[i] + y,
      pared.adentroZ[i] + (pared.afueraZ[i] - pared.adentroZ[i]) * s
    );
  };

  /** hasta dónde baja cada tramo */
  const pie = (tramo: number) => (pared.flota[tramo] ? -FLOTA : -ALTO_TORRE);
  let recorrido = 0;
  for (const { i, j } of tramosDe(pared)) {
    const propio = pared.colores[i];
    const flota = pared.flota[i];
    const tapa = propio ? aclara(propio, 0.3) : hoyo.colorTapa;
    const dentro = propio ? aclara(propio, 0.06) : hoyo.colorDentro;
    const largo = Math.hypot(pared.adentroX[j] - pared.adentroX[i], pared.adentroZ[j] - pared.adentroZ[i]);
    const extras = (y: number, parte: number) => [
      [numero, recorrido, y, parte],
      [numero, recorrido + largo, y, parte]
    ];
    const [abajo0, abajo1] = extras(-0.06, POR_DENTRO);
    const [borde0, borde1] = extras(alto - canto, POR_DENTRO);
    const [arriba0, arriba1] = extras(alto, ARRIBA);
    const franja = (
      a: [number, number],
      b: [number, number],
      color: THREE.ColorRepresentation,
      x?: number[][]
    ) => malla.alReves(en(i, ...a), en(j, ...a), en(j, ...b), en(i, ...b), color, x);
    const techo = [arriba0, arriba1, arriba1, arriba0];
    franja([0, flota ? -FLOTA : -0.06], [0, alto - canto], dentro, [abajo0, abajo1, borde1, borde0]);
    franja([0, alto - canto], [1, alto], tapa, [borde0, borde1, arriba1, arriba0]);
    franja([1, alto], [ancho - 1, alto], tapa, techo);
    franja([ancho - 1, alto], [ancho, alto - canto], tapa, techo);
    const [fuera0, fuera1] = extras(alto - canto, POR_FUERA);
    const [pie0, pie1] = extras(pie(i), POR_FUERA);
    franja([ancho, alto - canto], [ancho, pie(i)], propio ?? colorPared, [fuera0, fuera1, pie1, pie0]);
    if (flota) {
      franja([ancho, -FLOTA], [0, -FLOTA], propio ?? colorPared);
    }

    // donde la pared deja de flotar asoma el canto de la torre
    if ((j || pared.cerrada) && pared.flota[j] !== undefined && pared.flota[j] !== flota) {
      const canteado = [
        en(j, 0, -ALTO_TORRE),
        en(j, 0, -FLOTA),
        en(j, ancho, -FLOTA),
        en(j, ancho, -ALTO_TORRE)
      ];
      cerrarPunta(malla, canteado, !flota, propio ?? colorPared);
    }

    recorrido += largo;
  }

  for (const { i, alReves } of puntasDe(pared)) {
    const tramo = Math.min(i, pared.adentroX.length - 2);
    const perfil = [
      en(i, 0, pie(tramo)),
      en(i, 0, alto - canto),
      en(i, 1, alto),
      en(i, ancho - 1, alto),
      en(i, ancho, alto - canto),
      en(i, ancho, pie(tramo))
    ];
    cerrarPunta(malla, perfil, alReves, pared.colores[tramo] ?? colorPared);
  }
}

type PuntoDePerfil = [afuera: number, y: number];

/** El corte de la pared de vidrio: sube por dentro, redondea como un tubo y baja por fuera */
function perfilDeVidrio(): PuntoDePerfil[] {
  const alto = MEDIDAS.ALTO_PARED;
  const ancho = MEDIDAS.ANCHO_PARED;
  const radio = 0.17;
  const cuartos = [0, 1, 2, 3, 4].map(i => ((i / 4) * Math.PI) / 2);
  return [
    [0, -0.06],
    ...cuartos.map((a): PuntoDePerfil => [radio - radio * Math.cos(a), alto - radio + radio * Math.sin(a)]),
    ...cuartos.map((a): PuntoDePerfil => [
      ancho - radio + radio * Math.sin(a),
      alto - radio + radio * Math.cos(a)
    ]),
    [ancho, -0.35]
  ];
}

/** Pared de vidrio: por fuera es una columna con agua que baja hasta el mar */
function paredDeVidrio(malla: Malla, pared: Pared, hoyo: HoyoEnObra, fondo: number) {
  const { origen, numero, colorPared } = hoyo;
  const perfil = perfilDeVidrio();
  const ultimo = perfil.length - 2;
  const pie: PuntoDePerfil = [MEDIDAS.ANCHO_PARED, fondo];
  const horizontal = (i: number, afuera: number) => {
    const s = afuera / MEDIDAS.ANCHO_PARED;
    return [
      pared.adentroX[i] + (pared.afueraX[i] - pared.adentroX[i]) * s + origen.x,
      pared.adentroZ[i] + (pared.afueraZ[i] - pared.adentroZ[i]) * s + origen.z
    ];
  };

  const en = (i: number, [afuera, y]: PuntoDePerfil) => {
    const [x, z] = horizontal(i, afuera);
    return [x, pared.alturas[i] + y + origen.y, z];
  };

  /** al nivel del mar, sin importar la altura del hoyo */
  const enElMar = (i: number, [afuera, y]: PuntoDePerfil) => {
    const [x, z] = horizontal(i, afuera);
    return [x, y, z];
  };

  let u = 0;
  for (const { i, j } of tramosDe(pared)) {
    const largo = Math.hypot(pared.afueraX[j] - pared.afueraX[i], pared.afueraZ[j] - pared.afueraZ[i]);
    const color = new THREE.Color(pared.colores[i] ?? colorPared);
    const tapa = color.clone().lerp(new THREE.Color('#ffffff'), 0.35);
    for (let q = 0; q <= ultimo; q++) {
      const a = perfil[q];
      const b = perfil[q + 1];
      const arriba = q > 0 && q < ultimo;
      const deCostado = q === 0 ? POR_DENTRO : POR_FUERA;
      const parte = arriba ? ARRIBA : deCostado;
      malla.alReves(en(i, a), en(j, a), en(j, b), en(i, b), arriba ? tapa : color, [
        [numero, u, a[1], parte],
        [numero, u + largo, a[1], parte],
        [numero, u + largo, b[1], parte],
        [numero, u, b[1], parte]
      ]);
    }

    if (pared.flota[i]) {
      u += largo;
      continue;
    }

    const borde = perfil[perfil.length - 1];
    malla.alReves(en(i, borde), en(j, borde), enElMar(j, pie), enElMar(i, pie), color, [
      [numero, u, 0, POR_FUERA],
      [numero, u + largo, 0, POR_FUERA],
      [numero, u + largo, fondo - (pared.alturas[j] + origen.y), POR_FUERA],
      [numero, u, fondo - (pared.alturas[i] + origen.y), POR_FUERA]
    ]);
    u += largo;
  }

  for (const { i, alReves } of puntasDe(pared)) {
    const tramo = Math.min(i, pared.adentroX.length - 2);
    const deArriba = perfil.map(a => en(i, a));
    const corte = pared.flota[tramo]
      ? deArriba
      : [enElMar(i, [0, fondo]), ...deArriba.slice(1), enElMar(i, pie)];
    cerrarPunta(malla, corte, alReves, pared.colores[tramo] ?? colorPared, [[numero, 0, 0, 0]]);
  }
}

/** Agrega a la obra todo lo macizo de un hoyo */
export function ponerParedes(obra: Obra, hoyo: HoyoEnObra) {
  for (const pared of hoyo.mundo.paredes) {
    if (obra.aero) {
      paredDeVidrio(obra.macizo, pared, hoyo, obra.fondo);
    } else {
      paredBiselada(obra.macizo, pared, hoyo);
    }
  }
}

/** Costados sin pared, con una franja de aviso en el borde por donde uno se puede caer */
export function ponerCostados(obra: Obra, { mundo, origen, numero, colorPared }: HoyoEnObra) {
  // para los ojos, un piso común que sigue en uno fantasma termina ahí
  const lindes = mundo.lindes.map((linde): Costado => ({
    ...linde,
    alto: ALTO_TORRE,
    pared: false,
    paso: true
  }));
  const aLaVista = mundo.costados.filter(costado => !costado.pared && !costado.fantasma);
  for (const costado of [...aLaVista, ...lindes]) {
    const a = enCancha(origen, costado.a.x, costado.a.y, costado.a.z);
    const b = enCancha(origen, costado.b.x, costado.b.y, costado.b.z);
    const largo = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const alVacio = costado.alto > 5;
    const baja = obra.aero && alVacio ? a[1] - obra.fondo : costado.alto;
    const recorrido = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? a[0] : a[2];
    const extra = (d: number, y: number) => [numero, recorrido + d, y, POR_FUERA];
    obra.macizo.alReves(
      a,
      b,
      [b[0], b[1] - baja, b[2]],
      [a[0], a[1] - baja, a[2]],
      costado.color ?? colorPared,
      obra.aero || obra.tema.anime
        ? [extra(0, 0.4), extra(largo, 0.4), extra(largo, 0.4 - baja), extra(0, 0.4 - baja)]
        : undefined
    );
    if (alVacio && !costado.paso) {
      const nx = ((b[2] - a[2]) / largo) * 0.13;
      const nz = (-(b[0] - a[0]) / largo) * 0.13;
      const sobre = 0.014;
      obra.marcas.cuadrado(
        [a[0], a[1] + sobre, a[2]],
        [a[0] + nx, a[1] + sobre, a[2] + nz],
        [b[0] + nx, b[1] + sobre, b[2] + nz],
        [b[0], b[1] + sobre, b[2]],
        obra.tema.mecanismos[0]
      );
    }
  }
}

/** Obstáculos macizos: bloques lisos, de gel en los mundos de vidrio, o con la forma de un objeto */
export function ponerObstaculos(obra: Obra, hoyo: HoyoEnObra) {
  const { mundo, origen, numero } = hoyo;
  for (const caja of mundo.cajas) {
    if (caja.aspecto < 0) {
      continue;
    }

    const centro = { x: caja.x + origen.x, y: caja.y + origen.y, z: caja.z + origen.z };
    if (caja.aspecto) {
      const { adorno: id, medida } = ASPECTOS[caja.aspecto];
      obra.adornos.push({
        id,
        variante: numero,
        ...centro,
        giro: caja.giro,
        escala: [caja.ancho / medida[0], caja.alto / medida[1], caja.largo / medida[2]]
      });
    } else if (obra.aero && !caja.muro) {
      const radio = Math.min(0.16, caja.ancho / 3, caja.largo / 3);
      obra.geles.push({
        forma: new RoundedBoxGeometry(caja.ancho, caja.alto + 0.1, caja.largo, 5, radio),
        color: hoyo.colorObstaculo,
        lugar: [centro.x, caja.y + caja.alto / 2 - 0.05 + origen.y, centro.z],
        giro: [0, caja.giro, 0]
      });
    } else {
      obra.macizo.prisma(
        caja.esquinas.map(([x, z]) => [x + origen.x, z + origen.z]),
        {
          abajo: caja.y - 0.1 + origen.y,
          arriba: caja.y + caja.alto + origen.y,
          canto: obra.aero ? 0.13 : 0.06,
          lado: caja.muro ? hoyo.colorDentro : hoyo.colorObstaculo,
          tapa: caja.muro ? hoyo.colorTapa : hoyo.colorTapaObstaculo
        }
      );
    }
  }
}
