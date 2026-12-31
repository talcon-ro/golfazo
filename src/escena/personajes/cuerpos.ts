/* Arma el cuerpo de cada especie con sus piezas, en la pose que toca */
import * as THREE from 'three';
import type { Tema } from '../../configuracion/colores/tema';
import { ponerCara, SIN_CEJAS, type FormaDeCara, type Gesto } from './cara';
import { CREMA } from './nacer';
import type { Cuerpo } from './poses';
import { ponerEspiritu } from './espiritus';
import type { Acto, Animo, Bicho, Especie, Espiritu, Vecino } from './tipos';
import type { Tropa } from './tropa';
import { altoDeVecino, esVecino, ponerVecino } from './vecinos';

const { sin } = Math;

/** Todo lo que hace falta para dibujar a uno */
export interface Retrato {
  tropa: Tropa;
  tema: Tema;
  bicho: Bicho;
  /** dónde está parado */
  lugar: THREE.Matrix4;
  cuerpo: Cuerpo;
  gesto: Gesto;
  /** su propio reloj */
  t: number;
  animo: Animo;
  acto: Acto;
}

const cabeza = new THREE.Matrix4();
const LADOS = [1, -1] as const;

const claro = (color: string, cuanto: number) =>
  '#' + new THREE.Color(color).lerp(new THREE.Color('#ffffff'), cuanto).getHexString();

/** Cuánto sube cada especie al que tiene arriba */
export const altoDe = (especie: Especie) => (esVecino(especie) ? altoDeVecino(especie) : ALTO[especie]);
const ALTO = { maceta: 0.82, capi: 0.93, cubo: 0.92, hoyuelo: 0.93, farol: 1.35, paraguas: 1.45 };

/** De dónde salen los brazos */
const HOMBRO = { maceta: { x: 0.35, y: 0.6 }, cubo: { x: 0.36, y: 0.56 }, hoyuelo: { x: 0.35, y: 0.6 } };

/** Dibuja a uno entero */
export function ponerBicho(r: Retrato) {
  const { especie } = r.bicho;
  if (especie === 'capi') {
    ponerCarpincho(r);
    return;
  }

  if (esVecino(especie)) {
    ponerVecino(r, especie);
    return;
  }

  if (especie === 'farol' || especie === 'paraguas') {
    ponerEspiritu(r, especie);
    return;
  }

  ponerBrazosYPiernas(r, especie);
  const cara = { maceta: ponerMaceta, cubo: ponerBaldosa, hoyuelo: ponerHoyuelo }[especie](r);
  ponerCara(r.tropa, r.lugar, cara, r.gesto);
  ponerEnLaBoca(r, cara);
}

function ponerBrazosYPiernas(
  { tropa, bicho, lugar, cuerpo }: Retrato,
  especie: Exclude<Especie, 'capi' | Espiritu | Vecino>
) {
  const { color, colorZapas } = bicho;
  const cadera = especie === 'cubo' ? 0.15 : 0.12;
  const hombro = HOMBRO[especie];
  for (const lado of LADOS) {
    const pierna = { x: lado * cadera, y: 0.235, rx: lado * cuerpo.piernas, ry: lado * 0.12 };
    tropa.poner('zapa', lugar, pierna, colorZapas);
    tropa.poner('suela', lugar, pierna);
    const { abre, adelanta } = lado > 0 ? cuerpo.brazo1 : cuerpo.brazo2;
    const brazo = { x: lado * hombro.x, y: hombro.y, rx: adelanta, rz: lado * abre };
    tropa.poner('brazo', lugar, brazo, color);
    tropa.poner('guante', lugar, brazo);
    if (lado > 0 && (bicho.mano === 'banderin' || bicho.mano === 'dedo')) {
      tropa.poner(bicho.mano, lugar, brazo, colorDeObjeto(bicho));
    }
  }
}

/** Los objetos usan el color de los detalles, salvo que sea tan claro que no se vea */
const colorDeObjeto = (bicho: Bicho) =>
  bicho.colorDetalle === CREMA ? bicho.colorZapas : bicho.colorDetalle;

function ponerMaceta(r: Retrato): FormaDeCara {
  const { tropa, lugar, bicho, cuerpo } = r;
  tropa.poner('maceta', lugar, { y: 0.22 }, bicho.color);
  tropa.poner('tierra', lugar, { y: 0.22 });
  tropa.poner('guarda', lugar, { y: 0.22 }, bicho.colorDetalle);
  if (bicho.gala) {
    // con pena la planta se cae para adelante; si no, se hamaca
    const caida = r.animo === 'lamento' ? { rx: cuerpo.gala } : { rz: cuerpo.gala };
    tropa.poner(bicho.gala, lugar, { y: 0.79, ...caida, tamano: 1.15 });
  }

  return {
    ojos: bicho.ojos,
    separacion: 0.125,
    y: 0.585,
    z: 0.3,
    giro: 0.36,
    tamano: 1.05,
    colorParpado: bicho.color,
    boca: { y: 0.44, z: 0.3 }
  };
}

