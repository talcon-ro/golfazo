import type { DatosCancha, DatosHoyo, Piso } from './tipos';

/* ------------------------------------------------------------------
   Las 6 canchas (36 hoyos). Solo datos: nada de lógica ni de dibujo.
   Coordenadas (x, v): x a la derecha, v hacia adelante, vistas desde arriba.
   ------------------------------------------------------------------ */

/** Rectángulo plano */
const R = (x0: number, v0: number, x1: number, v1: number, h = 0): Piso => ({ p: [x0, v0, x1, v0, x1, v1, x0, v1], h: [h, h, h, h] });
/** Rampa: de h0 (en x0 o v0) a h1 (en x1 o v1) */
const Rv = (x0: number, v0: number, x1: number, v1: number, h0: number, h1: number): Piso => ({ p: [x0, v0, x1, v0, x1, v1, x0, v1], h: [h0, h0, h1, h1] });
const Rx = (x0: number, v0: number, x1: number, v1: number, h0: number, h1: number): Piso => ({ p: [x0, v0, x1, v0, x1, v1, x0, v1], h: [h0, h1, h1, h0] });
/** Curva: sector de anillo de a0° a a1°, con subida opcional */
function Arco(cx: number, cv: number, r0: number, r1: number, a0: number, a1: number, h0 = 0, h1 = h0): Piso[] {
  const n = Math.max(2, Math.round(Math.abs(a1 - a0) / 15)), l: Piso[] = [], r = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * r, b = (a0 + (a1 - a0) * (i + 1) / n) * r, ha = h0 + (h1 - h0) * i / n, hb = h0 + (h1 - h0) * (i + 1) / n;
    l.push({ p: [cx + r0 * Math.cos(a), cv + r0 * Math.sin(a), cx + r1 * Math.cos(a), cv + r1 * Math.sin(a), cx + r1 * Math.cos(b), cv + r1 * Math.sin(b), cx + r0 * Math.cos(b), cv + r0 * Math.sin(b)], h: [ha, ha, hb, hb] });
  }
  return l;
}
const Disco = (cx: number, cv: number, r: number, h = 0, n = 20): Piso => ({ p: Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i + .5) * 2 * Math.PI / n), cv + r * Math.sin((i + .5) * 2 * Math.PI / n)]).flat(), h: Array(n).fill(h) });
const Poli = (p: number[], h = 0): Piso => ({ p, h: Array(p.length / 2).fill(h) });

const pradera: DatosHoyo[] = [
  { nombre: 'Primer paso', par: 2, salida: [0, 2], hoyos: [[0, 15.5]], pisos: [R(-2, 0, 2, 18)], cajas: [[0, 9, 1.1, 1.1, .8, 0]], bloques: [[-1.25, 9], [1.25, 9]] },
  { nombre: 'La loma', par: 2, salida: [0, 1.6], hoyos: [[0, 18.6]], pisos: [R(-2, 0, 2, 5), Rv(-2, 5, 2, 8.5, 0, 1), R(-2, 8.5, 2, 12, 1), Rv(-2, 12, 2, 15.5, 1, 0), R(-2, 15.5, 2, 21)], bloques: [[-1.2, 10.2], [1.2, 10.2]] },
  { nombre: 'El codo', par: 3, salida: [0, 1.6], hoyos: [[12, 14]], pisos: [R(-2, 0, 2, 10), ...Arco(4, 10, 2, 6, 180, 90), R(4, 12, 14, 16)], cajas: [[7.5, 13, 1, 1.6, .8, 0]], bloques: [[0, 7], [9, 15.2]] },
  { nombre: 'El mirador', par: 3, salida: [0, 1.6], hoyos: [[15, 15]], pisos: [R(-2, 0, 2, 7), Rv(-2, 7, 2, 11.5, 0, 1.5), R(-2, 11.5, 2, 17, 1.5), R(2, 13, 6, 17, 1.5), Rx(6, 13, 10.5, 17, 1.5, 0), R(10.5, 13, 17.5, 17)], bloques: [[0, 15.2], [12.2, 13.9]] },
  { nombre: 'Caracol', par: 3, salida: [0, 1.4], hoyos: [[10, -2.4]], pisos: [R(-2, 0, 2, 6), ...Arco(5, 6, 3, 7, 180, 0, 0, 2), R(8, -4.5, 12, 6, 2)], abiertos: [[12, -1, 12, 4]], bloques: [[0, 5], [10, 3]] },
  { nombre: 'Vuelta al campo', par: 4, salida: [0, 1.6], hoyos: [[12, 27]], pisos: [R(-2, 0, 2, 8), ...Arco(4, 8, 2, 6, 180, 90), R(4, 10, 8, 14), ...Arco(8, 16, 2, 6, 270, 360), R(10, 16, 14, 19), Rv(10, 19, 14, 22.5, 0, 1), R(10, 22.5, 14, 29.5, 1)], cajas: [[6, 11.2, 1, 1, .8, 20], [12, 24.4, 1.4, .8, .8, 0]], bloques: [[0, 6.5], [6, 13], [10.8, 24.4]] }
];

