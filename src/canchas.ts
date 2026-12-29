import type { DatosCancha, DatosHoyo, Piso } from './tipos';
import { hoyo as H } from './trazo';
import { ESPECIALES } from './especiales';
import { OFICIALES } from './oficiales/indice';

/* ------------------------------------------------------------------
   Las 6 canchas clásicas (36 hoyos). Las especiales están en especiales.ts. Solo datos: nada de lógica ni de dibujo.
   Se dibujan con un lápiz (ver trazo.ts) que avanza dejando piso.
   ------------------------------------------------------------------ */

/** Anillo entero alrededor de (cx, cv) */
const anillo = (cx: number, cv: number, r0: number, r1: number, h = 0, n = 28): Piso[] => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, b = (i + 1) * 2 * Math.PI / n, q = (r: number, f: number) => [cx + r * Math.cos(f), cv + r * Math.sin(f)]; return { p: [...q(r0, a), ...q(r1, a), ...q(r1, b), ...q(r0, b)], h: [h, h, h, h] }; });
const rect = (x0: number, v0: number, x1: number, v1: number, h = 0): Piso => ({ p: [x0, v0, x1, v0, x1, v1, x0, v1], h: [h, h, h, h] });

const plaza: DatosHoyo[] = [
  H('Arranque', 2, t => t.recto(12).caja(-4, 0, 1.3, 1.3).bloques([-4, -1.5], [-4, 1.5]).recto(5, 1).recto(10).bloques([-6, 0]).hoyo(-2.2)),
  H('Codo doble', 3, t => t.recto(13).bloques([-5, 0]).esquina(1).recto(10).impulso(-6).bloques([-2, -1.2]).esquina(-1).recto(13).bumper([-8, -1.1], [-5.6, 1.1]).bloques([-8, 1.2]).hoyo(-2)),
  H('Dos caminos', 3, t => t.recto(9).bloques([-3, 0]).sala(5.5, 9.4).tramp(-1.6, -2.6, 13.6, -2.6, 2.6).bloques([-1.4, 2.4], [14.8, -3.8])
    .mueve(0, 2.5).recto(3).esquina(1).recto(4.5).bloques([-1, 0]).esquina(-1).recto(4.5).esquina(-1).recto(9).caja(-4, .9, 1.6, 1).sala(8, 8.4).hoyo(-2.2, -1.6)),
  H('Puente angosto', 4, t => t.recto(9).bloques([-3, -1.3], [-3, 1.3]).ancho(2.7).cornisa().recto(7).cornisa(false).ancho(6.4).recto(1).esquina(1, 2.6).recto(1).caja(-2.4, -1.4, 1, 1, .8, 45).bloques([-4.4, 1.6]).ancho(2.7).cornisa().recto(8).cornisa(false).ancho(6).recto(8).bumper([-5.6, 0]).bloques([-5.6, 1.8]).hoyo(-2)),
  H('Caracol', 4, t => t.recto(8).bloques([-2, 0]).curva(67.5, 8.6).curva(45, 8.6, .8).curva(67.5, 8.6).bloques([0, 1]).curva(67.5, 5.4).curva(45, 5.4, .7).curva(67.5, 5.4).recto(2.4).hoyo(-.6)),
  H('Gran plaza', 5, t => t.recto(11).impulso(-5.5).bloques([-2, 1.2]).curva(-90, 6).recto(7).caja(-3.6, -1, 1.4, 1.4).caja(-1.2, 1, 1.4, 1.4).bloques([-3.6, 1.2]).recto(5, 1.4).recto(5).largada(7.6, 0, 1.8).hueco(4.6, 1)
    .sala(9, 9).movil(-3.8, 0, 2.4, .9, 2.6, 0, 4).bloques([-3, -3.6], [-3, 3.6]).ancho(4.4).recto(2).esquina(1).recto(9).bumper([-5.6, -1], [-3.6, 1]).impulso(-8).esquina(1).recto(10, -1).sala(7, 6).bloques([-5, 2]).hoyo(-2.2))
];

