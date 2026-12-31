/* Fuegos artificiales */
import type * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const COLORES = ['#d76e75', '#e9cb66', '#72ca85', '#5ca8ea', '#ab77cc', '#ea975b'];
const CHISPAS = 52;

interface Cohete {
  p: THREE.Vector3;
  velocidad: number;
  /** a qué altura explota */
  techo: number;
  color: string;
}

export function fuegos(sorpresas: Sorpresas): Sorpresa {
  const { marco, tamano } = sorpresas;
  const fuerza = tamano * (marco ? 3.4 : 6);
  const huecos = marco ? marco.libres.filter(q => q.r > Math.min(0.1, marco.hueco.r * 0.8)) : [];
  const cohetes: Cohete[] = [];
  let falta = 0;
  const lanzar = (): Cohete => {
    if (marco) {
      const hueco = uno(huecos);
      const explota = sorpresas.enPlano(hueco.x, hueco.y);
      return {
        p: explota.clone().setY(explota.y - marco.media * 0.9),
        velocidad: marco.media * entre(0.7, 0.95),
        techo: explota.y,
        color: uno(COLORES)
      };
    }

    return {
      p: sorpresas.alCostado(entre(-0.1, 1.2), entre(0, 0.8), -8),
      velocidad: entre(19, 25),
      techo: entre(4, 8) * tamano,
      color: uno(COLORES)
    };
  };

  const explotar = ({ p, color }: Cohete) => {
    for (let i = 0; i < CHISPAS; i++) {
      const a = Math.random() * TAU;
      const h = entre(-1, 1);
      const r = Math.sqrt(1 - h * h) * fuerza;
      sorpresas.chispas.emitir(1, {
        p,
        colores: [color, color, '#fff2c0'],
        velocidad: 0,
        sube: 0,
        vida: 1.45,
        gravedad: 3.4 * tamano,
        tamano: 0.27 * tamano,
        luz: 1.9,
        dir: { x: Math.cos(a) * r, y: h * fuerza, z: Math.sin(a) * r }
      });
    }
  };

  return {
    dura: 9,
    paso: (dt, t) => {
      falta -= dt;
      if (falta <= 0 && t < 7.4) {
        falta = entre(0.18, 0.7) * (marco ? 1.7 : 1);
        cohetes.push(lanzar());
      }

      for (const c of [...cohetes]) {
        c.p.y += c.velocidad * dt;
        sorpresas.chispas.emitir(1, {
          p: c.p,
          colores: ['#fff2b0', c.color],
          velocidad: 0.3,
          sube: -0.5,
          vida: 0.5,
          gravedad: 1,
          tamano: 0.13 * tamano,
          luz: 2
        });
        if (c.p.y > c.techo) {
          cohetes.splice(cohetes.indexOf(c), 1);
          explotar(c);
        }
      }
    }
  };
}
