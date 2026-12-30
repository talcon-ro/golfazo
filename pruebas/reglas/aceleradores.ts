/* Un acelerador puesto en una rampa, o en el quiebre entre la rampa y lo plano, se apoya en el piso y empuja
   siguiendo la pendiente */

import { FISICA } from '../../src/configuracion/fisica';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { aDatos } from '../../src/mapas/aDatos';
import type { Pieza } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { enImpulso } from '../../src/mundo/impulsos';
import { suelo } from '../../src/mundo/suelo';
import type { Impulso, Mundo } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';
import '../comun/azar';

/** A esa rapidez, por lo menos, tiene que salir la pelota */
const RAPIDEZ_MINIMA = 12;

const pieza = (i: number, datos: Partial<Pieza>) => ({ i, x: 0, v: 0, h: 0, g: 0, ...datos }) as Pieza;

/** Un camino con una rampa en el medio y un acelerador. sube: cuánto; v: en qué parte del camino; giro: hacia dónde empuja */
const caminoConRampa = (sube: number, v: number, giro: number): Mundo =>
  compilar(
    aDatos({
      nombre: 'rampa',
      par: 2,
      piezas: [
        pieza(1, { t: 'recto', v: -7, an: 9, la: 8 }),
        pieza(2, { t: 'recto', an: 9, la: 6, su: sube }),
        pieza(3, { t: 'recto', v: 7, h: sube, an: 9, la: 8 }),
        pieza(4, { t: 'salida', v: -10 }),
        pieza(5, { t: 'hoyo', v: 10 }),
        pieza(6, { t: 'impulso', v, g: giro, la: 2.4, an: 1.8 })
      ]
    })
  );

/** Cuánto se separa del piso, en el punto donde más se separa */
function separacion(mundo: Mundo, acelerador: Impulso): number {
  const { x, z, dx, dz, largo, ancho } = acelerador;
  let laPeor = 0;
  for (let l = -0.48; l <= 0.481; l += 0.08) {
    for (let w = -0.48; w <= 0.481; w += 0.16) {
      const aLoLargo = l * largo;
      const aLoAncho = w * ancho;
      const [altura] = enImpulso(acelerador, aLoLargo, aLoAncho);
      const piso = suelo(mundo, x + dx * aLoLargo + dz * aLoAncho, z + dz * aLoLargo - dx * aLoAncho);
      laPeor = Math.max(laPeor, Math.abs(altura - piso));
    }
  }

  return laPeor;
}

/** Una pelota que apenas entra tiene que salir rápido por donde apunta, sin despegar ni quedarse */
function pasarPorArriba(mundo: Mundo, acelerador: Impulso) {
  const { x, z, dx, dz, largo } = acelerador;
  const bola = nuevaBola({ x: x - dx * 1.1, y: enImpulso(acelerador, -1.1, 0)[0], z: z - dz * 1.1 });
  const entorno = nuevoEntorno(0);
  let laTomo = false;
  let rapidez = 0;
  let seLevanto = 0;
  golpear(bola, dx, dz, 0.05, {});
  for (let k = 0; k < 120; k++) {
    paso(mundo, bola, entorno, evento => {
      laTomo ||= evento.tipo === 'impulso';
    });
    entorno.t += FISICA.PASO;
    const recorrio = (bola.p.x - x) * dx + (bola.p.z - z) * dz;
    if (recorrio > largo / 2) {
      break;
    }

    const [altura, pendiente] = enImpulso(acelerador, recorrio, 0);
    rapidez = Math.max(rapidez, (bola.v.x * dx + bola.v.z * dz) * Math.hypot(1, pendiente));
    seLevanto = Math.max(seLevanto, bola.p.y - bola.r - altura);
  }

  return { laTomo, rapidez, seLevanto };
}

const problemas: string[] = [];
let casos = 0;
let laMasSeparada = 0;
let laQueMasSeLevanto = 0;
let laMasLenta = Infinity;
for (const sube of [-3, -1.2, -0.4, 0.4, 1.2, 3]) {
  for (const v of [0, -3, 3]) {
    for (const giro of [0, 30, 45, 90, 180]) {
      const nombre = `sube ${sube}, en ${v}, a ${giro}°`;
      const mundo = caminoConRampa(sube, v, giro);
      const [acelerador] = mundo.impulsos;
      const separado = separacion(mundo, acelerador);
      const { laTomo, rapidez, seLevanto } = pasarPorArriba(mundo, acelerador);
      casos++;
      laMasSeparada = Math.max(laMasSeparada, separado);
      laQueMasSeLevanto = Math.max(laQueMasSeLevanto, seLevanto);
      laMasLenta = Math.min(laMasLenta, rapidez);
      if (separado > 0.06) {
        problemas.push(`${nombre}: separado del piso ${separado.toFixed(2)}`);
      }

      if (!laTomo) {
        problemas.push(`${nombre}: no la tomó`);
      }

      if (rapidez < RAPIDEZ_MINIMA) {
        problemas.push(`${nombre}: sale a ${rapidez.toFixed(1)}`);
      }
    }
  }
}

sinProblemas(
  problemas,
  `aceleradores en pendiente: ${casos} casos, separados del piso ${laMasSeparada.toFixed(3)} como mucho, y la pelota sale por lo menos a ${laMasLenta.toFixed(1)} sin levantarse más de ${laQueMasSeLevanto.toFixed(2)}`
);