const rebote: DatosHoyo[] = [
  { nombre: 'Tres tapitas', par: 2, salida: [0, 1.6], hoyos: [[0, 14.6]], pisos: [R(-3, 0, 3, 17)], bumpers: [[0, 7], [-1.7, 10], [1.7, 10]], bloques: [[-1.8, 6], [1.8, 6]] },
  { nombre: 'Carambola', par: 2, salida: [0, 1.6], hoyos: [[11, 12]], pisos: [R(-2, 0, 2, 10), Poli([-2, 10, 2, 10, 2, 14]), R(2, 10, 13, 14)], bumpers: [[7, 13.1], [7, 10.9]], bloques: [[0, 7], [9.2, 13.2]] },
  { nombre: 'Doble paleta', par: 3, salida: [0, 1.4], hoyos: [[0, 18.2]], pisos: [R(-5, 0, 5, 20)], muros: [[-5, 12.5, -1.5, 15.2], [5, 12.5, 1.5, 15.2]], bumpers: [[0, 8], [-2.6, 6], [2.6, 6], [-2.4, 10.6], [2.4, 10.6]], bloques: [[-4, 9], [4, 9], [0, 12]] },
  { nombre: 'Escalera loca', par: 3, salida: [0, 1.4], hoyos: [[0, 18.4]], pisos: [R(-2, 0, 2, 5.5, 2), R(-3, 5.5, 3, 11.5, 1), R(-4, 11.5, 4, 20, 0)], bumpers: [[0, 8.6], [-1.4, 14], [1.4, 14], [-2.7, 16.4], [2.7, 16.4]], bloques: [[-2, 8.6], [2, 8.6], [0, 15.6]] },
  { nombre: 'La calesita', par: 3, salida: [0, 1.6], hoyos: [[0, 8.4]], pisos: [...Arco(0, 8, 3.4, 7.2, -90, 270), Disco(0, 8, 1.9), R(-.9, 9.4, .9, 11.6)], bumpers: [[-5.3, 6], [5.3, 6], [-4.4, 11], [4.4, 11], [0, 14]], bloques: [[-5.3, 8.5], [5.3, 8.5], [-2, 13]] },
  { nombre: 'Tormenta de tapas', par: 4, salida: [0, 1.4], hoyos: [[-4, 24.4]], pisos: [R(-2, 0, 2, 5), Rv(-2, 5, 2, 8.5, 0, 1), R(-6, 8.5, 6, 19, 1), R(-6, 19, -2, 26.5, 1)], bumpers: [[-3, 12], [0, 11], [3, 12], [-1.5, 14.2], [1.5, 14.2], [3.8, 16], [.2, 17], [-4.8, 15], [-4, 21.2]], bloques: [[4.8, 10], [-4.8, 10], [4.8, 18], [-2.6, 17.4]] }
];

