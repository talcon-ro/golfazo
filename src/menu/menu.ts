/* Dirige el menú: une la cámara, las sorpresas, las frases y los secretos */

import type { V3 } from '../comun/tipos';
import { $ } from '../interfaz/dom';
import { hayModal } from '../interfaz/ventanas';
import { CamaraDelMenu } from './camara';
import { Frases } from './frases';
import { Nombre } from './nombre';
import { Secretos } from './secretos';
import { Sucesos } from './sucesos';
import type { Mandos } from './tipos';
import { Toques } from './toques';

const FLECHAS: Record<string, string> = {
  ArrowUp: 'u',
  ArrowDown: 'd',
  ArrowLeft: 'l',
  ArrowRight: 'r'
};

/** La portada y la partida de fondo. Junta la cámara, el clima, las sorpresas, las frases y los secretos */
export class Menu {
  private camara: CamaraDelMenu;
  private sucesos: Sucesos;
  private secretos: Secretos;
  private nombre: Nombre;
  private toques: Toques;
  private frases = new Frases();

  constructor(private mandos: Mandos) {
    // quien pidió menos movimiento ve el menú tranquilo: sin sorpresas
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.camara = new CamaraDelMenu(mandos, calmo);
    this.sucesos = new Sucesos(mandos, calmo, jugador => this.camara.acercar(jugador));
    this.secretos = new Secretos(mandos, () => this.nombre.festejar());
    this.nombre = new Nombre(mandos, this.secretos, this.sucesos, calmo);
    this.toques = new Toques(mandos, this.secretos);
    const titulo = document.title;
    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden ? '¡Volvé, te toca! · Golfazo' : titulo;
    });
  }

  get abierta() {
    return !!$('#pantalla').querySelector('.portada') && !hayModal();
  }

  /** Completa la portada recién creada */
  abrir(portada: HTMLElement) {
    const { pref, guardar } = this.mandos;
    pref.visitas++;
    guardar();
    this.frases.empezar(portada, pref.visitas);
    this.nombre.empezar(portada);
    this.secretos.actualizarBoton();
    if (new Date().getHours() < 5) {
      setTimeout(() => {
        if (this.mandos.portada()) {
          this.secretos.hallar('trasnoche');
        }
      }, 6000);
    }
  }

  /** Se cargó otra cancha de fondo: todo se sortea de nuevo */
  nueva() {
    const suerte = Math.random();
    this.camara.empezar();
    this.sucesos.empezar(suerte);
  }

  /** El hoyo de fondo cambió dentro de la misma cancha: el mundo se corrió */
  mudar(d: V3) {
    this.camara.mudar(d);
  }

  /** Mueve la cámara de la partida de fondo y devuelve a dónde mirar */
  moverCamara(dt: number, bola: (jugador: number) => V3 | null): V3 {
    return this.camara.mover(dt, bola);
  }

  /** Un cuadro del menú */
  actualizar(dt: number) {
    this.nombre.contarRetro(dt);
    this.sucesos.actualizar(dt);
    const { logo } = this.mandos.escena;
    if (logo && this.mandos.portada()) {
      this.nombre.actualizar(dt, logo);
      this.frases.actualizar(dt);
    }
  }

  /* ---- lo que hace quien mira ---- */

  /** El cursor anda por la pantalla: las letras lo siguen */
  mirar(x: number, y: number) {
    this.nombre.apuntar(x, y);
  }

  arrastrar(dx: number, dy: number, dt: number) {
    this.camara.arrastrar(dx, dy, dt);
    this.nombre.despertar();
  }

  /** Toque en la escena, fuera de los botones. dedo: cuántos píxeles de error se perdonan */
  tocar(x: number, y: number, dedo: number) {
    this.nombre.despertar();
    this.toques.tocar(x, y, dedo);
  }

  tecla(k: string) {
    this.nombre.despertar();
    if (k in FLECHAS) {
      this.nombre.mandarFlecha(FLECHAS[k]);
    } else if (k.length === 1) {
      this.nombre.escribir(k);
    }
  }

  /** Deslizar el dedo vale como una flecha. dx, dy: hacia dónde */
  deslizar(dx: number, dy: number) {
    const costado = dx > 0 ? 'r' : 'l';
    const alto = dy > 0 ? 'd' : 'u';
    this.nombre.mandarFlecha(Math.abs(dx) > Math.abs(dy) ? costado : alto);
  }

  verSecretos() {
    this.secretos.mostrarLista();
  }
}
