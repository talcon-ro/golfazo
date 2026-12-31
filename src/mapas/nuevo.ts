/* Mapas, hoyos y ambientes en blanco */

import { CANCHAS } from '../canchas/indice';
import type { Ambiente, HoyoMapa, Mapa } from './tipos';

/* ---------- mapas nuevos ---------- */
export const nuevoId = () =>
  Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[(Math.random() * 32) | 0]).join('');
export const ambienteNuevo = (tema = 'plaza'): Ambiente => ({
  tema,
  col: {},
  hora: 'dia',
  luz: 1,
  torres: 1,
  gente: 1,
  bicho: true,
  musica: Math.max(
    0,
    CANCHAS.findIndex(cancha => cancha.id === tema)
  ),
  sucesos: [],
  cada: 40
});
/** Un hoyo ya jugable, para no empezar nunca con la pantalla vacía */
export const hoyoNuevo = (nombre = ''): HoyoMapa => ({
  nombre,
  par: 0,
  piezas: [
    { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, la: 12 },
    { i: 2, t: 'salida', x: 0, v: -4.4, h: 0, g: 0 },
    { i: 3, t: 'hoyo', x: 0, v: 4, h: 0, g: 0 }
  ]
});
export const mapaNuevo = (nombre: string, autor = ''): Mapa => ({
  id: nuevoId(),
  rev: Date.now(),
  nombre,
  autor,
  lema: '',
  amb: ambienteNuevo(),
  hoyos: [hoyoNuevo('Hoyo 1')],
  creado: Date.now()
});
