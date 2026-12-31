/* Ventana "Bots y poderes": con cuántos bots se prueba un mapa, y un resumen de lo que dan las cajas */

import { PODERES, type IdPoder } from '../../../configuracion/poderes';
import { cubo } from '../../../interfaz/cubo';
import { el } from '../../../interfaz/dom';
import { ICONO } from '../../../interfaz/iconos';
import { cerrarModal, modal, ventana } from '../../../interfaz/ventanas';
import { nota } from '../campos';
import { ventanaCajas } from './cajas';
import { conPoderesPropios, firmaDe, queFalta, type Cajas } from './resumen';

/** Cómo se prueba un mapa propio: cuántos bots juegan con vos. Lo que dan las cajas no va acá: es parte del mapa */
export interface Prueba {
  bots: number;
}
const MAX_BOTS = 7;
/** Lo guardado puede venir de otra versión: se queda solo con lo que sirve */
export const pruebaSana = (guardada: Partial<Prueba> | undefined): Prueba => ({
  bots: Math.max(0, Math.min(MAX_BOTS, Math.round(Number(guardada?.bots) || 0)))
});

interface Opciones {
  /** ya se está probando: hay que empezar de nuevo */
  corriendo: boolean;
  cajas: Cajas;
}
/** alElegir: hay que empezar, o empezar de nuevo */
export function opcionesPrueba(
  inicial: Prueba,
  { corriendo, cajas }: Opciones,
  alElegir: (prueba: Prueba) => void
) {
  const prueba = pruebaSana(inicial);
  const conEstosBots: Cajas = { ...cajas, bots: () => prueba.bots };
  const antes = firmaDe(cajas);
  let elegido = false;
  // Al volver de "Qué dan las cajas" se arma otra vez, con el resumen nuevo
  const abrir = () => {
    const { n: nodo, cuerpo } = ventana('Bots y poderes', 640, cerrarModal);
    nodo.classList.add('v-prueba');
    const ojo = el('<p class="nota ojo" role="status"></p>');
    const avisar = () => {
      const falta = queFalta(conEstosBots);
      ojo.hidden = !falta;
      ojo.textContent = falta;
    };

    const empezar = () => {
      elegido = true; // que al cerrar la ventana no empiece dos veces
      cerrarModal();
      alElegir(prueba);
    };

    cuerpo.append(
      cuantosBots(prueba, avisar),
      ...loQueDan(conEstosBots, () => ventanaCajas(conEstosBots, abrir)),
      ojo,
      botonEmpezar(corriendo, empezar)
    );
    avisar();
    // cambiar poderes a mitad de la prueba la empieza de nuevo, aunque se cierre con la cruz
    modal(nodo, () => {
      if (!elegido && corriendo && firmaDe(conEstosBots) !== antes) {
        elegido = true;
        alElegir(prueba);
      }
    });
  };

  abrir();
}

function cuantosBots(prueba: Prueba, alCambiar: () => void): HTMLElement {
  const nodo = el(
    `<div class="fila entre"><b>Bots que juegan con vos</b><span class="mm"><button class="b s i" data-b="-1" aria-label="Menos bots">−</button><output class="num"></output><button class="b s i" data-b="1" aria-label="Más bots">+</button></span></div>`
  );
  const botones = [...nodo.querySelectorAll<HTMLButtonElement>('[data-b]')];
  const mostrar = () => {
    nodo.querySelector('output')!.textContent = String(prueba.bots);
    for (const boton of botones) {
      const quedarian = prueba.bots + Number(boton.dataset.b);
      boton.disabled = quedarian < 0 || quedarian > MAX_BOTS;
    }
  };

  for (const boton of botones) {
    boton.onclick = () => {
      prueba.bots += Number(boton.dataset.b);
      mostrar();
      alCambiar();
    };
  }

  mostrar();
  return nodo;
}
function loQueDan(cajas: Cajas, alCambiar: () => void): HTMLElement[] {
  const encabezado = el(
    `<div class="fila entre"><h3 class="grupo">Qué dan las cajas</h3><button class="b s" data-v="cajas">${ICONO.lapiz}<span>Cambiar</span></button></div>`
  );
  encabezado.querySelector('button')!.onclick = alCambiar;
  const poderes = cajas.hoyo().poderes ?? [];
  const dibujo = (id: IdPoder) =>
    `<span title="${PODERES[id].nombre}">${cubo(id)}<small>${PODERES[id].nombre}</small></span>`;
  const lista = poderes.length ? poderes.map(dibujo).join('') : '<b>Cualquier poder</b>';
  const propias = conPoderesPropios(cajas).length;
  const cuantas = propias > 1 ? `${propias} cajas tienen` : 'Una caja tiene';
  return [
    encabezado,
    el(`<div class="res-cajas">${lista}</div>`),
    nota(`${propias ? `${cuantas} poderes propios. ` : ''}Se guarda en el mapa.`)
  ];
}
function botonEmpezar(corriendo: boolean, alTocar: () => void): HTMLElement {
  const [dibujo, texto] = corriendo ? [ICONO.turnos, 'Empezar de nuevo así'] : [ICONO.solo, 'Probar así'];
  const nodo = el(
    `<div class="fila fin pegada"><button class="b p g">${dibujo}<span>${texto}</span></button></div>`
  );
  nodo.querySelector('button')!.onclick = alTocar;
  return nodo;
}
