/* Todo lo que responde el nombre en 3D cuando se lo toca */

import type { Logo3D } from '../escena/logo/logo';
import { iniciarAudio } from '../sonido/mesa';
import { sonar, sonarLetra } from '../sonido/sonar';
import type { Secretos } from './secretos';
import type { Sucesos } from './sucesos';
import type { Mandos } from './tipos';

/* GOLFAZO, numeradas de izquierda a derecha. La bandera cuenta como una más */
const F = 3;
const ULTIMA = 6;
const BANDERA = 7;
/** El de la vieja escuela: arriba, arriba, abajo, abajo, izquierda, derecha, izquierda, derecha */
const CODIGO = 'uuddlrlr';
/** Segundos sin que nadie toque nada para que las letras se duerman */
const SUENO = 40;

/** Todo lo que se puede hacer con el nombre de la portada: tocarlo como un piano, escribirlo, cansarlo… */
export class Nombre {
  /** segundos sin que lo toquen */
  private quieto = 0;
  /** últimas letras tocadas, para reconocer la melodía */
  private melodia = '';
  /** últimas letras escritas en el teclado */
  private escrito = '';
  private flechas = '';
  /** cuándo se golpeó la F, para reconocer que la están molestando */
  private molestias: number[] = [];
  private numero = 1;
  /** segundos que le quedan a los ocho bits */
  private retro = 0;

  constructor(
    private mandos: Mandos,
    private secretos: Secretos,
    private sucesos: Sucesos,
    private calmo: boolean
  ) {}

  private get logo(): Logo3D | null {
    return this.mandos.escena.logo;
  }

  /** Se abrió la portada */
  empezar(portada: HTMLElement) {
    this.quieto = 0;
    this.numero = 1;
    this.logo?.numero('1');
    const titulo = portada.querySelector<HTMLElement>('.logo')!;
    titulo.addEventListener('pointerdown', e => {
      iniciarAudio();
      const letra = this.logo?.cual(e.clientX, e.clientY, innerWidth, innerHeight) ?? -1;
      this.despertar();
      if (letra >= 0) {
        this.tocar(letra);
      }
    });
    portada.addEventListener('pointermove', e => {
      titulo.style.cursor = this.apuntar(e.clientX, e.clientY) < 0 ? 'default' : 'pointer';
    });
  }

  /** Las letras miran al cursor. Devuelve sobre cuál está, o -1 */
  apuntar(x: number, y: number): number {
    return this.logo?.apuntar(x, y, innerWidth, innerHeight) ?? -1;
  }

  /** El filtro de ocho bits se va solo, aunque se cierre la portada */
  contarRetro(dt: number) {
    if (this.retro > 0) {
      this.retro -= dt;
      if (this.retro <= 0) {
        this.mandos.escena.imagen.ponerRetro(false);
      }
    }
  }

  actualizar(dt: number, logo: Logo3D) {
    logo.quieto = this.calmo;
    logo.oro = this.secretos.completos;
    this.quieto += dt;
    if (this.quieto > SUENO && !logo.dormido && !logo.golazo) {
      logo.dormido = true;
    }
  }

  despertar() {
    this.quieto = 0;
    if (this.logo?.dormido) {
      this.logo.dormido = false;
      this.logo.ola(1.2);
      this.secretos.hallar('siesta');
    }
  }

  private tocar(letra: number, conTeclado = false) {
    if (letra === BANDERA) {
      this.pasarHoyo();
      return;
    }

    const logo = this.logo!;
    logo.golpear(letra, 1.3);
    sonarLetra(letra);
    if (letra === ULTIMA && !conTeclado) {
      logo.jugar();
    }

    this.melodia = (this.melodia + letra).slice(-7);
    if (this.melodia === '0123456') {
      this.melodia = '';
      this.festejar();
      this.secretos.hallar('piano');
    }

    if (letra === F && !conTeclado) {
      this.molestarF();
    }
  }

  /** Cada toque en la bandera es un hoyo más, hasta el 19 */
  private pasarHoyo() {
    const logo = this.logo!;
    this.numero = this.numero >= 19 ? 1 : this.numero + 1;
    logo.numero(String(this.numero));
    sonarLetra(this.numero % 7);
    if (this.numero === 19) {
      this.sucesos.asegurarNoche(12);
      this.mandos.escena.sorpresas.lanzar('fuegos');
      logo.confeti(120);
      this.secretos.hallar('hoyo19');
    }
  }

  private molestarF() {
    const ahora = performance.now();
    this.molestias = [...this.molestias, ahora].filter(t => ahora - t < 4500);
    if (this.molestias.length >= 4) {
      this.molestias = [];
      this.golazo();
    }
  }

  festejar() {
    const { escena: esc } = this.mandos;
    this.logo?.fiesta();
    this.sucesos.asegurarNoche(12);
    esc.sorpresas.lanzar('fuegos');
    esc.publico.ola();
    sonar('uno');
  }

  /** La F se va volando y queda ¡GOLAZO! */
  private golazo() {
    const { escena: esc } = this.mandos;
    const seFue = this.logo?.sinF(() => {
      sonar('uno');
      esc.publico.ola();
      esc.sorpresas.lanzar('confeti');
      this.secretos.hallar('golazo');
    });
    if (seFue) {
      sonar('caida');
    }
  }

  /** El nombre se puede escribir */
  escribir(tecla: string) {
    if (!this.logo?.visible) {
      return;
    }

    const c = tecla.toLowerCase();
    this.escrito = (this.escrito + c).slice(-7);
    if (this.escrito.endsWith('golazo')) {
      this.escrito = '';
      this.golazo();
      return;
    }

    const letra = this.letraEscrita(c);
    if (letra >= 0) {
      this.tocar(letra, true);
    }
  }

  /** La O está dos veces: después de una G es la primera */
  private letraEscrita(c: string): number {
    if (c === 'o') {
      return this.escrito.at(-2) === 'g' ? 1 : ULTIMA;
    }

    return ['g', '', 'l', 'f', 'a', 'z'].indexOf(c);
  }

  /** Flecha del teclado o deslizada del dedo: u, d, l o r */
  mandarFlecha(flecha: string) {
    this.flechas = (this.flechas + flecha).slice(-CODIGO.length);
    if (this.flechas === CODIGO) {
      this.flechas = '';
      this.retro = 30;
      this.mandos.escena.imagen.ponerRetro(true);
      this.logo?.fiesta();
      sonar('fin');
      this.secretos.hallar('ochobits');
    }
  }
}
