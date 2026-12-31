/* Lo que se ve encima de la cancha en Último Hoyo. Está hecho con las mismas piezas que el HUD del golf */

import { GUARDIAN, MAX_OBJETOS } from '../../configuracion/ultimoHoyo';
import { corazonesMaximos } from '../../ultimoHoyo/luchador';
import type { Luchador } from '../../ultimoHoyo/tipos';
import { el, reanimar, todos, txt } from '../dom';
import { ICONO } from '../iconos';
import { cuboDeHabilidad, cuboDeObjeto, DIBUJO, retrato } from './dibujos';

export interface AccionesDelHud {
  usar(casillero: number): void;
  tienda(): void;
  camara(): void;
  centrar(): void;
  ajustes(): void;
}

const boton = (accion: keyof AccionesDelHud, dibujo: string, nombre: string, tecla: string) =>
  `<button class="cu" data-h="${accion}" aria-label="${nombre}" title="${nombre} (${tecla})">${dibujo}</button>`;
const PLANTILLA = `<div id="ultimo">
  <div class="barra" data-q="barra"></div>
  <div class="esq iz">${boton('camara', ICONO.camara, 'Cambiar cámara', 'C')}</div>
  <div class="esq de">${boton('centrar', ICONO.centro, 'Mirar al rival', 'F')}${boton('ajustes', ICONO.ajustes, 'Ajustes y ayuda', 'Esc')}</div>
  <div class="mochila">
    <div class="vidas" data-q="vidas" role="img"></div>
    <div class="bolsillo" data-q="bolsillo"></div>
    <button class="b p" data-h="tienda" title="Tiendita (B)">${DIBUJO.tienda}<span>Tiendita</span><b class="monedas">${DIBUJO.moneda}<span data-q="monedas"></span></b></button>
  </div>
  <div class="pista" data-q="pista" hidden></div>
  <div class="ranuras" data-q="ranuras"></div>
</div>`;

/** Lo que cambia en cada cuadro */
export interface Estado {
  /** quien juega en este equipo */
  yo: Luchador;
  luchadores: Luchador[];
  segundos: number;
  /** la tiendita atiende: está en su base, o esperando para volver */
  abierta: boolean;
  /** hay algo que le alcanza para comprar */
  alcanza: boolean;
  pista: string;
}

export class HudDelUltimo {
  readonly raiz = el(PLANTILLA);
  private piezas = new Map(todos('[data-q]', this.raiz).map(nodo => [nodo.dataset.q!, nodo]));
  private ultimo = new Map<string, string>();

  constructor({ personaje }: Luchador, acciones: AccionesDelHud) {
    this.piezas.get('ranuras')!.innerHTML = personaje.habilidades
      .map(
        ({ id, nombre, desc }, i) =>
          `<button class="ran hay${i === 2 ? ' ulti' : ''}" data-k="${i}" aria-label="${nombre}. ${desc}" title="${nombre}: ${desc}">
            <i class="base"></i><span class="alza">${cuboDeHabilidad(id, i)}<u></u><s></s></span><kbd>${i + 1}</kbd>
          </button>`
      )
      .join('');
    for (const nodo of todos('[data-h]', this.raiz)) {
      nodo.onclick = () => acciones[nodo.dataset.h as 'tienda']();
    }

    for (const nodo of todos('[data-k]', this.raiz)) {
      nodo.onclick = () => acciones.usar(Number(nodo.dataset.k));
    }

    document.body.append(this.raiz);
  }

  /** Solo se toca la página cuando algo cambió */
  private poner(cual: string, html: string): boolean {
    if (this.ultimo.get(cual) === html) {
      return false;
    }

    this.ultimo.set(cual, html);
    this.piezas.get(cual)!.innerHTML = html;
    return true;
  }

  actualizar({ yo, luchadores, segundos, abierta, alcanza, pista }: Estado) {
    this.poner('barra', marcador(yo, luchadores, segundos));
    this.poner('bolsillo', bolsillo(yo));
    if (this.poner('vidas', corazones(yo))) {
      reanimar(this.piezas.get('vidas')!, 'salta');
    }

    if (this.poner('monedas', String(yo.monedas))) {
      reanimar(this.piezas.get('monedas')!.parentElement!, 'salta');
    }

    this.raiz.querySelector('[data-h=tienda]')!.classList.toggle('llama', abierta && alcanza);
    this.piezas.get('pista')!.hidden = !pista;
    this.poner('pista', pista ? `<span>${pista}</span>` : '');
    this.dibujarHabilidades(yo);
  }

  private dibujarHabilidades({ personaje, esperas, activas, armada }: Luchador) {
    todos('[data-k]', this.piezas.get('ranuras')!).forEach((nodo, i) => {
      const { espera, dura, id } = personaje.habilidades[i];
      const activa = activas[i] > 0 || (id === 'embestida' && armada);
      // mientras dura se vacía de arriba para abajo; después, la sombra se va yendo hasta que vuelve
      const queda = activa ? 1 - (dura ? activas[i] / dura : 1) : Math.min(1, esperas[i] / espera);
      nodo.classList.toggle('uso', activa);
      nodo.classList.toggle('no', !activa && esperas[i] > 0);
      nodo.style.setProperty('--falta', queda.toFixed(2));
      const texto = !activa && esperas[i] > 0 ? String(Math.ceil(esperas[i])) : '';
      const numero = nodo.querySelector('s')!;
      if (numero.textContent !== texto) {
        numero.textContent = texto;
        if (!texto) {
          reanimar(nodo, 'entra'); // ya se puede usar otra vez
        }
      }
    });
  }

  soltar() {
    this.raiz.remove();
  }
}

/** El reloj, y cómo está el guardián de cada uno */
function marcador(yo: Luchador, luchadores: Luchador[], segundos: number): string {
  const reloj = `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`;
  const [propio, ...rivales] = [yo, ...luchadores.filter(luchador => luchador !== yo)];
  return `${lado(propio)}<span class="tiempo"><i>TIMER</i><b role="timer">${reloj}</b></span>${rivales.map(lado).join('')}`;
}
function lado({ personaje, jugador, guardian, eliminado }: Luchador): string {
  const parte = Math.round((guardian.vida / GUARDIAN.VIDA) * 20) / 20;
  const caido = guardian.caido > 0;
  const estado = eliminado ? 'Afuera' : 'Hoyo abierto';
  return `<span class="lado${caido || eliminado ? ' abierto' : ''}">${retrato(personaje.id, jugador.color)}
    <span><i>${txt(jugador.nombre)}</i><em class="vida" style="--v:${parte}">${caido || eliminado ? estado : ''}</em></span>
  </span>`;
}
function corazones(yo: Luchador): string {
  const total = corazonesMaximos(yo);
  return Array.from(
    { length: total },
    (_, i) => `<i class="${i < yo.corazones ? '' : 'vacio'}">${DIBUJO.corazon}</i>`
  ).join('');
}
const bolsillo = ({ objetos }: Luchador) =>
  Array.from({ length: MAX_OBJETOS }, (_, i) => `<i>${objetos[i] ? cuboDeObjeto(objetos[i]) : ''}</i>`).join(
    ''
  );
