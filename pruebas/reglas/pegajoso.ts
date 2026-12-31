/* Con Sticky Walls (y hielo la mitad de las veces) ningún bot se queda yendo y viniendo en un rincón */

import type { V3 } from '../../src/comun/tipos';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import type { Mundo } from '../../src/mundo/tipos';
import { tiroDeBot } from '../comun/bots';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { lugarAlAzar } from '../comun/lugares';
import '../comun/azar';

const TIROS_MAXIMOS = 22;

/** Un bot juega desde ese lugar. Devuelve en cuántos tiros emboca. null: no pudo */
function jugarDesde(mundo: Mundo, lugar: V3, hielo: boolean): number | null {
  let bola = nuevaBola(lugar);
  acomodar(mundo, bola);
  const vistos: V3[] = [];
  for (let tiro = 1; tiro <= TIROS_MAXIMOS; tiro++) {
    const entorno = { ...nuevoEntorno(Math.random() * 16), moco: true, hielo };
    const { b, fin } = tiroDeBot(mundo, bola, entorno, { vistos });
    vistos.push({ ...bola.p });
    if (fin === 'hoyo') {
      return tiro;
    }

    if (fin !== 'caida') {
      bola = b;
    }
  }

  return null;
}

const problemas: string[] = [];
const tiros: number[] = [];
for (const [i, { nombre, mundo }] of HOYOS.entries()) {
  for (let vez = 0; vez < 2; vez++) {
    const lugar = lugarAlAzar(mundo);
    const embocoEn = jugarDesde(mundo, lugar, (i + vez) % 2 > 0);
    if (embocoEn) {
      tiros.push(embocoEn);
    } else {
      problemas.push(`${nombre} desde ${lugar.x.toFixed(1)}, ${lugar.z.toFixed(1)}`);
    }
  }
}

const media = tiros.reduce((suma, n) => suma + n, 0) / tiros.length;
sinProblemas(
  problemas,
  `pegajoso: los bots terminan ${tiros.length} de ${HOYOS.length * 2} desde cualquier lugar, con ${media.toFixed(1)} tiros de media y ${Math.max(...tiros)} como mucho`
);
