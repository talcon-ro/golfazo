/* Cascada de la Suerte: después de la salida es todo bajada hasta las copas. Si hubiera un descanso antes,
   alcanzaría con frenar ahí y apuntarle al 0 */

import { empujar, golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import type { Bola } from '../../src/fisica/tipos';
import { enCaja } from '../../src/mundo/geometria';
import { copaCerca, suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn } from '../comun/lugares';
import { rodarHastaElFinal } from '../comun/pelotas';
import '../comun/azar';

const PELOTAS = 500;

/** Una pelota soltada en la última rampa. null: justo ahí hay un bloque */
function soltarEnLaRampa(mundo: Mundo): Bola | null {
  const z = mundo.hoyos[0].z + 1.5 + Math.random() * 7;
  const x = (Math.random() - 0.5) * 7;
  const enUnBloque = mundo.cajas.some(caja => {
    const [alCostado, alFrente] = enCaja(caja, x, z);
    return Math.abs(alCostado) < caja.ancho / 2 + 0.25 && Math.abs(alFrente) < caja.largo / 2 + 0.25;
  });
  const bola = nuevaBola(apoyoEn(mundo, x, z));
  empujar(bola, 0, 0, 0);
  return enUnBloque ? null : bola;
}
/** Un tiro desde la salida, más o menos para adelante */
function tirarDesdeLaSalida(mundo: Mundo): Bola {
  const bola = nuevaBola(mundo.salida);
  const angulo = Math.PI / 2 + (Math.random() - 0.5) * 1.3;
  golpear(bola, Math.cos(angulo), -Math.sin(angulo), 0.25 + Math.random() * 0.75, {});
  return bola;
}

/** Cuántas pelotas terminan en las copas que suman 0, 1 y 2, cuántas frenan antes y cuántas se caen */
function adondeVan(mundo: Mundo) {
  const copas = [0, 0, 0];
  let aMitad = 0;
  let cayeron = 0;
  for (let k = 0; k < PELOTAS; k++) {
    const bola = k % 2 ? soltarEnLaRampa(mundo) : tirarDesdeLaSalida(mundo);
    if (!bola) {
      continue;
    }

    const entorno = nuevoEntorno(Math.random() * 20);
    const { estado } = rodarHastaElFinal(mundo, bola, entorno, { segundos: 60 });
    if (estado === 'hoyo') {
      copas[copaCerca(mundo, bola.p).suma]++;
    } else if (estado === 'caida') {
      cayeron++;
    } else if (suelo(mundo, bola.p.x, bola.p.z) < mundo.salida.y - 0.02) {
      aMitad++; // las que ni bajaron de la salida no cuentan
    }
  }

  return { copas, aMitad, cayeron, bajaron: copas[0] + copas[1] + copas[2] + aMitad };
}

const problemas: string[] = [];
const resumen: string[] = [];
for (const { mundo, iHoyo } of HOYOS.filter(hoyo => hoyo.nombre.startsWith('cascada '))) {
  const numero = iHoyo + 1;
  const { copas, aMitad, cayeron, bajaron } = adondeVan(mundo);
  if (aMitad > Math.max(3, bajaron * 0.03)) {
    problemas.push(`${numero}: ${aMitad} de ${bajaron} quedaron antes de las copas`);
  }

  if (copas[0] > bajaron * 0.45) {
    problemas.push(`${numero}: caen demasiadas en el 0 (${copas[0]} de ${bajaron})`);
  }

  const cerrado = !mundo.datos.abiertos?.length && !mundo.datos.enlaces?.length;
  if (cerrado && cayeron > (bajaron + cayeron) * 0.015) {
    problemas.push(`${numero}: ${cayeron} saltaron afuera`);
  }

  resumen.push(`${numero}: ${copas.join('/')} y ${aMitad} a mitad`);
}

sinProblemas(problemas, `cascada, copas 0/+1/+2 por hoyo: ${resumen.join(' · ')}`);
