/* Los casilleros de los poderes en el HUD */

import { colorDe, PODERES, type IdPoder } from '../../configuracion/poderes';
import type { Partida } from '../../partida/partida';
import { motivoNoUsar } from '../../partida/poderes';
import type { Jugador } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { caraDe } from '../cara';
import { cubo } from '../cubo';
import { marcar, reanimar, todos, txt } from '../dom';
import { FichaDePoder } from './ficha';
import type { Piezas } from './piezas';

/** Un poder a la vista: de qué jugador es, en qué casillero está y cuál es */
export interface PoderALaVista {
  jugador: number;
  casillero: number;
  id: IdPoder;
}
/** El poder que se está ubicando en la cancha */
export type EnUso = Pick<PoderALaVista, 'jugador' | 'id'>;

interface Acciones {
  usar(casillero: number, jugador?: number): void;
  /** deja de ubicar el poder que está en uso */
  cancelar(): void;
}

/** Los tres casilleros de quien juega y los poderes que otros todavía pueden usar.
 * El primer clic elige un poder y el segundo lo activa, sin importar cuánto se tarde */
export class PoderesDelHud {
  elegido: PoderALaVista | null = null;
  /** el que tiene el mouse encima, sin elegir */
  private apuntado: PoderALaVista | null = null;
  private enUso: EnUso | null = null;
  /** quien juega: el dueño de los tres casilleros. -1: nadie */
  private dueno = 0;
  private mano: IdPoder[] = [];
  private ficha: FichaDePoder;

  constructor(
    private piezas: Piezas,
    private acciones: Acciones
  ) {
    this.ficha = new FichaDePoder(piezas);
    this.escuchar(piezas.dame('ranuras'));
    this.escuchar(piezas.dame('reserva'));
    // tocar afuera lo suelta. Girar la cámara o cambiarla, no
    const afuera = (e: PointerEvent) => {
      const adentro = (e.target as HTMLElement).closest('.ran,.reserva,.globo,.esq');
      if (this.elegido && e.button === 0 && !adentro) {
        this.soltar(true);
      }
    };

    document.addEventListener('pointerdown', afuera, true);
  }

  private escuchar(caja: HTMLElement) {
    /** el poder que está debajo del cursor. jugador: solo si es de la reserva */
    const cual = (e: Event) => {
      const nodo = (e.target as HTMLElement).closest<HTMLElement>('.ran.hay,.reserva [data-id]');
      if (!nodo) {
        return null;
      }

      const { k, j, id } = nodo.dataset;
      return { casillero: +k!, jugador: j === undefined ? undefined : +j, id: id as IdPoder };
    };

    caja.addEventListener('click', e => {
      const c = cual(e);
      if (c) {
        this.tocar(c.casillero, c.jugador);
      }
    });
    caja.addEventListener('pointerover', e => {
      const c = cual(e);
      if (c && e.pointerType === 'mouse') {
        this.apuntado = { ...c, jugador: c.jugador ?? this.dueno };
      }
    });
    caja.addEventListener('pointerout', e => {
      if (e.pointerType === 'mouse') {
        this.apuntado = null;
      }
    });
  }

  /** Un clic, un toque o una tecla sobre un poder. de: el jugador, si es de la reserva */
  tocar(casillero: number, de?: number) {
    const jugador = de ?? this.dueno;
    const id = de === undefined ? this.mano[casillero] : this.enReserva(jugador, casillero);
    if (!id) {
      return;
    }

    if (this.enUso) {
      const esEse = this.enUso.jugador === jugador && this.enUso.id === id;
      this.acciones.cancelar();
      if (esEse) {
        return;
      }
    }

    if (this.esElElegido(jugador, casillero)) {
      if (!this.ficha.dicePorQueNo) {
        this.elegido = null;
      }

      this.acciones.usar(casillero, de);
      return;
    }

    this.elegido = { jugador, casillero, id };
    sonar('elige');
    navigator.vibrate?.(10);
  }

  private enReserva(jugador: number, casillero: number) {
    const boton = this.piezas
      .dame('reserva')
      .querySelector<HTMLElement>(`[data-j="${jugador}"][data-k="${casillero}"]`);
    return boton?.dataset.id as IdPoder | undefined;
  }

  /** Suelta el poder elegido sin gastarlo. Devuelve si había uno */
  soltar(suena = false): boolean {
    if (!this.elegido) {
      return false;
    }

    this.elegido = this.apuntado = null;
    if (suena) {
      sonar('suelta');
    }

    return true;
  }

