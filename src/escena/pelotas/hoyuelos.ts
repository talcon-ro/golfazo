/* Los hoyuelos de la pelota de golf, repartidos con la espiral de Fibonacci */
import type * as THREE from 'three';
import type { Direccion } from './dibujo';
import { texturaDeEsfera } from './textura';

/** cuantos: en toda la pelota. radio: el de cada uno. hondo: cuánto se marcan */
interface Hoyuelos {
  cuantos: number;
  radio: number;
  hondo: number;
}
/** Como una pelota de verdad */
const FINOS: Hoyuelos = { cuantos: 330, radio: 0.098, hondo: 0.62 };
/** Pocos y grandes, de juguete, como todo en la cancha. De lejos se siguen leyendo: los finos se vuelven ruido */
const DE_JUGUETE: Hoyuelos = { cuantos: 92, radio: 0.172, hondo: 0.4 };
/** Para las canchas de dibujito */
const DE_DIBUJITO: Hoyuelos = { cuantos: 130, radio: 0.13, hondo: 1.1 };

/** el ángulo de oro, en radianes */
const GIRO = 2.399963;
/* Para no mirarlos todos en cada punto, se guardan por franja de altura */
const FRANJAS = 24;
const franjaDe = (y: number) => Math.min(FRANJAS - 1, ((Math.acos(y) / Math.PI) * FRANJAS) | 0);

/** Los centros, repartidos parejo y guardados en su franja y en las de al lado */
function repartir({ cuantos, radio }: Hoyuelos): Direccion[][] {
  const porFranja: Direccion[][] = Array.from({ length: FRANJAS }, () => []);
  const alcance = Math.ceil((radio / Math.PI) * FRANJAS);
  for (let i = 0; i < cuantos; i++) {
    const y = 1 - (2 * (i + 0.5)) / cuantos;
    const r = Math.sqrt(1 - y * y);
    const centro: Direccion = [Math.cos(i * GIRO) * r, y, Math.sin(i * GIRO) * r];
    for (let vecina = franjaDe(y) - alcance; vecina <= franjaDe(y) + alcance; vecina++) {
      porFranja[vecina]?.push(centro);
    }
  }

  return porFranja;
}

function masCercano(centros: Direccion[], x: number, y: number, z: number) {
  let lejos = 9;
  let centro: Direccion | null = null;
  for (const este of centros) {
    const d = (este[0] - x) ** 2 + (este[1] - y) ** 2 + (este[2] - z) ** 2;
    if (d < lejos) {
      lejos = d;
      centro = este;
    }
  }

  return { centro, lejos: Math.sqrt(lejos) };
}

/** El relieve de una pelota con esos hoyuelos: hacia dónde mira la superficie en cada punto */
function relieveDe(hoyuelos: Hoyuelos): THREE.DataTexture {
  const { radio, hondo } = hoyuelos;
  const porFranja = repartir(hoyuelos);

  /** Cuánto se inclina la superficie: a lo largo de la vuelta y de polo a polo */
  const inclinacion = (x: number, y: number, z: number, vuelta: number): [number, number] => {
    const { centro, lejos } = masCercano(porFranja[franjaDe(y)], x, y, z);
    if (!centro || lejos >= radio) {
      return [0, 0];
    }

    const cuanto = Math.sin((lejos / radio) * Math.PI) * hondo;
    const [dx, dy, dz] = [centro[0] - x, centro[1] - y, centro[2] - z];
    const [seno, coseno] = [Math.sin(vuelta), Math.cos(vuelta)];
    const alEje = Math.sin(Math.acos(y));
    const largo = lejos || 1;
    return [
      ((dx * seno + dz * coseno) / largo) * cuanto,
      ((dx * coseno * y + dy * alEje + dz * -seno * y) / largo) * cuanto
    ];
  };

  return texturaDeEsfera((x, y, z, vuelta) => {
    const [nx, ny] = inclinacion(x, y, z, vuelta);
    const k = 1 / Math.hypot(nx, ny, 1);
    return [(nx * k * 0.5 + 0.5) * 255, (ny * k * 0.5 + 0.5) * 255, (k * 0.5 + 0.5) * 255];
  });
}

const guardados = new Map<Hoyuelos, THREE.DataTexture>();
/** Se dibujan la primera vez que hacen falta */
function relieve(hoyuelos: Hoyuelos): THREE.DataTexture {
  const textura = guardados.get(hoyuelos) ?? relieveDe(hoyuelos);
  guardados.set(hoyuelos, textura);
  return textura;
}

/** Para las que se ven lejos o en el menú */
export const normalesGolf = () => relieve(FINOS);
/** Para las que juegan */
export const normalesDeJuguete = () => relieve(DE_JUGUETE);
/** Para las que juegan en una cancha de dibujito: de cada hoyuelo se pinta solo una rayita */
export const normalesDeDibujito = () => relieve(DE_DIBUJITO);
