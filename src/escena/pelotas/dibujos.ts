/* El dibujo de cada pelota que no es de gajos ni tiene costura curva */
import { aclarar, grano, mezclar, paso, tinta, type Dibujo } from './dibujo';

const NARANJA = tinta('#e8701c');
const GOMA = tinta('#20150f');
export const basquet: Dibujo = (x, y, z) => {
  const curvas = Math.abs(Math.hypot(y * 0.82, x - Math.sign(x) * 1.06) - 0.62);
  const linea = Math.min(Math.abs(y), Math.abs(x), curvas);
  const picado = 0.94 + 0.1 * grano(x, y, z, 38);
  const k = paso(0.024, 0.042, linea);
  const altura = 0.3 + 0.55 * k + 0.15 * picado;
  // los granitos más claros van hundidos: es el picado de la goma
  return mezclar(GOMA, aclarar(NARANJA, picado), k, altura >= 256 / 255 ? 0 : altura);
};

/** La esfera como un dado inflado: en qué cara cae, y dónde de la cara (de -45° a 45°) */
function caraDelDado(x: number, y: number, z: number) {
  const [ax, ay, az] = [Math.abs(x), Math.abs(y), Math.abs(z)];
  const mayor = Math.max(ax, ay, az);
  if (mayor === ax) {
    return { u: Math.atan(y / ax), v: Math.atan(z / ax), corre: x > 0 ? 0 : 1 };
  }

  if (mayor === ay) {
    return { u: Math.atan(z / ay), v: Math.atan(x / ay), corre: y > 0 ? 1 : 2 };
  }

  return { u: Math.atan(x / az), v: Math.atan(y / az), corre: z > 0 ? 2 : 0 };
}

const BANDAS_VOLEY = ['#ffd21f', '#f7f8ff', '#1d4fd8'].map(tinta);
const COSTURA_VOLEY = tinta('#4a5578');
/** Cada cara del dado lleva tres bandas */
export const voley: Dibujo = (x, y, z) => {
  const { u, v, corre } = caraDelDado(x, y, z);
  const borde = Math.PI / 4;
  const enBandas = ((u + borde) / (2 * borde)) * 3;
  const banda = Math.min(2, Math.max(0, enBandas | 0));
  const entreBandas = (Math.min(Math.abs(enBandas - 1), Math.abs(enBandas - 2)) * 2 * borde) / 3;
  const costura = Math.min(borde - Math.abs(v), borde - Math.abs(u), entreBandas);
  const k = paso(0.012, 0.03, costura);
  const color = BANDAS_VOLEY[(banda === 1 ? 1 : banda + corre) % 3];
  return mezclar(COSTURA_VOLEY, color, k, 0.35 + 0.65 * k);
};

/** Negra, con dos puntos amarillos de cada lado */
export const squash: Dibujo = (x, y, z) => {
  const alPunto = Math.min(Math.hypot(x - 0.2, y), Math.hypot(x + 0.2, y));
  if (Math.abs(z) > 0.6 && alPunto < 0.125) {
    return [255, 214, 20, 1];
  }

  const mota = grano(x, y, z, 30) * 8;
  return [38 + mota, 38 + mota, 48 + mota, 0.9];
};

const enEstrella = (x: number, y: number, radio: number) => {
  const punta = Math.PI / 5;
  const angulo = Math.atan2(x, y);
  const enPunta = Math.abs((((angulo % (2 * punta)) + 2 * punta) % (2 * punta)) - punta) / punta;
  return Math.hypot(x, y) < radio * (0.42 + 0.58 * Math.pow(enPunta, 1.6));
};
/** Tres estrellas de un lado y la unión de las dos mitades */
export const pingPong: Dibujo = (x, y, z) => {
  if (z > 0.5 && [-0.3, 0, 0.3].some(corre => enEstrella(x - corre, y, 0.15))) {
    return [28, 52, 150, 1];
  }

  return Math.abs(y) < 0.008 ? [236, 226, 206, 1] : [255, 249, 236, 1];
};

/** Blanca, con una raya roja para alinear */
export const golf: Dibujo = (x, y, z) =>
  Math.abs(z) > 0.55 && Math.abs(y) < 0.035 && Math.abs(x) < 0.45 ? [226, 30, 52, 1] : [250, 250, 253, 1];

const WATERPOLO = { amarillo: tinta('#ffcf14'), azul: tinta('#1766d6'), rosa: tinta('#f0418c') };
const COSTURA_WATERPOLO = tinta('#15233f');
/** Ocho gajos en espiral, con los polos amarillos */
export const waterpolo: Dibujo = (x, y, z) => {
  const { amarillo, azul, rosa } = WATERPOLO;
  const vuelta = (Math.atan2(z, x) / Math.PI) * 4 + 4 + y * 0.9;
  const alBorde = Math.abs((vuelta % 1) - 0.5);
  const gajo = Math.floor(vuelta) % 8;
  const alto = Math.abs(y);
  const enPolo = alto > 0.82;
  const k = enPolo ? paso(0.82, 0.845, alto) : Math.min(paso(0.44, 0.41, alBorde), paso(0.82, 0.795, alto));
  const deColor = gajo % 4 === 0 ? azul : rosa;
  return mezclar(COSTURA_WATERPOLO, enPolo || gajo % 2 ? amarillo : deColor, k, 0.4 + 0.6 * k);
};

const NEGRO = [14, 14, 18] as const;
const REDONDEL = [246, 244, 236] as const;
/** La bola 8: negra lustrada, con el número en un redondel blanco de los dos lados */
export const bola8: Dibujo = (x, y, z) => {
  // del otro lado se da vuelta, para que el 8 no quede espejado
  const u = z > 0 ? x : -x;
  const alCentro = Math.hypot(u, y);
  if (Math.abs(z) < 0.3 || alCentro > 0.6) {
    return [...NEGRO, 1];
  }

  const alAro = (alto: number, radio: number, grosor: number) =>
    Math.abs(Math.hypot(u * 1.08, y - alto) - radio) - grosor;
  const alOcho = Math.min(alAro(0.125, 0.098, 0.043), alAro(-0.115, 0.122, 0.046));
  const conNumero = mezclar(REDONDEL, NEGRO, paso(0.012, -0.012, alOcho));
  return mezclar(conNumero, NEGRO, paso(0.47, 0.495, alCentro));
};

/** Anillos en relieve, en grises: el color lo pone el jugador */
export const fitball: Dibujo = (_x, y) => {
  const alto = Math.abs(y);
  const alAnillo = alto < 0.86 ? Math.abs(((alto * 7) % 1) - 0.5) : 0.5;
  const k = paso(0.1, 0.2, alAnillo);
  const gris = 255 * (alto > 0.965 ? 0.35 : 0.82 + 0.18 * k);
  return [gris, gris, gris, k];
};
