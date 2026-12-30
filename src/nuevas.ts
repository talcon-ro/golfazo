import type { DatosCancha, DatosHoyo } from './tipos';
import { hoyo as H, type Trazo } from './trazo';

/* ------------------------------------------------------------------
   Canchas que se sumaron después de las seis primeras. Cada una tiene
   una idea propia, y sus hoyos van de más fácil a más difícil.
   ------------------------------------------------------------------ */
type M4 = [number, number, number, number];
/** Paredes sueltas con forma: brazos que salen de un punto, cada uno [dirección°, largo] */
const brazos = (x: number, v: number, ...l: [number, number][]): M4[] => l.map(([a, r]) => [x, v, +(x + Math.cos(a * Math.PI / 180) * r).toFixed(3), +(v + Math.sin(a * Math.PI / 180) * r).toFixed(3)]);
const Y = (x: number, v: number, r: number, gira = 0) => brazos(x, v, [90 + gira, r], [210 + gira, r], [330 + gira, r]);
/** Pared que dobla: une los puntos en orden. En cada codo los tramos se estiran un poco, así la esquina queda llena */
const linea = (...p: [number, number][]): M4[] => p.slice(1).map((q, i) => {
  const o = p[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]), u = [(q[0] - o[0]) / l, (q[1] - o[1]) / l], codo = (a?: [number, number], b?: [number, number], c?: [number, number]) => { if (!a || !b || !c) return 0; const g = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])); return .18 * Math.min(1, Math.tan(Math.min(g, 2 * Math.PI - g) / 2)); }, e = codo(p[i - 1], o, q), f = codo(o, q, p[i + 2]);
  return [o[0] - u[0] * e, o[1] - u[1] * e, q[0] + u[0] * f, q[1] + u[1] * f].map(k => Math.round(k * 1000) / 1000) as M4;
});

/* Jardín Enredado: un laberinto de paredes, todo a la misma altura y sin pozos. Lo difícil es encontrar la banda justa. */
const jardin: DatosHoyo[] = [
  H('La horqueta', 2, t => t.losa(-5, 0, 5, 16.4, 0, [2, 2, 2.4, 2.4])
    .pon({ hoyos: [[0, 11.4]], muros: Y(0, 8.6, 3, 180), cajas: [[-3.6, 13.8, 1.2, 1.2, .8, 45]], bumpers: [[1.5, 13.4]], bloques: [[-3.6, 7.4], [3.6, 7.4]] })),
  H('Dos codos', 3, t => t.losa(-6.4, 0, 6.4, 18, 0, [2.2, 2.2, 2.2, 2.2])
    .pon({ salida: [-4, 1.9], hoyos: [[4, 14.4]], muros: [...linea([-1.6, .2], [-1.6, 7.2], [3.2, 7.2]), ...linea([1, 17.8], [1, 11.2], [-3.2, 11.2])], aspas: [[.4, 9.2, 2, 1.1, 6, 0]], bumpers: [[4.8, 9.4]], bloques: [[-4.4, 9.4], [3.6, 3.6], [-1.6, 14.2]] })),
  H('El embudo', 3, t => t.planta([-4.6, 0, 4.6, 0, 7, 2.4, 7, 12.6, 4.6, 15, .8, 15, .8, 18.2, -1.4, 20.4, -5, 20.4, -7, 18.4, -7, 2.4])
    .pon({ hoyos: [[-2.6, 17]], muros: [...linea([-6.8, 3.4], [-.6, 9]), ...linea([-1.4, 3], [4.8, 8.6]), ...linea([-6.8, 13], [-3, 13]), ...linea([-3, 13], [-3, 14.6]), ...linea([3.4, 14.8], [3.4, 11.6])], bumpers: [[-4.9, 17.4]], ventiladores: [[-7.4, 15.4, 0, 8, 2.2, 5]], bloques: [[4.4, 4], [-5, 9.4], [5.2, 12.4]] })),
  H('Dos salidas', 3, t => t.planta([-3.2, 0, 3.2, 0, 5, 1.8, 5, 7.6, 7.6, 7.6, 10, 10, 10, 17, 7.6, 19.4, -7.6, 19.4, -10, 17, -10, 10, -7.6, 7.6, -5, 7.6, -5, 1.8])
    .pon({ hoyos: [[-3, 16.6], [2.7, 15.2]], muros: [...Y(0, 5, 2.4, 180), ...linea([-6, 9.8], [6, 9.8]), ...linea([0, 9.8], [0, 19.2]), ...linea([-.2, 13.4], [-5.6, 13.4]), ...linea([-5.2, 19.2], [-5.2, 15.3]), ...linea([.2, 13.4], [5.6, 13.4]), ...linea([5.2, 19.2], [5.2, 15.3])], aspas: [[-7.8, 11.8, 3, 1.5, 5, 0]], ventiladores: [[10.4, 12.6, 180, 8, 2.2, 5]], bumpers: [[-7.6, 15.6], [7.6, 15.6]], bloques: [[-3.4, 3], [3.4, 3], [-3, 11.6], [3, 11.6]] })),
  H('Cerraduras', 4, t => t.losa(-7, 0, 7, 21, 0, [2.2, 2.2, 2.2, 2.2])
    .pon({ salida: [-4.4, 1.9], hoyos: [[5.6, 17.4]], muros: [...linea([-6.8, 5.4], [-3.6, 5.4]), ...linea([-2, 5.4], [3.6, 5.4], [3.6, 7.6]), ...linea([6.8, 10.6], [.7, 10.6], [.7, 9]), ...linea([-6.8, 15.4], [.4, 15.4]), ...linea([.4, 13.8], [.4, 17]), ...linea([6.8, 15.4], [3.4, 15.4])], moviles: [[1.9, 15.4, .7, .7, .8, 0, .5, 0, 3.2, 0]], aspas: [[-2.6, 8.2, 2, 1.5, 5, 0]], impulsos: [[5.2, 8, 90, 2.2, 1.8]], bumpers: [[-2.6, 12.8]], bloques: [[4.8, 3], [1.8, 7.8], [-4.8, 12.8], [-3.6, 18.4]] })),
  H('El corazón', 4, t => t.losa(-9, 0, 9, 23, 0, [3.6, 3.6, 3.6, 3.6])
    .pon({ hoyos: [[.4, 13]], muros: [...linea([2.2, 19.6], [-5.4, 19.6], [-5.4, 6.4], [5.4, 6.4], [5.4, 19.6]), ...linea([-.7, 14.2], [-.7, 11.4], [2.2, 11.4], [2.2, 15.4], [1, 16.6], [-1, 16.6], [-2.2, 15.4], [-2.2, 11.4]), ...linea([2.4, 13.6], [5.2, 13.6]), ...linea([-8.8, 11], [-7.4, 11])], trampolines: [[.9, 4.5, .9, 8.4, .8]], bumpers: [[3.6, 8.2], [7.6, 17]], aspas: [[-3.4, 9.4, 3, 1.3, 4.4, 0], [-3.8, 15, 2, 1.2, -4.6, .2], [7.2, 9, 2, 1.4, 4.6, 0]], bloques: [[-5, 3.6], [5, 3.6], [0, 21.2], [0, 18], [3.8, 11.2]] }))
];

