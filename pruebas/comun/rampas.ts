/* Cómo saber si una pelota quieta está en una rampa, y si algo la sostiene */

import type { V3 } from '../../src/comun/tipos';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { enCaja } from '../../src/mundo/geometria';
import { suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';

/** A qué distancia, para cada lado, se compara la altura del piso */
const CERCA = 0.12;

/** Hacia dónde baja el piso, y cuánto baja por cada metro */
function bajada(mundo: Mundo, x: number, z: number) {
  const subeEnX = (suelo(mundo, x + CERCA, z) - suelo(mundo, x - CERCA, z)) / (2 * CERCA);
  const subeEnZ = (suelo(mundo, x, z + CERCA) - suelo(mundo, x, z - CERCA)) / (2 * CERCA);
  const pendiente = Math.hypot(subeEnX, subeEnZ);
  return { dx: -subeEnX / (pendiente || 1), dz: -subeEnZ / (pendiente || 1), pendiente };
}

/** ¿Está en plena pendiente? Baja de un lado, sube del otro y todavía le queda rampa por delante. El filo de arriba no
    cuenta: ahí todavía es piso plano */
export function enPlena(mundo: Mundo, x: number, z: number): boolean {
  const { dx, dz, pendiente } = bajada(mundo, x, z);
  if (!(pendiente > 0.02 && pendiente < 2)) {
    return false;
  }

  const y = suelo(mundo, x, z);
  const sigueBajando = suelo(mundo, x + dx * 0.25, z + dz * 0.25) < y - pendiente * 0.2;
  const vieneSubiendo = suelo(mundo, x - dx * 0.12, z - dz * 0.12) > y + pendiente * 0.03;
  return sigueBajando && vieneSubiendo;
}

/** ¿Hay una pared al pie de la rampa? Ahí sí puede quedarse apoyada */
export function conTope(mundo: Mundo, x: number, z: number): boolean {
  const { dx, dz } = bajada(mundo, x, z);
  return [-0.4, 0, 0.4].some(alCostado =>
    Number.isNaN(suelo(mundo, x + dx * 0.65 - dz * alCostado, z + dz * 0.65 + dx * alCostado))
  );
}

/** ¿Quedó recostada contra algo que la ataja? La punta de un bloque, un bumper o el eje de un aspa */
export function recostada(mundo: Mundo, p: V3): boolean {
  const aMenosDe = (cosa: { x: number; z: number }, metros: number) =>
    Math.hypot(cosa.x - p.x, cosa.z - p.z) < metros;
  const contraUnBloque = mundo.cajas.some(caja => {
    const [alCostado, alFrente] = enCaja(caja, p.x, p.z);
    const faltaX = Math.max(0, Math.abs(alCostado) - caja.ancho / 2);
    const faltaZ = Math.max(0, Math.abs(alFrente) - caja.largo / 2);
    return Math.hypot(faltaX, faltaZ) < MEDIDAS.RADIO_PELOTA + 0.03;
  });
  return (
    contraUnBloque ||
    mundo.bumpers.some(bumper => aMenosDe(bumper, MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA + 0.03)) ||
    mundo.aspas.some(aspa => aMenosDe(aspa, aspa.largo + MEDIDAS.RADIO_PELOTA))
  );
}
