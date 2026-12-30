/* Qué responde cada cosa del menú cuando se la toca */

import type { V3 } from '../comun/tipos';
import { sonar } from '../sonido/sonar';
import type { Secretos } from './secretos';
import type { Mandos } from './tipos';

/** Lo que pasa al tocar la escena de fondo: las sorpresas, la Serpentina, el público y el piso responden */
export class Toques {
  private globos = 0;
  private aplausos = 0;
  /** cuándo se le hicieron cosquillas a la Serpentina */
  private cosquillas: number[] = [];

  constructor(
    private mandos: Mandos,
    private secretos: Secretos
  ) {
    mandos.escena.sorpresas.alTocar = que => {
      switch (que) {
        case 'globo':
          sonar('rebote');
          if (++this.globos === 10) {
            secretos.hallar('globos');
          }

          break;
        case 'luna':
          sonar('trampolin');
          secretos.hallar('luna');
          break;
        case 'ovni':
          sonar('poder');
          secretos.hallar('ovni');
          break;
        case 'avioneta':
          sonar('poder');
          secretos.hallar('piloto');
          break;
        default:
          sonar('poder');
      }
    };
  }

  /** dedo: cuántos píxeles de error se perdonan */
  tocar(x: number, y: number, dedo: number) {
    const { escena: esc } = this.mandos;
    if (esc.sorpresas.tocar(x, y, dedo)) {
      return;
    }

    if (esc.serpentina.puntos.some(p => this.leDio(p, 1.8, x, y, dedo))) {
      this.hacerCosquillas();
      return;
    }

    const espectador = esc.publico.lugares.find(p => this.leDio(p, 2.6, x, y, dedo));
    if (espectador) {
      this.aplaudir(espectador);
    } else {
      this.salpicar(x, y);
    }
  }

  /** Si el toque cayó sobre algo de ese radio. p: punto de la cancha */
  private leDio(p: V3, radio: number, x: number, y: number, dedo: number): boolean {
    const { escena: esc } = this.mandos;
    const o = esc.campo.raiz.position;
    const centro = { x: p.x + o.x, y: p.y + o.y, z: p.z + o.z };
    const enPantalla = esc.aPantalla(centro);
    const borde = esc.aPantalla({ ...centro, y: centro.y + radio });
    const alcance = Math.max(dedo, Math.abs(borde.y - enPantalla.y));
    return enPantalla.z < 1 && Math.hypot(enPantalla.x - x, enPantalla.y - y) < alcance;
  }

  private hacerCosquillas() {
    const { escena: esc } = this.mandos;
    const ahora = performance.now();
    sonar('empuje');
    esc.serpentina.apurar(3);
    this.cosquillas = [...this.cosquillas, ahora].filter(t => ahora - t < 12000);
    if (this.cosquillas.length >= 3) {
      this.cosquillas = [];
      esc.sorpresas.lanzar('serpentina');
      this.secretos.hallar('serpentina');
    }
  }

  private aplaudir(espectador: V3) {
    const { escena: esc } = this.mandos;
    sonar('turno', 0.7);
    esc.publico.reaccionar('festejo', 2.4, 1, espectador);
    if (++this.aplausos >= 6) {
      this.aplausos = 0;
      esc.sorpresas.lanzar('carpinchos');
      this.secretos.hallar('carpinchos');
    }
  }

  private salpicar(x: number, y: number) {
    const { escena: esc } = this.mandos;
    const p = esc.alPiso(x, y, 0);
    const alto = esc.altura(p.x, p.z);
    if (Number.isNaN(alto)) {
      return;
    }

    esc.chispas.emitir(16, {
      p: { x: p.x, y: alto + 0.1, z: p.z },
      colores: ['#ffffff', '#e9cb66', '#49d4e7'],
      velocidad: 2.2,
      sube: 4,
      vida: 0.7,
      tamano: 0.14,
      luz: 1.5
    });
    esc.estela.salpicar({ x: p.x, y: alto, z: p.z }, 1.3, esc.pintable, '#ffffff', 0.6);
    sonar('pique', 0.8);
  }
}
