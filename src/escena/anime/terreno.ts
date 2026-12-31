/* La forma del valle: por dónde pasa el río, por dónde el camino, dónde hay bosque y qué altura tiene el suelo.
   Son solo cuentas; lo dibuja valle.ts. Los lugares se cuentan desde el centro de la cancha */
import { clamp, mezcla, suave } from '../../comun/numeros';

/** Lo que mide el valle, en metros */
export const VALLE = {
  /** hasta dónde llega el suelo */
  borde: 430,
  /** desde el borde de la cancha: dónde empiezan a subir las lomas, y dónde llegan a lo más alto */
  lomas: 26,
  cimas: 200,
  alto: 46,
  /** cuánto sube la tierra donde hay bosque: de lejos, son las copas */
  copas: 5
};

/** Azar que siempre da lo mismo en el mismo lugar */
const suerte = (x: number, z: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Un relieve suave, de 0 a 1 */
function ondas(x: number, z: number): number {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [u, v] = [suave(x - i), suave(z - j)];
  const abajo = mezcla(suerte(i, j), suerte(i + 1, j), u);
  const arriba = mezcla(suerte(i, j + 1), suerte(i + 1, j + 1), u);
  return mezcla(abajo, arriba, v);
}

const entreMedio = (valor: number, desde: number, hasta: number) =>
  suave(clamp((valor - desde) / (hasta - desde), 0, 1));

export class Terreno {
  /** hacia dónde corre el río */
  private rumbo: number;
  private corrida: number;

  /** radio: el de la cancha */
  constructor(
    private radio: number,
    semilla: number
  ) {
    this.rumbo = 0.5 + suerte(semilla, 3) * 0.7;
    this.corrida = suerte(semilla, 8) * 90;
  }

  /** Distancia a la orilla del río: negativa, adentro del agua */
  rio(x: number, z: number): number {
    const [a, b] = this.enElRumbo(x, z, this.rumbo);
    const curva = Math.sin((a + this.corrida) / 46) * 13 + Math.sin((a + this.corrida) / 19) * 4;
    const ancho = 8 + 4 * Math.sin(a / 37 + 1);
    return Math.abs(b - curva) - ancho;
  }

  /** Distancia al borde del camino: negativa, sobre la tierra */
  camino(x: number, z: number): number {
    const [a, b] = this.enElRumbo(x, z, this.rumbo + 1.25);
    const curva = Math.sin((a - this.corrida) / 33) * 11 + Math.sin(a / 15) * 3;
    return Math.abs(b - curva + this.radio * 0.35) - 1.9;
  }

  /** Cuánto bosque hay, de 0 a 1 */
  bosque(x: number, z: number): number {
    const lejos = Math.hypot(x, z);
    const manchas = ondas(x / 34 + 5, z / 34 + 9) * 0.7 + ondas(x / 13, z / 13) * 0.3;
    const lomas = entreMedio(lejos, this.radio * 0.8, this.radio + VALLE.cimas) * 0.32;
    const despejado = entreMedio(Math.min(this.rio(x, z), this.camino(x, z)), 1.5, 9);
    return clamp((manchas + lomas - 0.42) * 2.6, 0, 1) * despejado;
  }

  /** La altura de la tierra, sin contar los árboles */
  suelo(x: number, z: number): number {
    const lejos = Math.hypot(x, z) - this.radio;
    const rio = this.rio(x, z);
    if (rio < 0) {
      return -0.5;
    }

    const sube = entreMedio(lejos, VALLE.lomas, VALLE.cimas) * entreMedio(rio, 4, 90);
    const loma = ondas(x / 78 + 2, z / 78) * 0.72 + ondas(x / 31, z / 31 + 4) * 0.28;
    return sube * VALLE.alto * (0.25 + loma) + ondas(x / 15, z / 15) * 1.1 * entreMedio(rio, 0, 12);
  }

  /** La altura de lo que se dibuja: donde el bosque es tupido, la de las copas */
  relieve(x: number, z: number, tupido: number): number {
    const copas = entreMedio(tupido, 0.45, 0.7) * VALLE.copas;
    return this.suelo(x, z) + copas * (0.6 + 0.6 * suerte(Math.round(x), Math.round(z)));
  }

  /** El mismo punto, contado a lo largo y a lo ancho de una dirección */
  private enElRumbo(x: number, z: number, rumbo: number): [number, number] {
    const [c, s] = [Math.cos(rumbo), Math.sin(rumbo)];
    return [x * c + z * s, z * c - x * s];
  }
}
