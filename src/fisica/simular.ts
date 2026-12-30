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
  mundo: Mundo,
  bola: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  entorno: Entorno
): V3[] {
  const copia = copiaBola(bola);
  const suEntorno = { ...entorno };
  const camino: V3[] = [{ ...copia.p }];
  let fin = false;
  golpear(copia, dx, dz, fuerza, { ...mods, zany: false });
  for (let cuadro = 1; cuadro < 900 && !fin; cuadro++) {
    const estado = paso(mundo, copia, suEntorno, evento => {
      if (evento.tipo !== 'impulso') {
        fin = true;
      }
    });
    suEntorno.t += FISICA.PASO;
    if (estado !== 'rueda' || copia.enPiso) {
      fin = true;
    }

    if (fin || cuadro % 6 === 0) {
      camino.push({ ...copia.p });
    }
  }

  return camino;
}
/** Tiro completo sobre una copia (lo usan los bots y las pruebas) */
export function simular(
  mundo: Mundo,
  bola: Bola,
  dx: number,
  dz: number,
  fuerza: number,
  mods: Mods,
  entorno: Entorno,
  aviso: Aviso = nada
): { b: Bola; fin: Resultado } {
  const copia = copiaBola(bola);
  const suEntorno = { ...entorno };
  golpear(copia, dx, dz, fuerza, { ...mods });
  let estado: Resultado;
  let cuadro = 0;
  do {
    estado = paso(mundo, copia, suEntorno, aviso);
    suEntorno.t += FISICA.PASO;
    cuadro++;
  } while (estado === 'rueda' && cuadro < 8000);

  // trabada en la boca: cae apenas se le va el efecto, con los mismos golpes
  if (estado === 'quieta' && enBoca(mundo, copia)) {
    estado = 'hoyo';
  }

  if (estado === 'quieta') {
    copia.mods = {};
    acomodar(mundo, copia);
  }

  return { b: copia, fin: estado };
}
/** ¿El viento se lleva a una pelota quieta en (x, z), o algo la ataja? */
export function laLleva(mundo: Mundo, bola: Bola, entorno: Entorno): boolean {
  const copia = copiaBola(bola);
  const suEntorno = copiaEntorno(entorno);
  const x = copia.p.x;
  const z = copia.p.z;
  empujar(copia, 0, 0, 0);
  suEntorno.tornados = [];
  suEntorno.repelen = [];
  for (let t = 0; t < 0.8; t += FISICA.PASO) {
    suEntorno.t += FISICA.PASO;
    const estado = paso(mundo, copia, suEntorno);
    if (estado === 'quieta') {
      break;
    }

    if (estado !== 'rueda') {
      return true;
    }
  }

  return Math.hypot(copia.p.x - x, copia.p.z - z) > 0.35;
}
