/* Tiros completos sin dibujarlos: para los bots, la mira de Chip Shot y las pruebas */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import type { Mundo } from '../mundo/tipos';
import { copiaBola, empujar, golpear } from './bola';
import { copiaEntorno, type Entorno } from './entorno';
import { enBoca } from './hoyo';
import { acomodar } from './lugares';
import { paso } from './paso';
import type { Bola, Mods, Resultado } from './tipos';
import { nada, type Aviso } from './tramo';

/** Camino por el aire de un Chip Shot, con la misma física del tiro: hasta que toca algo. Lo dibuja la mira */
export function vuelo(
  m: Mundo,
  b0: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  en: Entorno
): V3[] {
  const b = copiaBola(b0);
  const e = { ...en };
  const l: V3[] = [{ ...b.p }];
  let fin = false;
  golpear(b, dx, dz, fuerza, { ...mods, zany: false });
  for (let k = 1; k < 900 && !fin; k++) {
    const r = paso(m, b, e, q => {
      if (q.tipo !== 'impulso') {
        fin = true;
      }
    });
    e.t += FISICA.PASO;
    if (r !== 'rueda' || b.enPiso) {
      fin = true;
    }

    if (fin || k % 6 === 0) {
      l.push({ ...b.p });
    }
  }

  return l;
}
/** Tiro completo sobre una copia (lo usan los bots y las pruebas) */
export function simular(
  m: Mundo,
  b0: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  en: Entorno,
  aviso: Aviso = nada
): { b: Bola; fin: Resultado } {
  const b = copiaBola(b0);
  const e = { ...en };
  golpear(b, dx, dz, fuerza, { ...mods });
  let r: Resultado;
  let k = 0;
  do {
    r = paso(m, b, e, aviso);
    e.t += FISICA.PASO;
    k++;
  } while (r === 'rueda' && k < 8000);

  if (r === 'quieta' && enBoca(m, b)) {
    r = 'hoyo';
  } // trabada en la boca: cae apenas se le va el efecto, con los mismos golpes

  if (r === 'quieta') {
    b.mods = {};
    acomodar(m, b);
  }

  return { b, fin: r };
}
/** ¿El viento se lleva a una pelota quieta en (x, z), o algo la ataja? */
export function laLleva(m: Mundo, q: Bola, en: Entorno): boolean {
  const b = copiaBola(q);
  const e = copiaEntorno(en);
  const x = b.p.x;
  const z = b.p.z;
  empujar(b, 0, 0, 0);
  e.tornados = [];
  e.repelen = [];
  for (let t = 0; t < 0.8; t += FISICA.PASO) {
    e.t += FISICA.PASO;
    const r = paso(m, b, e);
    if (r === 'quieta') {
      break;
    }

    if (r !== 'rueda') {
      return true;
    }
  }

  return Math.hypot(b.p.x - x, b.p.z - z) > 0.35;
}
