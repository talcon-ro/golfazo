/* Un bumper justo en el hoyo: los bots lo rompen y embocan */

import { VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import type { Mundo } from '../../src/mundo/tipos';
import { tiroDeBot } from '../comun/bots';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

const TIROS_MAXIMOS = 22;

/** Un bot juega el hoyo con un bumper encima de la copa. Devuelve en cuántos tiros emboca. null: no pudo */
function jugarTapado(mundo: Mundo): number | null {
  const [copa] = mundo.hoyos;
  const alLado = () => (Math.random() - 0.5) * 0.4;
  const entorno = nuevoEntorno();
  entorno.puestos = [
    { id: 1, tipo: 'bumper', p: { x: copa.x + alLado(), y: copa.y, z: copa.z + alLado() }, golpes: 0, de: 0 }
  ];
  let bola = nuevaBola(mundo.salida);
  for (let tiro = 1; tiro <= TIROS_MAXIMOS; tiro++) {
    const { b, fin } = tiroDeBot(mundo, bola, entorno, {
      alAvisar: ({ tipo }) => {
        const [bumper] = entorno.puestos;
        if (tipo === 'puesto' && bumper && ++bumper.golpes >= VIDAS_DEL_BUMPER) {
          entorno.puestos = [];
        }
      }
    });
    if (fin === 'hoyo') {
      return tiro;
    }

    if (fin !== 'caida') {
      bola = b;
    }
  }

  return null;
}

const algunos = HOYOS.filter((_, i) => i % 3 === 0);
const tiros = algunos.map(({ nombre, mundo }) => ({ nombre, embocoEn: jugarTapado(mundo) }));
const bien = tiros.flatMap(({ embocoEn }) => embocoEn ?? []);
const noPudieron = tiros.filter(({ embocoEn }) => !embocoEn).map(({ nombre }) => nombre);
const media = bien.reduce((suma, n) => suma + n, 0) / bien.length;
comprobar(
  noPudieron.length <= 1,
  `tapado: con un bumper encima del hoyo, los bots terminan ${bien.length} de ${algunos.length}, con ${media.toFixed(1)} tiros de media${noPudieron.length ? ` | no: ${noPudieron.join('; ')}` : ''}`
);
