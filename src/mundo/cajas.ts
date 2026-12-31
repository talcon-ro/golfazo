/* Cajas y muros de adentro de la cancha */

import { GRADO } from '../comun/numeros';
import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { MEDIDAS } from '../configuracion/medidas';
import type { EnPiso } from './compilar';
import { Mat, type Malla } from './malla';
import type { Caja } from './tipos';

/** Cajas y muros interiores */
export function armarCajas(datos: DatosHoyo, en: EnPiso, malla: Malla): Caja[] {
  const cajas = (datos.cajas || []).map(c =>
    nuevaCaja(en(c[0], c[1]), c[2], c[3], c[4], c[5] * GRADO, false, c[6] ?? 0)
  );
  const muros = (datos.muros || []).map(m => {
    const largo = Math.hypot(m[2] - m[0], m[3] - m[1]);
    const medio = en((m[0] + m[2]) / 2, (m[1] + m[3]) / 2);
    return nuevaCaja(
      medio,
      largo,
      MEDIDAS.ANCHO_MURO,
      MEDIDAS.ALTO_PARED,
      Math.atan2(m[3] - m[1], m[2] - m[0]),
      true,
      0
    );
  });
  const todas = [...cajas, ...muros];
  todas.forEach(caja => levantarCaja(malla, caja));
  return todas;
}
function nuevaCaja(
  { x, y, z }: V3,
  ancho: number,
  largo: number,
  alto: number,
  giro: number,
  muro: boolean,
  aspecto: number
): Caja {
  const coseno = Math.cos(giro);
  const seno = Math.sin(giro);
  const esquinas = PUNTAS.map(([costado, adelante]): [number, number] => {
    const aLoAncho = (costado * ancho) / 2;
    const aLoLargo = (adelante * largo) / 2;
    return [x + aLoAncho * coseno - aLoLargo * seno, -(-z + aLoAncho * seno + aLoLargo * coseno)];
  });
  return { x, y, z, ancho, largo, alto, giro, muro, esquinas, aspecto };
}
/** Las cuatro puntas de una caja, dando la vuelta: [-1 izquierda o 1 derecha, -1 atrás o 1 adelante] */
const PUNTAS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1]
];
/** Los cuatro costados y la tapa. Arrancan un poco por debajo del piso, para que no quede una rendija */
function levantarCaja(malla: Malla, { y, alto, esquinas }: Caja) {
  const punta = (i: number, altura: number): V3 => ({
    x: esquinas[i % 4][0],
    y: y + altura,
    z: esquinas[i % 4][1]
  });
  for (let i = 0; i < 4; i++) {
    malla.cuadrado(Mat.MURO, punta(i, -0.3), punta(i + 1, -0.3), punta(i + 1, alto), punta(i, alto));
  }

  malla.cuadrado(Mat.MURO, punta(0, alto), punta(1, alto), punta(2, alto), punta(3, alto));
}
