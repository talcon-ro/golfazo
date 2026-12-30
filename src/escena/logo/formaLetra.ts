/* La torre con forma de letra: costados, pared alrededor y piso */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { ALTO_LETRA, anchoDe, contornosDe, type Punto } from '../letras';
import { ALTO_PARED, ESTIRA, HONDO, PARED, RADIO_HOYO } from './medidas';

/** A qué parte de la torre pertenece cada vértice: el material pinta cada una de su color */
const COSTADO = 0;
const BORDE = 1;
const PISO = 2;
/** El canto redondeado de la pared */
const CANTO = 0.011;
const PUNTOS_DEL_HOYO = 44;

const ARRIBA = new THREE.Vector3(0, 1, 0);

interface Vertice {
  lugar: THREE.Vector3;
  normal: THREE.Vector3;
}

/** Junta triángulos y los da vuelta si hace falta, para que miren hacia afuera */
class Malla {
  private lugares: number[] = [];
  private normales: number[] = [];
  private partes: number[] = [];

  triangulo(parte: number, a: Vertice, b: Vertice, c: Vertice) {
    const cara = new THREE.Vector3()
      .subVectors(b.lugar, a.lugar)
      .cross(new THREE.Vector3().subVectors(c.lugar, a.lugar));
    const alReves = cara.dot(a.normal) < 0;
    for (const { lugar, normal } of alReves ? [a, c, b] : [a, b, c]) {
      this.lugares.push(lugar.x, lugar.y, lugar.z);
      this.normales.push(normal.x, normal.y, normal.z);
      this.partes.push(parte);
    }
  }

  cuadrado(parte: number, a: Vertice, b: Vertice, c: Vertice, d: Vertice) {
    this.triangulo(parte, a, b, c);
    this.triangulo(parte, a, c, d);
  }

  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.lugares, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normales, 3));
    g.setAttribute('parte', new THREE.Float32BufferAttribute(this.partes, 1));
    return g;
  }
}

/** Dirección de cada lado del contorno */
const lados = (contorno: Punto[]) =>
  contorno.map(([x, y], i) => {
    const [x2, y2] = contorno[(i + 1) % contorno.length];
    const largo = Math.hypot(x2 - x, y2 - y) || 1;
    return { dx: (x2 - x) / largo, dy: (y2 - y) / largo };
  });

/** Corre un contorno hacia adentro de la letra (queda a la derecha del sentido de giro) */
function haciaAdentro(contorno: Punto[], cuanto: number): Punto[] {
  const cadaLado = lados(contorno);
  return contorno.map(([x, y], i) => {
    const anterior = cadaLado.at(i - 1)!;
    const este = cadaLado[i];
    const nx = anterior.dy + este.dy;
    const ny = -anterior.dx - este.dx;
    const k = Math.min(2.4, 2 / Math.max(0.3, nx * nx + ny * ny));
    return [x + nx * k * cuanto, y + ny * k * cuanto];
  });
}

/** Saca los puntos que se amontonan en las esquinas: con ellos el triangulado falla */
const sinAmontonar = (contorno: Punto[]) =>
  contorno.filter(([x, y], i) => {
    const [xa, ya] = contorno.at(i - 1)!;
    return Math.hypot(x - xa, y - ya) > 0.007;
  });

/** Costado y pared a lo largo de un contorno. Devuelve el borde del piso */
function levantar(malla: Malla, contorno: Punto[], aLugar: (p: Punto, y: number) => THREE.Vector3): Punto[] {
  const n = contorno.length;
  const adentro1 = haciaAdentro(contorno, CANTO);
  const adentro2 = haciaAdentro(contorno, PARED - CANTO);
  const adentro3 = haciaAdentro(contorno, PARED);
  const normales = lados(contorno).map(({ dx, dy }) => new THREE.Vector3(-dy, 0, -dx));
  /** Entre dos lados casi alineados la normal se promedia; en las esquinas, no */
  const normalEntre = (otra: THREE.Vector3, esta: THREE.Vector3) =>
    otra.dot(esta) > 0.8 ? otra.clone().add(esta).normalize() : esta;
  const inclinada = (v: THREE.Vector3, k: number) => v.clone().multiplyScalar(k).add(ARRIBA).normalize();

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const na = normalEntre(normales.at(i - 1)!, normales[i]);
    const nb = normalEntre(normales[j], normales[i]);
    /** Une dos contornos, cada uno a su altura */
    const faja = (
      parte: number,
      de: { c: Punto[]; y: number },
      a: { c: Punto[]; y: number },
      normalA: THREE.Vector3,
      normalB: THREE.Vector3
    ) =>
      malla.cuadrado(
        parte,
        { lugar: aLugar(de.c[i], de.y), normal: normalA },
        { lugar: aLugar(de.c[j], de.y), normal: normalB },
        { lugar: aLugar(a.c[j], a.y), normal: normalB },
        { lugar: aLugar(a.c[i], a.y), normal: normalA }
      );
    const abajo = { c: contorno, y: -HONDO };
    const hombro = { c: contorno, y: ALTO_PARED - CANTO };
    const techo1 = { c: adentro1, y: ALTO_PARED };
    const techo2 = { c: adentro2, y: ALTO_PARED };
    const hombro2 = { c: adentro3, y: ALTO_PARED - CANTO };
    const pie = { c: adentro3, y: 0 };
    faja(COSTADO, abajo, hombro, na, nb);
    faja(BORDE, hombro, techo1, inclinada(na, 1), inclinada(nb, 1));
    faja(BORDE, techo1, techo2, ARRIBA, ARRIBA);
    faja(BORDE, techo2, hombro2, inclinada(na, -1), inclinada(nb, -1));
    faja(BORDE, hombro2, pie, na.clone().negate(), nb.clone().negate());
  }

  return sinAmontonar(adentro3);
}

/** El agujero redondo de la O que es un hoyo */
const contornoDelHoyo = (): Punto[] =>
  Array.from({ length: PUNTOS_DEL_HOYO }, (_, i) => {
    const angulo = (i / PUNTOS_DEL_HOYO) * TAU;
    return [0.369 + Math.cos(angulo) * RADIO_HOYO, ALTO_LETRA / 2 + (Math.sin(angulo) * RADIO_HOYO) / ESTIRA];
  });

/** conHoyo: el agujero de la letra es redondo, del tamaño del hoyo, y no lleva pared */
export function gTorreLetra(letra: string, conHoyo: boolean): THREE.BufferGeometry {
  const ancho = anchoDe(letra);
  const aLugar = ([x, y]: Punto, alto: number) =>
    new THREE.Vector3(x - ancho / 2, alto, -(y - ALTO_LETRA / 2) * ESTIRA);
  const malla = new Malla();
  const [afuera, ...agujeros] = contornosDe(letra);
  const piso = conHoyo
    ? [levantar(malla, afuera, aLugar), contornoDelHoyo()]
    : [afuera, ...agujeros].map(contorno => levantar(malla, contorno, aLugar));

  const contornos = piso.map(c => c.map(([x, y]) => new THREE.Vector2(x, y)));
  const puntos = piso.flat();
  for (const triangulo of THREE.ShapeUtils.triangulateShape(contornos[0], contornos.slice(1))) {
    const [a, b, c] = triangulo.map(i => ({ lugar: aLugar(puntos[i], 0), normal: ARRIBA }));
    malla.triangulo(PISO, a, b, c);
  }

  return malla.geometria();
}
