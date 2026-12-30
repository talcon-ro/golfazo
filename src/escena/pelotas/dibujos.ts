/* El dibujo de cada pelota que no es de gajos ni tiene costura curva */
import { aclarar, grano, mezclar, paso, tinta, type Dibujo } from './dibujo';

/** Goma con granitos y ocho gajos: dos líneas que se cruzan y una curva de cada lado */
const deGoma = (colorGoma: string, colorLinea: string): Dibujo => {
  const goma = tinta(colorGoma);
  const color = tinta(colorLinea);
  return (x, y, z, liso) => {
    const curvas = Math.abs(Math.hypot(y * 0.82, x - Math.sign(x) * 1.06) - 0.62);
    const linea = Math.min(Math.abs(y), Math.abs(x), curvas);
    const granito = liso ? 1 : grano(x, y, z, 44);
    const k = paso(0.022, 0.04, linea);
    return mezclar(color, aclarar(goma, 0.96 + 0.05 * granito), k, 0.3 + 0.55 * k + 0.1 * granito);
  };
};
export const basquet = deGoma('#dd7a35', '#2b1c14');
export const waterpolo = deGoma('#f1cd45', '#2a4a86');

const GOMA_NEGRA = tinta('#33363f');
const PUNTO_AMARILLO = tinta('#f2cf3e');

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

const BANDAS_VOLEY = ['#f0c843', '#f5f5f2', '#3564b4'].map(tinta);
const COSTURA_VOLEY = tinta('#59627a');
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

/** Negra, con dos puntos amarillos de cada lado: es la de los que saben */
export const squash: Dibujo = (x, y, z) => {
  const alPunto = Math.min(Math.hypot(x - 0.2, y), Math.hypot(x + 0.2, y));
  const enPunto = Math.abs(z) > 0.6 ? paso(0.145, 0.115, alPunto) : 0;
  return mezclar(GOMA_NEGRA, PUNTO_AMARILLO, enPunto);
};

const enEstrella = (x: number, y: number, radio: number) => {
  const punta = Math.PI / 5;
  const angulo = Math.atan2(x, y);
  const enPunta = Math.abs((((angulo % (2 * punta)) + 2 * punta) % (2 * punta)) - punta) / punta;
  return Math.hypot(x, y) < radio * (0.42 + 0.58 * Math.pow(enPunta, 1.6));
};
const NARANJA_CLARO = tinta('#f0963c');
const UNION = tinta('#cf7726');
/** Naranja, con tres estrellas de cada lado y la unión de las dos mitades */
export const pingPong: Dibujo = (x, y, z) => {
  if (Math.abs(z) > 0.5 && [-0.36, 0, 0.36].some(corre => enEstrella(x - corre, y, 0.19))) {
    return [52, 58, 92, 1];
  }

  return mezclar(UNION, NARANJA_CLARO, paso(0.006, 0.02, Math.abs(y - 0.42)));
};

/** Blanca, con la flecha para alinear de los dos lados */
export const golf: Dibujo = (x, y, z) => {
  const enLinea = Math.abs(y) < 0.03 && Math.abs(x) < 0.42;
  const enPunta = Math.abs(x) > 0.42 && Math.abs(x) < 0.62 && Math.abs(y) < (0.62 - Math.abs(x)) * 0.6;
  return Math.abs(z) > 0.55 && (enLinea || enPunta) ? [196, 62, 72, 1] : [250, 250, 250, 1];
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

/** Las que siguen van en grises: el color lo pone el jugador */

/** Vetas nacaradas que dan la vuelta, como las de gimnasia */
export const nacarada: Dibujo = (x, y, z) => {
  const veta = Math.sin(y * 7 + 1.6 * Math.sin(x * 3.1 + 1) + 1.6 * Math.sin(z * 2.7));
  const gris = 255 * (0.9 + 0.1 * veta);
  return [gris, gris, gris, 1];
};

/** Anillos en relieve, y el tapón en los polos */
export const fitball: Dibujo = (_x, y) => {
  const alto = Math.abs(y);
  const alAnillo = alto < 0.86 ? Math.abs(((alto * 7) % 1) - 0.5) : 0.5;
  const k = paso(0.1, 0.2, alAnillo);
  const gris = 255 * (alto > 0.965 ? 0.35 : 0.82 + 0.18 * k);
  return [gris, gris, gris, k];
};