const rebote: DatosHoyo[] = [
  H('Tres tapitas', 2, t => t.recto(25).bumper([-14, 0], [-10.6, -1.9], [-10.6, 1.9]).bloques([-10.6, 0], [-17, -1.8], [-17, 1.8]).hoyo(-2.4), 6.4),
  H('Carambola', 3, t => t.recto(13).bloques([-4, 0]).esquina(1, 3.4).recto(11).bumper([-7, -1.5], [-4, 1.5]).bloques([-4, -1]).esquina(1, 3.4).recto(12).bumper([-7, 0]).bloques([-4.6, -1.6], [-4.6, 1.6]).hoyo(-2), 5),
  H('Flipper', 3, t => t.recto(3).sala(23, 12).bumper([-17, 0], [-14.4, -3.4], [-14.4, 3.4], [-11.6, -1.4], [-11.6, 1.4], [-9, -4.2], [-9, 4.2]).bloques([-14.4, 0], [-8.6, 0], [-18, -4.4], [-18, 4.4]).muro(-7, -6, -4.6, -1.7).muro(-7, 6, -4.6, 1.7).recto(4).hoyo(-2.2), 5),
  H('Escalera loca', 3, t => t.escalon(4).recto(8).bloques([-3, 0]).escalon(-1.2).sala(8, 6.4).bumper([-4, -1.4], [-4, 1.4]).bloques([-4, 0]).escalon(-1.2).sala(8, 8).bumper([-4.4, 0], [-2.6, -2.4], [-2.6, 2.4]).escalon(-1.2).sala(11, 9.6).bumper([-7, -2], [-7, 2], [-4.6, -3.4], [-4.6, 3.4]).bloques([-7, 0], [-3, -3], [-3, 3]).hoyo(-2.2), 5),
  H('La calesita', 4, t => { t.recto(8.4).bloques([-3, 0]); t.crudo(...anillo(0, 15, 4.3, 8.8), rect(-1.5, 17.3, 1.5, 19.6)); t.ir(0, 15).mueve(-2.7, 0).disco(2.8); t.ir(0, 15); t.bumper([-2.6, -6.4], [-2.6, 6.4], [2.6, -5.6], [2.6, 5.6]).bloques([0, -6.6], [0, 6.6], [5, -4.4], [5, 4.4]).hoyo(-.6); }, 5),
  H('Tormenta de tapas', 5, t => t.recto(9).bloques([-3, 0]).recto(6, 1.2).sala(17, 14).bumper([-14, 0], [-12, -3.4], [-12, 3.4], [-9.4, -1.6], [-9.4, 1.6], [-7, -5], [-7, 5], [-5.4, 0], [-3, -2.8], [-3, 2.8]).bloques([-12, 0], [-9.4, -5], [-9.4, 5], [-2, 0]).mueve(0, -4.4).recto(2).esquina(-1).recto(9).impulso(-6).esquina(1).recto(8, 1).bloques([0, 0]).sala(9, 8).bumper([-6, -1.6], [-6, 1.6], [-3.8, 0]).hoyo(-1.8), 5)
];

const salto: DatosHoyo[] = [
  H('Primer salto', 3, t => t.recto(10).bloques([-4, 0]).largada(8).hueco(5).recto(14).bloques([-7, -1.4], [-7, 1.4]).caja(-5, 0, 1.6, .8).hoyo(-2.2), 4.8),
  H('Rampa de largada', 3, t => t.recto(8).bloques([-2.4, 1.4]).impulso(-2).recto(5, 1.5).enlace(-.6, 0, 8, 0).hueco(5, -1.5, 7).recto(10).bloques([-5, -2.2], [-5, 2.2]).ancho(4.8).esquina(-1).recto(9).bumper([-5, 0]).bloques([-3.4, -1.4]).hoyo(-2), 4.8),
  H('Tres islotes', 5, t => { t.recto(8).bloques([-3.6, 0]).largada(7.4, 6.4); t.hueco(4); t.ir(6.4, 11.4, 90, 1); t.disco(3.6).bloques([3.4, 2]); t.ir(6.4, 15); t.tramp(1.8, -1.2, 6.6, -8.4, 2); t.ir(-2, 18.4, 90, .4).disco(3.6).bloques([3.4, -2]); t.ir(-2, 22); t.tramp(2, .9, 9.2, 3.4, 2); t.ir(2, 28, 90, 1.4).sala(10, 7).caja(-6, 0, 1.4, .8).bloques([-6, 1.8]).hoyo(-2.2); }, 4.8),
  H('Barranca', 4, t => t.escalon(4.4).recto(9).bloques([-3, 0]).escalon(-1.6).sala(9, 7).caja(-4.5, 0, 1.6, 1).bloques([-4.5, -2], [-4.5, 2]).esquina(1).escalon(-1.6).recto(9).largada(8.4, 0, 2.2).hueco(5.4, 1.2, 7).recto(8).bumper([-4, -1.6], [-4, 1.6]).bloques([-2.4, 0]).ancho(4.8).recto(6, -1.2).recto(6).hoyo(-2), 4.8),
  H('Atajo aéreo', 4, t => { t.recto(8).bloques([-3, 0]).tramp(-1.6, -1.4, 8.6, -6.8, 2.4); t.rama(q => { q.ir(-6.6, 14.6, 90, 1.6).disco(3.4).bloques([3, -1.6]); q.ir(-6.6, 17.6).tramp(1.6, .8, 14.6, 5, 2.6); }); t.esquina(1).recto(8).bloques([-3, 0]).impulso(-5).esquina(-1).recto(5, 1).recto(8).movil(-4, 0, 1.6, .8, 1.3, 0, 3.4).recto(5, -1).esquina(-1).recto(8).bumper([-4, 0]).bloques([-4, 1.4]).sala(9, 8).hoyo(-2.4, -.8); }, 4.8),
  H('Escalera al cielo', 5, t => { t.recto(9).bloques([-4, 0]).largada(7.6).hueco(4.6, 1.2, 6.4).recto(7).bloques([-3, -2]).ancho(4.8).mueve(-3.4, 3.2, 90).recto(6, 1).recto(4).largada(7.8).hueco(4.6, 1.2); t.disco(4).aspa(3.8, 0, 2, 2.2, 5).bloques([3.8, 3], [3.8, -3]); t.mueve(7, 0).recto(3); t.esquina(-1).recto(6).largada(7.6).hueco(4.6, 1.2, 8).recto(9).bumper([-5.6, -1.8], [-5.6, 1.8]).bloques([-3.6, 0]).hoyo(-1.9); }, 4.8)
];

