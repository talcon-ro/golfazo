/* Cuánto lugar ocupa cada objeto, para elegirlo con el mouse y para marcar su contorno */

import { ADORNOS } from '../../escena/adornos/adornos';
import { con } from '../../mapas/piezas';
import type { Pieza } from '../../mapas/tipos';

type Huella = [medioAncho: number, medioLargo: number, desde: number, hasta: number];

/** El rectángulo o el círculo que ocupa una pieza vista de arriba */
export function huellaDe(p: Pieza): Huella {
  const a = con(p);
  switch (p.t) {
    case 'muro':
      return a.as ? [a.la / 2, a.la / 2, 0, 0.5] : [a.la / 2, 0.16, 0, 0.5];
    case 'caja':
    case 'movil':
      return [a.an / 2, a.la / 2, 0, a.al];
    case 'impulso':
      return [a.an / 2, a.la / 2, 0, 0.1];
    case 'torre':
      return [a.an / 2, a.la / 2, -3, 0.1];
    case 'gente':
      return [1.1, 1.1, -1, 3];
    case 'adorno': {
      const adorno = ADORNOS[a.q];
      const radio = (adorno?.radio ?? 1) * a.s;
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
export const esCuadrada = (p: Pieza) =>
  ['caja', 'movil', 'impulso', 'torre', 'gente'].includes(p.t) || (p.t === 'muro' && !p.as);
