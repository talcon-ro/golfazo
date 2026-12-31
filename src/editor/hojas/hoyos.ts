/* Panel del hoyo: nombre, par, tiempo, colores y su lugar en el mapa */

import { CANCHAS } from '../../canchas/indice';
import type { DatosCancha } from '../../canchas/tipos';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { botonCancha } from '../../interfaz/tarjetaCancha';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { aDatos } from '../../mapas/aDatos';
import { conectar } from '../../mapas/conectar';
import { deDatos } from '../../mapas/deDatos';
import type { HoyoMapa } from '../../mapas/tipos';
import { encuadrar } from '../camara';
import type { Editor } from '../editor';
import { agregarHoyo } from '../hoyos';
import { E } from '../iconos';
import { abrirHoja } from '../paneles';
import { color } from './campoColor';
import { numero } from './campoNumero';
import { boton, cuadro, elegidor, llave, pon, texto, titulo, type Opcion } from './campos';

/** El TIMER del hoyo, en segundos */
const TIEMPOS: Opcion[] = [
  ['0', 'Según el par'],
  ['20', '20 segundos'],
  ['30', '30 segundos'],
  ['45', '45 segundos'],
  ['60', '1 minuto'],
  ['90', '1 minuto y medio'],
  ['120', '2 minutos'],
  ['180', '3 minutos'],
  ['300', '5 minutos'],
  ['-1', 'Sin límite']
];
/** Los pisos de vidrio de Bahía Burbuja */
const PISOS_DE_VIDRIO: Opcion[] = [
  ['', 'Uno distinto en cada hoyo'],
  ['0', 'Hoja con rocío'],
  ['1', 'Fondo de acuario'],
  ['2', 'Ecualizador'],
  ['3', 'Ciudad verde'],
  ['4', 'Globo de vidrio'],
  ['5', 'Aurora']
];

export function panelHoyos(ed: Editor) {
  const { hoyo } = ed;
  const nombre = texto('Nombre', 32, hoyo.nombre, valor => cambiar(ed, 'n', h => (h.nombre = valor)));
  const panel = cuadro(
    'ed-pan',
    nombre.nodo,
    par(ed),
    tiempo(ed),
    ed.facil ? null : segundos(ed),
    cuadro(
      'ed-ops',
      llave('Piso helado', E.hielo, !!hoyo.hielo, si => cambiar(ed, 'hi', h => pon(h, 'hielo', si))),
      llave('Paredes pegajosas', E.pared, !!hoyo.moco, si => cambiar(ed, 'mo', h => pon(h, 'moco', si)))
    ),
    ed.tema.aero ? pisoDeVidrio(ed) : null,
    titulo('Colores de este hoyo'),
    cuadro(
      'ed-cols',
      colorDelHoyo(ed, 'piso', 'Piso'),
      colorDelHoyo(ed, 'pared', 'Paredes'),
      colorDelHoyo(ed, 'obst', 'Obstáculos')
    ),
    titulo(`Hoyo ${ed.iHoyo + 1} de ${ed.mapa.hoyos.length}`),
    enElMapa(ed)
  );
  abrirHoja(ed, 'hoyos', `Hoyo ${ed.iHoyo + 1}`, panel);
}
/** Los cambios seguidos de lo mismo cuentan como uno solo para deshacer */
const cambiar = (ed: Editor, que: string, cambio: (hoyo: HoyoMapa) => void) =>
  ed.hacer(() => cambio(ed.hoyo), 'h' + que + ed.iHoyo);

/* ---------- las partes del panel ---------- */
function par(ed: Editor): HTMLElement {
  const { hoyo } = ed;
  const automatico = parAutomatico(hoyo);
  const elegido = numero(
    'PAR',
    () => hoyo.par || automatico,
    valor => cambiar(ed, 'p', h => (h.par = Math.round(valor))),
    { paso: 1, min: 1, max: 99 }
  );
  const solo = llave(`Automático (${automatico})`, E.tilde, !hoyo.par, si => {
    cambiar(ed, 'p', h => (h.par = si ? 0 : automatico));
    elegido.ponerAlDia();
  });
  return cuadro('ed-nums', elegido.nodo, solo);
}
/** El que sale de lo largo y difícil del camino. A medio armar todavía no se puede calcular: 3 */
function parAutomatico(hoyo: HoyoMapa): number {
  const sinPar = { ...hoyo, par: 0 };
  try {
    return conectar(aDatos(sinPar), sinPar).par;
  } catch {
    return 3;
  }
}
function tiempo(ed: Editor): HTMLElement {
  const actual = String(ed.hoyo.reloj ?? 0);
  const estaEnLaLista = TIEMPOS.some(([valor]) => valor === actual);
  const opciones: Opcion[] = estaEnLaLista ? TIEMPOS : [...TIEMPOS, [actual, `${actual} segundos`]];
  return elegidor('TIMER', opciones, actual, valor =>
    cambiar(ed, 'r', hoyo => pon(hoyo, 'reloj', +valor || undefined))
  );
}
/** En modo experto, cualquier cantidad de segundos */
function segundos(ed: Editor): HTMLElement {
  const { hoyo } = ed;
  const campo = numero(
    'Segundos',
    () => (hoyo.reloj && hoyo.reloj > 0 ? hoyo.reloj : 0),
    valor => cambiar(ed, 'r', h => pon(h, 'reloj', Math.round(valor) || undefined)),
    { paso: 5, min: 0, max: 3600 }
  );
  return cuadro('ed-nums', campo.nodo);
}
const pisoDeVidrio = (ed: Editor) =>
  elegidor('Dibujo del piso', PISOS_DE_VIDRIO, String(ed.hoyo.suelo ?? ''), valor =>
    cambiar(ed, 'su', hoyo => pon(hoyo, 'suelo', valor === '' ? undefined : +valor))
  );
