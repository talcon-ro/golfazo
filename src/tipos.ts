/** Tipos compartidos. Los datos de canchas usan (x, v): x a la derecha, v "hacia adelante".
 *  Al compilar, v se convierte en -z del mundo 3D. */

import type { Tema } from './escena/temas';

export interface V3 {
  x: number;
  y: number;
  z: number;
}
export interface Piso {
  /** Contorno: x, v, x, v… */
  p: number[];
  /** Altura de cada vértice */
  h: number[];
  /** Color propio del piso y de su pared, y si está congelado */
  c?: string;
  w?: string;
  f?: boolean;
}
export interface DatosHoyo {
  /** dibujo del piso en un mundo de vidrio (0–5, ver escena/vidrio.ts); si falta, según el número de hoyo */ suelo?: number;
  nombre: string;
  par: number;
  salida: [number, number];
  hoyos: [number, number][];
  /** Golpes que suma embocar en cada copa, en el mismo orden que hoyos. Si falta, ninguna suma */
  suma?: number[];
  pisos: Piso[];
  /** Segmentos [x0, v0, x1, v1] donde el borde queda sin pared */
  abiertos?: [number, number, number, number][];
  /** Paredes interiores [x0, v0, x1, v1] */
  muros?: [number, number, number, number][];
  /** Obstáculos macizos [x, v, ancho, largo, alto, giro°, aspecto (ver ASPECTOS; 0 = liso, -1 = no se ve: lo dibuja un adorno)] */
  cajas?: [number, number, number, number, number, number, number?][];
  bumpers?: [number, number][];
  /** Saltadores [x, v, xDestino, vDestino, altura del salto]. El destino solo orienta a los bots: la pelota sale para donde venía */
  trampolines?: [number, number, number, number, number][];
  /** Ventiladores [x, v, dirección°, largo, ancho, fuerza] */
  ventiladores?: [number, number, number, number, number, number][];
  /** Aspas giratorias [x, v, brazos, largo, período en s (signo = sentido), fase 0..1] */
  aspas?: [number, number, number, number, number, number][];
  /** Portales [x, v, salida°, x2, v2, salida2°] */
  portales?: [number, number, number, number, number, number][];
  /** Bordes de isla pintados de un color, de a pares: la pelota que cruza uno para afuera entra por el otro, a la misma altura del borde y con la misma velocidad.
   *  [x0, v0, x1, v1 (un borde), x0, v0, x1, v1 (el otro), color (ver COLOR_PORTAL)] */
  pasos?: [number, number, number, number, number, number, number, number, number?][];
  /** Aceleradores ">>" [x, v, dirección°, largo, ancho] */
  impulsos?: [number, number, number, number, number][];
  /** Bloques que se deslizan [x, v, ancho, largo, alto, giro°, recorrido x, recorrido v, período, fase 0..1, aspecto] */
  moviles?: [number, number, number, number, number, number, number, number, number, number, number?][];
  /** Bloques sorpresa "?" */
  bloques?: [number, number][];
  /** Saltos sin trampolín, para que los bots sepan que se puede pasar: [x0, v0, x1, v1] */
  enlaces?: [number, number, number, number][];
  /** Poderes puestos en el mapa para siempre: todo el piso helado, paredes pegajosas, agujeros negros y tornados [x, v], vientos [dirección°, fuerza] */
  hielo?: boolean;
  moco?: boolean;
  negros?: [number, number][];
  tornados?: [number, number][];
  vientos?: [number, number][];
  /** Qué poderes pueden salir de los cubos "?" del hoyo, y de cada cubo en particular. Si falta, todos */
  poderes?: string[];
  deCubo?: (string[] | null)[];
  /** Segundos para terminarlo. Si falta, depende del par; -1 = sin límite */
  reloj?: number;

