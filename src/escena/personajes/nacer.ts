/* Sortea cómo es cada uno: especie, colores, gorro y qué tiene en la mano */
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import type { Parte } from './modelos/partes';
import { COLOR_DE_ESPIRITU } from './espiritus';
import type { Bicho, Especie, Espiritu, Objeto, Pila, Sitio } from './tipos';
import { ANIMALES, esVecino } from './vecinos';

const ESPECIES: Especie[] = ['maceta', 'maceta', 'capi', 'cubo', 'hoyuelo'];
/** En Barrio Rosquilla: animales, y algún carpincho de visita */
const DEL_BARRIO: Especie[] = ['perro', 'gato', 'vaca', 'mapache', 'ganso', 'chancho', 'mono', 'capi'];
/** En Colina Sakura: animalitos de anime, algún carpincho y, cada tanto, un espíritu */
const DE_ANIME: Especie[] = [
  ...([
    'shiba',
    'shiba',
    'michi',
    'michi',
    'conejo',
    'conejo',
    'zorro',
    'zorro',
    'tanuki',
    'tanuki'
  ] as const),
  ...(['capi', 'farol', 'paraguas'] as const)
];
/** No aguantan a nadie encima, y no tienen manos ni sombrero */
const esEspiritu = (especie: Especie): especie is Espiritu => especie in COLOR_DE_ESPIRITU;
const POR_TAMANO: Record<NonNullable<Sitio['jardin']>, { especies: Especie[]; tamano: number }> = {
  grande: { especies: ['elefante', 'caballo', 'vaca'], tamano: 1.75 },
  mediano: { especies: [...DEL_BARRIO, 'perro', 'caballo'], tamano: 1.25 },
  chico: { especies: ['perro', 'perro', 'gato', 'ganso', 'mapache', 'mono'], tamano: 0.7 }
};
const COLOR_MACETA = ['#b8694e', '#5c86ad', '#c9a653', '#7f6ba3', '#8f8478', '#5a968b'];
const COLOR_CARPINCHO = ['#c08350', '#d69b68', '#a46a44', '#b98f6a'];
const COLOR_BALDOSA = ['#b8645a', '#75639f', '#578f86', '#5779ab', '#a08a70', '#6a9569'];
const COLOR_HOYUELO = ['#f2f2f0', '#f2f2f0', '#e6e4e0', '#e0e6ec', '#ece6d4'];
const COLOR_ZAPAS = ['#a8545c', '#4d6da8', '#578f6e', '#c39a4a', '#6f5f9c', '#4a4d58'];
const PLANTAS: Parte[] = ['flor', 'cactus', 'helecho', 'girasol', 'arbolito', 'tulipanes', 'suculenta'];
/** En Nochebuena, las macetas llevan un pinito */
const DE_NAVIDAD: Parte[] = ['arbolito'];
const GORRO_DEL_DE_ARRIBA: Parte[] = ['mandarina', 'mandarina', 'gorra', 'lentes', 'mate'];
const GORRO_DE_LOS_DEMAS: (Parte | null)[] = ['lentes', 'gorra', null, null];
const GORRO_DE_VECINO: (Parte | null)[] = ['vePaja', 'gorra', 'mate', null, null, null];
const GORRO_DE_ANIME: (Parte | null)[] = ['anVincha', 'anFlor', null];
const GORRO_DE_TANUKI: (Parte | null)[] = ['anKasa', 'anKasa', 'anFlor'];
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

  /** Uno solo, sentado en un jardín de Barrio Rosquilla */
  vecino(lugar: V3, tamano: NonNullable<Sitio['jardin']>): Pila {
    const { especies, tamano: talla } = POR_TAMANO[tamano];
    const pila = this.pila(lugar, 0, talla * (0.92 + this.azar() * 0.16));
    pila.bichos.push(this.bicho(0, true, undefined, especies));
    return pila;
  }

  /** Quiénes viven en esta cancha */
  private especies(): Especie[] {
    if (this.tema.anime) {
      return DE_ANIME;
    }

    return this.tema.pueblo ? DEL_BARRIO : ESPECIES;
  }

  private bicho(nivel: number, elDeArriba: boolean, elDeAbajo?: Especie, especies = this.especies()): Bicho {
    let especie: Especie;
    do {
      especie = this.uno(especies);
    } while (especie === elDeAbajo || (esEspiritu(especie) && !elDeArriba));

    return {
      especie,
      ...this.colores(especie),
      gala: this.gala(especie, elDeArriba),
      bufanda: (especie === 'capi' || esVecino(especie)) && this.azar() < (this.tema.navidad ? 0.85 : 0.45),
      mano: this.enLaMano(especie),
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

  private enLaMano(especie: Especie): Objeto | null {
    const tieneManos = especie !== 'capi' && !esVecino(especie) && !esEspiritu(especie);
    return tieneManos && this.azar() < 0.42 ? this.uno(EN_LA_MANO) : null;
  }

  private colores(especie: Especie): Pick<Bicho, 'color' | 'colorDetalle' | 'colorZapas'> {
    const { tema } = this;
    const deBicho = this.uno(tema.bicho);
    const colorZapas = this.uno(COLOR_ZAPAS);
    const clara = this.azar() < 0.6;
    if (esVecino(especie)) {
      return {
        color: this.uno(ANIMALES[especie].colores),
        colorDetalle: this.uno(['#4f7dab', '#5f9a6b', '#d0a043', '#8a6fb8']),
        colorZapas
      };
    }

    if (esEspiritu(especie)) {
      return { color: this.uno(COLOR_DE_ESPIRITU[especie]), colorDetalle: deBicho, colorZapas };
    }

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
          colorDetalle: this.uno([tema.mecanismos[0], deBicho, '#a8545c', '#4f7dab']),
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
    if (esVecino(especie) && ANIMALES[especie].iris) {
      // el tanuki de los cuentos anda siempre con su sombrero de paja
      const suyos = especie === 'tanuki' ? GORRO_DE_TANUKI : GORRO_DE_ANIME;
      return elDeArriba ? this.uno(suyos) : null;
    }

    if (esVecino(especie)) {
      return elDeArriba && !ANIMALES[especie].sinGorro ? this.uno(GORRO_DE_VECINO) : null;
    }

    if (especie === 'maceta') {
      return elDeArriba ? this.uno(this.tema.navidad ? DE_NAVIDAD : PLANTAS) : null;
    }

    if (this.tema.navidad && especie === 'capi') {
      return 'gorroNavidad';
    }

    if (especie === 'capi') {
      return this.uno(elDeArriba ? GORRO_DEL_DE_ARRIBA : GORRO_DE_LOS_DEMAS);
    }

    return null;
  }
}
