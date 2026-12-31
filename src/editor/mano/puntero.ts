/* El puntero del mouse en el creador: un guante que se abre, señala, agarra y suelta.
   Es un cursor de verdad, así que no se atrasa nunca; la animación es ir cambiándole el dibujo.
   Los cuadros los dibuja npm run dibujar:mano */

import datos from '../mano.json';
import hoja from '../mano.webp';
import { quieto } from './curvas';

const { grande: ALTO_GRANDE, chico: LADO_CHICO, puntero: CUADROS, yema, palma } = datos;
/** en píxeles de pantalla */
const LADO = 44;
/** milisegundos entre cuadro y cuadro */
const RAPIDO = 24;
const LENTO = 105;
const DUDA = 170;

export type Gesto = 'abre' | 'lista' | 'punta' | 'cierra' | 'tira';
/** Cuánto se cierra la mano en cada gesto, de 0 a 5 */
const CIERRE: Record<Gesto, number> = { abre: 0, punta: 0, lista: 2, tira: 3, cierra: 5 };
/** Cada tanto, si está quieta, mueve los deditos */
const DEDITOS = ['abre1', 'abre2', 'abre3', 'abre0', 'abre1', 'abre2', 'abre3', 'abre0'];

export class Puntero {
  /** el valor de "cursor" para cada cuadro */
  private cursores: Record<string, string> = {};
  private listo = false;
  private cuadro = 'abre0';
  private gesto: Gesto = 'abre';
  /** los cuadros que faltan mostrar */
  private cola: string[] = [];
  private espera = 0;
  /** a qué hora le toca al próximo cuadro */
  private toca = 0;

  constructor(private raiz: HTMLElement) {
    if (!matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) {
      return;
    }

    const imagen = new Image();
    imagen.onload = () => {
      try {
        this.armar(imagen);
      } catch (error) {
        console.warn(error);
      }
    };

    imagen.src = hoja;
  }

  /** Cambia de gesto pasando por los cuadros del medio */
  poner(gesto: Gesto) {
    if (!this.listo || gesto === this.gesto) {
      return;
    }

    this.gesto = gesto;
    this.raiz.classList.toggle('agarra', gesto === 'cierra' || gesto === 'tira');
    const cuadros = this.hasta(CIERRE[gesto]);
    if (gesto === 'punta') {
      cuadros.push('punta2');
    }

    this.cola = quieto() ? cuadros.slice(-1) : cuadros;
    clearTimeout(this.espera);
    this.toca = performance.now();
    this.seguir();
  }

  parar() {
    clearTimeout(this.espera);
  }

  private armar(imagen: HTMLImageElement) {
    CUADROS.forEach((cuadro, i) => {
      this.cursores[cuadro] = cursorDe(imagen, cuadro, i);
    });
    this.cargarlosTodos();
    this.raiz.style.setProperty('--g-punta', this.cursores.punta2);
    this.raiz.style.setProperty('--g-toca', this.cursores.punta3);
    this.listo = true;
    this.mostrar('abre0');
    this.raiz.classList.add('guante');
    this.raiz.addEventListener('pointerleave', () => this.poner('abre'));
  }

  /** El navegador carga cada cursor cuando lo ve en un elemento: se los muestra todos ahora para que después no parpadeen */
  private cargarlosTodos() {
    const caja = document.createElement('div');
    caja.className = 'ed-cursores';
    caja.setAttribute('aria-hidden', 'true');
    for (const cuadro of CUADROS) {
      const muestra = document.createElement('i');
      muestra.style.cursor = this.cursores[cuadro];
      caja.append(muestra);
    }

    this.raiz.append(caja);
  }

  private mostrar(cuadro: string) {
    this.cuadro = cuadro;
    this.raiz.style.setProperty('--g', this.cursores[cuadro]);
  }

  private mostrarElQueSigue() {
    const cuadro = this.cola.shift();
    if (cuadro) {
      this.mostrar(cuadro);
    }
  }

  /** Los cuadros para ir de como está la mano ahora hasta ese cierre */
  private hasta(cierre: number): string[] {
    const cuadros: string[] = [];
    let actual = Number(/^cierra(\d)/.exec(this.cuadro)?.[1] ?? 0);
    while (actual !== cierre) {
      actual += Math.sign(cierre - actual);
      cuadros.push(actual ? 'cierra' + actual : 'abre0');
    }

    return cuadros;
  }

  private seguir = () => {
    // si la compu viene lenta se saltea cuadros, así nunca queda cerrada de más
    const atrasados = Math.floor((performance.now() - this.toca) / RAPIDO);
    if (atrasados > 0 && this.cola.length > 1) {
      this.cola.splice(0, Math.min(atrasados, this.cola.length - 1));
    }

    this.mostrarElQueSigue();
    if (this.cola.length) {
      this.dentroDe(RAPIDO, this.seguir);
    } else if (!quieto()) {
      this.moverseSola();
    }
  };

  /** Con vida propia: si está quieta mueve los deditos, y arriba del tacho duda */
  private moverseSola() {
    if (this.gesto === 'abre') {
      this.cola = [...DEDITOS];
      this.espera = window.setTimeout(this.seguirLento, 2600 + Math.random() * 2600);
    } else if (this.gesto === 'tira') {
      this.cola = [this.cuadro === 'cierra3' ? 'cierra2' : 'cierra3'];
      this.dentroDe(DUDA, this.seguir);
    }
  }

  private seguirLento = () => {
    this.mostrarElQueSigue();
    this.dentroDe(LENTO, this.cola.length ? this.seguirLento : this.seguir);
  };

  private dentroDe(ms: number, hacer: () => void) {
    this.toca = performance.now() + ms;
    this.espera = window.setTimeout(hacer, ms);
  }
}

/** Con el dibujo al doble para las pantallas de mucha resolución, y un cursor común por si falla */
function cursorDe(imagen: HTMLImageElement, cuadro: string, lugar: number): string {
  const senala = cuadro.startsWith('punta');
  const [x, y] = (senala ? yema : palma).map(v => Math.round(v * LADO));
  const simple = recorte(imagen, lugar, LADO);
  const agarra = cuadro.startsWith('abre') ? 'grab' : 'grabbing';
  const comun = senala ? 'pointer' : agarra;
  const nitido = `image-set(${simple} 1x, ${recorte(imagen, lugar, LADO * 2)} 2x) ${x} ${y}, ${comun}`;
  return CSS.supports('cursor', nitido) ? nitido : `${simple} ${x} ${y}, ${comun}`;
}
function recorte(imagen: HTMLImageElement, lugar: number, lado: number): string {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = lado;
  const pincel = lienzo.getContext('2d')!;
  pincel.imageSmoothingQuality = 'high';
  pincel.drawImage(imagen, lugar * LADO_CHICO, ALTO_GRANDE, LADO_CHICO, LADO_CHICO, 0, 0, lado, lado);
  return `url("${lienzo.toDataURL()}")`;
}
