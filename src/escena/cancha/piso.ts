/* El piso de cada hoyo, recortado alrededor de las copas, y la baldosa de salida */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { MEDIDAS } from '../../configuracion/medidas';
import { distSeg } from '../../mundo/geometria';
import type { Mundo } from '../../mundo/tipos';
import { pisoProfundo } from '../comun/colores';
import { aclara, enCancha, type HoyoEnObra, type Obra } from './obra';

/** Las copas que se dibujan. En el creador, un mapa a medio hacer puede no tener */
export const copasDe = (mundo: Mundo) => (mundo.datos.falta?.includes('h') ? [] : mundo.hoyos);

/** Los tres lados de un triángulo guardado como nueve números seguidos */
const LADOS = [
  [0, 3],
  [3, 6],
  [6, 0]
];
const SIN_COPA: V3 = { x: 1e5, y: 1e5, z: 1e5 };
/** Lo que vale para un piso que se ve igual en cualquier hoyo */
const DE_TODOS = 1000;

/** ¿El punto cae dentro del polígono? Visto de arriba */
export function dentro(poligono: V3[], x: number, z: number) {
  let adentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const a = poligono[i];
    const b = poligono[j];
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) {
      adentro = !adentro;
    }
  }

  return adentro;
}

/** El shader recorta una sola copa por triángulo: si uno toca dos, se parte por la mitad hasta que cada pedazo toque una */
function recortarCopas(
  copas: V3[],
  triangulo: number[],
  dibujar: (triangulo: number[], copa: V3) => void,
  partido = 0
) {
  const t = triangulo;
  const toca = (copa: V3) =>
    dentro(
      [0, 3, 6].map(i => ({ x: t[i], y: 0, z: t[i + 2] })),
      copa.x,
      copa.z
    ) ||
    LADOS.some(
      ([i, j]) => distSeg(copa.x, copa.z, t[i], t[i + 2], t[j], t[j + 2]) < MEDIDAS.RADIO_HOYO + 0.06
    );
  const tocadas = copas.length > 1 ? copas.filter(toca) : copas;
  if (tocadas.length < 2 || partido > 14) {
    dibujar(t, tocadas[0] ?? copas[0] ?? SIN_COPA);
    return;
  }

  // se parte el lado más largo
  let a = 0;
  let masLargo = 0;
  for (const [i, j] of LADOS) {
    const largo = Math.hypot(t[j] - t[i], t[j + 2] - t[i + 2]);
    if (largo > masLargo) {
      masLargo = largo;
      a = i;
    }
  }

  const b = (a + 3) % 9;
  const c = (a + 6) % 9;
  const punta = (i: number) => t.slice(i, i + 3);
  const medio = [0, 1, 2].map(q => (t[a + q] + t[b + q]) / 2);
  recortarCopas(copas, [...punta(a), ...medio, ...punta(c)], dibujar, partido + 1);
  recortarCopas(copas, [...medio, ...punta(b), ...punta(c)], dibujar, partido + 1);
}

/** Agrega el piso de un hoyo, con los agujeros de las copas */
export function ponerPiso(obra: Obra, { mundo, origen, numero, colorPiso }: HoyoEnObra) {
  const copas = copasDe(mundo);
  const dibujo = obra.aero ? (mundo.datos.suelo ?? numero) % 6 : numero;
  for (let i = 0; i < mundo.piso.length; i += 9) {
    const propio = mundo.datos.pisos[mundo.pisoDeCadaUno[i / 9]];
    recortarCopas(copas, mundo.piso.slice(i, i + 9), (t, copa) => {
      const punta = (j: number) => enCancha(origen, t[j], t[j + 1], t[j + 2]);
      obra.piso.triangulo(punta(0), punta(3), punta(6), propio?.c ?? colorPiso, [
        [dibujo, copa.x + origen.x, copa.z + origen.z, copa.y + origen.y]
      ]);
      const hoyo = propio?.f ? DE_TODOS : numero;
      obra.hoyoDelPiso.push(hoyo, hoyo, hoyo);
    });
  }
}

/** Un tono del mismo piso: más oscuro, o más claro si el piso ya es muy oscuro. Nunca blanco: se perdería la pelota blanca */
function colorDeSalida(piso: string): THREE.Color {
  const { l: claridad } = new THREE.Color(piso).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  return claridad < 0.3 ? aclara(piso, 0.14) : pisoProfundo(new THREE.Color(piso)).multiplyScalar(0.5);
}

/** La baldosa oscura de donde se sale. `falta` con una "s": el mapa no tiene salida */
export function ponerBaldosaDeSalida(obra: Obra, { mundo, origen, colorPiso }: HoyoEnObra) {
  if (mundo.datos.falta?.includes('s')) {
    return;
  }

  const { x, y, z } = mundo.salida;
  const lado = 0.42;
  const en = (dx: number, dz: number) => enCancha(origen, x + dx, y + 0.012, z + dz);
  obra.marcas.cuadrado(
    en(-lado, lado),
    en(lado, lado),
    en(lado, -lado),
    en(-lado, -lado),
    colorDeSalida(colorPiso)
  );
}
