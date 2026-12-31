/* Reparte los árboles, los matorrales y los pastos de Colina Sakura. Ninguno tapa por dónde se juega */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Alrededor } from '../cancha/alrededor';
import type { Loma, Obra } from '../cancha/obra';
import { ADORNOS } from '../adornos/adornos';
import { bordeCerca } from '../cancha/alrededor';
import { fundir } from '../comun/piezas';
import { ARBOLES, MATORRALES, PASTOS, type Planta } from './arboles';
import { geometriaDeHojas } from './hojas';
import { matHojas, matSinContorno } from './matHojas';
import type { Terreno } from './terreno';

/** Dónde va una copia. giro: en radianes */
interface Lugar {
  x: number;
  y: number;
  z: number;
  giro: number;
  tamano: number;
}

/** Hasta dónde hay árboles de verdad, desde el borde de la cancha. Más allá, el bosque va pintado en las lomas */
const ALCANCE = 74;
/** Cuántas veces se busca lugar para un árbol y para un matorral */
const INTENTOS = { arboles: 1100, matorrales: 500 };
/** Metros libres entre el pasto alto y el borde de un hoyo */
const LEJOS_DE_LA_CANCHA = 0.8;

/** Un modelo repetido en todos esos lugares */
function repetir(geometria: THREE.BufferGeometry, material: THREE.Material, lugares: Lugar[]) {
  const malla = new THREE.InstancedMesh(geometria, material, lugares.length);
  const ayuda = new THREE.Object3D();
  lugares.forEach(({ x, y, z, giro, tamano }, i) => {
    ayuda.position.set(x, y, z);
    ayuda.rotation.y = giro;
    ayuda.scale.setScalar(tamano);
    ayuda.updateMatrix();
    malla.setMatrixAt(i, ayuda.matrix);
  });
  malla.frustumCulled = false;
  return malla;
}

/** Pone cada planta en los lugares que le tocaron */
export function plantar(
  padre: THREE.Group,
  plantas: Planta[],
  lugares: Lugar[],
  semilla: number,
  enElValle = false
) {
  plantas.forEach((planta, cual) => {
    const suyos = lugares.filter((_, i) => i % plantas.length === cual);
    if (suyos.length) {
      padre.add(repetir(geometriaDeHojas(planta.hojas, semilla + cual), matHojas(enElValle), suyos));
      if (planta.tronco.length) {
        padre.add(repetir(fundir(planta.tronco, true), matSinContorno(), suyos));
      }
    }
  });
}

/** Lo que crece en el suelo del valle */
export function plantarValle(
  raiz: THREE.Group,
  terreno: Terreno,
  { centro, radio, ocupado }: Obra,
  { libre }: Alrededor,
  semilla: number
) {
  const tirar = azar(semilla * 29 + 3);
  const alcance = radio + ALCANCE;
  const alAzar = () => {
    const a = tirar() * TAU;
    const r = Math.sqrt(tirar()) * alcance;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const seco = (x: number, z: number, margen: number) =>
    terreno.rio(x, z) > margen && terreno.camino(x, z) > margen;
  const lugar = (x: number, z: number, tamano: number): Lugar => ({
    x,
    y: terreno.suelo(x, z) - 0.1,
    z,
    giro: tirar() * TAU,
    tamano
  });

  const arboles: Lugar[] = [];
  for (let i = 0; i < INTENTOS.arboles; i++) {
    const [x, z] = alAzar();
    const tupido = terreno.bosque(x, z);
    // en el prado hay alguno suelto; en el bosque, bien juntos
    const separados = tupido > 0.25 ? 3.4 : 11;
    if (
      seco(x, z, 2.5) &&
      libre(x + centro.x, z + centro.z, 3) &&
      arboles.every(q => Math.hypot(q.x - x, q.z - z) > separados)
    ) {
      arboles.push(lugar(x, z, 0.75 + tirar() * 0.4));
    }
  }

  const matorrales: Lugar[] = [];
  for (let i = 0; i < INTENTOS.matorrales; i++) {
    const [x, z] = alAzar();
    if (seco(x, z, 0.8) && terreno.bosque(x, z) > 0.12) {
      matorrales.push(lugar(x, z, 0.8 + tirar() * 0.9));
    }
  }

  // y al pie de cada torre, para que no parezca clavada en el pasto
  for (const { x, z, r } of ocupado) {
    for (let i = 0; i < 5; i++) {
      const a = tirar() * TAU;
      const [u, v] = [x - centro.x + Math.cos(a) * r * 0.86, z - centro.z + Math.sin(a) * r * 0.86];
      if (seco(u, v, 0.3)) {
        matorrales.push(lugar(u, v, 0.9 + tirar() * 0.8));
      }
    }
  }

  plantar(raiz, ARBOLES, arboles, semilla, true);
  plantar(raiz, MATORRALES, matorrales, semilla + 50, true);
}

/** El pasto alto de las lomas: en los bordes, para que no se vean rectos, y alguno suelto en el medio. Es más bajo que las
    paredes de la cancha, y no crece pegado a ellas */
export function plantarLomas(raiz: THREE.Group, obra: Obra, semilla: number) {
  const tirar = azar(semilla * 17 + 7);
  const pastos: Lugar[] = [];
  const entra = (x: number, z: number) =>
    !obra.lugares.some(({ mundo, origen }) =>
      bordeCerca(mundo.contornos, x - origen.x, z - origen.z, LEJOS_DE_LA_CANCHA)
    ) &&
    !obra.adornos.some(
      ({ id, x: ax, z: az, escala }) => Math.hypot(ax - x, az - z) < ADORNOS[id].radio * escala[0] * 0.6
    );
  for (const loma of obra.lomas) {
    for (const [u, v] of puntosDeLoma(loma, tirar)) {
      const [c, s] = [Math.cos(loma.giro), Math.sin(loma.giro)];
      const [x, z] = [loma.x + u * c + v * s, loma.z - u * s + v * c];
      if (entra(x, z)) {
        pastos.push({ x, y: loma.y, z, giro: tirar() * TAU, tamano: 0.55 + tirar() * 0.5 });
      }
    }
  }

  plantar(raiz, PASTOS, pastos, semilla + 90);
}

/** Lugares en una loma, contados desde su centro */
function puntosDeLoma({ ancho, largo }: Loma, tirar: () => number): [number, number][] {
  const puntos: [number, number][] = [];
  const orilla = 0.16;
  for (const lado of [-1, 1]) {
    for (let u = -ancho / 2 + 0.3; u < ancho / 2; u += 0.45 + tirar() * 0.4) {
      puntos.push([u, lado * (largo / 2 - orilla - tirar() * 0.2)]);
    }

    for (let v = -largo / 2 + 0.3; v < largo / 2; v += 0.45 + tirar() * 0.4) {
      puntos.push([lado * (ancho / 2 - orilla - tirar() * 0.2), v]);
    }
  }

  for (let i = 0; i < ancho * largo * 0.22; i++) {
    puntos.push([(tirar() - 0.5) * (ancho - 1), (tirar() - 0.5) * (largo - 1)]);
  }

  return puntos;
}