/** Bicho de bloque con pasto arriba y, si tiene uno o tres ojos, la bandera de un hoyo */
function ponerBaldosa({ tropa, tema, lugar, bicho, cuerpo, gesto, t }: Retrato): FormaDeCara {
  tropa.poner('cubo', lugar, {}, bicho.color);
  tropa.poner('labio', lugar, {}, claro(bicho.color, 0.42));
  tropa.poner('tapete', lugar, {}, tema.piso);
  const mastil = { x: 0.2, y: 0.925, z: -0.14, rz: cuerpo.gala * 0.6 };
  tropa.poner('asta', lugar, mastil);
  tropa.poner('pano', lugar, { ...mastil, ry: -0.5 + sin(t * 2.3) * 0.28 }, bicho.colorDetalle);
  gesto.cejas = SIN_CEJAS;
  const ciclope = bicho.ojos === 1;
  return {
    ojos: bicho.ojos,
    separacion: ciclope ? 0.145 : 0.2,
    y: ciclope ? 0.63 : 0.62,
    z: 0.3,
    giro: 0,
    tamano: ciclope ? 1.75 : 0.92,
    colorParpado: bicho.color,
    boca: { y: 0.4, z: 0.305, tamano: 1.25 }
  };
}

/** Pelota de golf con visera */
function ponerHoyuelo(r: Retrato): FormaDeCara {
  const { tropa, lugar, bicho, gesto } = r;
  tropa.poner('golf', lugar, {}, bicho.color);
  if (r.tema.navidad) {
    tropa.poner('gorroNavidad', lugar, { y: 0.8, z: -0.03, rx: -0.12, tamano: 1.35 });
  } else {
    tropa.poner('visera', lugar, {}, bicho.colorDetalle);
  }

  gesto.cejas = SIN_CEJAS;
  return {
    ojos: bicho.ojos,
    separacion: 0.13,
    y: 0.615,
    z: 0.335,
    giro: 0.36,
    tamano: 1,
    colorParpado: claro(bicho.colorDetalle, 0.35),
    boca: { y: 0.475, z: 0.352 }
  };
}

/** La corneta y el largavista van delante de la cara */
function ponerEnLaBoca({ tropa, lugar, bicho, t, animo, acto }: Retrato, { y, z, boca }: FormaDeCara) {
  if (bicho.mano === 'corneta') {
    const sopla = sin(t * (animo === 'festejo' ? 16 : 1.4)) * 0.05;
    tropa.poner(
      'corneta',
      lugar,
      { y: boca.y - 0.03, z: boca.z + 0.02, rx: -0.18 + sopla },
      colorDeObjeto(bicho)
    );
  } else if (bicho.mano === 'largavista') {
    tropa.poner(
      'largavista',
      lugar,
      acto === 'mira' ? { y, z: z + 0.09 } : { y: 0.3, z: z + 0.02, rx: 0.9, tamano: 0.9 }
    );
  }
}

const PATAS_DE_CARPINCHO = [
  { x: 0.2, z: 0.22, sentido: 1 },
  { x: -0.2, z: 0.22, sentido: -1 },
  { x: 0.2, z: -0.34, sentido: -1 },
  { x: -0.2, z: -0.34, sentido: 1 }
];

function ponerCarpincho({ tropa, lugar, bicho, cuerpo, gesto, t }: Retrato) {
  const { color, colorDetalle } = bicho;
  tropa.poner('capi', lugar, {}, color);
  for (const { x, z, sentido } of PATAS_DE_CARPINCHO) {
    tropa.poner('capiPata', lugar, { x, y: 0.3, z, rx: cuerpo.piernas * sentido }, color);
  }

  if (bicho.bufanda) {
    tropa.poner('bufanda', lugar, { y: 0.625, z: 0.37, rx: 0.85, tamano: 1.02 }, colorDetalle);
  }

  tropa.ubicar(cabeza, lugar, {
    y: 0.66,
    z: 0.42,
    rx: cuerpo.cabeza,
    ry: sin(t * 0.7) * 0.16,
    rz: sin(t * 0.45) * 0.05
  });
  tropa.poner('capiCab', cabeza, {}, color);
  tropa.poner('capiDet', cabeza);
  if (bicho.gala === 'gorra') {
    tropa.poner('gorra', cabeza, { y: 0.175, z: 0.03, rx: -0.16, tamano: 1.16 }, colorDetalle);
  } else if (bicho.gala === 'lentes') {
    tropa.poner('lentes', cabeza, { y: 0.175, z: 0.3, rx: -0.08, tamano: 1.22 });
  } else if (bicho.gala) {
    tropa.poner(bicho.gala, cabeza, { y: 0.285, z: 0.02, rz: cuerpo.gala * 0.5 });
  }

  const cara: FormaDeCara = {
    ojos: 2,
    separacion: 0.168,
    y: 0.15,
    z: 0.232,
    giro: 0.5,
    tamano: 0.84,
    colorParpado: color,
    boca: { y: -0.085, z: 0.466, tamano: 0.85 }
  };
  ponerCara(tropa, cabeza, cara, gesto);
}
