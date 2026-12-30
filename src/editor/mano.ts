/* La mano del creador: agarra, suelta, señala y saluda */

import datos from './mano.json';
import hoja from './mano.webp';
import { dibujo } from './paleta';

/* ------------------------------------------------------------------
   La mano del creador: un guante que se abre, señala, agarra y suelta.
   Es el puntero del mouse y también la que muestra cómo se arma un mapa
   la primera vez. Los cuadros los dibuja npm run dibujar:mano.
   ------------------------------------------------------------------ */
const { grande: G, chico: C, cuadros, puntero, yema, palma, agarre } = datos;
/** en píxeles: la del mouse y la de la demostración */ const LADO = 44;
const MANO = 92;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export type Gesto = 'abre' | 'lista' | 'punta' | 'cierra' | 'tira';
/** El puntero del mouse. Es un cursor de verdad, así que no se atrasa nunca; la animación es ir cambiándole el dibujo */
export class Puntero {
  private u: Record<string, string> = {};
  private hay = false;
  private k = 'abre0';
  private g: Gesto = 'abre';
  private cola: string[] = [];
  private t = 0;
  private toca = 0;

  constructor(private raiz: HTMLElement) {
    if (!matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) {
      return;
    }

    const im = new Image();
    im.onload = () => {
      try {
        this.armar(im);
      } catch (e) {
        console.warn(e);
      }
    };

    im.src = hoja;
  }

  private armar(im: HTMLImageElement) {
    const png = (i: number, n: number) => {
      const c = document.createElement('canvas');
      c.width = c.height = n;
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(im, i * C, G, C, C, 0, 0, n, n);
      return `url("${c.toDataURL()}")`;
    };

    puntero.forEach((k, i) => {
      const [x, y] = (k.startsWith('punta') ? yema : palma).map(v => Math.round(v * LADO));
      const uno = png(i, LADO);
      const v = k.startsWith('punta') ? 'pointer' : k.startsWith('abre') ? 'grab' : 'grabbing';
      const dos = `image-set(${uno} 1x, ${png(i, LADO * 2)} 2x) ${x} ${y}, ${v}`;
      this.u[k] = CSS.supports('cursor', dos) ? dos : `${uno} ${x} ${y}, ${v}`;
    });
    // el navegador carga cada cursor cuando lo ve en un elemento: se los muestra todos ahora para que después no parpadeen
    const n = document.createElement('div');
    n.className = 'ed-cursores';
    n.setAttribute('aria-hidden', 'true');
    for (const k of puntero) {
      const i = document.createElement('i');
      i.style.cursor = this.u[k];
      n.append(i);
    }

    this.raiz.append(n);
    this.raiz.style.setProperty('--g-punta', this.u.punta2);
    this.raiz.style.setProperty('--g-toca', this.u.punta3);
    this.hay = true;
    this.ver('abre0');
    this.raiz.classList.add('guante');
    this.raiz.addEventListener('pointerleave', () => this.poner('abre'));
  }

  private ver(k: string) {
    this.k = k;
    this.raiz.style.setProperty('--g', this.u[k]);
  }

  /** Cambia de gesto pasando por los del medio */
  poner(g: Gesto) {
    if (!this.hay || g === this.g) {
      return;
    }

    this.g = g;
    this.raiz.classList.toggle('agarra', g === 'cierra' || g === 'tira');
    const de = +(/^cierra(\d)/.exec(this.k)?.[1] ?? 0);
    const a = g === 'cierra' ? 5 : g === 'tira' ? 3 : g === 'lista' ? 2 : 0;
    const l: string[] = [];
    for (let i = de; i !== a;) {
      i += Math.sign(a - i);
      l.push(i ? 'cierra' + i : 'abre0');
    }

    if (g === 'punta') {
      l.push('punta2');
    }

    this.cola = quieto() ? l.slice(-1) : l;
    clearTimeout(this.t);
    this.toca = performance.now();
    this.sigue();
  }

  private sigue = () => {
    // si la compu viene lenta se saltea cuadros, así nunca queda cerrada de más
    const tarde = Math.floor((performance.now() - this.toca) / 24);
    if (tarde > 0 && this.cola.length > 1) {
      this.cola.splice(0, Math.min(tarde, this.cola.length - 1));
    }

    const k = this.cola.shift();
    if (k) {
      this.ver(k);
    }

    if (this.cola.length) {
      this.toca = performance.now() + 24;
      this.t = window.setTimeout(this.sigue, 24);
      return;
    }

    if (quieto()) {
      return;
    }

    // con vida propia: si está quieta mueve los deditos, y arriba del tacho duda
    if (this.g === 'abre') {
      this.cola = ['abre1', 'abre2', 'abre3', 'abre0', 'abre1', 'abre2', 'abre3', 'abre0'];
      this.t = window.setTimeout(this.lento, 2600 + Math.random() * 2600);
    } else if (this.g === 'tira') {
      this.cola = [this.k === 'cierra3' ? 'cierra2' : 'cierra3'];
      this.toca = performance.now() + 170;
      this.t = window.setTimeout(this.sigue, 170);
    }
  };
  private lento = () => {
    const k = this.cola.shift();
    if (k) {
      this.ver(k);
    }

    this.toca = performance.now() + 105;
    this.t = window.setTimeout(this.cola.length ? this.lento : this.sigue, 105);
  };

