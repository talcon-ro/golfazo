/* Elegir entre casual y torneo, y la cancha */

import { CANCHAS } from '../../canchas/indice';
import type { DatosCancha } from '../../canchas/tipos';
import { canchaDe, temaDe } from '../../mapas/cancha';
import { misMapas } from '../../mapas/guardado';
import type { Mapa } from '../../mapas/tipos';
import { el, marcar, todos } from '../dom';
import { ICONO } from '../iconos';
import { botonCancha } from '../tarjetaCancha';
import { ponerTema } from '../tema';
import type { QueJugar } from './tipos';

/** Cuántos hoyos puede tener un torneo */
const LARGOS_DE_TORNEO = [3, 6, 9];

/** Elegir entre casual y torneo, y qué se juega en cada uno. conMisMapas: también los hechos en este navegador */
export function selector(que: QueJugar, conMisMapas = false): HTMLElement {
  const propios = conMisMapas ? misMapas() : [];
  const n = el(`<div style="display:grid;gap:12px">
    <div class="seg"><button data-m="casual">Casual</button><button data-m="torneo">Torneo</button></div>
    <p class="nota"></p>
    <div></div>
  </div>`);
  const modos = todos('[data-m]', n);
  const caja = n.lastElementChild as HTMLElement;
  const ver = () => {
    modos.forEach(b => marcar(b, b.dataset.m === que.modo));
    n.querySelector('.nota')!.textContent = explicacion(que);
    caja.replaceChildren(
      ...(que.modo === 'casual' ? listaDeCanchas(que, propios, ver) : [largosDeTorneo(que, ver)])
    );
  };

  for (const b of modos) {
    b.onclick = () => {
      que.modo = b.dataset.m as QueJugar['modo'];
      ver();
    };
  }

  ver();
  return n;
}

function explicacion({ modo, mapa, cancha }: QueJugar): string {
  if (modo === 'torneo') {
    return 'Cada hoyo es de una cancha distinta, al azar, y van de más fácil a más difícil. El puntaje se suma y los poderes se conservan.';
  }

  const hoyos = (mapa ?? CANCHAS[cancha]).hoyos.length;
  return `Una cancha de ${hoyos} hoyo${hoyos > 1 ? 's' : ''}. Al terminar se vota la próxima y el puntaje arranca de cero.`;
}

function listaDeCanchas(que: QueJugar, propios: Mapa[], alElegir: () => void): HTMLElement[] {
  const boton = (c: DatosCancha, elegida: boolean, elegir: () => void) => {
    const b = botonCancha(c, () => {
      elegir();
      ponerTema(temaDe(c));
      alElegir();
    });
    marcar(b, elegida);
    return b;
  };

  const mios = propios.map(mapa =>
    boton(canchaDe({ i: 0, m: mapa }), que.mapa?.id === mapa.id, () => {
      que.mapa = mapa;
    })
  );
  const delJuego = (especiales: boolean) =>
    CANCHAS.flatMap((c, i) =>
      !!c.especial === especiales
        ? boton(c, !que.mapa && i === que.cancha, () => {
            que.cancha = i;
            que.mapa = undefined;
          })
        : []
    );
  return [
    ...(mios.length ? grupo(ICONO.lapiz + 'Mis mapas', 'canchas mios', mios) : []),
    ...grupo(ICONO.bandera + 'Canchas clásicas', 'canchas', delJuego(false)),
    ...grupo(ICONO.estrella + 'Canchas especiales', 'canchas', delJuego(true))
  ];
}

function grupo(titulo: string, clase: string, botones: HTMLElement[]): HTMLElement[] {
  const caja = el(`<div class="${clase}"></div>`);
  caja.append(...botones);
  return [el(`<h3 class="grupo">${titulo}</h3>`), caja];
}

function largosDeTorneo(que: QueJugar, alElegir: () => void): HTMLElement {
  const caja = el('<div class="seg"></div>');
  for (const hoyos of LARGOS_DE_TORNEO) {
    const b = el(`<button aria-pressed="${hoyos === que.cuantas}">${hoyos} hoyos</button>`);
    b.onclick = () => {
      que.cuantas = hoyos;
      alElegir();
    };

    caja.append(b);
  }

  return caja;
}
