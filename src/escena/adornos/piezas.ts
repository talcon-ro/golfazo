/* Piezas con que se arman los adornos. Apoyan en y = 0 y miran hacia +z, que es de donde viene la pelota cuando el giro es 0 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, enRonda, type Pieza, type Trio } from '../comun/piezas';

/* ---- colores que se repiten ---- */

export const NEGRO = '#2a2427';
export const BLANCO = '#f7f5f0';
export const VIDRIO = '#82c6cb';
export const MADERA = '#a9682f';
export const METAL = '#a3a6b3';
/** Marcos de puertas y ventanas */
export const MARCO = '#6d4630';
/** Los trazos sueltos de lapicera */
export const TRAZO = '#33272a';
/** Los baños de las rosquillas */
export const BANOS = ['#e58fb5', '#a58ac9', '#8cc9b4', '#74432a', '#f3e6c6'];
/** Los colores de los autos estacionados */
export const AUTOS = ['#ba7fc6', '#dc7440', '#6f9fc9', '#d2b04f', '#b84f47'];

/** El que toca de la lista. Cuando se termina, vuelve a empezar */
export const alternar = <T>(lista: T[], i: number) =>
  lista[((i % lista.length) + lista.length) % lista.length];

/* ---- formas ---- */

/** Caja con los cantos redondeados */
export const redondeada = (ancho: number, alto: number, largo: number, canto = 0.06) =>
  new RoundedBoxGeometry(ancho, alto, largo, 1, Math.min(canto, ancho / 2.2, alto / 2.2, largo / 2.2));

export const esfera = (radio: number, gajos = 14, anillos = 10) =>
  new THREE.SphereGeometry(radio, gajos, anillos);

/** angulo: hasta dónde llega la vuelta */
export const aro = (radio: number, grosor: number, angulo = TAU, tramos = 24, caras = 8) =>
  new THREE.TorusGeometry(radio, grosor, caras, tramos, angulo);

/** Un óvalo chato, como el de una pileta */
export const ovalo = (radioX: number, radioZ: number) => {
  const forma = new THREE.Shape();
  forma.absellipse(0, 0, radioX, radioZ, 0, TAU, false, 0);
  return forma;
};

/** (x, z) es el centro */
export const rectangulo = (ancho: number, largo: number, x = 0, z = 0) => {
  const forma = new THREE.Shape();
  forma.moveTo(x - ancho / 2, -z - largo / 2);
  forma.lineTo(x + ancho / 2, -z - largo / 2);
  forma.lineTo(x + ancho / 2, -z + largo / 2);
  forma.lineTo(x - ancho / 2, -z + largo / 2);
  return forma;
};

/* ---- piezas pintadas y en su lugar ---- */

/** Cualquier forma, con su centro en (x, y, z) */
export const pieza = (
  forma: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  giro?: Trio,
  escala?: Trio | number
): Pieza => ({ forma: forma, color: color, lugar: [x, y, z], giro: giro, escala: escala });

/** Caja apoyada: (x, y, z) es el centro de la base */
export const bloque = (
  ancho: number,
  alto: number,
  largo: number,
  color: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  canto = 0.06,
  giro?: Trio
): Pieza => pieza(redondeada(ancho, alto, largo, canto), color, x, y + alto / 2, z, giro);

/** Techo a dos aguas: frente triangular hacia ±z */
export const techo = (
  ancho: number,
  alto: number,
  largo: number,
  color: string,
  x: number,
  y: number,
  z: number,
  giro?: Trio
): Pieza => {
  const frente = new THREE.Shape();
  frente.moveTo(-ancho / 2, 0);
  frente.lineTo(ancho / 2, 0);
  frente.lineTo(0, alto);
  frente.closePath();
  const forma = new THREE.ExtrudeGeometry(frente, { depth: largo, bevelEnabled: false });
  return pieza(forma.translate(0, 0, -largo / 2), color, x, y, z, giro);
};

/** Figura plana acostada en el piso. Las de capa más alta tapan a las otras */
export const pintura = (forma: THREE.Shape, color: string, capa = 0, curvas = 14): Pieza => ({
  forma: new THREE.ShapeGeometry(forma, curvas).rotateX(-Math.PI / 2),
  color: color,
  lugar: [0, 0.012 + capa * 0.014, 0]
});