  parar() {
    clearTimeout(this.t);
  }
}
const suave = (t: number) => {
  if (t < 0) {
    return 0;
  }

  if (t > 1) {
    return 1;
  }

  return t * t * (3 - 2 * t);
};
const tramo = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const rebota = (t: number) => {
  if (t <= 0) {
    return 0;
  }

  if (t >= 1) {
    return 1;
  }

  return 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * 2.1);
};
/** La demostración: saluda, agarra una pieza de la barra, la lleva al campo, la suelta y festeja */
export class Demostracion {
  private gu: HTMLElement;
  private pi: HTMLElement;
  private so: HTMLElement;
  private r = 0;
  private t = 0;
  private ant = 0;
  private vuelta = 0;
  private carta: HTMLElement | null = null;
  private de = { x: 0, y: 0 };
  private a = { x: 0, y: 0 };
  private px = 0;
  private inc = 0;
  private balanceo = 0;
  private vb = 0;
  private espera = 0;

  /** libre: si no hay nada encima que la tape */
  constructor(
    private n: HTMLElement,
    private raiz: HTMLElement,
    private libre: () => boolean
  ) {
    n.innerHTML = '<i class="som"></i><i class="pie"></i><i class="gua"></i>';
    [this.so, this.pi, this.gu] = [...n.children] as HTMLElement[];
    this.gu.style.backgroundImage = `url("${hoja}")`;
    this.gu.style.backgroundSize = `${cuadros.length * 100}% auto`;
    this.gu.style.margin = `${-MANO * agarre[1]}px 0 0 ${-MANO * agarre[0]}px`;
  }

  empezar() {
    if (this.r) {
      return;
    }

    this.n.hidden = false;
    this.t = this.vuelta = 0;
    this.espera = 0.7;
    this.ant = performance.now();
    this.raiz.addEventListener('pointerdown', this.toco, true);
    this.r = requestAnimationFrame(this.paso);
  }

  parar() {
    cancelAnimationFrame(this.r);
    this.r = 0;
    this.n.hidden = true;
    this.soltar();
    this.raiz.removeEventListener('pointerdown', this.toco, true);
  }

  /** Si alguien toca algo, la mano se corre y vuelve después de un rato quieto */
  private toco = () => {
    this.soltar();
    this.t = 0;
    this.espera = 6;
    this.n.classList.add('no');
  };

  private soltar() {
    this.carta?.classList.remove('prestada');
    this.carta = null;
  }

  private cuadro(k: string) {
    this.gu.style.backgroundPosition = `${(cuadros.indexOf(k) / (cuadros.length - 1)) * 100}% 0`;
  }

  private elegir(): boolean {
    const t = this.raiz.querySelector<HTMLElement>('.ed-tira');
    const T = t?.getBoundingClientRect();
    if (!t || !T) {
      return false;
    }

    const l = [...t.querySelectorAll<HTMLElement>('[data-f]')].filter(q => {
      const b = q.getBoundingClientRect();
      return b.width && b.left > T.left + 2 && b.right < T.right - 2;
    });
    if (!l.length) {
      return false;
    }

    this.carta = l[(this.vuelta * 2 + 1) % l.length];
    const b = this.carta.getBoundingClientRect();
    this.de = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    this.a = {
      x:
        innerWidth / 2 +
        (this.de.x < innerWidth / 2 ? 1 : -1) *
          (innerWidth > 900 ? innerWidth * 0.2 : Math.min(90, innerWidth * 0.1)),
      y: Math.max(150, innerHeight * 0.44)
    };
    this.pi.style.cssText = dibujo(this.carta.dataset.f!);
    return true;
  }

