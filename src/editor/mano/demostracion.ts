/* La demostración para quien entra por primera vez al creador: la mano saluda, agarra una pieza de la barra,
   la lleva al campo, la suelta y festeja */

import datos from '../mano.json';
import hoja from '../mano.webp';
import { dibujo } from '../paleta';
import { quieto, rebota, suave, tramo } from './curvas';

const { cuadros: CUADROS, agarre: AGARRE } = datos;
/** en píxeles de pantalla */
const LADO = 92;
/** Segundos que espera antes de aparecer: la primera vez, entre vuelta y vuelta, y si alguien tocó algo */
const AL_EMPEZAR = 0.7;
const ENTRE_VUELTAS = 1.5;
const SI_TOCAN = 6;

interface Punto {
  x: number;
  y: number;
}
/** Cómo está la mano en un momento */
interface Pose extends Punto {
  cuadro: string;
  giro: number;
  ancho: number;
  alto: number;
}
/** En qué segundo termina cada parte. Saluda solo la primera vez */
function tiemposDe(vuelta: number) {
  const saluda = 0.45 + (vuelta ? 0 : 1.5);
  const baja = saluda + 0.55;
  const toca = baja + 0.3;
  const agarra = toca + 0.24;
  const lleva = agarra + 1.55;
  const suelta = lleva + 0.2;
  const seAparta = suelta + 0.55;
  const festeja = seAparta + 1.25;
  return { saluda, baja, toca, agarra, lleva, suelta, seAparta, festeja, seVa: festeja + 0.35 };
}
type Tiempos = ReturnType<typeof tiemposDe>;

export class Demostracion {
  private sombra: HTMLElement;
  private pieza: HTMLElement;
  private guante: HTMLElement;
  /** la ficha de la barra que se está mostrando */
  private ficha: HTMLElement | null = null;
  private desde: Punto = { x: 0, y: 0 };
  private hasta: Punto = { x: 0, y: 0 };
  private vuelta = 0;
  private pedido = 0;
  private antes = 0;
  /** segundos desde que empezó esta vuelta */
  private t = 0;
  private espera = 0;
  private xAnterior = 0;
  /** la mano se inclina según lo rápido que va, y la pieza cuelga y se hamaca */
  private inclinacion = 0;
  private balanceo = 0;
  private empujeDelBalanceo = 0;

  /** libre: si no hay nada encima que la tape */
  constructor(
    private capa: HTMLElement,
    private raiz: HTMLElement,
    private libre: () => boolean
  ) {
    capa.innerHTML = '<i class="som"></i><i class="pie"></i><i class="gua"></i>';
    [this.sombra, this.pieza, this.guante] = [...capa.children] as HTMLElement[];
    this.guante.style.backgroundImage = `url("${hoja}")`;
    this.guante.style.backgroundSize = `${CUADROS.length * 100}% auto`;
    this.guante.style.margin = `${-LADO * AGARRE[1]}px 0 0 ${-LADO * AGARRE[0]}px`;
  }

  empezar() {
    if (this.pedido) {
      return;
    }

    this.capa.hidden = false;
    this.t = this.vuelta = 0;
    this.espera = AL_EMPEZAR;
    this.antes = performance.now();
    this.raiz.addEventListener('pointerdown', this.correrse, true);
    this.pedido = requestAnimationFrame(this.paso);
  }

  parar() {
    cancelAnimationFrame(this.pedido);
    this.pedido = 0;
    this.capa.hidden = true;
    this.devolverFicha();
    this.raiz.removeEventListener('pointerdown', this.correrse, true);
  }

  /** Si alguien toca algo, la mano se corre y vuelve después de un rato quieto */
  private correrse = () => {
    this.devolverFicha();
    this.t = 0;
    this.espera = SI_TOCAN;
    this.capa.classList.add('no');
  };

  private devolverFicha() {
    this.ficha?.classList.remove('prestada');
    this.ficha = null;
  }

  private paso = (ahora: number) => {
    this.pedido = requestAnimationFrame(this.paso);
    const dt = Math.min(0.05, (ahora - this.antes) / 1000);
    this.antes = ahora;
    if (!this.libre()) {
      this.capa.classList.add('no');
      return;
    }

    if (this.espera > 0 && !this.esperar(dt)) {
      return;
    }

    this.t += dt;
    if (quieto()) {
      this.soloSenalar();
      return;
    }

    const tiempos = tiemposDe(this.vuelta);
    const pose = this.irALaFicha(tiempos);
    this.hamacar(pose.x, dt);
    this.soltarYFestejar(pose, tiempos);
    this.mostrarMano(pose);
    this.mostrarPieza(pose, tiempos);
    this.mostrarSombra(pose, tiempos);
    if (this.t >= tiempos.seVa) {
      this.terminarVuelta();
    }
  };

