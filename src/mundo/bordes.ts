/* Recorre el borde de los pisos: dónde va pared, dónde queda abierto y dónde hay un escalón */

import type { DatosHoyo, Piso } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { distSeg } from './geometria';
import { Mat, type Malla } from './malla';
import { noSeVe, type Pisos } from './pisos';
import { alturaLista } from './suelo';
import type { Costado, Linde, Paso } from './tipos';

/** Qué hay del otro lado de un pedacito de borde. "abierto" es un borde sin pared o un escalón hacia abajo; "seguido", piso
    continuo o el pie de un escalón; "falso", un piso que no está: se dibuja como si siguiera, pero ahí se termina */
type Lado = 'pared' | 'abierto' | 'seguido' | 'paso' | 'falso';
interface OtroLado {
  lado: Lado;
  /** cuánto baja el escalón */
  baja: number;
  /** este piso se ve y el de al lado no */
  linde: boolean;
}
/** Un pedazo de borde que lleva pared, y su color */
export interface TramoPared {
  a: V3;
  b: V3;
  color?: string;
  /** rodea un piso que no se ve */
  flota: boolean;
}
/** ¿Dos pedacitos de borde seguidos se dibujan juntos? */
const vanJuntos = (uno: OtroLado, otro: OtroLado) => uno.lado === otro.lado && uno.linde === otro.linde;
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

  /** El piso vecino que está más a mano en (x, z), y su altura ahí. Si no hay, la altura es NaN */
  private vecino(propio: number, x: number, y: number, z: number) {
    let mejor = NaN;
    let cual = -1;
    this.marcos.forEach(([x0, x1, z0, z1], otro) => {
      if (otro === propio || x <= x0 || x >= x1 || z <= z0 || z >= z1) {
        return;
      }

      const altura = alturaLista(this.pisos.porPiso[otro], x, z);
      if (!Number.isNaN(altura) && (Number.isNaN(mejor) || Math.abs(altura - y) < Math.abs(mejor - y))) {
        mejor = altura;
        cual = otro;
      }
    });
    return { altura: mejor, cual };
  }

  /** Del otro lado del punto p del piso `propio`; (nx, nz) apunta hacia afuera */
  mirar(propio: number, p: V3, nx: number, nz: number): OtroLado {
    const { altura, cual } = this.vecino(propio, p.x + nx * 0.07, p.y, p.z + nz * 0.07);
    if (Number.isNaN(altura) || altura < p.y - 3.2) {
      if (this.esPaso(p.x, p.z)) {
        return { lado: 'paso', baja: 0, linde: false };
      }

      return { lado: this.esAbierto(p.x, p.z) ? 'abierto' : 'pared', baja: 0, linde: false };
    }

    const { pisos } = this.datos;
    const linde = !noSeVe(pisos[propio]) && noSeVe(pisos[cual]);
    if (pisos[cual].n && !pisos[propio].n) {
      return { lado: 'falso', baja: 0, linde };
    }

    if (Math.abs(altura - p.y) <= 0.12 || altura > p.y) {
      return { lado: 'seguido', baja: 0, linde };
    }

    return { lado: 'abierto', baja: p.y - altura, linde };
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
  const lindes: Linde[] = [];
  const conPared: TramoPared[] = [];
  const cerrar = (a: V3, b: V3, piso: Piso, { lado, baja, linde }: OtroLado) => {
    const { w: color } = piso;
    const flota = noSeVe(piso);
    if (lado === 'pared') {
      conPared.push({ a, b, color, flota });
    }

    if (linde) {
      lindes.push({ a, b, color });
    }

    // un piso falso no tiene con qué chocar
    if (lado === 'seguido' || piso.n) {
      return;
    }

    // cara lateral: honda si da al vacío, corta si hay un escalón
    const alto = lado === 'abierto' && baja > 0 ? baja + 0.2 : 40;
    const hasta = Math.min(alto, 7);
    if (lado !== 'falso') {
      costados.push({
        a,
        b,
        alto,
        pared: lado === 'pared',
        color,
        ...(lado === 'paso' ? { paso: true } : {}),
        ...(flota ? { fantasma: true } : {})
      });
    }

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
        if (j < pedacitos && vanJuntos(lados[j], lados[primero])) {
          continue;
        }

        const baja = Math.max(...lados.slice(primero, j).map(pedacito => pedacito.baja));
        cerrar(entre(a, b, primero / pedacitos), entre(a, b, j / pedacitos), datos.pisos[cual], {
          ...lados[primero],
          baja
        });
        primero = j;
      }
    })
  );
  return { costados, lindes, conPared };
}
