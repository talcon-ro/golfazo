/* Luciérnagas que se prenden y se apagan */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { brillo } from '../comun/colores';
import { bola } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const DURA = 20;

export function luciernagas(sorpresas: Sorpresas): Sorpresa {
  const { marco } = sorpresas;
  const cuantas = marco ? 64 : 90;
  const vaiven = marco ? marco.media * 0.045 : 3;
  const malla = sorpresas.copias(
    bola(marco ? marco.media * 0.0062 : 0.055 * sorpresas.tamano, 1),
    new THREE.MeshBasicMaterial({ color: brillo('#d4f090', 1.7) }),
    cuantas,
    false
  );
  const { centro, radio } = sorpresas.escena.campo;
  const enElMenu = () => ({
    x: centro.x + entre(-radio, radio),
    y: entre(0.4, 5.5),
    z: centro.z + entre(-radio * 0.8, radio * 0.8)
  });
  const lista = Array.from({ length: cuantas }, () => {
    const hueco = marco ? uno(marco.libres) : null;
    const { x, y, z } = hueco
      ? sorpresas.enPlano(hueco.x + entre(-0.08, 0.08), hueco.y + entre(-0.08, 0.08))
      : enElMenu();
    return { x, y, z, fase: Math.random() * 40, apuro: entre(0.25, 0.7) };
  });
  return {
    dura: DURA,
    paso: (_, t) => {
      const cuanta = Math.min(1, t * 0.7, (DURA - t) * 0.7);
      lista.forEach((q, i) =>
        sorpresas.ponerCopia(malla, i, {
          x: q.x + Math.sin(t * q.apuro + q.fase) * vaiven,
          y: q.y + (Math.sin(t * q.apuro * 1.7 + q.fase) * vaiven) / 3,
          z: q.z + Math.cos(t * q.apuro * 0.8 + q.fase) * vaiven,
          tamano: cuanta * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + q.fase), 2) * 1.6
        })
      );
    },
    fin: () => soltar(malla)
  };
}
