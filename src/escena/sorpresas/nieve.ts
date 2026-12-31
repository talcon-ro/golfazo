/* Nevada: el cielo se nubla mientras dura */
import * as THREE from 'three';
import { entre } from '../../comun/azar';
import { bola } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const DURA = 15;
const COPOS = 420;
/** Los copos caen en una columna de esta altura y vuelven a empezar arriba */
const ALTO = 34;
const PISO = -9;

export function nieve(sorpresas: Sorpresas): Sorpresa {
  const { escena } = sorpresas;
  const malla = sorpresas.copias(
    bola(0.075 * sorpresas.tamano, 0),
    new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    COPOS,
    false
  );
  const centro = escena.campo.centro;
  const radio = escena.campo.radio * 1.35;
  const copos = Array.from({ length: COPOS }, () => ({
    x: centro.x + entre(-radio, radio),
    y: entre(0, ALTO),
    z: centro.z + entre(-radio, radio),
    cae: entre(1.7, 3.4),
    fase: Math.random() * 9,
    tamano: entre(0.6, 1.5)
  }));
  const antes = escena.cielo.climaActual;
  if (antes !== 'noche') {
    escena.cielo.clima('nublado');
  }

  let despejo = false;
  const despejar = () => {
    if (!despejo) {
      despejo = true;
      escena.cielo.clima(antes === 'nublado' ? 'dia' : antes);
    }
  };

  return {
    dura: DURA,
    paso: (_, t) => {
      const cuanta = Math.min(1, t * 0.8, (DURA - t) * 0.6);
      if (t > DURA - 2) {
        despejar();
      }

      copos.forEach((q, i) => {
        const y = ((((q.y - t * q.cae) % ALTO) + ALTO) % ALTO) + PISO;
        sorpresas.ponerCopia(malla, i, {
          x: q.x + Math.sin(t * 0.8 + q.fase) * 1.3,
          y,
          z: q.z + Math.cos(t * 0.6 + q.fase) * 1.3,
          tamano: q.tamano * cuanta * Math.min(1, (y - PISO) * 0.3)
        });
      });
    },
    fin: () => {
      despejar();
      soltar(malla);
    }
  };
}