const ventolera: DatosHoyo[] = [
  H('Primera brisa', 2, t => t.recto(26).viento(-13, -4, -90, 8, 5, 6).viento(-7, 4, 90, 8, 4, 5).bloques([-17, 0], [-10, -1.4], [-10, 1.4]).hoyo(-2.2), 4.8),
  H('Cornisa', 3, t => t.recto(10).bloques([-3, 1.3]).recto(13).abre(-12.6, 2.4, -.4, 2.4).viento(-9, -4, -90, 8, 4, 5).viento(-3.4, -4, -90, 8, 3.4, 6).bloques([-9, -1.4], [-6, 1.5]).recto(2).esquina(-1).recto(10).caja(-5, .9, 1.5, 1).bloques([-5, -1.2]).hoyo(-2), 4.8),
  H('Viento de cola', 3, t => t.viento(-1.8, 0, 0, 17, 4.6, 6.5).recto(7).bloques([-2, -1.3]).recto(8, 3).recto(8).bloques([-4, 0]).esquina(1, 2.6).recto(12).viento(-6, -4, -90, 7, 3.4, 5).bloques([-6, 1.4]).bumper([-3.6, -.9]).hoyo(-2), 4.8),
  H('Contra la corriente', 4, t => t.recto(12).caja(-4, .9, 1.5, 1).bloques([-4, -1.3]).curva(180, 6.2).viento(2.4, 0, 180, 13, 4.4, 4.2).recto(8).bloques([-3, -1.2], [-3, 1.2]).curva(-180, 6.2).viento(17.4, 0, 180, 16, 4.6, 4.2).recto(15).caja(-10, -1, 1.5, 1).bloques([-6, 1]).hoyo(-2.2), 4.8),
  H('Remolinos', 4, t => t.recto(4).sala(27, 11).muro(-21.4, -5.5, -21.4, 2).muro(-14.8, 5.5, -14.8, -2).muro(-8.2, -5.5, -8.2, 2).viento(-24.4, -6.8, -90, 12, 4, 5).viento(-18, 6.8, 90, 12, 4, 5).viento(-11.4, -6.8, -90, 12, 4, 5).viento(-4.4, 6.8, 90, 12, 4, 4).bloques([-24.4, 4], [-18, -4], [-11.4, 4], [-4.4, 0]).bumper([-18, 1.6], [-11.4, -1.6]).hoyo(-2.4, -3.4), 4.8),
  H('Temporal', 5, t => t.recto(10).bloques([-3.6, 0]).largada(8, 0, 2.2).hueco(5, 1).recto(18.6).abre(-6.4, 2.4, -1.2, 2.4).viento(-3.8, -4, -90, 8, 4, 4.6).bloques([-9, 1.4], [-3.8, -1.4]).esquina(-1, 2.6).recto(12).impulso(-9).movil(-4.4, 0, 1.7, .8, 1.3, 0, 3.6).bloques([-2, 1.4]).esquina(1, 2.6).viento(16.6, 0, 180, 15, 4.6, 4).recto(6, 1.2).recto(9).bumper([-6, 0]).bloques([-4, -1.5], [-4, 1.5]).hoyo(-2.2), 4.8)
];