/* Cascada de la Suerte: toboganes en bajada que terminan en cinco casillas. La del medio es la buena; las otras suman golpes. */
/** Las cinco casillas del fondo, desde v y a la altura h, para un tobogán de 7,8 de ancho */
const casillas = (t: Trazo, v: number, h = 0) => t.losa(-3.9, v, 3.9, v + 3, h, [0, 0, .9, .9])
  .pon({ hoyos: [0, -1.6, 1.6, -3.2, 3.2].map((x): [number, number] => [x, v + 2.2]), suma: [0, 1, 1, 2, 2], muros: [-2.4, -.8, .8, 2.4].map((x): M4 => [x, v + .7, x, v + 3]) });
const rombo = (x: number, v: number, l = .7): [number, number, number, number, number, number] => [x, v, l, l, .8, 45];
const cascada: DatosHoyo[] = [
  H('Los clavos', 2, t => casillas(t.losa(-3.9, 0, 3.9, 3, 2.2, [1.4, 1.4]).cuesta(-3.9, 3, 3.9, 14, 2.2, 0), 14)
    .pon({ salida: [0, 1.4], cajas: [[-1.3, 1.3], [-2.6, 0, 2.6], [-1.3, 1.3]].flatMap((l, i) => l.map(x => rombo(x, 6 + i * 2.6))), bloques: [[-2.8, 6], [2.8, 6], [0, 11.2]] })),
  H('Dos caídas', 2, t => casillas(t.losa(-3.9, 0, 3.9, 3.4, .9, [1.4, 1.4]).losa(-3.9, 3.4, 3.9, 10.6, .45).losa(-3.9, 10.6, 3.9, 14), 14)
    .pon({ salida: [0, 1.4], cajas: [rombo(0, 7.4, 1.2), rombo(-1.7, 12.2, .8), rombo(1.7, 12.2, .8)], bumpers: [[-2.1, 6], [2.1, 6]], bloques: [[-3, 8.8], [3, 8.8], [0, 5]] })),
  H('Tres filas', 2, t => casillas(t.losa(-3.9, 0, 3.9, 3, 2.6, [1.4, 1.4]).cuesta(-3.9, 3, 3.9, 16, 2.6, 0).losa(-3.9, 16, 3.9, 17.6), 17.6)
    .pon({ salida: [0, 1.4], cajas: [rombo(0, 6, 1.4), ...[[-2.8, 8.6], [2.8, 8.6], [-2.6, 13.8], [2.6, 13.8]].map(([x, v]): [number, number, number, number, number, number] => [x, v, .5, .5, 2.2, 45])], bumpers: [[0, 9], [-2.1, 11.4], [2.1, 11.4], [-1, 14.2], [1, 14.2]], bloques: [[-2.6, 5.6], [2.6, 5.6], [0, 11.4]] })),
  H('La alfombra', 2, t => casillas(t.losa(-3.9, 0, 3.9, 9, 2.4, [1.4, 1.4]).cuesta(-3.9, 9, 3.9, 16, 2.4, 0).losa(-3.9, 16, 3.9, 20), 20)
    .pon({ salida: [-2.4, 1.4], muros: [...linea([-3.7, 3.6], [-.4, 3.6]), ...linea([1.6, 1.8], [1.6, 5]), ...linea([3.7, 6.6], [-.6, 6.6]), ...linea([-2.6, 5.4], [-2.6, 8.4])], impulsos: [[-2.5, 10.4, 65, 2.2, 1.8], [.1, 11, 110, 2.2, 1.8], [2.6, 10.6, 100, 2.2, 1.8], [-1.4, 13.6, 100, 2.2, 1.8], [1.5, 13.6, 75, 2.2, 1.8]], cajas: [rombo(-1.6, 18.2, .8), rombo(1.6, 18.2, .8)], bloques: [[2.8, 3.4], [-3.2, 7], [3, 8]] })),
  H('El partidor', 2, t => casillas(t.losa(-3.9, 0, 3.9, 3.4, 2.4, [1.4, 1.4])
    .crudo({ p: [-3.9, 3.4, -1.6, 3.4, -1.6, 10.4, -3.9, 10.4], h: [2.4, 2.4, 2, 2] }, { p: [3.9, 3.4, 3.9, 10.4, 1.6, 10.4, 1.6, 3.4], h: [2.4, 2, 2, 2.4] }, { p: [-1.6, 3.4, 0, 5, 0, 9, -1.6, 10.4], h: [2.4, 2.76, 2.5, 2] }, { p: [1.6, 3.4, 1.6, 10.4, 0, 9, 0, 5], h: [2.4, 2, 2.5, 2.76] }, { p: [-1.6, 3.4, 1.6, 3.4, 0, 5], h: [2.4, 2.4, 2.76] }, { p: [-1.6, 10.4, 0, 9, 1.6, 10.4], h: [2, 2.5, 2] })
    .cuesta(-3.9, 10.4, 3.9, 19.4, 2, 0), 19.4)
    .pon({ salida: [0, 1.4], ventiladores: [[-4.2, 5, 20, 8, 2.2, 4], [4.2, 7.6, 160, 8, 2.2, 4]], cajas: [[-2, 13, 2.2, .5, .6, -52], [2, 13, 2.2, .5, .6, 52]], aspas: [[0, 16.2, 2, 1.3, 5, 0]], bumpers: [[-1.6, 17], [1.6, 17]], bloques: [[-2.8, 7.2], [2.8, 7.2], [0, 12.2]] })),
  H('La cadena', 2, t => casillas(t.losa(-3.9, 0, 3.9, 4, 4.4, [1.4, 1.4]).cuesta(-3.9, 4, 3.9, 9, 4.4, 3.2).losa(-3.9, 10.6, 3.9, 17, 2.4).cuesta(-3.9, 17, 3.9, 25, 2.4, .4).losa(-3.9, 25, 3.9, 28, 0), 28).borde(-3.9, 9, 3.9, 10.6)
    .pon({ salida: [0, 1.4], enlaces: [-2.6, 0, 2.6].map((x): M4 => [x, 8.6, x, 11]), muros: [...linea([-1.1, 3.4], [1.1, 3.4])], impulsos: [[-2.8, 7, 80, 2.2, 1.8], [2.8, 7, 100, 2.2, 1.8]], cajas: [rombo(0, 7, 1), rombo(0, 13.8, 1.3), [-2, 20.2, 2.2, .5, .6, -52], [2, 20.2, 2.2, .5, .6, 52], rombo(-1.6, 26.4, .7), rombo(1.6, 26.4, .7)], ventiladores: [[-4.3, 15.6, 0, 8, 2.2, 5]], aspas: [[0, 23, 2, 1.5, 5, 0]], bumpers: [[-2.6, 12.2], [2.6, 12.2]], bloques: [[-2.9, 14], [2.9, 14], [0, 11.6], [0, 18.6]] }))
];

export const NUEVAS: DatosCancha[] = [
  { id: 'jardin', nombre: 'Jardín Enredado', lema: 'Paredes por todos lados: siempre hay otra salida', hoyos: jardin },
  { id: 'cascada', nombre: 'Cascada de la Suerte', lema: 'Cinco copas al fondo: la del medio es la buena', hoyos: cascada }
];