  /** Se llama en cada cuadro. juega: la persona a la que le toca */
  actualizar(partida: Partida, juega: Jugador | null, enUso: EnUso | null) {
    this.enUso = enUso;
    this.dueno = juega?.i ?? -1;
    this.mano = juega?.poderes ?? [];
    this.seguirElegido(partida);
    this.dibujarReserva(partida, juega);
    this.piezas.mostrar('ranuras', !!juega);
    if (juega) {
      this.dibujarCasilleros(partida, juega);
    }

    this.ficha.actualizar(partida, this.elegido, this.enUso ? null : this.apuntado, this.dueno);
  }

  /** Lo elegido sigue a su poder aunque cambie de casillero; si ya no lo tiene o dejó de ser su turno, se suelta */
  private seguirElegido(partida: Partida) {
    const { elegido } = this;
    if (!elegido) {
      return;
    }

    const { jugador, id, casillero } = elegido;
    const poderes = partida.jugadores[jugador]?.poderes ?? [];
    const ahora = poderes[casillero] === id ? casillero : poderes.indexOf(id);
    const sirve =
      ahora >= 0 &&
      partida.estado === 'juego' &&
      (jugador === this.dueno || partida.esperando(partida.jugadores[jugador]));
    if (sirve) {
      elegido.casillero = ahora;
    } else {
      this.elegido = null;
    }
  }

  private esElElegido = (jugador: number, casillero: number) =>
    this.elegido?.jugador === jugador && this.elegido.casillero === casillero;
  private estaEnUso = (jugador: number, id: IdPoder) =>
    this.enUso?.jugador === jugador && this.enUso.id === id;

  /** Por turnos: los poderes de quienes ya embocaron quedan a mano para usarlos contra el resto */
  private dibujarReserva(partida: Partida, juega: Jugador | null) {
    const grupos: string[] = [];
    for (const jugador of partida.config.turnos ? partida.jugadores : []) {
      if (jugador.tipo === 'humano' && jugador !== juega && partida.esperando(jugador)) {
        const botones = jugador.poderes.map((id, k) =>
          motivoNoUsar(partida, jugador, id) ? '' : this.botonDeReserva(jugador, id, k)
        );
        if (botones.some(b => b)) {
          grupos.push(`<div>${caraDe(jugador)}${botones.join('')}</div>`);
        }
      }
    }

    this.piezas.mostrar('reserva', !!grupos.length);
    this.piezas.poner('reserva', grupos.join(''));
  }

  private botonDeReserva(jugador: Jugador, id: IdPoder, k: number): string {
    const elegido = this.esElElegido(jugador.i, k);
    const enUso = this.estaEnUso(jugador.i, id) ? 'uso' : '';
    const ayuda = `${txt(jugador.nombre)}: ${PODERES[id].nombre}. El primer toque lo elige y el segundo lo activa`;
    return `<button class="${elegido ? 'pre' : enUso}" data-j="${jugador.i}" data-k="${k}" data-id="${id}" aria-pressed="${elegido}" aria-label="${ayuda}">${cubo(id)}</button>`;
  }

  private dibujarCasilleros(partida: Partida, jugador: Jugador) {
    const casilleros = [0, 1, 2].map(k => {
      const id = jugador.poderes[k] as IdPoder | undefined;
      return {
        id,
        elegido: !!id && this.esElElegido(jugador.i, k),
        enUso: !!id && this.estaEnUso(jugador.i, id) && jugador.poderes.indexOf(id) === k,
        sirve: !id || !motivoNoUsar(partida, jugador, id)
      };
    });
    if (!this.piezas.esNuevo('casilleros', JSON.stringify(casilleros))) {
      return;
    }

    const caja = this.piezas.dame('ranuras');
    caja.classList.toggle('conpre', this.elegido?.jugador === jugador.i);
    todos('.ran', caja).forEach((nodo, k) => {
      const { id, elegido, enUso, sirve } = casilleros[k];
      nodo.classList.toggle('hay', !!id);
      nodo.classList.toggle('pre', elegido);
      nodo.classList.toggle('uso', enUso);
      nodo.classList.toggle('no', !sirve);
      marcar(nodo, elegido || enUso);
      nodo.setAttribute('aria-label', ayudaDelCasillero(k, id, elegido));
      this.cambiarCubo(nodo, id);
    });
  }

  private cambiarCubo(nodo: HTMLElement, id?: IdPoder) {
    if (nodo.dataset.id === (id ?? '')) {
      return;
    }

    nodo.dataset.id = id ?? '';
    nodo.querySelector('.alza')!.innerHTML = id ? cubo(id) : '';
    nodo.style.setProperty('--c', id ? colorDe(id) : '');
    if (id) {
      reanimar(nodo, 'entra');
    }
  }
}

function ayudaDelCasillero(k: number, id: IdPoder | undefined, elegido: boolean): string {
  if (!id) {
    return `Casillero ${k + 1} vacío`;
  }

  return `${PODERES[id].nombre}. ${elegido ? 'Elegido: tocá otra vez para activarlo' : 'Tocá para elegirlo'}`;
}
