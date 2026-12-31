/* Cómo se escribe una cancha. Los datos usan (x, v): x a la derecha, v hacia adelante. Al armar el mundo, v pasa a ser -z */

import type { Tema } from '../configuracion/colores/tema';

/** Un pedazo de piso, plano o inclinado, de cualquier forma sin entradas */
export interface Piso {
  /** contorno: x, v, x, v… */
  p: number[];
  /** altura de cada punta */
  h: number[];
  /** color propio */
  c?: string;
  /** color propio de su pared */
  w?: string;
  /** está congelado */
  f?: boolean;
  /** piso fantasma: la pelota lo pisa como a cualquiera, pero no se ve */
  i?: boolean;
  /** piso falso: a la vista es igual que uno fantasma, pero no hay nada, y la pelota se cae */
  n?: boolean;
}

/** Un hoyo entero. Las listas usan números sueltos, y cada una explica en qué orden van */
export interface DatosHoyo {
  nombre: string;
  par: number;
  /** de dónde sale la pelota [x, v] */
  salida: [number, number];
  /** las copas [x, v]: casi siempre una sola */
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

  /* ---- poderes puestos en el mapa para siempre ---- */
  /** todo el piso helado */
  hielo?: boolean;
  /** todas las paredes pegajosas */
  moco?: boolean;
  /** agujeros negros [x, v] */
  negros?: [number, number][];
  /** [x, v] */
  tornados?: [number, number][];
  /** vientos que soplan en todo el hoyo [dirección°, fuerza] */
  vientos?: [number, number][];

  /** Qué poderes pueden salir de las cajas "?". Si falta, todos */
  poderes?: string[];
  /** Lo mismo para cada caja en particular, en el orden de bloques. null: los del hoyo */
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
  /** Dibujo del piso en un mundo de vidrio (0 a 5, ver escena/vidrio.ts). Si falta, según el número de hoyo */
  suelo?: number;
  /** Colores propios del hoyo; lo que falta sale de la cancha */
  colores?: { piso?: string; pared?: string; obst?: string };
}
/** Un adorno: cuál, dónde y cómo. Los que hay están en escena/adornos */
export type Adorno = [
  cual: string,
  x: number,
  v: number,
  altura: number,
  giro: number,
  tamano: number,
  color: number
];

/** Una cancha entera */
export interface DatosCancha {
  /** nombre corto y fijo: con él se guarda y se busca su foto y sus colores */
  id: string;
  /** el que se ve en el menú */
  nombre: string;
  /** la frase de abajo del nombre */
  lema: string;
  hoyos: DatosHoyo[];
  /** va aparte, con las canchas especiales */
  especial?: boolean;
  /** a medio hacer: solo se ve con ?obras en la dirección, o con OBRAS=1 en las pruebas */
  enObra?: boolean;
  /** aspecto propio. Si falta, es el de TEMAS[id] */
  tema?: Tema;
  /** si falta, el de una cancha cualquiera */
  clima?: Ambientacion;
  /** imagen de la tarjeta. Si falta, canchas/<id>.jpg; vacía, una bandera */
  foto?: string;
  /** si salió del creador, su ambiente tal cual: para poder copiarla */
  amb?: object;
}

/** La hora y el clima de un mapa o del menú. 'dia' es siempre el aspecto normal de la cancha */
export type Hora = 'dia' | 'noche' | 'tarde' | 'nublado';

/** Por dónde va pasando el día durante una partida */
export type Momento = 'amanecer' | 'dia' | 'tarde' | 'noche';

/** Lo que rodea a la cancha */
export interface Ambientacion {
  hora: Hora;
  /** cuántas torres hay de fondo: 1 = lo normal, 0 = ninguna */
  torres: number;
  /** cuánto público hay, en la misma medida */
  gente: number;
  /** si la serpentina gigante anda por el cielo */
  bicho: boolean;
  /** número de tema musical */
  musica: number;
  /** lo que puede pasar en el cielo */
  sucesos: string[];
  /** cada cuántos segundos pasa algo */
  cada: number;
  /** separa los hoyos contando también sus torres y adornos, para que ninguno tape a otro */
  aire?: boolean;
}
