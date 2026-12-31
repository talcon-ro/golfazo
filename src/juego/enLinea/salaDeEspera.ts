/* La sala de espera: quiénes están y a qué se va a jugar */

import { selector } from '../../interfaz/armado/selector';
import { cara } from '../../interfaz/cara';
import { el, txt } from '../../interfaz/dom';
import { pantalla } from '../../interfaz/ventanas';
import type { Sala } from '../../red/sala';
import { juego } from '../estado';
import { jugarDeFondo } from '../fondo';
import { ir } from '../ir';
import { direccion } from '../preferencias';
import { avisados, eleccion, empezarEnLinea, LUGARES } from './empezar';

/** El código, quiénes están y, para el anfitrión, a qué se juega. Se arma de nuevo cada vez que algo cambia */
export function salaDeEspera() {
  const sala = juego.sala!;
  juego.jugandoEnSala = false;
  avisados.clear();
  if (!juego.demo) {
    juego.hud.ver(false);
    jugarDeFondo();
  }

  const nodo = el(`<section class="vent" style="--an:780px">
    <header><h2>Sala</h2></header>
    <div class="cuerpo">
      <div class="fila entre">
        <div><p class="nota">Código de la sala</p><div class="codigo">${sala.codigo}</div></div>
        <button class="b" data-l>Copiar enlace</button>
      </div>
      <div class="fila" data-g>${listaDeGente(sala)}</div>
      <div data-c></div>
      <div class="fila entre"><button class="b s" data-v>Salir de la sala</button></div>
    </div>
  </section>`);
  const copiar = nodo.querySelector<HTMLElement>('[data-l]')!;
  copiar.onclick = () => void copiarEnlace(copiar, enlaceDe(sala));
  nodo.querySelector<HTMLElement>('[data-v]')!.onclick = ir.alInicio;
  const centro = nodo.querySelector('[data-c]')!;
  if (sala.anfitrion) {
    const empezar = el('<button class="b p g">Empezar</button>');
    empezar.onclick = () => empezarEnLinea(eleccion);
    centro.append(contadorDeBots(sala), selector(eleccion, true));
    nodo.querySelector('.cuerpo')!.lastElementChild!.append(empezar);
  } else {
    centro.append(el('<p class="lema">Esperando a que el anfitrión empiece la partida.</p>'));
  }

  pantalla(nodo, true);
}

function listaDeGente({ gente, yo }: Sala): string {
  const nombres = gente.map(
    ({ id, nombre, color }, i) => `<span class="fila" style="gap:8px;font-weight:700">
      ${cara(color, i)}${txt(nombre)}${id === yo ? ' (vos)' : ''}
    </span>`
  );
  const nota = `<span class="nota">Juegan los primeros ${LUGARES}; el resto mira y entra en la próxima ronda.</span>`;
  return nombres.join('') + (gente.length > LUGARES ? nota : '');
}

/** Con el broker de las pruebas, el enlace también lo lleva */
function enlaceDe({ codigo }: Sala): string {
  const broker = direccion.get('broker');
  return `${location.origin}${location.pathname}?sala=${codigo}${broker ? `&broker=${broker}` : ''}`;
}
/** Si el navegador no deja copiar, el botón se cambia por el enlace ya seleccionado */
async function copiarEnlace(boton: HTMLElement, enlace: string) {
  try {
    await navigator.clipboard.writeText(enlace);
    boton.textContent = 'Enlace copiado';
  } catch {
    const campo = el<HTMLInputElement>(
      '<input class="codin" style="font-size:.9rem;letter-spacing:0;text-transform:none" readonly>'
    );
    campo.value = enlace;
    boton.replaceWith(campo);
    campo.select();
  }
}

/** Los bots ocupan los lugares que sobran */
function contadorDeBots({ gente }: Sala) {
  const maximo = Math.max(0, LUGARES - gente.length);
  eleccion.bots = Math.min(eleccion.bots, maximo);
  const nodo = el(`<div class="fila">
    <b>Bots</b>
    <button class="b s i" aria-label="Menos bots">−</button>
    <span class="num" style="font-size:1.4rem;font-weight:900;min-width:1em;text-align:center"></span>
    <button class="b s i" aria-label="Más bots">+</button>
  </div>`);
  const [menos, mas] = nodo.querySelectorAll('button');
  const mostrar = () => {
    nodo.querySelector('.num')!.textContent = String(eleccion.bots);
    menos.disabled = eleccion.bots < 1;
    mas.disabled = eleccion.bots >= maximo;
  };

  const sumar = (cuantos: number) => () => {
    eleccion.bots += cuantos;
    mostrar();
  };

  menos.onclick = sumar(-1);
  mas.onclick = sumar(1);
  mostrar();
  return nodo;
}
