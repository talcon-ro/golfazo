/* Un hoyo listo para jugar: qué guarda y qué forma tiene cada pieza */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';

export interface Pared {
  /** tira continua: puntos internos (sobre el borde del piso) y externos */
  adentroX: number[];
  adentroZ: number[];
  afueraX: number[];
  afueraZ: number[];
  alturas: number[];
  cerrada: boolean;
  /** color propio de cada tramo */
  colores: (string | undefined)[];
}
export interface Costado {
  a: V3;
  b: V3;
  alto: number;
  color?: string;
  /** ya lo tapa una pared */ pared: boolean;
  /** lleva a otra isla: no es un hueco */ paso?: true;
}
export interface Caja {
  x: number;
  z: number;
  y: number;
  ancho: number;
  largo: number;
  alto: number;
  giro: number;
  muro: boolean;
  esquinas: [number, number][];
  aspecto: number;
}
/** El saltador no tiene dirección: vy es su único impulso. destino: adónde conviene ir, solo para el mapa de los bots */
export interface Trampolin {
  x: number;
  y: number;
  z: number;
  destino: V3;
  arco: number;
  impulso: number;
}
export interface Ventilador {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  fuerza: number;
}
export interface Aspa {
  x: number;
  y: number;
  z: number;
  brazos: number;
  largo: number;
  velocidad: number;
  fase: number;
}
/** Medio paso: un borde de isla. a → b es el borde, (nx, nz) mira para afuera y (tx, tz) lo recorre; par = el índice del otro borde */
export interface Paso {
  a: V3;
  b: V3;
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  tx: number;
  tz: number;
  largo: number;
  sube: number;
  pareja: number;
  color: number;
}
export interface Portal {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  pareja: number;
  color: number;
}
/** ys: altura del piso debajo, en una malla de LI × AI cuadros (de atrás para adelante, y de un costado al otro). Así se acuesta sobre una rampa, una loma o un quiebre, esté girado como esté */
export interface Impulso {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  alturas: number[];
}
export interface Movil {
  x: number;
  y: number;
  z: number;
  ancho: number;
  largo: number;
  alto: number;
  giro: number;
  recorridoX: number;
  recorridoZ: number;
  ritmo: number;
  fase: number;
  aspecto: number;
}
export interface Nav {
  x0: number;
  z0: number;
  columnas: number;
  filas: number;
  lado: number;
  distancias: Float64Array;
}
/** suma: golpes de más por embocar ahí */
export interface Copa extends V3 {
  suma: number;
}
export interface Mundo {
  datos: DatosHoyo;
  par: number;
  salida: V3;
  /** la que menos suma va primera: esa lleva la bandera */ hoyos: Copa[];
  /** triángulos físicos: 9 números cada uno */
  triangulos: Float64Array;
  materiales: Uint8Array;
  cuantosTriangulos: number;
  /** triángulos de piso, para dibujo, y de qué piso sale cada uno */
  piso: number[];
  pisoDeCadaUno: number[];
  /** pisos congelados */
  helados: V3[][];
  /** contornos de cada piso, en el mundo */
  contornos: V3[][];
  costados: Costado[];
  paredes: Pared[];
  cajas: Caja[];
  bumpers: V3[];
  trampolines: Trampolin[];
  ventiladores: Ventilador[];
  aspas: Aspa[];
  portales: Portal[];
  pasos: Paso[];
  impulsos: Impulso[];
  moviles: Movil[];
  bloques: V3[];
  enlaces: [V3, V3][];
  /** cada cuántos segundos se repite la posición de todo lo que se mueve */
  ciclo: number;
  caja: { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number };
  /** triángulos cerca de cada celda, para una pelota normal. Las de una XL se arman recién cuando hace falta: ver celdasDe */
  celdas: Int32Array[];
  celdasDeXL?: Int32Array[];
  celdasX: number;
  celdasZ: number;
  columnas: number;
  filas: number;
  readonly nav: Nav;
}
