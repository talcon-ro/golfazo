/* Las fichas del creador: qué piezas ofrece, en qué cajón y con qué medidas arrancan */

import { ADORNOS } from '../escena/adornos/adornos';
import { ASPECTOS } from '../escena/adornos/aspectos';
import { GRUPOS, type Grupo } from '../escena/adornos/tipos';
import { ICONO } from '../interfaz/iconos';
import type { Pieza, Tipo } from '../mapas/tipos';
import { E } from './iconos';
import orden from './piezas.json';

/* Todo lo que se puede poner en un mapa. Cada ficha es una pieza con sus medidas de arranque; el dibujo sale de piezas.webp, y piezas.json dice en qué lugar de esa imagen está cada una (los dos se rehacen con npm run dibujar:fichas) */
/** Una pieza tal como se ofrece: su nombre y las medidas con que arranca */
export interface Ficha {
  id: string;
  nombre: string;
  tipo: Tipo;
  medidas: Partial<Pieza>;
}
/** Un grupo de fichas */
export interface Cajon {
  id: string;
  nombre: string;
  icono: string;
  l: Ficha[];
}
const f = (id: string, n: string, tipo: Tipo, p: Partial<Pieza> = {}): Ficha => ({
  id,
  nombre: n,
  tipo,
  medidas: p
});
const adornos = (Object.keys(GRUPOS) as Grupo[]).flatMap(g =>
  Object.entries(ADORNOS)
    .filter(([, d]) => d.grupo === g)
    .map(([k, d]) =>
      f('a-' + k, d.nombre, 'adorno', {
        q: k,
        s: 1,
        c: 0,
        ...(d.plano || d.anima === 'vapor' || d.anima === 'flota' ? {} : { r: d.radio })
      })
    )
);
/** Los cajones, en el orden en que se ven. Para ofrecer una pieza nueva se agrega acá su ficha */
export const CAJONES: Cajon[] = [
  {
    id: 'camino',
    nombre: 'Camino',
    icono: E.camino,
    l: [
      f('recto', 'Recto', 'recto', { an: 4.4, la: 8 }),
      f('curva-d', 'Curva', 'curva', { an: 4.4, r: 5, gr: 90, g: -45 }),
      f('curva-i', 'Curva', 'curva', { an: 4.4, r: 5, gr: -90, g: 45 }),
      f('sube', 'Rampa que sube', 'recto', { an: 4.4, la: 5, su: 1.2 }),
      f('baja', 'Rampa que baja', 'recto', { an: 4.4, la: 5, su: -1.2 }),
      f('disco', 'Redondo', 'disco', { r: 5, n: 20 }),
      f('sala', 'Sala', 'recto', { an: 10, la: 10 }),
      f('viborea', 'Viboreo', 'trazo', { an: 4.4, pts: [0, -8, 0, 2.6, -3.5, 0, -2.6, 3.5, 0, 0, 8, 0] }),
      f('esquina-d', 'Esquina', 'esquina', { an: 4.4, la: 4.4, co: 2, lado: 1 }),
      f('esquina-i', 'Esquina', 'esquina', { an: 4.4, la: 4.4, co: 2, lado: -1 }),
      f('anillo', 'Anillo', 'anillo', { r: 8, ri: 3.6, n: 28, gr: 360 }),
      f('escalera', 'Escalones', 'escalera', { an: 4.4, la: 5, su: -1.8, n: 4 }),
      f('angosto', 'Puente angosto', 'recto', { an: 1.6, la: 7 }),
      f('soga', 'Cuerda floja', 'recto', { an: 1.2, la: 7, ab: ['d', 'i'], col: '#8a6d4c' }),
      f('fantasma', 'Piso fantasma', 'recto', { an: 4.4, la: 8, ab: ['d', 'i'], fan: true }),
      f('falso', 'Piso falso', 'recto', { an: 4.4, la: 8, ab: ['d', 'i'], fal: true }),
      f('loma', 'Loma', 'trazo', { an: 4.4, pts: [0, -5, 0, 0, -2.5, 0.3, 0, 0, 1.1, 0, 2.5, 0.3, 0, 5, 0] }),
      f('sinborde', 'Sin paredes', 'recto', { an: 4.4, la: 8, ab: ['d', 'i'] }),
      f('hexagono', 'Hexágono', 'disco', { r: 5, n: 6 }),
      f('triangulo', 'Triángulo', 'forma', { pts: [-5, -4, 0, 5, -4, 0, 0, 5, 0] }),
      f('forma', 'Forma libre', 'forma', { pts: [-5, -4, 0, 3, -4, 0, 5, 1, 0, 1, 5, 0, -4, 3, 0] })
    ]
  },
  {
    id: 'juego',
    nombre: 'Juego',
    icono: ICONO.bandera,
    l: [
      f('salida', 'Salida', 'salida'),
      f('hoyo', 'Hoyo', 'hoyo'),
      f('hoyo-1', 'Copa +1', 'hoyo', { mas: 1 }),
      f('hoyo-2', 'Copa +2', 'hoyo', { mas: 2 }),
      f('cubo', 'Caja de poderes', 'cubo'),
      f('salto', 'Trampolín', 'salto', { al: 1.8 }),
      f('impulso', 'Acelerador', 'impulso', { la: 2.2, an: 1.8 }),
      f('portal', 'Portales', 'portal'),
      f('paso', 'Bordes portal', 'paso', { la: 3 }),
      f('ventilador', 'Ventilador', 'ventilador', { la: 8, an: 2.2, fz: 7 }),
      f('aspa', 'Molino', 'aspa', { n: 3, la: 2, per: 6 }),
      f('aspa2', 'Barra que gira', 'aspa', { n: 2, la: 2, per: -5 }),
      f('movil', 'Bloque que va y viene', 'movil', { an: 1.4, la: 1.2, al: 0.8, rx: 1.4, per: 4 }),
      f('bumper', 'Bumper', 'bumper')
    ]
  },
  {
    id: 'obst',
    nombre: 'Obstáculos',
    icono: E.obstaculo,
    l: [
      f('muro', 'Pared', 'muro', { la: 3 }),
      f('muro-l', 'Codo', 'muro', { la: 5, as: 3 }),
      f('muro-t', 'Pared en T', 'muro', { la: 5, as: 2 }),
      f('muro-y', 'Pared en Y', 'muro', { la: 5, as: 1 }),
      f('muro-x', 'Cruz', 'muro', { la: 5, as: 4 }),
      f('caja', 'Bloque', 'caja', { an: 1.2, la: 1.2, al: 0.8 }),
      f('columna', 'Columna', 'caja', { an: 0.9, la: 0.9, al: 2.4 }),
      ...ASPECTOS.flatMap((a, i) =>
        i ? [f('c-' + i, a.nombre, 'caja', { an: a.medida[0], la: a.medida[2], al: a.medida[1], as: i })] : []
      )
    ]
  },
  {
    id: 'poder',
    nombre: 'Poderes',
    icono: E.poder,
    l: [
      f('negro', 'Agujero negro', 'negro'),
      f('tornado', 'Tornado', 'tornado'),
      f('viento', 'Viento', 'viento', { fz: 6 })
    ]
  },
  {
    id: 'adorno',
    nombre: 'Decorado',
    icono: E.adorno,
    l: [
      f('torre', 'Torre', 'torre', { an: 6, la: 6, c: 0 }),
      f('pasto', 'Pasto', 'torre', { an: 8, la: 8, c: 3 }),
      f('gente', 'Público', 'gente'),
      ...adornos
    ]
  }
];
/** Todas las fichas, de corrido */
export const FICHAS = CAJONES.flatMap(cajon => cajon.l);
/** Los dibujos de las fichas vienen todos en una imagen: cuántos por fila, cuántos píxeles mide cada uno y en qué
    orden están */
