/* El barrio que se ve abajo de la cancha, como desde un avión: calles, y en cada terreno una casa con sus árboles y su
   cerca. Donde está la cancha no hay nada, así no se la atraviesa */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Alrededor } from '../cancha/alrededor';
import type { Obra } from '../cancha/obra';
import type { Lugar } from '../cancha/repartir';
import { matColor } from '../comun/colores';
import type { Pieza } from '../comun/piezas';
import {
  arbolDeLejos,
  arbolDelFondo,
  autoDeLejos,
  casaDeLejos,
  casitaDelFondo,
  cercaDeTablas,
  CUANTAS_CASAS,
  CUANTOS_ARBOLES,
  CUANTOS_AUTOS,
  mancha,
  mata
} from './modelos';
import { Porciones, type Puesto } from './porciones';
import { CUADRA, sueloDelBarrio } from './suelo';

/** Cuánto más abajo que el piso más bajo de la cancha está el pasto. Una pelota se da por perdida antes de llegar */
const BAJA = 8;
/** Hasta dónde hay casas, desde el borde de la cancha */
const ALCANCE = 62;
/** Y desde ahí, hasta dónde hay casitas simples. Más allá van pintadas en el suelo */
const FONDO = 90;
/** Lo que ocupa cada cosa: hay que dejarle ese lugar libre */
const RADIO = { casa: 5.6, arbol: 1.9, cerca: 1.2, auto: 2.4 };

/** A qué altura queda el pasto */
export const nivelDelPueblo = (lugares: Lugar[]) =>
  Math.min(...lugares.map(({ origen, mundo }) => origen.y + mundo.caja.y0)) - BAJA;

/** cuanto: 0 = solo el suelo (mientras se edita un mapa), 1 = lo normal */
export function armarPueblo(
  { lugares, centro, radio }: Obra,
  { libre }: Alrededor,
  semilla: number,
  cuanto: number
): THREE.Group {
  const raiz = new THREE.Group();
  raiz.position.set(centro.x, nivelDelPueblo(lugares), centro.z);
  const alcance = radio + ALCANCE;
  raiz.add(sueloDelBarrio(cuanto ? alcance + FONDO : alcance));
  const tirar = azar(semilla * 53 + 11);
  const entre = (desde: number, hasta: number) => desde + tirar() * (hasta - desde);
  /** Donde va la cancha no se pone nada. Los lugares se cuentan desde el centro */
  const entra = (x: number, z: number, r: number) => libre(x + centro.x, z + centro.z, r);

  if (!cuanto) {
    return raiz;
  }

  const porciones = new Porciones();
  const casas: Puesto[] = [];
  const arboles: Puesto[] = [];
  const matas: Puesto[] = [];
  const costados: Puesto[] = [];
  const fondos: Puesto[] = [];
  const autos: Puesto[] = [];
  const casitas: Puesto[] = [];
  const arbolitos: Puesto[] = [];
  const plantar = (x: number, z: number, lista: Puesto[], r: number, chico: number, grande: number) => {
    const tamano = entre(chico, grande);
    if (entra(x, z, r * tamano)) {
      lista.push({ x, z, giro: tirar() * TAU, tamano });
    }
  };

  /** Un terreno. (x, z): el medio de su frente, en la línea del medio de la calle. lado: de qué lado queda */
  const lotear = (x: number, z: number, lado: 1 | -1) => {
    const adentro = (metros: number) => x + lado * metros;
    if (entra(adentro(12), z, RADIO.casa)) {
      casas.push({ x: adentro(11.6), z, giro: (-lado * Math.PI) / 2, tamano: 1 });
      plantar(adentro(7.6), z + lado * 4.6, matas, 1, 0.7, 1);
      plantar(adentro(7.9), z - lado * 0.4 + lado * 2.6, matas, 1, 0.6, 0.8);
    }

    plantar(adentro(entre(5.6, 6.6)), z + lado * entre(5, 6), arboles, RADIO.arbol, 0.75, 1.05);
    plantar(adentro(entre(17, 18.4)), z + entre(-5.6, -1), arboles, RADIO.arbol, 0.8, 1.25);
    plantar(adentro(entre(17, 18.4)), z + entre(1, 5.6), arboles, RADIO.arbol, 0.8, 1.25);
    const alCostado = z - CUADRA.frente / 2;
    if ([9, 12, 15, 18].every(metros => entra(adentro(metros), alCostado, RADIO.cerca))) {
      costados.push({ x: adentro(13.4), z: alCostado, giro: 0, tamano: 1 });
    }

    if (lado > 0 && [-5, 0, 5].every(corre => entra(adentro(20), z + corre, RADIO.cerca))) {
      fondos.push({ x: adentro(20), z, giro: Math.PI / 2, tamano: 1 });
    }

    if (tirar() < 0.3 && entra(adentro(1.6), z, RADIO.auto)) {
      autos.push({ x: adentro(1.6), z: z + entre(-3, 3), giro: lado > 0 ? 0 : Math.PI, tamano: 0.95 });
    }
  };

  /** Un terreno del fondo: tan lejos que ahí no llega la cancha */
  const lotearLejos = (x: number, z: number, lado: 1 | -1) => {
    casitas.push({ x: x + lado * 11.6, z, giro: Math.PI / 2, tamano: entre(0.9, 1.1) });
    arbolitos.push({ x: x + lado * 17.4, z: z + entre(-5, 5), giro: tirar() * TAU, tamano: entre(0.8, 1.2) });
    if (tirar() < 0.6) {
      arbolitos.push({ x: x + lado * 6.4, z: z + 5.4, giro: tirar() * TAU, tamano: entre(0.6, 0.9) });
    }
  };

  const { ancho, largo, terrenos, vereda, frente } = CUADRA;
  const borde = alcance + FONDO;
  for (let x = -Math.ceil(borde / ancho) * ancho; x <= borde; x += ancho) {
    for (let cuadra = -Math.ceil(borde / largo) * largo; cuadra <= borde; cuadra += largo) {
      for (let i = 0; i < terrenos; i++) {
        const z = cuadra + vereda + (i + 0.5) * frente;
        for (const lado of [1, -1] as const) {
          const lejos = Math.hypot(x + lado * 12, z);
          if (lejos < borde && tirar() < cuanto) {
            (lejos < alcance ? lotear : lotearLejos)(x, z, lado);
          }
        }
      }
    }
  }

  const repartir = (lista: Puesto[], cuantos: number, armar: (cual: number) => Pieza[]) => {
    for (let cual = 0; cual < cuantos; cual++) {
      porciones.sumar(
        armar(cual),
        lista.filter((_, i) => (i * 7 + (i >> 2)) % cuantos === cual)
      );
    }
  };

  porciones.sumar(mancha(), arboles);
  repartir(casas, CUANTAS_CASAS, casaDeLejos);
  repartir(arboles, CUANTOS_ARBOLES, arbolDeLejos);
  repartir(autos, CUANTOS_AUTOS, autoDeLejos);
  repartir(casitas, CUANTAS_CASAS, casitaDelFondo);
  porciones.sumar(arbolDelFondo(), arbolitos);
  porciones.sumar(mata(), matas);
  porciones.sumar(cercaDeTablas(12.6), costados);
  porciones.sumar(cercaDeTablas(CUADRA.frente), fondos);
  raiz.add(...porciones.mallas(matColor({ roughness: 1 })));
  return raiz;
}