const colorDelHoyo = (ed: Editor, clave: 'piso' | 'pared' | 'obst', nombre: string) =>
  color({ nombre, valor: ed.hoyo.col?.[clave], base: ed.tema[clave], chico: true }, elegido =>
    cambiar(ed, 'c' + clave, hoyo => {
      const propios = { ...hoyo.col };
      if (elegido) {
        propios[clave] = elegido;
      } else {
        delete propios[clave];
      }

      pon(hoyo, 'col', Object.keys(propios).length ? propios : undefined);
    })
  );

/* ---------- mover, duplicar y borrar ---------- */
function enElMapa(ed: Editor): HTMLElement {
  const { iHoyo: numeroDeHoyo, hoyo } = ed;
  const { hoyos } = ed.mapa;
  const mover = (lugares: number) => {
    ed.hacer(() => {
      const [este] = hoyos.splice(numeroDeHoyo, 1);
      hoyos.splice(numeroDeHoyo + lugares, 0, este);
      ed.iHoyo = numeroDeHoyo + lugares;
    });
    panelHoyos(ed);
  };

  const antes = boton(E.volver, 'Antes', () => mover(-1));
  antes.disabled = !numeroDeHoyo;
  const despues = boton(`<span class="da-vuelta">${E.volver}</span>`, 'Después', () => mover(1));
  despues.disabled = numeroDeHoyo === hoyos.length - 1;
  const duplicar = boton(E.copiar, 'Duplicar', () => {
    const copia = structuredClone(hoyo);
    copia.nombre = `${hoyo.nombre} (copia)`.slice(0, 32);
    agregarHoyo(ed, copia, numeroDeHoyo + 1);
    panelHoyos(ed);
  });
  const copiar = boton(ICONO.bandera, 'Copiar uno del juego', () => copiarHoyo(ed));
  return cuadro('ed-ops', antes, despues, duplicar, copiar, botonBorrar(ed));
}
/** Pide un segundo toque antes de borrar */
function botonBorrar(ed: Editor): HTMLElement {
  const { hoyos } = ed.mapa;
  let seguro = false;
  const b = boton(E.basura, 'Borrar hoyo', () => {
    if (!seguro) {
      seguro = true;
      b.querySelector('span')!.textContent = '¿Seguro? Tocá otra vez';
      b.classList.add('rojo');
      return;
    }

    ed.hacer(() => {
      hoyos.splice(ed.iHoyo, 1);
      ed.iHoyo = Math.min(ed.iHoyo, hoyos.length - 1);
      ed.seleccion.clear();
    });
    encuadrar(ed);
    panelHoyos(ed);
  });
  b.disabled = hoyos.length < 2;
  return b;
}

/** Un hoyo oficial como punto de partida */
function copiarHoyo(ed: Editor) {
  const { n: nodo, cuerpo } = ventana('Copiar un hoyo del juego', 760, cerrarModal);
  const elegirHoyo = (cancha: DatosCancha) => {
    const hoyos = cancha.hoyos.map(datos =>
      boton(ICONO.bandera, txt(datos.nombre), () => {
        cerrarModal();
        agregarHoyo(ed, deDatos(datos));
        panelHoyos(ed);
      })
    );
    cuerpo.replaceChildren(
      el(`<p class="lema">${txt(cancha.nombre)}: ¿cuál?</p>`),
      cuadro('ed-ops', ...hoyos)
    );
  };

  const lista = el('<div class="canchas"></div>');
  lista.append(...CANCHAS.map(cancha => botonCancha(cancha, () => elegirHoyo(cancha))));
  cuerpo.append(lista);
  modal(nodo);
}