const salto: DatosHoyo[] = [
  { nombre: 'Primer salto', par: 2, salida: [0, 1.4], hoyos: [[0, 20]], pisos: [R(-2, 0, 2, 8), R(-2.5, 12.5, 2.5, 22)], abiertos: [[-2, 8, 2, 8]], trampolines: [[0, 6.5, 0, 15, 1.6]], bloques: [[0, 4.4], [-1.4, 17], [1.4, 17]] },
  { nombre: 'Piso de arriba', par: 2, salida: [0, 1.4], hoyos: [[0, 17.6]], pisos: [R(-2, 0, 2, 7.5), R(-2.5, 10, 2.5, 19.5, 2)], trampolines: [[0, 6, 0, 12.4, 1.4]], cajas: [[0, 15.2, 1.4, .7, .8, 0]], bloques: [[-1.3, 4], [1.6, 15.2], [-1.6, 15.2]] },
  { nombre: 'Tres islotes', par: 3, salida: [0, 1.2], hoyos: [[0, 22]], pisos: [R(-2, 0, 2, 7), R(4, 9, 9.5, 15, 1), R(-2.5, 17.5, 4, 24)], abiertos: [[-2, 7, 2, 7], [4, 11.5, 4, 15]], trampolines: [[0, 5.6, 6.2, 11.2, 1.8], [5.1, 13.9, 0, 19.2, 1.8]], bloques: [[0, 3.6], [8.4, 13.6], [-1.6, 20]] },
  { nombre: 'Barranca', par: 3, salida: [0, 1.4], hoyos: [[0, 23.4]], pisos: [R(-2, 0, 2, 5.5, 3), R(-3, 5.5, 3, 14), R(-2.5, 17.5, 2.5, 25.5, 1.5)], abiertos: [[-3, 14, 3, 14]], trampolines: [[0, 12.4, 0, 19.8, 1.6]], bloques: [[-1.8, 10], [1.8, 10], [0, 21.6]] },
  { nombre: 'Atajo aéreo', par: 3, salida: [0, 1.2], hoyos: [[0, 23.4]], pisos: [R(-2, 0, 2, 7), R(2, 3, 6, 7), ...Arco(6, 9, 2, 6, 270, 360), R(8, 9, 12, 18), R(3, 18, 12, 22), R(-3, 18, 3, 25), Disco(-6, 12.4, 2.3, 1)], trampolines: [[-1.1, 5.6, -6, 11.4, 1.8], [-6, 13.6, -.8, 20, 1.6]], bumpers: [[10, 13.4]], bloques: [[-1, 3], [-7.4, 12.4], [10, 16], [6.6, 21]] },
  { nombre: 'La escalera al cielo', par: 4, salida: [0, 1.2], hoyos: [[0, 30]], pisos: [R(-2, 0, 2, 6), R(-2.5, 9.5, 2.5, 15, 1), Rx(2.5, 11, 6, 15, 1, 2), R(6, 10, 11.5, 16, 2), Disco(9, 21.4, 3.1, 3), R(-3, 24, 3.5, 32, 1)], abiertos: [[-2, 6, 2, 6]], trampolines: [[0, 4.6, 0, 11.6, 1.5], [9.4, 14.4, 9, 20.4, 1.5], [9, 23.3, 1.4, 26.4, 1.6]], bloques: [[-1.6, 13.6], [7.4, 11.4], [10.8, 21.4], [-1.8, 28]] }
];

const ventolera: DatosHoyo[] = [
  { nombre: 'Primera brisa', par: 2, salida: [0, 1.4], hoyos: [[0, 18.4]], pisos: [R(-2.2, 0, 2.2, 20.5)], ventiladores: [[-3.4, 10, 0, 7, 4, 7]], bloques: [[-1.3, 6], [1.4, 14]] },
  { nombre: 'Cornisa', par: 3, salida: [0, 1.4], hoyos: [[-.8, 20.4]], pisos: [R(-2.5, 0, 2.5, 22.5)], abiertos: [[2.5, 7, 2.5, 14.5]], ventiladores: [[-3.7, 10.7, 0, 8, 5, 5.5]], cajas: [[1.2, 17, 1.4, .8, .8, 0]], bloques: [[-1.7, 10.7], [1.4, 10.7], [-1.4, 16]] },
  { nombre: 'Viento de cola', par: 3, salida: [0, 1.6], hoyos: [[4.4, 20]], pisos: [R(-2, 0, 2, 5), Rv(-2, 5, 2, 11, 0, 2.6), R(-2, 11, 2, 18, 2.6), R(-2, 18, 6.5, 22, 2.6)], ventiladores: [[0, -1.3, 90, 15, 4, 6], [-3.2, 20, 0, 7, 3, 4]], bloques: [[-1.2, 3.6], [0, 15], [2.4, 21.2]] },
  { nombre: 'Contra la corriente', par: 4, salida: [0, 1.4], hoyos: [[8, 2]], pisos: [R(-2, 0, 2, 10), ...Arco(4, 10, 2, 6, 180, 0), R(6, 0, 10, 10)], ventiladores: [[0, 17.4, -90, 12, 4, 4.4], [8, -1.4, 90, 9, 4, 4.4]], bloques: [[-1.2, 8], [4, 14], [9.2, 7]] },
  { nombre: 'Remolinos', par: 3, salida: [0, 1.4], hoyos: [[0, 17]], pisos: [R(-5, 0, 5, 19)], muros: [[-5, 6.6, 1.4, 6.6], [-1.4, 12.4, 5, 12.4]], ventiladores: [[-6.2, 4, 0, 11, 3.6, 5], [6.2, 9.5, 180, 11, 3.6, 5], [-6.2, 15.4, 0, 11, 3.6, 4]], bloques: [[4, 5], [0, 9.5], [-4, 10.8], [3.6, 17.4]] },
  { nombre: 'Temporal', par: 4, salida: [0, 1.2], hoyos: [[-1.5, 27]], pisos: [R(-2, 0, 2, 7.5), R(-3.5, 11, 3.5, 20, 1), R(-3.5, 20, .5, 29, 1)], abiertos: [[-2, 7.5, 2, 7.5], [3.5, 13, 3.5, 18.5]], trampolines: [[0, 6, 0, 13.4, 1.6]], ventiladores: [[-4.8, 15.6, 0, 9, 5, 4.6], [-1.5, 30.4, -90, 9, 4, 4]], cajas: [[1.4, 17.2, 1.2, 1.2, .8, 45]], bloques: [[0, 3.8], [-2.2, 15.6], [2.2, 19], [-2.8, 23]] }
];

