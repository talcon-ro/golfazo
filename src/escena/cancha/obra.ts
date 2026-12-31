/* La cancha a medio armar: cada archivo de esta carpeta le agrega su parte */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { NIVEL_MAR } from '../bahia/mar';
import type { Pieza } from '../comun/piezas';
import type { Sitio } from '../personajes/tipos';
import type { Puesto } from './adornos';
import { Malla } from './malla';
import type { Lugar } from './repartir';

/** Cuánto baja una torre desde su techo */
export const ALTO_TORRE = 42;

/** Un círculo donde ya hay algo */
export interface Ocupado {
  x: number;
  z: number;
  r: number;
  /** hasta qué altura llega */
  y?: number;
}

/** El techo de una torre cubierto de pasto */
export interface Loma extends V3 {
  ancho: number;
  largo: number;
  /** en radianes */
  giro: number;
}

/** Los triángulos de un piso, y de qué hoyo es cada punto */
export interface PisoEnObra {
  malla: Malla;
  hoyos: number[];
}

/** Todo lo que comparten las partes mientras se arma la cancha */
export interface Obra {
  lugares: Lugar[];
  tema: Tema;
  /** mundo de vidrio, sobre el mar */
  aero: boolean;
  /** solo el hoyo, sin nada alrededor: mientras se edita un mapa */
  solo: boolean;
  /** hasta dónde bajan las paredes */
  fondo: number;
  azar: () => number;
  /** paredes, torres y bloques */
  macizo: Malla;
  piso: PisoEnObra;
  /** los que no se ven jugando: solo se dibujan mientras se edita un mapa */
  pisoFantasma: PisoEnObra;
  pisoFalso: PisoEnObra;
  /** franjas de aviso y baldosas de salida */
  marcas: Malla;
  adornos: Puesto[];
  /** obstáculos de gel, en los mundos de vidrio */
  geles: Pieza[];
  ocupado: Ocupado[];
  /** dónde puede crecer pasto alto */
  lomas: Loma[];
  /** dónde va el público: pilares y techos de las torres */
  pilares: V3[];
  sitios: Sitio[];
  caja: { x0: number; x1: number; z0: number; z1: number };
  centro: V3;
  radio: number;
}

/** Un hoyo mientras se lo dibuja, con sus colores ya elegidos */
export interface HoyoEnObra extends Lugar {
  numero: number;
  colorPiso: string;
  colorPared: string;
  /** los dos tonos más claros de la pared: arriba y por dentro */
  colorTapa: THREE.Color;
  colorDentro: THREE.Color;
  colorObstaculo: string;
  colorTapaObstaculo: THREE.Color;
}

/** Mezcla el color con blanco. k: cuánto, de 0 a 1 */
export const aclara = (color: string, k: number) =>
  new THREE.Color(color).lerp(new THREE.Color('#ffffff'), k);
/** Lo mismo, hacia el negro */
export const oscurece = (color: string, k: number) => new THREE.Color(color).multiplyScalar(1 - k);

/** Pasa un punto del hoyo a la cancha armada */
export const enCancha = (origen: V3, x: number, y: number, z: number) => [
  x + origen.x,
  y + origen.y,
  z + origen.z
];

function cajaDe(lugares: Lugar[]) {
  const caja = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
  for (const { mundo, origen } of lugares) {
    for (const v of mundo.contornos.flat()) {
      caja.x0 = Math.min(caja.x0, v.x + origen.x);
      caja.x1 = Math.max(caja.x1, v.x + origen.x);
      caja.z0 = Math.min(caja.z0, v.z + origen.z);
      caja.z1 = Math.max(caja.z1, v.z + origen.z);
    }
  }

  return caja;
}

/** La obra vacía, con los colores del tema */
export function empezarObra(lugares: Lugar[], tema: Tema, semilla: number, solo: boolean): Obra {
  const aero = !!tema.aero;
  const macizo = new Malla();
  if (tema.tinta) {
    macizo.bisel = 0.15;
  }

  const caja = cajaDe(lugares);
  return {
    lugares,
    tema,
    aero,
    solo,
    fondo: aero ? NIVEL_MAR - 1.5 : -ALTO_TORRE,
    azar: azar(semilla * 97 + 5),
    macizo,
    piso: { malla: new Malla(), hoyos: [] },
    pisoFantasma: { malla: new Malla(), hoyos: [] },
    pisoFalso: { malla: new Malla(), hoyos: [] },
    marcas: new Malla(),
    adornos: [],
    geles: [],
    ocupado: [],
    lomas: [],
    pilares: [],
    sitios: [],
    caja,
    centro: { x: (caja.x0 + caja.x1) / 2, y: 0, z: (caja.z0 + caja.z1) / 2 },
    radio: Math.hypot(caja.x1 - caja.x0, caja.z1 - caja.z0) / 2
  };
}

/** Un hoyo con los colores que le tocan: los suyos, si los tiene, o los de la cancha */
export function hoyoEnObra(obra: Obra, numero: number): HoyoEnObra {
  const lugar = obra.lugares[numero];
  const { piso, pared, obst } = { ...obra.tema, ...lugar.mundo.datos.colores };
  return {
    ...lugar,
    numero,
    colorPiso: piso,
    colorPared: pared,
    colorTapa: aclara(pared, 0.3),
    colorDentro: aclara(pared, 0.06),
    colorObstaculo: obst,
    colorTapaObstaculo: aclara(obst, 0.25)
  };
}
