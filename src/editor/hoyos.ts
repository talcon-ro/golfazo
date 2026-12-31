/* Pasar de un hoyo a otro, agregar y probar */

import { clamp } from '../comun/numeros';
import { el, txt } from '../interfaz/dom';
import { cerrarModal, modal, ventana } from '../interfaz/ventanas';
import { arreglar } from '../mapas/arreglar';
import { avisos, type Aviso } from '../mapas/avisos';
import { hoyoNuevo } from '../mapas/nuevo';
import type { HoyoMapa } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import { altoDePieza, armarHoyo, revisarHoyo } from './armar';
import { encuadrar, mirarLugar } from './camara';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { panelHoyos } from './hojas/hoyos';
import type { Cajas } from './hojas/poderes/resumen';
import { E } from './iconos';
import { ponerAlDia } from './paneles';

/* ---------------- hoyos ---------------- */
/** Pasa a otro hoyo. Tocar el que ya se está editando abre sus opciones */
export function irAlHoyo(ed: Editor, k: number) {
  if (k === ed.iHoyo) {
    panelHoyos(ed);
    return;
  }

  ed.iHoyo = clamp(k, 0, ed.mapa.hoyos.length - 1);
  ed.seleccion.clear();
  ed.puntoElegido = -1;
  armarHoyo(ed);
  encuadrar(ed);
  ponerAlDia(ed);
}
/** Agrega un hoyo nuevo, o el que le pasen, en ese lugar de la lista */
export function agregarHoyo(ed: Editor, hoyo?: HoyoMapa, en = ed.mapa.hoyos.length) {
  ed.hacer(() => {
    ed.mapa.hoyos.splice(en, 0, hoyo ?? hoyoNuevo(`Hoyo ${ed.mapa.hoyos.length + 1}`));
    ed.iHoyo = en;
    ed.seleccion.clear();
  });
  encuadrar(ed);
  ponerAlDia(ed);
  sonar('bloque');
}
/* ---------------- probar ---------------- */
/** Juega el mapa desde el hoyo que se está editando. Si le falta algo grave, primero lo dice */
export function probarMapa(ed: Editor, bot = false) {
  revisarHoyo(ed);
  const mal = ed.avisos.filter(aviso => aviso.grave);
  if (mal.length) {
    const { n, cuerpo } = ventana('Falta un detalle', 460, cerrarModal);
    cuerpo.append(
      el(
        `<ul class="ed-lav">${mal.map(aviso => `<li>${E.alerta}<span>${txt(aviso.texto)}</span></li>`).join('')}</ul>`
      )
    );
    const nodo = el(
      `<div class="fila fin"><button class="b p g">${E.probar}<span>Arreglar y probar</span></button></div>`
    );
    nodo.firstElementChild!.addEventListener('click', () => {
      cerrarModal();
      ed.hacer(() => {
        for (let i = 0; i < 9; i++) {
          const aviso = avisos(ed.hoyo).find(a => a.grave && a.arreglo);
          if (!aviso) {
            break;
          }

          arreglar(ed.hoyo, aviso);
        }
      });
      probarMapa(ed, bot);
    });
    cuerpo.append(nodo);
    modal(n);
    return;
  }

  ed.seleccion.clear();
  ed.pausar();
  ed.casa.probar(structuredClone(ed.mapa), ed.iHoyo, bot);
}
/** Lo que dan las cajas del hoyo k. Todo el que quiera verlo o cambiarlo pasa por acá */
export function cajasDelHoyo(ed: Editor, k = ed.iHoyo): Cajas {
  return {
    hoyo: () => ed.mapa.hoyos[k],
    elegidas: () => (ed.vivo ? ed.elegidas.filter(pieza => pieza.t === 'cubo') : []),
    cambiar: f => ed.hacer(f),
    bots: () => ed.casa.bots()
  };
}
/** Toca el hoyo para que el aviso desaparezca, y muestra qué cambió */
export function arreglarAviso(ed: Editor, aviso: Aviso) {
  let i: number | undefined;
  ed.hacer(() => {
    i = arreglar(ed.hoyo, aviso);
  });
  const pieza = i ? ed.pieza(i) : null;
  if (pieza) {
    elegirHerramienta(ed, 'mano');
    ed.seleccion = new Set([pieza.i]);
    ponerAlDia(ed);
    mirarLugar(ed, pieza.x, pieza.v, altoDePieza(ed, pieza));
  }

  sonar('bloque');
  revisarHoyo(ed);
}