const molinete: DatosHoyo[] = [
  { nombre: 'Media vuelta', par: 2, salida: [0, 1.4], hoyos: [[0, 16.4]], pisos: [R(-2.5, 0, 2.5, 18.5)], aspas: [[0, 9, 2, 2.15, 8, 0]], bloques: [[-1.8, 13], [1.8, 5]] },
  { nombre: 'Contramano', par: 3, salida: [0, 1.4], hoyos: [[0, 20.6]], pisos: [R(-2.5, 0, 2.5, 22.5)], aspas: [[0, 7.4, 2, 2.15, 8, 0], [0, 14.4, 2, 2.15, -8, .25]], bloques: [[0, 11], [-1.7, 17.6], [1.7, 17.6]] },
  { nombre: 'La cruz', par: 3, salida: [0, -4], hoyos: [[12.2, 10]], pisos: [R(-1.6, -5.5, 1.6, 5.2), Disco(0, 10, 5.4, 0, 24), R(4.6, 8.4, 14, 11.6)], aspas: [[0, 10, 4, 4.4, 16, 0]], bloques: [[-3.4, 12.8], [3, 13.4], [9, 10]] },
  { nombre: 'El molino', par: 3, salida: [0, 1.2], hoyos: [[9.8, 14]], pisos: [R(-2, 0, 2, 5), Rv(-2, 5, 2, 9, 0, 1.4), R(-2.5, 9, 2.5, 16.5, 1.4), Rx(2.5, 11.5, 6, 16.5, 1.4, .4), R(6, 11.5, 12, 16.5, .4)], aspas: [[0, 12.8, 4, 2.15, 16, 0]], bloques: [[0, 3.6], [-1.8, 15.6], [8, 12.4]] },
  { nombre: 'Rosca', par: 3, salida: [0, 1.6], hoyos: [[0, 14.4]], pisos: [...Arco(0, 8, 3.2, 8, -90, 270)], aspas: [[-5.6, 8, 2, 2.05, 8, 0], [5.6, 8, 2, 2.05, -8, 0]], muros: [[0, 11.2, 0, 12.9]], bloques: [[-4, 3.6], [4, 3.6], [-5, 12], [5, 12]] },
  { nombre: 'Reloj roto', par: 4, salida: [0, 1.2], hoyos: [[7.4, 25]], pisos: [R(-2.5, 0, 2.5, 10), Rv(-2.5, 10, 2.5, 13.5, 0, 1), R(-2.5, 13.5, 2.5, 22, 1), ...Arco(4.5, 22, 2, 7, 180, 90, 1, 1), R(4.5, 24, 9.5, 29, 1)], abiertos: [[2.5, 14.5, 2.5, 20], [-2.5, 14.5, -2.5, 20]], aspas: [[0, 6, 2, 2.15, 8, 0], [0, 17.4, 2, 1.9, -8, .25], [6.6, 27.2, 2, 1.4, 8, 0]], bloques: [[-1.7, 9], [1.7, 15], [0, 21], [2, 26]] }
];