const neon: DatosHoyo[] = [
  H('Semáforo', 2, t => t.recto(26).movil(-16, 0, 2.2, .9, 1, 0, 3.2).movil(-9, 0, 2.2, .9, 1, 0, 3.2, .5).bloques([-19, 0], [-12.5, -1.4], [-12.5, 1.4]).hoyo(-2.2), 5),
  H('Molinete', 3, t => t.recto(10).bloques([-3, 0]).sala(10, 10).aspa(-5, 0, 3, 3.9, 9).bloques([-5, -4.2], [-5, 4.2]).recto(5).esquina(1).recto(9).aspa(-5.4, 0, 2, 1.7, 6).bloques([-3, -1.5]).hoyo(-1.8), 5),
  H('Compuertas', 4, t => t.recto(12).muro(-4, -2.5, -4, -1.2).muro(-4, 2.5, -4, 1.2).movil(-3, 0, 1.4, .7, 1.3, 0, 3).bloques([-7, 0]).esquina(-1, 2.6).recto(10).muro(-5, -2.5, -5, -1.2).muro(-5, 2.5, -5, 1.2).movil(-4, 0, 1.4, .7, 1.3, 0, 3, .5).bloques([-7.5, 0]).esquina(1, 2.6).recto(12).muro(-6, -2.5, -6, -1.2).muro(-6, 2.5, -6, 1.2).movil(-5, 0, 1.4, .7, 1.3, 0, 3).bloques([-8.4, 0]).hoyo(-2), 5),
  H('Pista rápida', 4, t => t.recto(11).impulso(-6, 0, 0, 2.4, 2.4).bloques([-2, 0]).curva(-180, 8.4).recto(4).impulso(-2, 0, 0, 2.4, 2.4).recto(9).movil(-4, 0, 2, .9, 1.1, 0, 3.4).bloques([-1.5, -1.6]).curva(90, 6).recto(10).impulso(-7, 0, 0, 2.4, 2.4).bumper([-3.6, -1], [-3.6, 1]).sala(7, 8).bloques([-4.6, 2.8], [-4.6, -2.8]).hoyo(-2.2), 5),
  H('Engranajes', 5, t => t.recto(8).bloques([-2.5, 0]).sala(9, 9).aspa(-4.5, 0, 3, 3.3, 9).bloques([-4.5, 3.9]).esquina(1).recto(5).sala(9, 9).aspa(-4.5, 0, 3, 3.3, -9, .06).bloques([-4.5, -3.9]).esquina(-1).recto(5, 1).recto(9).movil(-5, 0, 2, .9, 1.1, 0, 3).bloques([-7, -1.6], [-3, 1.6]).hoyo(-1.8), 5),
  H('Autopista', 5, t => t.recto(12).impulso(-7, -1.2).movil(-3, .4, 1.4, .9, 1.2, 0, 3).bloques([-7, 1.4]).curva(90, 6).recto(14).movil(-10, 0, 1.6, .9, 1.3, 0, 3).movil(-5, 0, 1.6, .9, 1.3, 0, 3, .5).bloques([-7.5, 0]).esquina(1, 3).recto(8).aspa(-4, 0, 2, 1.8, 6).recto(5, -1.2).bloques([-2, 0]).recto(4).largada(8).hueco(5, 0, 8).recto(11).aspa(-6.4, 0, 3, 3.1, 9).bloques([-6.4, 3.5], [-6.4, -3.5]).hoyo(-2), 5)
];

