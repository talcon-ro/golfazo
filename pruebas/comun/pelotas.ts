/* Pelotas sueltas, sin partida: para probar la física sola */

import type { V3 } from '../../src/comun/tipos';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { cambiarRadio, nuevaBola } from '../../src/fisica/bola';
import type { Entorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import type { Bola, Resultado } from '../../src/fisica/tipos';
import type { Aviso } from '../../src/fisica/tramo';
import { enCaja } from '../../src/mundo/geometria';
import { suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';

/** Una pelota con Super Size, apoyada en ese punto del piso */
export function pelotaXL(apoyo: V3): Bola {
  const bola = nuevaBola(apoyo);
  cambiarRadio(bola, MEDIDAS.RADIO_SUPER_SIZE);
  return bola;
}

interface OpcionesDeRodar {
  /** cuánto se la deja, como mucho */
  segundos?: number;
  alAvisar?: Aviso;
  /** se llama en cada paso, mientras sigue rodando. antes: dónde estaba en el paso anterior */
  enCadaPaso?: (antes: V3) => void;
}
/** Deja rodar una pelota que ya fue golpeada hasta que se quede quieta, emboque o se caiga */
export function rodarHastaElFinal(
  mundo: Mundo,
  bola: Bola,
  entorno: Entorno,
  { segundos = Infinity, alAvisar, enCadaPaso }: OpcionesDeRodar = {}
): { estado: Resultado; segundos: number } {
  let estado: Resultado = 'rueda';
  let t = 0;
  while (estado === 'rueda' && t < segundos) {
    const antes = { ...bola.p };
    estado = paso(mundo, bola, entorno, alAvisar);
    entorno.t += FISICA.PASO;
    t += FISICA.PASO;
    if (estado === 'rueda') {
      enCadaPaso?.(antes);
    }
  }

  return { estado, segundos: t };
}

/** ¿El centro de la pelota está adentro de una pared o un bloque? Pasar por arriba vale, y salir por un portal también */
export function atravesoUnaPared(mundo: Mundo, { p }: Bola, antes: V3): boolean {
  const alRasDelPiso = p.y < suelo(mundo, p.x, p.z) + 0.35;
  const vieneDeAlLado = Math.hypot(antes.x - p.x, antes.z - p.z) < 0.5;
  if (!alRasDelPiso || !vieneDeAlLado) {
    return false;
  }

  return mundo.cajas.some(caja => {
    const [alCostado, alFrente] = enCaja(caja, p.x, p.z);
    return Math.abs(alCostado) < caja.ancho / 2 && Math.abs(alFrente) < caja.largo / 2;
  });
}
