/* La ficha que explica el poder elegido */

import { CLASES, colorDe, PODERES, type IdPoder, type Pide } from '../../configuracion/poderes';
import type { Partida } from '../../partida/partida';
import { motivoNoUsar } from '../../partida/poderes';
import type { Piezas } from './piezas';
import type { PoderALaVista } from './poderes';

/** Para qué es el segundo clic, según lo que pida el poder */
const PARA: Partial<Record<Pide, string>> = {
  rival: 'elegir a quién',
  punto: 'elegir dónde',
  viento: 'elegir hacia dónde'
};

/** La ficha que sale del cubo elegido: qué hace y cómo se activa. Con el mouse encima, sin elegir, también se ve */
export class FichaDePoder {
  constructor(private piezas: Piezas) {}

  /** Está mostrando un motivo por el que no se puede usar */
  get dicePorQueNo() {
    return this.piezas.dame('globo').classList.contains('no');
  }

  actualizar(partida: Partida, elegido: PoderALaVista | null, apuntado: PoderALaVista | null, dueno: number) {
    const { piezas } = this;
    const cual = elegido ?? apuntado;
    const jugador = cual && partida.jugadores[cual.jugador];
    if (!cual || jugador?.poderes[cual.casillero] !== cual.id) {
      piezas.mostrar('globo', false);
      piezas.raiz.classList.remove('eligiendo');
      return;
    }

    const { id, casillero } = cual;
    const propio = cual.jugador === dueno;
    const motivo = motivoNoUsar(partida, jugador, id);
    const globo = piezas.dame('globo');
    piezas.raiz.classList.toggle('eligiendo', !!elegido);
    globo.classList.toggle('no', !!motivo);
    globo.classList.toggle('pre', !!elegido);
    globo.classList.toggle('alto', !propio);
    const { nombre, clase, desc } = PODERES[id];
    const ayuda = motivo || (elegido ? comoActivarlo(id, propio ? casillero + 1 : 0) : 'Clic para elegirlo');
    if (
      piezas.poner(
        'globo',
        `<b>${nombre}</b><em>${CLASES[clase].nombre}</em><p>${desc}</p><small>${ayuda}</small>`
      )
    ) {
      globo.style.setProperty('--c', colorDe(id));
    }

    piezas.mostrar('globo', true);
    this.apuntarAlCubo(
      propio ? `.ran[data-k="${casillero}"]` : `.reserva [data-j="${cual.jugador}"][data-k="${casillero}"]`
    );
  }

  /** La flechita de la ficha queda justo arriba del cubo */
  private apuntarAlCubo(cubo: string) {
    const n = this.piezas.raiz.querySelector(cubo);
    if (n) {
      const globo = this.piezas.dame('globo');
      const { left, width } = n.getBoundingClientRect();
      const caja = globo.getBoundingClientRect();
      const desdeLaDerecha = caja.right - left - width / 2;
      globo.style.setProperty(
        '--fx',
        `${Math.max(18, Math.min(caja.width - 18, desdeLaDerecha)).toFixed(0)}px`
      );
    }
  }
}

/** tecla: la que lo activa; 0 si no tiene */
function comoActivarlo(id: IdPoder, tecla: number): string {
  const { pide } = PODERES[id];
  const para = PARA[pide] ?? 'activarlo';
  const conMouse = matchMedia('(hover:hover)').matches;
  const como = conMouse ? 'Otro clic' : 'Tocalo de nuevo';
  return `${como} para ${para}${conMouse && tecla ? ` <kbd>${tecla}</kbd>` : ''}`;
}
