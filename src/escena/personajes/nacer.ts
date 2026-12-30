/* Sortea cómo es cada uno: especie, colores, gorro y qué tiene en la mano */
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import type { Parte } from './modelos/partes';
import type { Bicho, Especie, Objeto, Pila } from './tipos';

const ESPECIES: Especie[] = ['maceta', 'maceta', 'capi', 'cubo', 'hoyuelo'];
const COLOR_MACETA = ['#ff6a3d', '#3aa0ff', '#ffc21f', '#b86bff', '#ff6fa8', '#23c9b4'];
const COLOR_CARPINCHO = ['#c08350', '#d69b68', '#a46a44', '#b98f6a'];
const COLOR_BALDOSA = ['#ff5a4a', '#8f4bff', '#23b7a0', '#2f7cff', '#ff6fb0', '#3fb54f'];
const COLOR_HOYUELO = ['#ffffff', '#ffffff', '#ffe9f2', '#e8f4ff', '#fff6d8'];
const COLOR_ZAPAS = ['#ff4b5e', '#2f6bff', '#22c06a', '#ffb81c', '#8a4bff', '#ff7ac0'];
const PLANTAS: Parte[] = ['flor', 'cactus', 'helecho', 'girasol', 'arbolito', 'tulipanes', 'suculenta'];
const GORRO_DEL_DE_ARRIBA: Parte[] = ['mandarina', 'mandarina', 'gorra', 'lentes', 'mate'];
const GORRO_DE_LOS_DEMAS: (Parte | null)[] = ['lentes', 'gorra', null, null];
const EN_LA_MANO: Objeto[] = ['banderin', 'banderin', 'dedo', 'corneta', 'largavista'];
/** El detalle claro de algunas macetas */
export const CREMA = '#fff4e2';

/** Sorteo propio de cada cancha: con la misma semilla sale siempre la misma gente */
export class Sorteo {
  constructor(
    /** número al azar de 0 a 1 */
    readonly azar: () => number,
    private tema: Tema
  ) {}

  uno<T>(lista: readonly T[]): T {
    return lista[(this.azar() * lista.length) | 0];
  }

  pila(lugar: V3, cuantos: number, tamano: number): Pila {
    const giro = this.azar() * TAU;
    const fase = this.azar() * 10;
    const bichos: Bicho[] = [];
    for (let nivel = 0; nivel < cuantos; nivel++) {
      bichos.push(this.bicho(nivel, nivel === cuantos - 1, bichos.at(-1)?.especie));
    }

    return { x: lugar.x, y: lugar.y, z: lugar.z, giro, tamano, fase, bichos };
  }

  private bicho(nivel: number, elDeArriba: boolean, elDeAbajo?: Especie): Bicho {
    let especie: Especie;
    do {
      especie = this.uno(ESPECIES);
    } while (especie === elDeAbajo);

    return {
      especie,
      ...this.colores(especie),
      gala: this.gala(especie, elDeArriba),
      bufanda: especie === 'capi' && this.azar() < 0.45,
      mano: especie !== 'capi' && this.azar() < 0.42 ? this.uno(EN_LA_MANO) : null,
      ojos: especie === 'cubo' ? this.uno([1, 1, 3]) : 2,
      nivel,
      fase: this.azar() * 10,
      animo: 'quieto',
      tAnimo: 0,
      dura: 0,
      acto: 'nada',
      tActo: 0,
      faltaActo: 1 + this.azar() * 5,
      faltaParpadeo: 0.5 + this.azar() * 4,
      faltaMirada: 0,
      miraA: { x: 0, y: 0 },
      mira: { x: 0, y: 0 }
    };
  }

  private colores(especie: Especie): Pick<Bicho, 'color' | 'colorDetalle' | 'colorZapas'> {
    const { tema } = this;
    const deBicho = this.uno(tema.bicho);
    const colorZapas = this.uno(COLOR_ZAPAS);
    const clara = this.azar() < 0.6;
    switch (especie) {
      case 'maceta':
        return {
          color: this.uno(COLOR_MACETA),
          colorDetalle: clara ? CREMA : this.uno(COLOR_MACETA),
          colorZapas
        };
      case 'capi':
        return {
          color: this.uno(COLOR_CARPINCHO),
          colorDetalle: this.uno([tema.mecanismos[0], deBicho, '#ff4b5e', '#2f8cff']),
          colorZapas
        };
      case 'cubo':
        return { color: this.uno(COLOR_BALDOSA), colorDetalle: tema.bandera, colorZapas };
      case 'hoyuelo':
        return {
          color: this.uno(COLOR_HOYUELO),
          colorDetalle: this.uno([
            tema.mecanismos[0],
            tema.obst,
            deBicho === '#ffffff' ? tema.pared : deBicho
          ]),
          colorZapas
        };
    }
  }

  private gala(especie: Especie, elDeArriba: boolean): Parte | null {
    if (especie === 'maceta') {
      return elDeArriba ? this.uno(PLANTAS) : null;
    }

    if (especie === 'capi') {
      return this.uno(elDeArriba ? GORRO_DEL_DE_ARRIBA : GORRO_DE_LOS_DEMAS);
    }

    return null;
  }
}
