/* Un hoyo listo para jugar: qué guarda y qué forma tiene cada pieza.

   En todas: x crece a la derecha, y para arriba y z para atrás, en metros. (dx, dz) es hacia dónde apunta, con largo 1.
   Los giros y las fases van en radianes */

import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';

/** Una tira continua de pared: dos líneas de puntos, la de adentro (sobre el borde del piso) y la de afuera */
export interface Pared {
  adentroX: number[];
  adentroZ: number[];
  afueraX: number[];
  afueraZ: number[];
  /** altura del piso en cada punto */
  alturas: number[];
  /** da toda la vuelta: del último punto sigue el primero */
  cerrada: boolean;
  /** color propio de cada tramo (sin color, el de la cancha) */
  colores: (string | undefined)[];
  /** si cada tramo rodea un piso que no se ve: ahí no hay torre debajo, y la pared flota */
  flota: boolean[];
}
/** El costado de un piso, de a hasta b */
export interface Costado {
  a: V3;
  b: V3;
  /** cuánto baja: 40 si da al vacío */
  alto: number;
  color?: string;
  /** ya lo tapa una pared */
  pared: boolean;
  /** lleva a otra isla: no es un hueco */
  paso?: true;
  /** no se dibuja: es de un piso que no se ve, o da a uno falso (ahí se dibuja su linde) */
  fantasma?: true;
}
/** Donde un piso común termina y sigue uno que no se ve. No cambia el juego: es para dibujar la torre también de ese lado */
export interface Linde {
  a: V3;
  b: V3;
  color?: string;
}
/** Un bloque quieto o un pedazo de muro */
export interface Caja {
  x: number;
  y: number;
  z: number;
  ancho: number;
  largo: number;
  alto: number;
  giro: number;
  /** es parte de un muro */
  muro: boolean;
  /** sus cuatro puntas en planta */
  esquinas: [number, number][];
  /** qué dibujo le toca: ver escena/adornos/aspectos.ts */
  aspecto: number;
}
/** Un saltador. No tiene dirección: la pelota sigue con el rumbo que traía */
export interface Trampolin {
  x: number;
  y: number;
  z: number;
  /** adónde conviene ir. Solo lo miran los bots */
  destino: V3;
  /** hasta qué altura sube la pelota */
  arco: number;
  /** velocidad para arriba que le da */
  impulso: number;
}
/** Un ventilador y el chorro de aire que tira */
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
/** Un molino acostado: brazos que giran alrededor de un eje */
export interface Aspa {
  x: number;
  y: number;
  z: number;
  brazos: number;
  largo: number;
  /** radianes por segundo. Negativa: gira al revés */
  velocidad: number;
  fase: number;
}
/** Un borde pintado de una isla: la pelota que lo cruza aparece por su pareja */
export interface Paso {
  /** el borde va de a hasta b, y (x, y, z) es su punto medio */
  a: V3;
  b: V3;
  x: number;
  y: number;
  z: number;
  /** para afuera de la isla */
  nx: number;
  nz: number;
  /** a lo largo del borde */
  tx: number;
  tz: number;
  largo: number;
  /** metros que sube por cada metro a lo largo */
  sube: number;
  /** número del otro borde en Mundo.pasos */
  pareja: number;
  color: number;
}
export interface Portal {
  x: number;
  y: number;
  z: number;
  /** hacia dónde sale la pelota */
  dx: number;
  dz: number;
  /** número del otro portal en Mundo.portales */
  pareja: number;
  color: number;
}
/** Un acelerador */
export interface Impulso {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
  largo: number;
  ancho: number;
  /** altura del piso debajo, punto por punto (ver impulsos.ts). Así se acuesta sobre una rampa, una loma o un quiebre,
      esté girado como esté */
  alturas: number[];
}
/** Un bloque que va y viene */
export interface Movil {
  /** el medio del recorrido */
  x: number;
  y: number;
  z: number;
  ancho: number;
  largo: number;
  alto: number;
  giro: number;
  /** cuánto se aleja del medio */
  recorridoX: number;
  recorridoZ: number;
  /** radianes por segundo */
  ritmo: number;
  fase: number;
  /** qué dibujo le toca */
  aspecto: number;
}
/** Metros de juego hasta el hoyo desde cada celda de una cuadrícula: ver navegar.ts */
export interface Nav {
  x0: number;
  z0: number;
  columnas: number;
  filas: number;
  /** metros de cada celda */
  lado: number;
  /** fila por fila. Infinity: desde ahí no se llega */
  distancias: Float64Array;
}
/** suma: golpes de más por embocar ahí */
export interface Copa extends V3 {
  suma: number;
}
/** El hoyo entero. Lo arma compilar() y después no cambia: lo que cambia mientras se juega está en el Entorno
    (fisica/entorno.ts) */
export interface Mundo {
  /** de dónde salió: lo que está escrito en canchas/ o lo que se hizo en el creador */
  datos: DatosHoyo;
  par: number;
  salida: V3;
  /** la que menos suma va primera: esa lleva la bandera */
  hoyos: Copa[];

  /** triángulos con los que choca la pelota: 9 números cada uno, x y z de cada punta */
  triangulos: Float64Array;
  /** de qué es cada triángulo: ver Mat en malla.ts */
  materiales: Uint8Array;
  cuantosTriangulos: number;
  /** solo los del piso, para dibujarlos y buscar alturas, y de qué piso de `datos` sale cada uno */
  piso: number[];
  pisoDeCadaUno: number[];
  /** contorno de cada piso, de los que están congelados y de los que no se ven */
  contornos: V3[][];
  helados: V3[][];
  noSeVen: V3[][];
  /** triángulos de los pisos falsos, para mostrarlos mientras se edita */
  falsos: number[];
  costados: Costado[];
  lindes: Linde[];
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
  /** cajas "?" */
  bloques: V3[];
  /** saltos posibles de un piso a otro, para los bots: de dónde a dónde */
  enlaces: [V3, V3][];
  /** cada cuántos segundos se repite la posición de todo lo que se mueve */
  ciclo: number;

  /** la caja que encierra todos los pisos */
  caja: { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number };
  /** qué triángulos hay cerca de cada celda de 1 × 1, para una pelota normal: así no se prueban todos. Las de una XL se
      arman recién cuando hace falta (ver celdasDe en malla.ts) */
  celdas: Int32Array[];
  celdasDeXL?: Int32Array[];
  /** dónde empieza la cuadrícula de celdas y cuántas tiene */
  celdasX: number;
  celdasZ: number;
  columnas: number;
  filas: number;
  /** distancias al hoyo. Se calcula la primera vez que alguien la pide */
  readonly nav: Nav;
}