  /* ---------- entre vuelta y vuelta ---------- */
  /** Devuelve si ya se puede mover */
  private esperar(dt: number): boolean {
    this.espera -= dt;
    if (this.espera > 0) {
      return false;
    }

    if (!this.elegirFicha()) {
      this.espera = 1;
      return false;
    }

    this.t = 0;
    this.xAnterior = this.desde.x;
    this.balanceo = this.empujeDelBalanceo = 0;
    this.capa.classList.remove('no');
    return true;
  }

  /** Una que se vea entera en la barra, distinta en cada vuelta */
  private elegirFicha(): boolean {
    const barra = this.raiz.querySelector<HTMLElement>('.ed-tira');
    if (!barra) {
      return false;
    }

    const bordes = barra.getBoundingClientRect();
    const seVen = [...barra.querySelectorAll<HTMLElement>('[data-f]')].filter(ficha => {
      const { width, left, right } = ficha.getBoundingClientRect();
      return width && left > bordes.left + 2 && right < bordes.right - 2;
    });
    if (!seVen.length) {
      return false;
    }

    this.ficha = seVen[(this.vuelta * 2 + 1) % seVen.length];
    const lugar = this.ficha.getBoundingClientRect();
    this.desde = { x: lugar.left + lugar.width / 2, y: lugar.top + lugar.height / 2 };
    // la lleva al otro lado del campo, para que se vea el viaje
    const lado = this.desde.x < innerWidth / 2 ? 1 : -1;
    const lejos = innerWidth > 900 ? innerWidth * 0.2 : Math.min(90, innerWidth * 0.1);
    this.hasta = { x: innerWidth / 2 + lado * lejos, y: Math.max(150, innerHeight * 0.44) };
    this.pieza.style.cssText = dibujo(this.ficha.dataset.f!);
    return true;
  }

  private terminarVuelta() {
    this.devolverFicha();
    this.vuelta++;
    this.espera = ENTRE_VUELTAS;
    this.pieza.style.opacity = this.sombra.style.opacity = '0';
  }

  /* ---------- los movimientos de la mano ---------- */
  /** Con las animaciones apagadas en la compu: señala la ficha y nada más */
  private soloSenalar() {
    this.guante.style.transform = `translate(${this.desde.x}px,${this.desde.y - 30}px)`;
    this.ponerCuadro('punta2');
    this.pieza.style.opacity = this.sombra.style.opacity = '0';
  }

  /** Aparece, saluda, baja a la ficha, la agarra y la lleva */
  private irALaFicha({ saluda, baja, toca, agarra, lleva }: Tiempos): Pose {
    const { t, desde, hasta } = this;
    const arriba = { x: desde.x + 46, y: desde.y - 118 };
    const bajando = suave(tramo(t, saluda, baja));
    const entrada = rebota(tramo(t, 0, 0.45));
    const pose: Pose = {
      x: arriba.x + (desde.x - arriba.x) * bajando,
      y: arriba.y + (desde.y - arriba.y) * bajando,
      cuadro: 'abre' + (Math.floor(t * 7) % 4),
      giro: 0,
      ancho: entrada,
      alto: entrada
    };
    if (t < saluda && !this.vuelta) {
      const saludo = tramo(t, 0.4, saluda) * Math.PI;
      pose.giro = Math.sin(saludo * 6) * 17 * Math.sin(saludo);
    }

    if (t >= baja && t < toca) {
      const tocando = tramo(t, baja, toca);
      pose.y -= Math.sin(tocando * Math.PI) * 9;
      pose.cuadro = tocando < 0.4 ? 'abre0' : 'cierra1';
    }

    if (t >= toca) {
      const cerrando = tramo(t, toca, agarra);
      const apriete = Math.sin(cerrando * Math.PI) * 0.13;
      pose.cuadro = 'cierra' + Math.max(1, Math.ceil(cerrando * 5));
      pose.ancho *= 1 + apriete;
      pose.alto *= 1 - apriete;
    }

    if (t >= agarra) {
      // un viaje con curva: sube un poco y se abre para un costado
      const viaje = suave(tramo(t, agarra, lleva));
      const alza = suave(tramo(t, agarra, agarra + 0.3));
      const curva = Math.sin(viaje * Math.PI);
      const salto = curva * Math.min(120, innerHeight * 0.14);
      pose.x = desde.x + (hasta.x - desde.x) * viaje + curva * (hasta.x > desde.x ? -40 : 40);
      pose.y = desde.y - 16 * alza + (hasta.y - desde.y + 16) * viaje - salto * 0.55;
    }

    return pose;
  }