const puertas: DatosHoyo[] = [
  { nombre: 'Ida y vuelta', par: 3, salida: [0, 1.4], hoyos: [[9, 13]], pisos: [R(-2, 0, 2, 8.5), R(7, 3, 11, 15)], cajas: [[9, 9.2, 1.5, .8, .8, 0]], portales: [[0, 6.8, -90, 9, 4.4, 90]], bloques: [[-1.3, 5], [7.7, 9.2], [10.3, 9.2]] },
  { nombre: '¿Izquierda o derecha?', par: 3, salida: [0, 1.4], hoyos: [[-9.6, 9.6]], pisos: [R(-3, 0, 3, 9), R(-11, 0, -7, 11), R(7, 0, 11, 11, 1)], muros: [[0, 4.6, 0, 9]], cajas: [[-9.2, 7, 1.8, .7, .8, 0]], portales: [[-1.5, 7.5, -90, 9, 1.6, 90], [1.5, 7.5, -90, -9, 1.6, 90], [9, 9.4, -90, -8, 5.4, 60]], bloques: [[0, 3.4], [9, 5.6], [-10, 5]] },
  { nombre: 'Laberinto', par: 5, salida: [-4.5, 1.4], hoyos: [[4.5, 1.8]], pisos: [R(-6, 0, 6, 16)], muros: [[-3, 0, -3, 12.6], [0, 3.4, 0, 16], [3, 0, 3, 12.6]], portales: [[-5.2, 14.9, -60, -.9, 14.6, -90], [-1.5, 1.2, 60, 1.5, 12, -90]], bloques: [[-4.5, 9], [-1.5, 7], [1.5, 6], [4.5, 9]] },
  { nombre: 'Tres pisos', par: 3, salida: [0, 1.4], hoyos: [[0, 27.6]], pisos: [R(-2.5, 0, 2.5, 8), R(-2.5, 10.5, 2.5, 18, 2), R(-2.5, 20.5, 2.5, 29.5, 4)], portales: [[-1.3, 6.6, -90, 0, 11.6, 90], [1.2, 16.6, -90, 0, 21.6, 90], [1.3, 6.6, -90, -1.4, 16.6, -90]], bumpers: [[0, 14.6]], bloques: [[0, 4.4], [-1.7, 13.6], [1.6, 24.6]] },
  { nombre: 'Encrucijada', par: 3, salida: [0, 1.2], hoyos: [[-5.5, 20.4], [5.5, 20.4]], pisos: [R(-2, 0, 2, 5), R(-7.5, 5, 7.5, 9), R(-7.5, 9, -4, 17), R(4, 9, 7.5, 17), R(-.8, 9, .8, 17), R(-7.5, 17, 7.5, 22.5)], abiertos: [[-.8, 9, .8, 17]], cajas: [[-5.8, 13, 1.1, 1.1, .8, 45]], bumpers: [[5.8, 13]], portales: [[6.6, 6.4, 180, 0, 19.6, 180]], bloques: [[0, 13], [-6.6, 6.2], [0, 21.4]] },
  { nombre: 'Llave maestra', par: 5, salida: [0, 1.2], hoyos: [[0, 25.4]], pisos: [R(-2.5, 0, 2.5, 9), R(6, 0, 11, 13, 1), R(-11, 2, -6, 13, 1), R(-3, 13, 3, 27.5, 2)], muros: [[6, 5, 9.2, 5], [-9.4, 8, -6, 8]], portales: [[1.4, 7.5, -90, 8, 1.4, 60], [9.8, 11.4, -90, -8.4, 3.4, 90], [-1.4, 7.5, -90, 7.2, 11.4, -90], [-9.8, 11.4, -90, 0, 14.4, 90]], aspas: [[0, 20, 2, 2.4, 8, 0]], bumpers: [[8.4, 8.4]], bloques: [[0, 5], [10, 6.6], [-7.2, 11.4], [-2.2, 17]] }
];

export const CANCHAS: DatosCancha[] = [
  { id: 'pradera', nombre: 'Pradera Alta', lema: 'Lomas y curvas para entrar en calor', hoyos: pradera },
  { id: 'rebote', nombre: 'Villa Rebote', lema: 'Bumpers por todos lados', hoyos: rebote },
  { id: 'salto', nombre: 'Salto Grande', lema: 'Trampolines entre islas', hoyos: salto },
  { id: 'ventolera', nombre: 'Ventolera', lema: 'Ventiladores que empujan tu tiro', hoyos: ventolera },
  { id: 'molinete', nombre: 'Molinete', lema: 'Aspas que giran: elegí el momento', hoyos: molinete },
  { id: 'puertas', nombre: 'Mil Puertas', lema: 'Portales, atajos y laberintos', hoyos: puertas }
];