/* ---- repetir ---- */

/** Una al lado de la otra, con la fila centrada en 0 */
export const enFila = (
  cuantas: number,
  paso: number,
  armar: (x: number, i: number) => Pieza | Pieza[]
): Pieza[] => Array.from({ length: cuantas }, (_, i) => armar((i - (cuantas - 1) / 2) * paso, i)).flat();

/* ---- partes que usan varios adornos ---- */

/** Una rayita suelta, de las que se le escapan al dibujante */
export const rayita = (largo: number, x: number, y: number, z: number, giro?: Trio, color = TRAZO): Pieza =>
  pieza(caja(largo, 0.028, 0.028), color, x, y, z, giro);

/** Ventana con marco fino, dos hojas, cortinas y el reflejo del vidrio */
export const ventana = (
  x: number,
  y: number,
  z: number,
  ancho = 1.1,
  alto = 1.1,
  cortinas = '#5ea7ad',
  giro?: Trio,
  marco = MARCO
): Pieza[] => {
  const angulo = giro?.[1] ?? 0;
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  /** al costado, hacia arriba y hacia afuera de la ventana, aunque esté girada */
  const parte = (
    forma: THREE.BufferGeometry,
    color: string,
    [costado, sube, sale]: Trio,
    ladeada = 0
  ): Pieza => ({
    forma: ladeada ? forma.rotateZ(ladeada) : forma,
    color,
    lugar: [x + costado * c + sale * s, y + sube, z - costado * s + sale * c],
    giro
  });
  return [
    parte(caja(ancho + 0.2, alto + 0.2, 0.12), marco, [0, 0, 0]),
    parte(caja(ancho, alto, 0.1), VIDRIO, [0, 0, 0.04]),
    ...aLosLados(lado => [
      parte(caja(ancho * 0.18, alto, 0.05), cortinas, [lado * ancho * 0.41, 0, 0.08]),
      parte(caja(0.035, alto * 0.42, 0.02), BLANCO, [lado * ancho * 0.2 + 0.05, -0.04, 0.1], -0.7)
    ]),
    parte(caja(0.07, alto, 0.06), marco, [0, 0, 0.09]),
    parte(caja(ancho + 0.36, 0.1, 0.24), marco, [0, -alto / 2 - 0.12, 0.08])
  ];
};

/** Arco: recto abajo y redondo arriba */
const arcada = (ancho: number, alto: number, fondo: number): THREE.BufferGeometry => {
  const forma = new THREE.Shape();
  const r = ancho / 2;
  forma.moveTo(-r, 0);
  forma.lineTo(r, 0);
  forma.lineTo(r, alto - r);
  forma.absarc(0, alto - r, r, 0, Math.PI, false);
  forma.closePath();
  return new THREE.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: false, curveSegments: 10 });
};

/** Puerta con arco, picaporte y un escalón */
export const puerta = (x: number, z: number, color: string): Pieza[] => [
  pieza(arcada(1.4, 2.25, 0.12), MARCO, x, 0, z - 0.04),
  pieza(arcada(1.08, 2.06, 0.12), color, x, 0, z + 0.02),
  pieza(caja(0.24, 0.3, 0.04), VIDRIO, x, 1.5, z + 0.14),
  pieza(esfera(0.07, 8, 6), '#c9a6d8', x + 0.36, 0.95, z + 0.18),
  bloque(1.8, 0.16, 0.8, '#bdbac4', x, 0, z + 0.44, 0.02)
];

/** Techo de tejas a dos aguas, con la cumbrera a lo ancho: dos faldones con alero, la pared que los cierra a los costados
    y unos trazos sueltos. (x, y, z): el medio de su base. fondo: de adelante hacia atrás */
