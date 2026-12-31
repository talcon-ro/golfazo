/* Los tiros que un bot prueba antes de elegir: al hoyo, a cada cosa que lo puede acercar y un abanico para todos lados */

import { FISICA } from '../configuracion/fisica';
import type { Bola } from '../fisica/tipos';
import { cruzar } from '../mundo/pasos';
import type { Mundo, Paso } from '../mundo/tipos';
import { fuerzaPara } from './fuerza';

/** Un tiro */
export interface Plan {
  /** en radianes, sobre el plano (x, -z) */
  angulo: number;
  /** de 0 a 1 */
  fuerza: number;
}
interface Punto {
  x: number;
  z: number;
}

/** Todos los tiros que vale la pena simular desde donde está la pelota */
export function tirosPosibles(mundo: Mundo, bola: Bola, hielo?: boolean): Plan[] {
  const tiros = new Tiros(bola.p, hielo);
  for (const copa of mundo.hoyos) {
    tiros.hacia(copa, [1.6, 4.4, 7], [0, -0.04, 0.04]);
    if (copa.y > bola.p.y) {
      tiros.hacia(copa, [9, 12]);
    }
  }

  porSaltadores(mundo, tiros);
  for (const impulso of mundo.impulsos) {
    if (tiros.distancia(impulso) < 12) {
      tiros.hacia(impulso, [3, 9]);
    }
  }

  for (const [desde] of mundo.enlaces) {
    if (tiros.distancia(desde) < 20) {
      tiros.hacia(desde, [8, 11, 14], [0, 0.03, -0.03]);
    }
  }

  porBordesPortal(mundo, tiros);
  mundo.portales.forEach((portal, i) => {
    if (i !== bola.portal && tiros.distancia(portal) < 18) {
      tiros.hacia(portal, [1, 5, 10, 14], [0, 0.04]);
    }
  });
  tiros.abanico();
  return tiros.lista;
}

class Tiros {
  readonly lista: Plan[] = [];

  constructor(
    readonly desde: Punto,
    private hielo?: boolean
  ) {}

  distancia = ({ x, z }: Punto) => Math.hypot(x - this.desde.x, z - this.desde.z);
  angulo = ({ x, z }: Punto) => Math.atan2(-(z - this.desde.z), x - this.desde.x);

  /** Con la fuerza justa para llegar a cada velocidad, derecho y con cada desvío */
  hacia(punto: Punto, llegadas: number[], desvios: number[] = [0]) {
    const ang = this.angulo(punto);
    const d = this.distancia(punto);
    for (const llegada of llegadas) {
      for (const desvio of desvios) {
        this.sumar(ang + desvio, d, llegada);
      }
    }
  }

  sumar(ang: number, distancia: number, llegada: number) {
    this.lista.push({ angulo: ang, fuerza: fuerzaPara(distancia, llegada, this.hielo) });
  }

  abanico() {
    const giro = Math.random() * 0.17;
    for (let i = 0; i < 30; i++) {
      for (const fuerza of [0.2, 0.4, 0.65, 0.97]) {
        this.lista.push({ angulo: giro + (i * Math.PI) / 15, fuerza });
      }
    }
  }
}

/** La pelota sigue derecho, así que se busca pisar el saltador en el punto que alinea con el destino y con la velocidad justa para llegar */
function porSaltadores(mundo: Mundo, tiros: Tiros) {
  for (const t of mundo.trampolines) {
    const l = tiros.distancia(t);
    if (l >= 20) {
      continue;
    }

    const { destino, impulso: vy } = t;
    const enElAire =
      vy / FISICA.GRAVEDAD +
      Math.sqrt(
        Math.max(0.01, (2 * ((vy * vy) / 2 / FISICA.GRAVEDAD - (destino.y - t.y))) / FISICA.GRAVEDAD)
      );
    const d = Math.hypot(destino.x - t.x, destino.z - t.z);
    const alSaltador = tiros.angulo(t);
    const alDestino = tiros.angulo(destino);
    const estanAlineados = Math.abs(alSaltador - alDestino) * l < 0.75;
    const angulos = estanAlineados
      ? [alDestino, alSaltador, (alSaltador + alDestino) / 2]
      : [alSaltador, alSaltador + 0.5 / l, alSaltador - 0.5 / l];
    for (const ang of angulos) {
      for (const k of [0.78, 0.95, 1.15, 1.4]) {
        tiros.sumar(ang, l, (d * k) / enElAire);
      }
    }
  }
}

/** Al borde de frente, y al hoyo como se vería a través de uno o dos bordes seguidos */
function porBordesPortal(mundo: Mundo, tiros: Tiros) {
  const otroLado = (borde: Paso) => mundo.pasos[borde.pareja];
  for (const borde of mundo.pasos) {
    if (tiros.distancia(borde) > 24 || estaDelLadoDeAfuera(borde, tiros)) {
      continue;
    }

    tiros.hacia(borde, [2, 6, 10, 14]);
    const llega = otroLado(borde);
    const siguientes = mundo.pasos.filter(q => q !== llega && Math.hypot(q.x - llega.x, q.z - llega.z) < 20);
    for (const cadena of [[borde], ...siguientes.map(q => [borde, q])]) {
      const ultimo = otroLado(cadena[cadena.length - 1]);
      for (const copa of mundo.hoyos) {
        if (Math.hypot(copa.x - ultimo.x, copa.z - ultimo.z) < 22) {
          tiros.hacia(comoSeVe(copa, cadena, otroLado), [1.6, 4.4, 7]);
        }
      }
    }
  }
}
function estaDelLadoDeAfuera({ x, z, nx, nz }: Paso, tiros: Tiros): boolean {
  const { desde } = tiros;
  return (desde.x - x) * nx + (desde.z - z) * nz > 0;
}
/** Dónde parece estar un punto mirando a través de esos bordes */
function comoSeVe({ x, z }: Punto, cadena: Paso[], otroLado: (borde: Paso) => Paso): Punto {
  let p: Punto = { x, z };
  for (const borde of [...cadena].reverse()) {
    const o = otroLado(borde);
    const dx = p.x - o.x;
    const dz = p.z - o.z;
    p = cruzar(o, borde, dx * o.tx + dz * o.tz, dx * o.nx + dz * o.nz);
  }

  return p;
}
