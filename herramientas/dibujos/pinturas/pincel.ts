/* Un pincel de témpera: cada pincelada deja las marcas de las cerdas y sale despareja en las puntas */
import { azar } from '../../../src/comun/azar';

export type Lienzo = CanvasRenderingContext2D;

export function lienzo(ancho: number, alto: number): Lienzo {
  const tela = document.createElement('canvas');
  tela.width = ancho;
  tela.height = alto;
  return tela.getContext('2d')!;
}

/** Lo que mide cada sello, en píxeles */
const LARGO = 128;
const ANCHO = 48;
const CUANTOS = 14;

/** La huella de una pincelada en blanco: muchas cerdas, cada una con su largo y su carga de pintura */
function huella(semilla: number): HTMLCanvasElement {
  const tirar = azar(semilla * 71 + 9);
  const c = lienzo(LARGO, ANCHO);
  c.lineCap = 'round';
  c.strokeStyle = '#fff';
  const cerdas = 34;
  for (let i = 0; i < cerdas; i++) {
    const y = ((i + 0.5) / cerdas - 0.5) * 2;
    const llega = Math.sqrt(Math.max(0, 1 - y * y)) * (0.72 + tirar() * 0.28);
    c.globalAlpha = 0.45 + tirar() * 0.55;
    c.lineWidth = 1.4 + tirar() * 2.2;
    c.beginPath();
    const comba = Math.sin(semilla * 3.1) * 4;
    const medio = ANCHO / 2 + y * (ANCHO / 2 - 4);
    c.moveTo(LARGO / 2 - llega * (LARGO / 2 - 5), medio);
    c.quadraticCurveTo(
      LARGO / 2,
      medio + comba,
      LARGO / 2 + llega * (LARGO / 2 - 5) * (0.8 + tirar() * 0.2),
      medio
    );
    c.stroke();
  }

  return c.canvas;
}

/** Una mancha redonda de borde blando y desparejo, como un pincel seco apoyado de punta */
function borla(semilla: number): HTMLCanvasElement {
  const tirar = azar(semilla * 37 + 4);
  const c = lienzo(ANCHO * 2, ANCHO * 2);
  for (let i = 0; i < 70; i++) {
    const a = tirar() * 7;
    const lejos = Math.sqrt(tirar()) * ANCHO * 0.62;
    const r = 5 + tirar() * 12;
    const [x, y] = [ANCHO + Math.cos(a) * lejos, ANCHO + Math.sin(a) * lejos];
    const tinta = c.createRadialGradient(x, y, 0, x, y, r);
    tinta.addColorStop(0, 'rgba(255,255,255,.55)');
    tinta.addColorStop(0.55, 'rgba(255,255,255,.4)');
    tinta.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = tinta;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  return c.canvas;
}

const HUELLAS = Array.from({ length: CUANTOS }, (_, i) => huella(i + 1));
const BORLAS = Array.from({ length: CUANTOS }, (_, i) => borla(i + 1));

/** Los sellos ya mojados en cada color, para no teñirlos de nuevo en cada pincelada */
const mojados = new Map<string, HTMLCanvasElement>();
function mojar(sello: HTMLCanvasElement, clave: string, color: string) {
  const cual = `${clave}${color}`;
  let mojado = mojados.get(cual);
  if (!mojado) {
    const c = lienzo(sello.width, sello.height);
    c.drawImage(sello, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, sello.width, sello.height);
    mojado = c.canvas;
    mojados.set(cual, mojado);
  }

  return mojado;
}

export interface Pincelada {
  x: number;
  y: number;
  largo: number;
  ancho: number;
  /** en radianes */
  giro?: number;
  color: string;
  /** cuánto tapa, de 0 a 1 */
  carga?: number;
  /** apoyar la punta en vez de arrastrar */
  punta?: boolean;
}

/** Pinta sobre un lienzo. enX, enY: el dibujo sigue del otro lado, para que se pueda repetir sin que se note la unión */
export class Pincel {
  readonly tirar: () => number;

  constructor(
    readonly c: Lienzo,
    semilla: number,
    private repite: { enX?: boolean; enY?: boolean } = {}
  ) {
    this.tirar = azar(semilla);
  }

  entre(desde: number, hasta: number) {
    return desde + this.tirar() * (hasta - desde);
  }

  uno<T>(lista: readonly T[]): T {
    return lista[Math.floor(this.tirar() * lista.length)];
  }

  dar({ x, y, largo, ancho, giro = 0, color, carga = 1, punta = false }: Pincelada) {
    const cual = Math.floor(this.tirar() * CUANTOS);
    const sello = mojar((punta ? BORLAS : HUELLAS)[cual], (punta ? 'b' : 'h') + cual, color);
    const { width, height } = this.c.canvas;
    const alcance = Math.max(largo, ancho) * 0.75;
    const xs = this.repite.enX ? vueltas(x, width, alcance) : [x];
    const ys = this.repite.enY ? vueltas(y, height, alcance) : [y];
    this.c.globalAlpha = carga;
    for (const cx of xs) {
      for (const cy of ys) {
        this.c.setTransform(Math.cos(giro), Math.sin(giro), -Math.sin(giro), Math.cos(giro), cx, cy);
        this.c.drawImage(sello, -largo / 2, -ancho / 2, largo, ancho);
      }
    }

    this.c.setTransform(1, 0, 0, 1, 0, 0);
    this.c.globalAlpha = 1;
  }
}

/** El mismo lugar, y también del otro lado si toca un borde */
function vueltas(x: number, total: number, alcance: number): number[] {
  const adentro = ((x % total) + total) % total;
  const lista = [adentro];
  if (adentro < alcance) {
    lista.push(adentro + total);
  }

  if (adentro > total - alcance) {
    lista.push(adentro - total);
  }

  return lista;
}

/** Mezcla dos colores escritos como #rrggbb */
export function mezcla(uno: string, otro: string, k: number): string {
  const canales = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const [a, b] = [canales(uno), canales(otro)];
  // de a escalones: así los sellos mojados se reusan
  const paso = Math.round(k * 12) / 12;
  return `#${a
    .map((v, i) =>
      Math.round(v + (b[i] - v) * paso)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}
/** Un gris, de 0 (negro) a 1 (blanco) */
export const gris = (claro: number) => mezcla('#000000', '#ffffff', claro);
