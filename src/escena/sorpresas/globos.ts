/* Una suelta de globos. El dorado explota más grande */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { DE_FIESTA } from '../../configuracion/colores/jugadores';
import { matColor } from '../comun/colores';
import { cilindro, cono, fundir } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import { CONFETI, type Sorpresa } from './tipos';

const gGlobo = () =>
  fundir(
    [
      {
        forma: new THREE.SphereGeometry(0.62, 18, 14),
        color: '#ffffff',
        lugar: [0, 0.1, 0],
        escala: [1, 1.18, 1]
      },
      { forma: cono(0.13, 0.16, 8), color: '#e9e4f2', lugar: [0, -0.68, 0] },
      { forma: cilindro(0.012, 0.012, 1.5, 4), color: '#ffffff', lugar: [0, -1.45, 0] }
    ],
    true
  );

export function globos(sorpresas: Sorpresas): Sorpresa {
  const { marco, tamano } = sorpresas;
  const cuantos = marco ? 16 : 26;
  const vaiven = marco ? tamano * 0.7 : 0.7;
  const malla = sorpresas.copias(gGlobo(), matColor({ roughness: 0.22 }), cuantos);
  const lista = Array.from({ length: cuantos }, (_, i) => {
    const hueco = marco ? uno(marco.libres) : null;
    const p = hueco
      ? sorpresas.enPlano(hueco.x + entre(-0.05, 0.05), hueco.y - entre(0.3, 1.2))
      : sorpresas.alCostado(entre(-0.55, 1.15), entre(-0.95, 0.9), entre(-15, -7));
    return {
      p,
      sube: marco ? marco.media * entre(0.1, 0.17) : entre(2.1, 3.7),
      fase: Math.random() * 9,
      /** 0: ya explotó */
      tamano: entre(0.75, 1.25) * tamano,
      dorado: i === 0
    };
  });
  const color = new THREE.Color();
  lista.forEach((g, i) => malla.setColorAt(i, color.set(g.dorado ? '#e6b256' : uno(DE_FIESTA))));
  const explotar = (g: (typeof lista)[number]) => {
    sorpresas.chispas.emitir(g.dorado ? 60 : 18, {
      p: g.p,
      colores: g.dorado ? ['#e9cb66', '#fff2b0'] : CONFETI,
      velocidad: 5 * tamano,
      sube: 4 * tamano,
      vida: 0.8,
      gravedad: 8 * tamano,
      tamano: 0.2 * tamano,
      papel: g.dorado,
      luz: 1.3
    });
    g.tamano = 0;
    sorpresas.alTocar('globo', g.p);
  };

  return {
    dura: marco ? 16 : 13,
    paso: (dt, t) =>
      lista.forEach((g, i) => {
        if (g.tamano) {
          g.p.y += g.sube * dt;
        }

        sorpresas.ponerCopia(malla, i, {
          x: g.p.x + Math.sin(t * 0.9 + g.fase) * vaiven,
          y: g.p.y,
          z: g.p.z + Math.cos(t * 0.7 + g.fase) * vaiven,
          tamano: g.tamano,
          giro: [Math.sin(t + g.fase) * 0.1, 0, Math.cos(t * 0.9 + g.fase) * 0.12]
        });
      }),
    toca: () =>
      lista.filter(g => g.tamano).map(g => ({ p: g.p, radio: g.tamano * 0.8, alTocar: () => explotar(g) })),
    fin: () => soltar(malla)
  };
}