export const COLS = 12;
export const LADO = 112;
export const ORDEN: string[] = orden;
/** Pedazo de la imagen que le toca a cada ficha. Manda el orden con que se dibujó la imagen: sumar una pieza no corre a las demás */
export const dibujo = (id: string) => {
  const i = ORDEN.indexOf(id);
  const filas = Math.ceil(ORDEN.length / COLS);
  if (i < 0) {
    return 'background-image:none';
  }

  return `background-position:${((i % COLS) / (COLS - 1)) * 100}% ${filas > 1 ? (((i / COLS) | 0) / (filas - 1)) * 100 : 0}%;background-size:${COLS * 100}% ${filas * 100}%`;
};
/** Cómo se llama cada tipo de pieza en el panel */
export const NOMBRES: Record<Tipo, string> = {
  recto: 'Recto',
  curva: 'Curva',
  esquina: 'Esquina',
  disco: 'Redondo',
  anillo: 'Anillo',
  escalera: 'Escalones',
  forma: 'Forma libre',
  trazo: 'Camino dibujado',
  salida: 'Salida',
  hoyo: 'Hoyo',
  muro: 'Pared',
  caja: 'Bloque',
  bumper: 'Bumper',
  salto: 'Trampolín',
  ventilador: 'Ventilador',
  aspa: 'Molino',
  portal: 'Portal',
  paso: 'Borde portal',
  impulso: 'Acelerador',
  movil: 'Bloque móvil',
  cubo: 'Caja de poderes',
  negro: 'Agujero negro',
  tornado: 'Tornado',
  viento: 'Viento',
  torre: 'Torre',
  adorno: 'Adorno',
  gente: 'Público'
};
/** Cómo se llama una pieza puesta. Un adorno, por lo que es */
export const nombreDe = (pieza: Pieza) => {
  if (pieza.t === 'adorno') {
    return ADORNOS[pieza.q ?? '']?.nombre ?? 'Adorno';
  }

  if (pieza.t === 'caja' && pieza.as) {
    return ASPECTOS[pieza.as]?.nombre ?? 'Bloque';
  }

  if (pieza.t === 'muro' && pieza.as) {
    return ['', 'Pared en Y', 'Pared en T', 'Codo', 'Cruz'][pieza.as] ?? 'Pared';
  }

  if (pieza.t === 'hoyo' && pieza.mas) {
    return `Copa +${pieza.mas}`;
  }

  return NOMBRES[pieza.t];
};