  private hamacar(x: number, dt: number) {
    const velocidad = (x - this.xAnterior) / Math.max(dt, 0.001);
    this.xAnterior = x;
    const deseada = Math.max(-20, Math.min(20, velocidad * 0.035));
    this.inclinacion += (deseada - this.inclinacion) * Math.min(1, dt * 9);
    this.empujeDelBalanceo +=
      ((this.inclinacion * -1.1 - this.balanceo) * 90 - this.empujeDelBalanceo * 9) * dt;
    this.balanceo += this.empujeDelBalanceo * dt;
  }

  /** Abre la mano, se aparta, levanta el pulgar y se achica hasta desaparecer */
  private soltarYFestejar(pose: Pose, { lleva, suelta, seAparta, festeja, seVa }: Tiempos) {
    const { t } = this;
    if (t >= lleva) {
      const abriendo = tramo(t, lleva, suelta);
      const apartandose = suave(tramo(t, lleva + 0.08, seAparta));
      pose.cuadro = abriendo < 1 ? 'cierra' + Math.max(1, 5 - Math.floor(abriendo * 5)) : 'abre0';
      pose.y -= apartandose * 34;
      pose.x += apartandose * 30;
    }

    if (t >= seAparta) {
      const pulgar = tramo(t, seAparta, seAparta + 0.4);
      pose.cuadro = pulgar < 0.3 ? 'pulgar1' : 'pulgar2';
      pose.ancho = pose.alto = pulgar < 0.25 ? 1 - pulgar * 1.2 : 0.7 + 0.3 * rebota((pulgar - 0.25) / 0.75);
      pose.y -= Math.abs(Math.sin(tramo(t, seAparta + 0.35, festeja) * Math.PI * 2)) * 7;
    }

    if (t >= festeja) {
      const queda = 1 - suave(tramo(t, festeja, seVa));
      pose.ancho *= queda;
      pose.alto *= queda;
    }
  }

  /* ---------- lo que se ve ---------- */
  private ponerCuadro(cuadro: string) {
    const lugar = CUADROS.indexOf(cuadro) / (CUADROS.length - 1);
    this.guante.style.backgroundPosition = `${lugar * 100}% 0`;
  }

  private mostrarMano({ x, y, cuadro, giro, ancho, alto }: Pose) {
    this.ponerCuadro(cuadro);
    this.guante.style.transform = `translate(${x}px,${y}px) rotate(${giro + this.inclinacion}deg) scale(${ancho},${alto})`;
  }

  /** Cuelga de la mano y, al soltarla, cae y se aplasta un poquito */
  private mostrarPieza({ x, y }: Pose, { toca, agarra, lleva, festeja }: Tiempos) {
    const { t, hasta } = this;
    const { style } = this.pieza;
    const seVe = t >= toca + 0.12;
    this.ficha?.classList.toggle('prestada', seVe && t < festeja);
    if (!seVe) {
      style.opacity = '0';
      return;
    }

    const tamano = t < agarra ? 1 + 0.06 * tramo(t, toca, agarra) : 1.06;
    const cayendo = tramo(t, lleva + 0.05, lleva + 0.42);
    const aplaste = cayendo ? Math.sin(cayendo * Math.PI) : 0;
    const rebote = Math.abs(Math.cos(cayendo * Math.PI * 1.5)) * (1 - cayendo) * 0.5;
    const caida = cayendo ? 26 * (1 - rebote) : 0;
    const lugar = t >= lleva ? { x: hasta.x, y: hasta.y + caida } : { x, y };
    const giro = this.balanceo * (1 - cayendo);
    style.opacity = String(1 - suave(tramo(t, festeja - 0.3, festeja)));
    style.transform = `translate(${lugar.x}px,${lugar.y - 24}px) rotate(${giro}deg) scale(${tamano * (1 + aplaste * 0.1)},${tamano * (1 - aplaste * 0.12)})`;
  }

  /** El lugar donde va a caer: se marca más a medida que la mano se acerca */
  private mostrarSombra({ x, y }: Pose, { agarra, lleva, seAparta, festeja }: Tiempos) {
    const { t, hasta } = this;
    const { style } = this.sombra;
    const presencia = tramo(t, agarra, agarra + 0.5) * (1 - tramo(t, seAparta, festeja - 0.2));
    const cerca = Math.max(0, 1 - Math.hypot(x - hasta.x, y - hasta.y) / 420);
    const golpe = tramo(t, lleva + 0.2, lleva + 0.7);
    style.opacity = String(presencia * (golpe ? 1 - golpe : 0.35 + 0.65 * cerca));
    style.transform = `translate(${hasta.x}px,${hasta.y + 42}px) scale(${(1.25 - 0.35 * cerca) * (1 + golpe * 0.9)})`;
  }
}
