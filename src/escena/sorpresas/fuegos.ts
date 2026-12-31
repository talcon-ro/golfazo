/* Fuegos artificiales */
import type * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import type { Marco } from './cieloLibre';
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
  // se anotan al empezar: así todos los cohetes salen del mismo tamaño
  const { marco, tamano } = sorpresas;
  const cohetes: Cohete[] = [];
  let falta = 0;
  return {
    dura: 9,
    paso: (dt, reloj) => {
      falta -= dt;
      if (falta <= 0 && reloj < 7.4) {
        falta = entre(0.18, 0.7) * (marco ? 1.7 : 1);
        cohetes.push(marco ? lanzarLejos(sorpresas, marco) : lanzarDelMenu(sorpresas));
      }

      for (const cohete of [...cohetes]) {
        cohete.p.y += cohete.velocidad * dt;
        dejarEstela(sorpresas, cohete, tamano);
        if (cohete.p.y > cohete.techo) {
          cohetes.splice(cohetes.indexOf(cohete), 1);
          explotar(sorpresas, cohete, { tamano, fuerza: tamano * (marco ? 3.4 : 6) });
        }
      }
    }
  };
}

/** En una partida explotan donde se ve cielo: así no tapan la cancha */
function lanzarLejos(sorpresas: Sorpresas, marco: Marco): Cohete {
  const huecos = marco.libres.filter(hueco => hueco.r > Math.min(0.1, marco.hueco.r * 0.8));
  const hueco = uno(huecos);
  const explota = sorpresas.enPlano(hueco.x, hueco.y);
  return {
    p: explota.clone().setY(explota.y - marco.media * 0.9),
    velocidad: marco.media * entre(0.7, 0.95),
    techo: explota.y,
    color: uno(COLORES)
  };
}
function lanzarDelMenu(sorpresas: Sorpresas): Cohete {
  return {
    p: sorpresas.alCostado(entre(-0.1, 1.2), entre(0, 0.8), -8),
    velocidad: entre(19, 25),
    techo: entre(4, 8) * sorpresas.tamano,
    color: uno(COLORES)
  };
}

function dejarEstela({ chispas }: Sorpresas, { p, color }: Cohete, tamano: number) {
  chispas.emitir(1, {
    p,
    colores: ['#fff2b0', color],
    velocidad: 0.3,
    sube: -0.5,
    vida: 0.5,
    gravedad: 1,
    tamano: 0.13 * tamano,
    luz: 2
  });
}

/** Las chispas salen para todos lados por igual, como desde el centro de una esfera */
function explotar(
  { chispas }: Sorpresas,
  { p, color }: Cohete,
  { tamano, fuerza }: { tamano: number; fuerza: number }
) {
  for (let i = 0; i < CHISPAS; i++) {
    const angulo = Math.random() * TAU;
    const alto = entre(-1, 1);
    const alCostado = Math.sqrt(1 - alto * alto) * fuerza;
    chispas.emitir(1, {
      p,
      colores: [color, color, '#fff2c0'],
      velocidad: 0,
      sube: 0,
      vida: 1.45,
      gravedad: 3.4 * tamano,
      tamano: 0.27 * tamano,
      luz: 1.9,
      dir: { x: Math.cos(angulo) * alCostado, y: alto * fuerza, z: Math.sin(angulo) * alCostado }
    });
  }
}
