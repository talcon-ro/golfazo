/* Recorre el borde de los pisos: dónde va pared, dónde queda abierto y dónde hay un escalón */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { distSeg } from './geometria';
import { Mat, type Malla } from './malla';
import type { Pisos } from './pisos';
import { alturaLista } from './suelo';
import type { Costado, Paso } from './tipos';

/** Qué hay del otro lado de un pedacito de borde. "abierto" es un borde sin pared o un escalón hacia abajo; "seguido", piso continuo o el pie de un escalón */
type Lado = 'pared' | 'abierto' | 'seguido' | 'paso';
interface OtroLado {
  lado: Lado;
  /** cuánto baja el escalón */
  baja: number;
}
/** Un pedazo de borde que lleva pared, y su color */
export interface TramoPared {
  a: V3;
  b: V3;
  color?: string;
}
/** Mira qué hay del otro lado de cada borde de cada piso */
class Bordes {
  private readonly marcos: number[][];
  constructor(
    private readonly datos: DatosHoyo,
    private readonly pisos: Pisos,
    private readonly pasos: Paso[]
  ) {
    this.marcos = pisos.contornos.map(p => [
      Math.min(...p.map(v => v.x)) - 0.01,
      Math.max(...p.map(v => v.x)) + 0.01,
      Math.min(...p.map(v => v.z)) - 0.01,
      Math.max(...p.map(v => v.z)) + 0.01
    ]);
  }

  private esPaso(x: number, z: number) {
    return this.pasos.some(paso => distSeg(x, z, paso.a.x, paso.a.z, paso.b.x, paso.b.z) < 0.12);
  }

  private esAbierto(x: number, z: number) {
    return (this.datos.abiertos || []).some(
      tramo => distSeg(x, -z, tramo[0], tramo[1], tramo[2], tramo[3]) < 0.12
    );
  }

  /** La altura del piso vecino que está más a mano en (x, z). NaN si no hay */
  private vecino(propio: number, x: number, y: number, z: number) {
    let mejor = NaN;
    this.marcos.forEach(([x0, x1, z0, z1], otro) => {
      if (otro === propio || x <= x0 || x >= x1 || z <= z0 || z >= z1) {
        return;
      }

      const altura = alturaLista(this.pisos.porPiso[otro], x, z);
      if (!Number.isNaN(altura) && (Number.isNaN(mejor) || Math.abs(altura - y) < Math.abs(mejor - y))) {
        mejor = altura;
      }
    });
    return mejor;
  }

  /** Del otro lado del punto p del piso `propio`; (nx, nz) apunta hacia afuera */
  mirar(propio: number, p: V3, nx: number, nz: number): OtroLado {
    const altura = this.vecino(propio, p.x + nx * 0.07, p.y, p.z + nz * 0.07);
    if (Number.isNaN(altura) || altura < p.y - 3.2) {
      if (this.esPaso(p.x, p.z)) {
        return { lado: 'paso', baja: 0 };
      }

      return { lado: this.esAbierto(p.x, p.z) ? 'abierto' : 'pared', baja: 0 };
    }

    if (Math.abs(altura - p.y) <= 0.12 || altura > p.y) {
      return { lado: 'seguido', baja: 0 };
    }

    return { lado: 'abierto', baja: p.y - altura };
  }
}
/** Un punto entre a y b */
function entre(a: V3, b: V3, t: number): V3 {
  if (t <= 0) {
    return a;
  }

  if (t >= 1) {
    return b;
  }

  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}
/** Recorre el borde de todos los pisos: dónde va pared (donde no hay otro piso al lado) y qué se ve de costado */
export function armarBordes(datos: DatosHoyo, pisos: Pisos, pasos: Paso[], malla: Malla) {
  const bordes = new Bordes(datos, pisos, pasos);
  const costados: Costado[] = [];
  const conPared: TramoPared[] = [];
  const cerrar = (a: V3, b: V3, color: string | undefined, { lado, baja }: OtroLado) => {
    if (lado === 'pared') {
      conPared.push({ a, b, color });
    }

    if (lado === 'seguido') {
      return;
    }

    // cara lateral: honda si da al vacío, corta si hay un escalón
    const alto = lado === 'abierto' && baja > 0 ? baja + 0.2 : 40;
    const hasta = Math.min(alto, 7);
    costados.push({
      a,
      b,
      alto,
      pared: lado === 'pared',
      color,
      ...(lado === 'paso' ? { paso: true } : {})
    });
    malla.cuadrado(Mat.BORDE, a, { ...a, y: a.y - hasta }, { ...b, y: b.y - hasta }, b);
  };

  pisos.contornos.forEach((contorno, cual) =>
    contorno.forEach((a, i) => {
      const b = contorno[(i + 1) % contorno.length];
      const largo = Math.hypot(b.x - a.x, b.z - a.z);
      const pedacitos = Math.max(1, Math.round(largo / 0.2));
      const nx = -(b.z - a.z) / largo;
      const nz = (b.x - a.x) / largo;
      const lados = Array.from({ length: pedacitos }, (_, j) =>
        bordes.mirar(cual, entre(a, b, (j + 0.5) / pedacitos), nx, nz)
      );
      // los pedacitos seguidos que tienen lo mismo del otro lado van juntos
      let primero = 0;
      for (let j = 1; j <= pedacitos; j++) {
        if (j < pedacitos && lados[j].lado === lados[primero].lado) {
          continue;
        }

        const baja = Math.max(...lados.slice(primero, j).map(pedacito => pedacito.baja));
        cerrar(entre(a, b, primero / pedacitos), entre(a, b, j / pedacitos), datos.pisos[cual].w, {
          lado: lados[primero].lado,
          baja
        });
        primero = j;
      }
    })
  );
  return { costados, conPared };
}