export const tejado = (
  { ancho, alto, fondo }: { ancho: number; alto: number; fondo: number },
  tejas: string,
  pared: string,
  [x, y, z]: Trio
): Pieza[] => {
  const angulo = Math.atan2(alto, fondo / 2);
  const faldon = Math.hypot(alto, fondo / 2) + 0.4;
  const [baja, sale] = [Math.sin(angulo), Math.cos(angulo)];
  /** un punto del faldón: cuánto baja desde la cumbrera */
  const en = (lado: number, metros: number, sobre: number): [number, number] => [
    y + alto - metros * baja + sobre * sale,
    z + lado * (metros * sale + sobre * baja)
  ];
  return [
    techo(fondo, alto, ancho, pared, x, y, z, [0, Math.PI / 2, 0]),
    ...aLosLados(lado => {
      const [cy, cz] = en(lado, faldon / 2, 0.06);
      return [
        pieza(caja(ancho + 0.6, 0.15, faldon), tejas, x, cy, cz, [lado * angulo, 0, 0]),
        ...Array.from({ length: Math.round(ancho * 1.3) }, (_, i) => {
          const [ty, tz] = en(lado, 0.3 + ((i * 0.618 + 0.2) % 1) * (faldon - 0.6), 0.14);
          const corre = (((i * 0.381 + 0.31) % 1) - 0.5) * (ancho - 0.4);
          return rayita(0.22 + (i % 3) * 0.12, x + corre, ty, tz, [lado * angulo, 0, 0]);
        })
      ];
    })
  ];
};

/** Chimenea de ladrillo */
export const chimenea = (x: number, y: number, z: number, alto = 2): Pieza[] => [
  pieza(caja(0.85, alto, 0.75), '#c08262', x, y + alto / 2, z),
  pieza(caja(1.05, 0.2, 0.95), '#a5674a', x, y + alto, z),
  ...[
    [-0.18, 0.72],
    [0.16, 0.5],
    [-0.08, 0.3]
  ].map(([corre, sube]) => pieza(caja(0.26, 0.12, 0.03), '#a5674a', x + corre, y + alto * sube, z + 0.38))
];

/** Bollos pegados que hacen de copa de árbol o de arbusto, con sus trazos. radio: el de cada bollo */
export const follaje = (
  bollos: [x: number, y: number, z: number, radio: number][],
  color: string
): Pieza[] => [
  ...bollos.map(([x, y, z, radio]) => pieza(esfera(radio, 12, 8), color, x, y, z)),
  ...bollos.flatMap(([x, y, z, radio], i) =>
    aLosLados(lado => {
      const angulo = i * 1.7 + (lado > 0 ? 0 : 2.6);
      const sube = 0.35 + (i % 3) * 0.2;
      const [dx, dz] = [Math.sin(angulo) * Math.cos(sube), Math.cos(angulo) * Math.cos(sube)];
      return {
        forma: aro(radio * 0.24, 0.016, Math.PI * 0.8, 6, 3).rotateX(-sube),
        color: new THREE.Color(color).multiplyScalar(0.3),
        lugar: [x + dx * radio, y + Math.sin(sube) * radio, z + dz * radio] as Trio,
        giro: [0, angulo, 0] as Trio
      };
    })
  )
];

const GRANAS = ['#f7f5f0', '#e3c25a', '#5aa9cf', '#8cc06c', '#cf6a63', '#9a7cc4'];

/** Rosquilla parada, con baño y granas. Las chicas se ven de lejos: llevan menos caras y menos granas */
export function rosca(radio: number, grosor: number, bano: string, masa = '#d9a35f'): Pieza[] {
  const chica = radio < 0.5;
  const vuelta: [number, number, number] = chica ? [TAU, 18, 8] : [TAU, 36, 12];
  const grana = () =>
    chica
      ? caja(grosor * 0.15, grosor * 0.38, grosor * 0.12)
      : new THREE.CapsuleGeometry(grosor * 0.07, grosor * 0.24, 1, 5);
  return [
    pieza(aro(radio, grosor, ...vuelta), masa, 0, 0, 0),
    pieza(aro(radio, grosor * 1.04, ...vuelta), bano, 0, 0, grosor * 0.16, undefined, [1, 1, 0.9]),
    ...enRonda(chica ? 14 : 22, (angulo, i) => {
      const hilera = (i % 3) - 1;
      const lejos = radio + hilera * grosor * 0.5;
      const sale = grosor * (0.16 + 0.94 * Math.sqrt(1 - (hilera * 0.48) ** 2));
      return pieza(
        grana(),
        alternar(GRANAS, i * 5 + (i >> 2)),
        Math.cos(angulo) * lejos,
        Math.sin(angulo) * lejos,
        sale * 0.98,
        [0, 0, i * 2.4]
      );
    })
  ];
}