  /* ---- solo para la vista: no cambian el juego ---- */
  /** Torres de fondo [x, v, ancho, largo, altura de la tapa, giro°, color (0 a 2 = fondos de la cancha, 3 = pasto, 4 = vereda, 5 = paredes)] */
  torres?: [number, number, number, number, number, number, number, string?][];
  /** Pilares con público [x, v, altura de la tapa] */
  gradas?: [number, number, number][];
  /** Adornos [qué es, x, v, altura, giro°, tamaño, variante de color] */
  adornos?: Adorno[];
  /** Borrador del creador: todavía no tiene salida (s) u hoyo (h), y no se dibujan */
  falta?: string;
  /** Colores propios del hoyo; lo que falta sale de la cancha */
  colores?: { piso?: string; pared?: string; obst?: string };
}
export type Adorno = [string, number, number, number, number, number, number];
export interface DatosCancha {
  id: string;
  nombre: string;
  lema: string;
  hoyos: DatosHoyo[];
  /** va aparte, con las canchas especiales */ especial?: boolean;
  /** a medio hacer: solo se ve con ?obras en la dirección, o con OBRAS=1 en las pruebas */ enObra?: boolean;
  /** aspecto propio: si falta, es el de TEMAS[id] */ tema?: Tema;
  clima?: Ambientacion;
  /** imagen de la tarjeta; si falta, canchas/<id>.jpg; vacía, una bandera */ foto?: string;
  /** si salió del creador, su ambiente tal cual: para poder copiarla */ amb?: object;
}
/** La hora y el clima de un mapa o del menú. 'dia' es siempre el aspecto normal de la cancha */
export type Hora = 'dia' | 'noche' | 'tarde' | 'nublado';
/** Por dónde va pasando el día durante una partida */
export type Momento = 'amanecer' | 'dia' | 'tarde' | 'noche';
/** Lo que rodea a la cancha. torres y gente: cuánto hay de cada cosa (1 = lo normal, 0 = nada). sucesos: lo que puede pasar en el cielo, cada tantos segundos */
export interface Ambientacion {
  hora: Hora;
  torres: number;
  gente: number;
  bicho: boolean;
  musica: number;
  sucesos: string[];
  cada: number;
  /** separa los hoyos contando también sus torres y adornos, para que ninguno tape a otro */ aire?: boolean;
}
/** Modificadores de un tiro */
export interface Mods {
  ghost?: boolean;
  magnet?: boolean;
  chip?: boolean;
  sticky?: boolean;
  zany?: boolean;
}
export interface Bola {
  p: V3;
  v: V3;
  /** velocidad angular (rad/s) */
  w: V3;
  /** radio: cambia con Super Size y Fun Size */
  r: number;
  /** segundos desde el golpe */
  t: number;
  enPiso: boolean;
  /** portal de salida que queda inactivo hasta alejarse */
  portal: number;
  saltosPortal: number;
  empujes: number;
  /** acelerador que está pisando */
  pad: number;
  /** seno de la pendiente que pisa (0 = plano) y saltos seguidos sin salir del saltador */
  inc: number;
  botes: number;
  /** tocó una pared u obstáculo desde el último control de progreso */
  toca: boolean;
  /** control de progreso para detectar pelotas trabadas */
  refX: number;
  refZ: number;
  refT: number;
  espera: number;
  mods: Mods;
  /** jugador dueño (-1 = prueba) */
  de: number;
}
export type Evento =
  | { tipo: 'rebote'; p: V3; fuerza: number }
  | { tipo: 'bumper'; p: V3; i: number }
  | { tipo: 'puesto'; p: V3; id: number }
  | { tipo: 'trampolin'; p: V3; i: number }
  | { tipo: 'impulso'; p: V3; i: number }
  | { tipo: 'aspa'; p: V3; fuerza: number }
  | { tipo: 'portal'; de: number; a: number }
  /** cruzó el borde de afuera en p y entró por el otro en q */
  | { tipo: 'paso'; de: number; a: number; p: V3; q: V3 }
  | { tipo: 'tornado'; p: V3 }
  | { tipo: 'pique'; p: V3; fuerza: number }
  | { tipo: 'pegote'; p: V3; pared: boolean }
  | { tipo: 'labio'; p: V3 };
export type Resultado = 'rueda' | 'quieta' | 'hoyo' | 'caida';
