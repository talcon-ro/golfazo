/* Una malla grande hecha a mano: junta triángulos con su color y unos datos extra que usa el shader. Paredes, torres y piso salen de acá */
import * as THREE from 'three';

type Color = THREE.ColorRepresentation;
type Punto = number[];

/** Un contorno levantado: una torre, un bloque, una pared */
export interface Prisma {
  /** alturas */
  abajo: number;
  arriba: number;
  /** cuánto se bisela el borde de arriba */
  canto: number;
  lado: Color;
  tapa: Color;
  /** es un edificio: en Barrio Rosquilla el shader le dibuja ventanas a los costados */
  ventanas?: boolean;
}
/** Un prisma de base rectangular */
export interface Cubo extends Omit<Prisma, 'canto'> {
  x: number;
  z: number;
  ancho: number;
  largo: number;
  canto?: number;
  /** en radianes */
  giro?: number;
}

/** El cuarto dato de una cara con ventanas. En ellas los otros son: el ancho de la cara, el lugar a lo ancho y cuánto falta
    para llegar arriba */
export const CON_VENTANAS = 4;

/** Lo que lleva un triángulo que no necesita datos extra */
const SIN_DATOS = [[-1, 0, 0, 0]];

/** Junta triángulos y al final los convierte en una sola malla */
export class Malla {
  /** Con contorno, los biseles casi desaparecen: si no, salen dos líneas pegadas */
  bisel = 1;
  private posiciones: number[] = [];
  private colores: number[] = [];
  private extras: number[] = [];
  private color = new THREE.Color();

  triangulo(a: Punto, b: Punto, c: Punto, color: Color, extras = SIN_DATOS) {
    this.color.set(color);
    this.posiciones.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
      this.colores.push(this.color.r, this.color.g, this.color.b);
      this.extras.push(...(extras[i] ?? extras[0]));
    }
  }

  cuadrado(a: Punto, b: Punto, c: Punto, d: Punto, color: Color, extras = SIN_DATOS) {
    const extra = (i: number) => extras[i] ?? extras[0];
    this.triangulo(a, b, c, color, [extra(0), extra(1), extra(2)]);
    this.triangulo(a, c, d, color, [extra(0), extra(2), extra(3)]);
  }

  /** El mismo cuadrado, mirando para el otro lado */
  alReves(a: Punto, b: Punto, c: Punto, d: Punto, color: Color, extras = SIN_DATOS) {
    this.cuadrado(d, c, b, a, color, extras.length > 1 ? [...extras].reverse() : extras);
  }

  /** Prisma con el canto de arriba biselado. Las esquinas van en planta, [x, z], en cualquier sentido */
  prisma(esquinas: Punto[], { abajo, arriba, canto, lado, tapa, ventanas }: Prisma) {
    const bisel = canto * this.bisel;
    const n = esquinas.length;
    let area = 0;
    esquinas.forEach((p, i) => {
      const q = esquinas[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    });
    const borde = area > 0 ? [...esquinas].reverse() : esquinas;
    const cx = borde.reduce((suma, p) => suma + p[0], 0) / n;
    const cz = borde.reduce((suma, p) => suma + p[1], 0) / n;
    // la tapa es el mismo dibujo, un poco más chico
    const techo = borde.map(([x, z]) => {
      const encoge = Math.max(0.3, 1 - (bisel * 1.4) / Math.hypot(x - cx, z - cz));
      return [cx + (x - cx) * encoge, cz + (z - cz) * encoge];
    });
    const en = (p: Punto, y: number) => [p[0], y, p[1]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const hombro = arriba - bisel;
      const ancho = Math.hypot(borde[j][0] - borde[i][0], borde[j][1] - borde[i][1]);
      const dato = (x: number, y: number) => [ancho, x, y - arriba, CON_VENTANAS];
      this.cuadrado(
        en(borde[i], abajo),
        en(borde[j], abajo),
        en(borde[j], hombro),
        en(borde[i], hombro),
        lado,
        ventanas ? [dato(0, abajo), dato(ancho, abajo), dato(ancho, hombro), dato(0, hombro)] : undefined
      );
      this.cuadrado(
        en(borde[i], hombro),
        en(borde[j], hombro),
        en(techo[j], arriba),
        en(techo[i], arriba),
        tapa
      );
      if (i > 0 && i < n - 1) {
        this.triangulo(en(techo[0], arriba), en(techo[i], arriba), en(techo[i + 1], arriba), tapa);
      }
    }
  }

  cubo({ x, z, ancho, largo, canto = 0.05, giro = 0, ...resto }: Cubo) {
    const c = Math.cos(giro);
    const s = Math.sin(giro);
    const esquina = (u: number, v: number) => [x + u * c + v * s, z - u * s + v * c];
    this.prisma(
      [
        esquina(-ancho / 2, -largo / 2),
        esquina(ancho / 2, -largo / 2),
        esquina(ancho / 2, largo / 2),
        esquina(-ancho / 2, largo / 2)
      ],
      { ...resto, canto }
    );
  }

  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.posiciones, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colores, 3));
    g.setAttribute('aux', new THREE.Float32BufferAttribute(this.extras, 4));
    g.computeVertexNormals();
    return g;
  }
}
