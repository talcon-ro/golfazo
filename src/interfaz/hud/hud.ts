/* El HUD: todo lo que se ve encima de la cancha mientras se juega */

import type { Partida } from '../../partida/partida';
import type { Jugador } from '../../partida/tipos';
import { $, todos } from '../dom';
import { ICONO } from '../iconos';
import { estados, hoyosALaVista, lineaDelRegistro, miniTarjeta, textoReloj, type Suceso } from './marcador';
import { Piezas } from './piezas';
import { PoderesDelHud, type EnUso } from './poderes';
import { Rotulos, type Rotulo } from './rotulos';

/** Lo que se puede hacer desde el HUD */
export interface AccionesHud {
  camara(): void;
  centrar(): void;
  ojo(): void;
  tabla(): void;
  ajustes(): void;
  usar(casillero: number, jugador?: number): void;
  seguir(): void;
  apurar(): void;
  cancelar(): void;
  jugadores(si: boolean): void;
  /** se tocó una pelota de las que se pueden elegir */
  elegirRival(jugador: number): void;
}

const BOTONES_DE_PISTA = {
  seguir: 'Ver otro',
  cancelar: 'Cancelar<kbd>Esc</kbd>',
  apurar: 'Adelantar'
};
type BotonDePista = keyof typeof BOTONES_DE_PISTA;

/** Lo que se ve encima de la cancha mientras se juega */
export class Hud {
  private piezas = new Piezas();
  private poderes: PoderesDelHud;
  private carteles: Rotulos;
  private registro: string[] = [];
  /** la vista limpia, sin nada encima de la cancha */
  limpia = false;

  constructor(private acciones: AccionesHud) {
    const { raiz } = this.piezas;
    this.poderes = new PoderesDelHud(this.piezas, acciones);
    this.carteles = new Rotulos(i => acciones.elegirRival(i));
    for (const nodo of todos('[data-h]', raiz)) {
      nodo.onclick = () => acciones[nodo.dataset.h as 'tabla']();
    }

    for (const nodo of todos('[data-a=abre]', raiz)) {
      nodo.onclick = () => this.desplegarTarjeta(nodo);
    }

    const llave = raiz.querySelector<HTMLElement>('.llave')!;
    llave.onclick = () => {
      const si = llave.getAttribute('aria-checked') !== 'true';
      llave.setAttribute('aria-checked', String(si));
      acciones.jugadores(si);
    };
  }

  private desplegarTarjeta(boton: HTMLElement) {
    const abierta = this.piezas.raiz.classList.toggle('abierta');
    this.piezas.mostrar('mini', abierta);
    boton.setAttribute('aria-expanded', String(abierta));
  }

  ver(si: boolean) {
    this.piezas.raiz.hidden = !si;
    if (!si) {
      this.rotulos([]);
      this.soltar();
      this.registro = [];
      this.piezas.poner('feed', '');
      this.piezas.mostrar('feed', false);
      $('#insignias').replaceChildren();
    }
  }

  alternarLimpia() {
    this.limpia = !this.limpia;
    this.soltar();
    this.piezas.raiz.classList.toggle('limpia', this.limpia);
    this.piezas.dame('ojo').innerHTML = this.limpia ? ICONO.ojoNo : ICONO.ojo;
  }

  /** El poder elegido: el primer clic lo elige y el segundo lo activa */
  get pre() {
    return this.poderes.elegido;
  }

  tocar(casillero: number, jugador?: number) {
    this.poderes.tocar(casillero, jugador);
  }

  soltar(suena = false): boolean {
    return this.poderes.soltar(suena);
  }

  /** Suma una línea al registro. Se ven las últimas cinco */
  anotar(suceso: Suceso) {
    this.registro = [...this.registro, lineaDelRegistro(suceso)].slice(-5);
    this.piezas.poner('feed', this.registro.join(''));
    this.piezas.mostrar('feed', true);
  }

  /** Se llama en cada cuadro. yo: a quién se sigue; por turnos, manda a quien le toca */
  actualizar(partida: Partida, jugador: Jugador | null, camara: number, enUso: EnUso | null) {
    const { piezas } = this;
    const q = partida.turno || jugador;
    const segundos = q ? Math.max(0, Math.ceil(q.reloj)) : 0;
    piezas.poner('hoyo', String(partida.iTarjeta + 1));
    piezas.poner('par', String(partida.mundo.par));
    if (piezas.poner('golpes', q ? String(q.golpes) : '–')) {
      piezas.saltar('golpes');
    }

    piezas.poner('reloj', q ? textoReloj(segundos) : '–');
    piezas.dame('reloj').classList.toggle('apuro', !!q && segundos <= 10 && q.fase !== 'listo');
    piezas.poner('cam', String(camara));
    const hoyos = hoyosALaVista(partida);
    piezas.dame('mini').style.setProperty('--n', String(hoyos.length));
    piezas.poner('mini', miniTarjeta(partida, hoyos, q));
    piezas.poner('males', estados(partida, q));
    this.poderes.actualizar(partida, q?.tipo === 'humano' ? q : null, enUso);
  }

  /** Un renglón de ayuda arriba de los poderes. Vacío: lo saca */
  pista(html: string, botones: BotonDePista[] = []) {
    this.piezas.mostrar('pista', !!html);
    const nombres = botones.map(b => `<button>${BOTONES_DE_PISTA[b]}</button>`).join('');
    if (this.piezas.poner('pista', html ? `<span>${html}</span>${nombres}` : '')) {
      todos('button', this.piezas.dame('pista')).forEach((nodo, i) => {
        nodo.onclick = () => this.acciones[botones[i]]();
      });
    }
  }

  rotulos(lista: Rotulo[]) {
    this.carteles.poner(lista);
  }
}
