/** Tipos compartidos. Los datos de canchas usan (x, v): x a la derecha, v "hacia adelante".
 *  Al compilar, v se convierte en -z del mundo 3D. */

export interface Piso {
  /** Contorno: x, v, x, v… */
  p: number[];
  /** Altura de cada vértice */
  h: number[];
}

export interface DatosHoyo {
  nombre: string;
  par: number;
  salida: [number, number];
  /** Uno o más hoyos (rutas bifurcadas) */
  hoyos: [number, number][];
  pisos: Piso[];
  /** Zonas [x0, v0, x1, v1] donde el borde queda sin pared */
  abiertos?: [number, number, number, number][];
  /** Paredes interiores [x0, v0, x1, v1] */
  muros?: [number, number, number, number][];
  /** Obstáculos macizos [x, v, ancho, largo, alto, giro°] */
  cajas?: [number, number, number, number, number, number][];
  bumpers?: [number, number][];
  /** Trampolines [x, v, xDestino, vDestino, altura extra del arco] */
  trampolines?: [number, number, number, number, number][];
  /** Ventiladores [x, v, dirección°, largo, ancho, fuerza] */
  ventiladores?: [number, number, number, number, number, number][];
  /** Aspas giratorias [x, v, brazos, largo, período en s (signo = sentido), fase 0..1] */
  aspas?: [number, number, number, number, number, number][];
  /** Portales [x, v, salida°, x2, v2, salida2°] */
  portales?: [number, number, number, number, number, number][];
  /** Bloques sorpresa "?" */
  bloques?: [number, number][];
}

export interface DatosCancha {
  id: IdCancha;
  nombre: string;
  lema: string;
  hoyos: DatosHoyo[];
}
export type IdCancha = 'pradera' | 'rebote' | 'salto' | 'ventolera' | 'molinete' | 'puertas';

export interface V3 { x: number; y: number; z: number }

/** Modificadores de un tiro */
export interface Mods {
  fantasma?: boolean;
  iman?: boolean;
  chicle?: boolean;
}

export interface Bola {
  p: V3; v: V3;
  /** segundos desde el golpe */
  t: number;
  enPiso: boolean;
  /** portal de salida que queda inactivo hasta alejarse */
  portal: number;
  saltosPortal: number;
  empujes: number;
  /** control de progreso para detectar pelotas trabadas */
  refX: number; refZ: number; refT: number;
  espera: number;
  mods: Mods;
}

export type Evento =
  | { tipo: 'rebote'; p: V3; fuerza: number }
  | { tipo: 'bumper'; p: V3; i: number }
  | { tipo: 'trampolin'; p: V3; i: number }
  | { tipo: 'aspa'; p: V3; fuerza: number }
  | { tipo: 'portal'; de: number; a: number }
  | { tipo: 'pique'; p: V3; fuerza: number }
  | { tipo: 'moco'; p: V3 }
  | { tipo: 'labio'; p: V3 };

export type Resultado = 'rueda' | 'quieta' | 'hoyo' | 'caida';
