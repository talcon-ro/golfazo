/* Local de rosquillas */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { acostar, caja, cilindro, trasladar, type Pieza } from '../comun/piezas';
import {
  alternar,
  aro,
  BANOS,
  BLANCO,
  bloque,
  enFila,
  esfera,
  METAL,
  NEGRO,
  pieza,
  puerta,
  redondeada,
  rosca,
  VIDRIO
} from './piezas';
import type { Adorno } from './tipos';

/** Contra la vidriera quedan más chatas */
const aplastar = (p: Pieza): Pieza => ({
  ...p,
  lugar: p.lugar && [p.lugar[0], p.lugar[1], p.lugar[2] * 0.6]
});

export const ROSQUILLAS: Record<string, Adorno> = {
  rosca: {
    nombre: 'Rosca gigante',
    grupo: 'rosquillas',
    variantes: 5,
    radio: 2,
    armar: variante => trasladar(rosca(1.25, 0.6, alternar(BANOS, variante)), 0, 1.82, 0)
  },
  rosquita: {
    nombre: 'Rosquilla',
    grupo: 'rosquillas',
    variantes: 5,
    radio: 0.7,
    armar: variante => trasladar(acostar(rosca(0.38, 0.2, alternar(BANOS, variante))), 0, 0.2, 0)
  },
  local: {
    nombre: 'Rosquillería',
    grupo: 'rosquillas',
    variantes: 2,
    radio: 4.6,
    armar: variante => {
      const c = alternar(['#e6d3a4', '#c9a9d6'], variante);
      const t = '#c9655a';
      return [
        bloque(6.4, 3.2, 4.2, c, 0, 0, 0, 0.08),
        bloque(6.6, 0.3, 4.4, BLANCO, 0, 0, 0, 0.05),
        bloque(6.7, 0.4, 4.5, t, 0, 3.1, 0, 0.06),
        bloque(3.6, 1.6, 0.16, BLANCO, -1.1, 0.95, 2.08, 0.05),
        bloque(3.3, 1.35, 0.12, VIDRIO, -1.1, 1.08, 2.14, 0.03),
        ...puerta(2.1, 2.12, '#8a5fa8'),
        ...enFila(9, 0.75, (x, i) =>
          pieza(
            new THREE.CylinderGeometry(0.375, 0.375, 1.1, 12, 1, false, 0, Math.PI)
              .rotateZ(Math.PI / 2)
              .rotateY(Math.PI / 2),
            i % 2 ? BLANCO : t,
            x,
            2.7,
            2.3,
            [0.45, 0, 0],
            [1, 0.55, 1]
          )
        ),
        ...enFila(3, 0.9, (x, i) =>
          trasladar(rosca(0.24, 0.13, alternar(BANOS, i)).map(aplastar), x - 1.1, 1.5, 2.22)
        ),
        bloque(0.4, 1, 0.4, BLANCO, 0, 3.4, 0, 0.04),
        ...trasladar(rosca(1.3, 0.62, '#e58fb5'), 0, 5.9, 0)
      ];
    }
  },
  vaso: {
    nombre: 'Vaso de café',
    grupo: 'rosquillas',
    variantes: 2,
    radio: 0.8,
    armar: variante => [
      pieza(new THREE.CylinderGeometry(0.62, 0.46, 1.5, 24), BLANCO, 0, 0.75, 0),
      pieza(
        new THREE.CylinderGeometry(0.6, 0.53, 0.6, 24),
        alternar(['#c9655a', '#8a5fa8'], variante),
        0,
        0.8,
        0,
        undefined,
        [1.02, 1, 1.02]
      ),
      pieza(cilindro(0.68, 0.68, 0.14, 24), '#74432a', 0, 1.56, 0),
      pieza(cilindro(0.56, 0.6, 0.14, 24), '#74432a', 0, 1.68, 0),
      pieza(esfera(0.07, 8, 6), NEGRO, 0.3, 1.75, 0.2, undefined, [1, 0.3, 1])
    ]
  },
  cajita: {
    nombre: 'Caja de rosquillas',
    grupo: 'rosquillas',
    variantes: 1,
    radio: 1.1,
    armar: () => [
      bloque(1.9, 0.5, 1.3, '#e3a0b6', 0, 0, 0, 0.04),
      pieza(caja(1.76, 0.04, 1.16), '#f3e6c6', 0, 0.49, 0),
      pieza(redondeada(1.9, 0.1, 1.3, 0.03), '#e3a0b6', 0, 1.06, -0.86, [-1.2, 0, 0]),
      ...[0, 1, 2, 3, 4, 5].flatMap(i =>
        trasladar(
          acostar(rosca(0.2, 0.1, alternar(BANOS, i))),
          ((i % 3) - 1) * 0.58,
          0.56,
          i < 3 ? -0.28 : 0.28
        )
      )
    ]
  },
  taburete: {
    nombre: 'Taburete',
    grupo: 'rosquillas',
    variantes: 3,
    radio: 0.5,
    armar: variante => [
      pieza(cilindro(0.3, 0.34, 0.08, 18), METAL, 0, 0.04, 0),
      pieza(cilindro(0.06, 0.06, 0.8, 8), METAL, 0, 0.45, 0),
      pieza(cilindro(0.36, 0.36, 0.2, 20), alternar(['#c9655a', '#8a5fa8', '#5f9a8c'], variante), 0, 0.94, 0),
      pieza(aro(0.36, 0.04, TAU, 22, 6), BLANCO, 0, 0.86, 0, [Math.PI / 2, 0, 0])
    ]
  },
  /** Solo existe como obstáculo: ver aspectos.ts */
  mostrador: {
    nombre: 'Mostrador',
    grupo: 'rosquillas',
    variantes: 2,
    radio: 1.4,
    armar: variante => [
      bloque(2.4, 0.86, 1, alternar(['#7fb5a6', '#b9a0d0'], variante), 0, 0, 0, 0.05),
      bloque(2.5, 0.14, 1.1, BLANCO, 0, 0.86, 0, 0.05),
      ...enFila(6, 0.4, (x, i) => bloque(0.2, 0.7, 0.06, i % 2 ? BLANCO : '#e58fb5', x, 0.08, 0.5, 0.02)),
      ...trasladar(acostar(rosca(0.2, 0.1, '#e58fb5')), -0.6, 1.1, 0)
    ]
  }
};