  private paso = (ahora: number) => {
    this.r = requestAnimationFrame(this.paso);
    const dt = Math.min(0.05, (ahora - this.ant) / 1000);
    this.ant = ahora;
    if (!this.libre()) {
      this.n.classList.add('no');
      return;
    }

    if (this.espera > 0) {
      this.espera -= dt;
      if (this.espera > 0 || !this.elegir()) {
        if (this.espera <= 0) {
          this.espera = 1;
        }

        return;
      }

      this.t = 0;
      this.px = this.de.x;
      this.balanceo = this.vb = 0;
      this.n.classList.remove('no');
    }

    this.t += dt;
    const { de, a } = this;
    const hola = this.vuelta ? 0 : 1.5;
    const q = quieto();
    // tiempos: entra, saluda, baja a la pieza, agarra, lleva, suelta, festeja y se va
    const T = this.t;
    const t1 = 0.45 + hola;
    const t2 = t1 + 0.55;
    const t3 = t2 + 0.3;
    const t4 = t3 + 0.24;
    const t5 = t4 + 1.55;
    const t6 = t5 + 0.2;
    const t7 = t6 + 0.55;
    const t8 = t7 + 1.25;
    const t9 = t8 + 0.35;
    if (q) {
      this.gu.style.transform = `translate(${de.x}px,${de.y - 30}px)`;
      this.cuadro('punta2');
      this.pi.style.opacity = this.so.style.opacity = '0';
      return;
    }

    const ini = { x: de.x + 46, y: de.y - 118 };
    const ent = rebota(tramo(T, 0, 0.45));
    const baja = suave(tramo(T, t1, t2));
    const va = suave(tramo(T, t4, t5));
    const alza = suave(tramo(T, t4, t4 + 0.3));
    let x = ini.x + (de.x - ini.x) * baja;
    let y = ini.y + (de.y - ini.y) * baja;
    let k = 'abre' + (((T * 7) | 0) % 4);
    let gi = 0;
    let ex = ent;
    let ey = ent;
    if (T < t1 && hola) {
      gi = Math.sin(tramo(T, 0.4, t1) * Math.PI * 6) * 17 * Math.sin(tramo(T, 0.4, t1) * Math.PI);
    }

    if (T >= t2 && T < t3) {
      const w = tramo(T, t2, t3);
      y -= Math.sin(w * Math.PI) * 9;
      k = w < 0.4 ? 'abre0' : 'cierra1';
    }

    if (T >= t3) {
      const w = tramo(T, t3, t4);
      k = 'cierra' + Math.max(1, Math.ceil(w * 5));
      const s = Math.sin(w * Math.PI) * 0.13;
      ex *= 1 + s;
      ey *= 1 - s;
    }

    if (T >= t4) {
      const c = Math.sin(va * Math.PI) * Math.min(120, innerHeight * 0.14);
      x = de.x + (a.x - de.x) * va + Math.sin(va * Math.PI) * (a.x > de.x ? -40 : 40);
      y = de.y - 16 * alza + (a.y - de.y + 16) * va - c * 0.55;
    }

    const vx = (x - this.px) / Math.max(dt, 0.001);
    this.px = x;
    this.inc += (Math.max(-20, Math.min(20, vx * 0.035)) - this.inc) * Math.min(1, dt * 9);
    this.vb += ((this.inc * -1.1 - this.balanceo) * 90 - this.vb * 9) * dt;
    this.balanceo += this.vb * dt; // la pieza cuelga y se hamaca
    if (T >= t5) {
      const w = tramo(T, t5, t6);
      k = w < 1 ? 'cierra' + Math.max(1, 5 - Math.floor(w * 5)) : 'abre0';
      y -= suave(tramo(T, t5 + 0.08, t7)) * 34;
      x += suave(tramo(T, t5 + 0.08, t7)) * 30;
    }

    if (T >= t7) {
      const w = tramo(T, t7, t7 + 0.4);
      k = w < 0.3 ? 'pulgar1' : 'pulgar2';
      const s = w < 0.25 ? 1 - w * 1.2 : 0.7 + 0.3 * rebota((w - 0.25) / 0.75);
      ex = ey = s;
      y -= Math.abs(Math.sin(tramo(T, t7 + 0.35, t8) * Math.PI * 2)) * 7;
    }

    if (T >= t8) {
      const w = 1 - suave(tramo(T, t8, t9));
      ex *= w;
      ey *= w;
    }

    this.cuadro(k);
    this.gu.style.transform = `translate(${x}px,${y}px) rotate(${gi + this.inc}deg) scale(${ex},${ey})`;
    const lleva = T >= t3 + 0.12;
    const cae = tramo(T, t5 + 0.05, t5 + 0.42);
    const P = this.pi.style;
    this.carta?.classList.toggle('prestada', lleva && T < t8);
    if (!lleva) {
      P.opacity = '0';
    } else {
      const s = T < t4 ? 1 + 0.06 * tramo(T, t3, t4) : 1.06;
      const b = cae ? 1 - Math.abs(Math.cos(cae * Math.PI * 1.5)) * (1 - cae) * 0.5 : 0;
      const ax = T >= t5 ? a.x : x;
      const ay = T >= t5 ? a.y + 26 * b : y;
      P.opacity = String(1 - suave(tramo(T, t8 - 0.3, t8)));
      P.transform = `translate(${ax}px,${ay - 24}px) rotate(${T >= t5 ? this.balanceo * (1 - cae) : this.balanceo}deg) scale(${s * (cae ? 1 + Math.sin(cae * Math.PI) * 0.1 : 1)},${s * (cae ? 1 - Math.sin(cae * Math.PI) * 0.12 : 1)})`;
    }

    const z = tramo(T, t4, t4 + 0.5) * (1 - tramo(T, t7, t8 - 0.2));
    const cerca = Math.max(0, 1 - Math.hypot(x - a.x, y - a.y) / 420);
    const pum = tramo(T, t5 + 0.2, t5 + 0.7);
    this.so.style.opacity = String(z * (pum ? 1 - pum : 0.35 + 0.65 * cerca));
    this.so.style.transform = `translate(${a.x}px,${a.y + 42}px) scale(${(1.25 - 0.35 * cerca) * (1 + pum * 0.9)})`;
    if (T >= t9) {
      this.soltar();
      this.vuelta++;
      this.espera = 1.5;
      P.opacity = this.so.style.opacity = '0';
    }
  };
}
