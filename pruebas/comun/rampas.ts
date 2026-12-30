/* Cómo saber si una pelota quieta está en una rampa, y si algo la sostiene */

import type { V3 } from '../../src/comun/tipos';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { enCaja } from '../../src/mundo/geometria';
import { suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';

/** Está en plena pendiente: baja de un lado, sube del otro y todavía le queda rampa por delante. El filo de arriba no cuenta: ahí todavía es piso plano */
export const enPlena = (mundo: Mundo, x: number, z: number) => {
  const y = suelo(mundo, x, z);
  const D = 0.12;
  const gx = (suelo(mundo, x + D, z) - suelo(mundo, x - D, z)) / 2 / D;
  const gz = (suelo(mundo, x, z + D) - suelo(mundo, x, z - D)) / 2 / D;
  const g = Math.hypot(gx, gz);
  if (!(g > 0.02 && g < 2)) {
    return false;
  }

  const ux = -gx / g;
  const uz = -gz / g;
  return (
    suelo(mundo, x + ux * 0.25, z + uz * 0.25) < y - g * 0.2 &&
    suelo(mundo, x - ux * 0.12, z - uz * 0.12) > y + g * 0.03
  );
};

// el filo de arriba no cuenta: ahí todavía es piso plano
/** Al pie de la rampa hay una pared: ahí sí puede quedarse apoyada */
export const conTope = (mundo: Mundo, x: number, z: number) => {
  const D = 0.12;
  const gx = suelo(mundo, x + D, z) - suelo(mundo, x - D, z);
  const gz = suelo(mundo, x, z + D) - suelo(mundo, x, z - D);
  const g = Math.hypot(gx, gz) || 1;
  const ux = -gx / g;
  const uz = -gz / g;
  return [-0.4, 0, 0.4].some(l => {
    const y = suelo(mundo, x + ux * 0.65 - uz * l, z + uz * 0.65 + ux * l);
    return Number.isNaN(y);
  });
};

/** Quedó recostada contra algo que la ataja: la punta de un bloque, un bumper o el eje de un aspa */
export const recostada = (mundo: Mundo, p: V3) =>
  mundo.cajas.some(caja => {
    const [u, w] = enCaja(caja, p.x, p.z);
    return (
      Math.hypot(Math.max(0, Math.abs(u) - caja.ancho / 2), Math.max(0, Math.abs(w) - caja.largo / 2)) <
      MEDIDAS.RADIO_PELOTA + 0.03
    );
  }) ||
  mundo.bumpers.some(
    q => Math.hypot(q.x - p.x, q.z - p.z) < MEDIDAS.RADIO_BUMPER + MEDIDAS.RADIO_PELOTA + 0.03
  ) ||
  mundo.aspas.some(aspa => Math.hypot(aspa.x - p.x, aspa.z - p.z) < aspa.largo + MEDIDAS.RADIO_PELOTA);