const puertas: DatosHoyo[] = [
  H('Toc toc', 3, t => { t.recto(13).bloques([-6, 0]).portal(-1.2, 0); t.ir(7.4, 6, 90, 1).recto(13).portal(-11.8, 0, 0).caja(-6, 0, 1.4, 1).bloques([-6, -1.6], [-6, 1.6]).hoyo(-2.2); }, 5),
  H('Dos llaves', 3, t => {
    t.recto(8).bloques([-3, 0]).sala(9, 11).caja(-5, 0, 1.4, 3.4).portal(-1.3, -3.6).ir(-11, 10, 90, 1.2).recto(12).portal(-10.8, 0, 0).movil(-5, 0, 2, .9, 1.1, 0, 3.2).bloques([-3, 1.6]).esquina(1, 2.6).recto(6, -1.2).recto(5);
    t.ir(3.6, 17, 90, 0).portal(-1.3, 0).ir(11, 10, 90, 0).recto(12).portal(-10.8, 0, 0).impulso(-7).bloques([-3, -1.6]).esquina(-1, 2.6).recto(6).bumper([-3, 0]);
    t.crudo(rect(-2.5, 19, 2.5, 22), rect(-2.5, 27, 2.5, 30)).ir(0, 30, 90).hoyo(-2).bloques([-9, 0]);
  }, 5),
  H('Ascensor', 3, t => { t.recto(12).bumper([-5, -1], [-5, 1]).bloques([-5, 0]).portal(-1.2, 0); t.ir(8, 14, -90, 4).recto(9).portal(-7.8, 0, 0).bloques([-3, 0]).recto(8, -3).esquina(-1, 2.6).recto(10).bumper([-6, 0]).bloques([-4, -1.5], [-4, 1.5]).hoyo(-2); }, 5),
  H('Laberinto', 3, t => { t.recto(4).sala(16, 16).muro(-16, -2.8, -4, -2.8).muro(-12, 2.8, 0, 2.8); t.ir(0, 20); t.bloques([-9, 0], [-9, 5.4], [-9, -5.4]).portal(-1.4, 0).portal(-14.4, 5.4, 0).portal(-1.4, 5.4).portal(-14.4, -5.4, 0).portal(-1.4, -5.4); t.ir(0, 24.4, 90, 1.2).sala(9, 9).portal(-7.8, 0, 0).bumper([-4.4, -1.4], [-4.4, 1.4]).bloques([-3, -3], [-3, 3]).hoyo(-1.9); }, 5),
  H('Ida y vuelta', 4, t => { t.recto(11).bloques([-4, 0]).esquina(1).recto(10).impulso(-7).portal(-1.2, 0); t.ir(7.6, 6, 0, 1.2).recto(12).portal(-10.8, 0, 0).movil(-6, 0, 1.6, .9, 1.3, 0, 3).bloques([-3, 0]).esquina(1).recto(6).portal(-1.2, 0); t.ir(-6, 19.4, 90, .6).recto(11).portal(-9.8, 0, 0).aspa(-5, 0, 2, 1.8, 6).bloques([-7.4, 0]).esquina(1).recto(9).bumper([-5, 0]).bloques([-3, 1.4]).hoyo(-1.9); }, 5),
  H('Mil puertas', 5, t => {
    t.recto(10).bloques([-4, 0]).portal(-1.2, 0).ir(10, 0, 90, 1.2).recto(13).portal(-11.8, 0, 0).movil(-5, 0, 2, .9, 1.1, 0, 3).bloques([-7, -1.6], [-3, 1.6]).portal(-1.2, 0);
    t.ir(-1, 15, 90, 0).sala(12, 12).portal(-10.7, 0, 0).aspa(-5.8, 0, 2, 1.9, 6).bloques([-5.8, -4.4], [-5.8, 4.4]).portal(-1.3, -4);
    t.ir(-14, 19, 90, 1.5).recto(15).portal(-13.8, 0, 0).bumper([-8, -1], [-5.6, 1]).bloques([-8, 1.4]).esquina(1, 2.6).recto(5.5, -1.5);
    t.ir(-1, 27, 90, 0).portal(-1.3, 4).ir(13, 19, 90, 2.2).recto(15).portal(-13.8, 0, 0).impulso(-9).bloques([-3, 0]).esquina(-1, 2.6).recto(2.5).enlace(-.6, 0, 7, 0).hueco(4, -2.2, 10).recto(10).hoyo(-7, 2.6).caja(-5, -1.4, 1.4, 1.4);
  }, 5)
];

export const CANCHAS: DatosCancha[] = [
  { id: 'plaza', nombre: 'Plaza Prisma', lema: 'Un poco de todo para entrar en calor', hoyos: plaza },
  { id: 'rebote', nombre: 'Villa Rebote', lema: 'Bumpers por todos lados', hoyos: rebote },
  { id: 'salto', nombre: 'Salto Grande', lema: 'Trampolines, rampas y huecos', hoyos: salto },
  { id: 'ventolera', nombre: 'Ventolera', lema: 'Ventiladores que te corren el tiro', hoyos: ventolera },
  { id: 'neon', nombre: 'Noche Neón', lema: 'Bloques y aspas en movimiento', hoyos: neon },
  { id: 'puertas', nombre: 'Mil Puertas', lema: 'Portales que cortan camino', hoyos: puertas },
  ...ESPECIALES, ...OFICIALES
];
/** Las clásicas: son las que aparecen de fondo en el menú */
export const CLASICAS = CANCHAS.flatMap((c, i) => c.especial ? [] : [i]);
