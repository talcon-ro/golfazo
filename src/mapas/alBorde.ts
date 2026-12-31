/* Los bordes portal van siempre sobre el borde de un camino. Acá se busca dónde entra cada uno, para que en el creador
   se peguen solos */

import { giroCorto, GRADO } from '../comun/numeros';
import { bordesLibres, type BordeLibre } from './enganche';
import { con, r3 } from './piezas';
import type { HoyoMapa, Pieza } from './tipos';

/** Dónde quedaría un borde portal: lugar, giro, altura y largo */
type Medidas = Required<Pick<Pieza, 'x' | 'v' | 'g' | 'h' | 'la'>>;
interface LugarEnElBorde extends Medidas {
  /** Metros desde donde está ahora */
  distancia: number;
  /** Número de la pieza de camino */
  camino: number;
  /** Es el final de un camino, no un costado */
  esUnaPunta: boolean;
}

/** En un borde más corto que esto no entra */
const LARGO_MINIMO = 0.9;
/** Hasta esta diferencia, en metros o en grados, se toma como que ya está en su lugar */
const CASI_NADA = 0.05;
/** Cuando se lo trae de otro lado y cae así de cerca del medio, va al medio */
const CERCA_DEL_MEDIO = 0.4;

/** Un lugar por cada borde libre, del más cercano al más lejano */
export function lugaresEnElBorde(paso: Pieza, piezas: Pieza[]): LugarEnElBorde[] {
  return bordesLibres(piezas)
    .filter(({ largo }) => largo >= LARGO_MINIMO)
    .map(libre => lugarEn(libre, paso))
    .sort((uno, otro) => uno.distancia - otro.distancia);
}
function lugarEn({ borde, largo, camino, esUnaPunta }: BordeLibre, paso: Pieza): LugarEnElBorde {
  const { a, b, alturaA, alturaB, afueraX, afueraV } = borde;
  const [dx, dv] = [(b[0] - a[0]) / largo, (b[1] - a[1]) / largo];
  const la = Math.min(con(paso).la, largo);
  // metros desde la punta `a`, sin que sobresalga por ninguna de las dos
  const masCerca = (paso.x - a[0]) * dx + (paso.v - a[1]) * dv;
  let metros = Math.max(la / 2, Math.min(largo - la / 2, masCerca));
  const distancia = Math.hypot(a[0] + dx * metros - paso.x, a[1] + dv * metros - paso.v);
  if (distancia > CASI_NADA && Math.abs(metros - largo / 2) < CERCA_DEL_MEDIO) {
    metros = largo / 2;
  }

  return {
    x: r3(a[0] + dx * metros),
    v: r3(a[1] + dv * metros),
    g: r3(giroCorto(Math.atan2(afueraV, afueraX) / GRADO - 90)),
    h: r3(alturaA + ((alturaB - alturaA) * metros) / largo),
    la: r3(la),
    distancia,
    camino,
    esUnaPunta
  };
}
const ponerEn = (paso: Pieza, { x, v, g, h, la }: Medidas) => Object.assign(paso, { x, v, g, h, la });

/** ¿Ya está sobre el borde de un camino, mirando para afuera? */
export function estaEnElBorde(paso: Pieza, piezas: Pieza[]): boolean {
  return lugaresEnElBorde(paso, piezas).some(({ distancia, g, la }) => {
    const desviado = Math.abs(giroCorto(paso.g - g));
    return distancia < CASI_NADA && desviado < 1 && con(paso).la < la + CASI_NADA;
  });
}
/** Lo lleva al borde más cercano, si hay uno a mano. Devuelve si lo hizo */
export function pegarAlBorde(paso: Pieza, piezas: Pieza[], alcance = Infinity): boolean {
  const [lugar] = lugaresEnElBorde(paso, piezas);
  if (!lugar || lugar.distancia > alcance) {
    return false;
  }

  ponerEn(paso, lugar);
  return true;
}
/** Después de cambiar un camino, sus bordes portal lo siguen. Si se puede, sin cambiar de costado */
export function acomodarPasos({ piezas }: HoyoMapa) {
  for (const paso of piezas) {
    if (paso.t !== 'paso' || estaEnElBorde(paso, piezas)) {
      continue;
    }

    // girar un cuarto de vuelta cuesta tanto como correrse dos metros
    const costo = ({ distancia, g }: LugarEnElBorde) => distancia + Math.abs(giroCorto(g - paso.g)) / 45;
    const aMano = lugaresEnElBorde(paso, piezas).filter(({ distancia }) => distancia < 3);
    const [mejor] = aMano.sort((uno, otro) => costo(uno) - costo(otro));
    if (mejor) {
      ponerEn(paso, mejor);
    }
  }
}

/** Pone uno recién hecho cerca de donde está: mejor en la punta de un camino que en un costado, y nunca pegado a la
    salida si hay otro lugar */
export function ubicarPaso(paso: Pieza, piezas: Pieza[]) {
  const salidas = piezas.filter(pieza => pieza.t === 'salida');
  ponerEnElMejor(paso, piezas, ({ distancia, esUnaPunta, x, v }) => {
    const estorba = salidas.some(salida => Math.hypot(salida.x - x, salida.v - v) < 3);
    return distancia - (esUnaPunta ? 3 : 0) + (estorba ? 20 : 0);
  });
}
/** Pone la pareja de otro: enfrente, y en otro camino si hay */
export function ubicarPareja(paso: Pieza, primero: Pieza, piezas: Pieza[]) {
  const suCamino = lugaresEnElBorde(primero, piezas)[0]?.camino;
  ponerEnElMejor(paso, piezas, ({ distancia, g, camino }) => {
    // 0 si se miran de frente, 8 si miran para el mismo lado
    const deEspaldas = (1 + Math.cos((g - primero.g) * GRADO)) * 4;
    return distancia + deEspaldas + (camino === suCamino ? 40 : 0);
  });
}
function ponerEnElMejor(paso: Pieza, piezas: Pieza[], puntaje: (lugar: LugarEnElBorde) => number) {
  const otros = piezas.filter(pieza => pieza.t === 'paso' && pieza.i !== paso.i);
  const estaLibre = (lugar: LugarEnElBorde) =>
    !otros.some(otro => Math.hypot(otro.x - lugar.x, otro.v - lugar.v) < (con(otro).la + lugar.la) / 2);
  const lugares = lugaresEnElBorde(paso, piezas).sort((uno, otro) => puntaje(uno) - puntaje(otro));
  const mejor = lugares.find(estaLibre) ?? lugares[0];
  if (mejor) {
    ponerEn(paso, mejor);
  }
}
