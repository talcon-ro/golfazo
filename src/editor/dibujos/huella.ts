/* Cuánto lugar ocupa cada objeto, para elegirlo con el mouse y para marcar su contorno */

import { ADORNOS } from '../../escena/adornos/adornos';
import { con } from '../../mapas/piezas';
import type { Pieza } from '../../mapas/tipos';

type Huella = [medioAncho: number, medioLargo: number, desde: number, hasta: number];

/** El rectángulo o el círculo que ocupa una pieza vista de arriba */
export function huellaDe(pieza: Pieza): Huella {
  const completa = con(pieza);
  switch (pieza.t) {
    case 'muro':
      return completa.as ? [completa.la / 2, completa.la / 2, 0, 0.5] : [completa.la / 2, 0.16, 0, 0.5];
    case 'caja':
    case 'movil':
      return [completa.an / 2, completa.la / 2, 0, completa.al];
    case 'impulso':
      return [completa.an / 2, completa.la / 2, 0, 0.1];
    case 'torre':
      return [completa.an / 2, completa.la / 2, -3, 0.1];
    case 'gente':
      return [1.1, 1.1, -1, 3];
    case 'adorno': {
      const adorno = ADORNOS[completa.q];
      const radio = (adorno?.radio ?? 1) * completa.s;
      return [radio, radio, 0, adorno?.plano ? 0.1 : radio * 1.6];
    }
    case 'aspa':
      return [0.6, 0.6, 0, 0.7];
    case 'ventilador':
      return [0.7, 0.7, 0, 2.3];
    case 'salto':
      return [0.8, 0.8, 0, 0.2];
    case 'hoyo':
      return [0.45, 0.45, 0, 3.2];
    case 'portal':
      return [0.8, 0.8, 0, 0.9];
    case 'paso':
      return [completa.la / 2, 0.35, 0, 0.9];
    case 'negro':
    case 'tornado':
      return [1.1, 1.1, 0, 1.8];
    case 'viento':
      return [1.3, 1.3, -1, 1];
    case 'bumper':
      return [0.7, 0.7, 0, 0.5];
    default:
      return [0.5, 0.5, 0, 0.9];
  }
}
/** Se marca con un rectángulo; el resto, con un círculo */
export const esCuadrada = (pieza: Pieza) =>
  ['caja', 'movil', 'impulso', 'torre', 'gente', 'paso'].includes(pieza.t) ||
  (pieza.t === 'muro' && !pieza.as);
