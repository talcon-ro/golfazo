/* Panel de ambiente: colores, hora, clima y música. Mientras está abierto se ve la cancha entera */

import { CANCHAS } from '../../canchas/indice';
import type { DatosCancha, Hora } from '../../canchas/tipos';
import { TEMAS } from '../../configuracion/colores/canchas';
import type { Tema } from '../../configuracion/colores/tema';
import type { IdFenomeno } from '../../escena/sorpresas/tipos';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { temaDeMapa } from '../../mapas/cancha';
import { COLORES_MAPA, type ClaveColor } from '../../mapas/piezas';
import type { Ambiente } from '../../mapas/tipos';
import { temaMusical } from '../../sonido/musica/musica';
import { armarHoyo } from '../armar';
import type { Editor } from '../editor';
import { elegirHerramienta } from '../elegir';
import { E } from '../iconos';
import { abrirHoja, cerrarHoja } from '../paneles';
import { color } from './campoColor';
import { calma, cuadro, elegidor, llave, titulo, type Opcion } from './campos';

const HORAS: [Hora, string, string][] = [
  ['dia', 'Día', E.sol],
  ['tarde', 'Atardecer', E.tarde],
  ['noche', 'Noche', E.luna],
  ['nublado', 'Nublado', E.nube]
];
/** Las sorpresas del cielo que se le pueden poner a un mapa */
export const FENOMENOS: [IdFenomeno, string][] = [
  ['globos', 'Globos'],
  ['pelotas', 'Lluvia de pelotas'],
  ['confeti', 'Confeti'],
  ['fuegos', 'Fuegos artificiales'],
  ['fugaces', 'Estrellas fugaces'],
  ['luciernagas', 'Luciérnagas'],
  ['nieve', 'Nieve'],
  ['lluvia', 'Lluvia'],
  ['ola', 'La ola del público'],
  ['avioneta', 'Avioneta'],
  ['ovni', 'Ovni'],
  ['ballena', 'Ballena que vuela'],
  ['luna', 'Luna gigante'],
  ['serpentina', 'Paso de la Serpentina'],
  ['carpinchos', 'Carpinchos'],
  ['trineo', 'Trineo de Papá Noel'],
  ['grullas', 'Grullas de papel']
];
/** Cada cuántos segundos hay una sorpresa */
const CADA: Opcion[] = [
  ['15', '15 segundos'],
  ['25', '25 segundos'],
  ['40', '40 segundos'],
  ['60', '1 minuto'],
  ['120', '2 minutos']
];

/** Abre el panel, o lo cierra si ya estaba abierto */
export function panelAmbiente(ed: Editor) {
  if (ed.hojaAbierta === 'ambiente') {
    cerrarHoja(ed);
    return;
  }

  ed.seleccion.clear();
  elegirHerramienta(ed, 'mano');
  ed.previa = true;
  armarHoyo(ed);
  temaMusical(ed.mapa.amb.musica);
  const panel = cuadro('ed-pan');
  mostrar(ed, panel);
  abrirHoja(ed, 'ambiente', 'Ambiente', panel, () => {
    ed.previa = false;
    if (ed.vivo) {
      armarHoyo(ed);
    }
  });
}
/** Los cambios seguidos de lo mismo cuentan como uno solo para deshacer */
const cambiar = (ed: Editor, que: string, cambio: (ambiente: Ambiente) => void) =>
  ed.hacer(() => cambio(ed.mapa.amb), 'amb' + que);

function mostrar(ed: Editor, panel: HTMLElement) {
  const ambiente = ed.mapa.amb;
  const tema = temaDeMapa(ambiente);
  const otraVez = () => mostrar(ed, panel);
  panel.replaceChildren(
    titulo('Estilo'),
    estilos(ed, otraVez),
    titulo('Momento del día'),
    horas(ed, otraVez),
    perilla(ed, 'Luz', 'luz', [0.3, 2]),
    titulo('Alrededor'),
    perilla(ed, 'Torres', 'torres', [0, 2]),
    perilla(ed, 'Público', 'gente', [0, 2]),
    cuadro(
      'ed-ops',
      llave('La Serpentina vuela', E.cambiar, ambiente.bicho, si => cambiar(ed, 'b', q => (q.bicho = si))),
      llave('Contorno de dibujito', E.dibujo, !!tema.tinta, si => cambiar(ed, 'ti', q => (q.tinta = si))),
      llave('Estrellas', ICONO.estrella, !!tema.estrellas, si => cambiar(ed, 'es', q => (q.estrellas = si)))
    ),
    titulo('Música'),
    musica(ed),
    titulo('Sorpresas en el cielo'),
    sorpresas(ed),
    ...(ambiente.sucesos.length || !ed.facil ? [cadaCuanto(ed)] : []),
    titulo('Colores'),
    colores(ed)
  );
}

/* ---------- las partes del panel ---------- */
/** Una muestra por cancha. Elegirla trae también su hora, sus sorpresas y su música */
function estilos(ed: Editor, otraVez: () => void): HTMLElement {
  const lista = el('<div class="ed-temas"></div>');
  for (const cancha of CANCHAS.filter(c => c.id in TEMAS)) {
    const { piso, pared, cielo, mono } = TEMAS[cancha.id];
    const elegida = ed.mapa.amb.tema === cancha.id;
    const nodo = el(
      `<button aria-pressed="${elegida}" style="--piso:${piso};--pared:${pared};--c1:${cielo[0]};--c2:${cielo[1]};--m1:${mono[0]};--m2:${mono[2]}"><i></i><span>${txt(cancha.nombre)}</span></button>`
    );
    nodo.onclick = () => {
      cambiar(ed, 't', ambiente => copiarEstilo(ambiente, cancha));
      temaMusical(ed.mapa.amb.musica);
      otraVez();
    };

    lista.append(nodo);
  }

  return lista;
}
function copiarEstilo(ambiente: Ambiente, cancha: DatosCancha) {
  ambiente.tema = cancha.id;
  ambiente.col = {};
  delete ambiente.tinta;
  delete ambiente.estrellas;
  ambiente.musica = CANCHAS.indexOf(cancha);
  if (cancha.clima) {
    ambiente.hora = cancha.clima.hora;
    ambiente.sucesos = [...cancha.clima.sucesos];
  }
}
function horas(ed: Editor, otraVez: () => void): HTMLElement {
  const lista = el('<div class="seg ed-horas"></div>');
  for (const [hora, nombre, dibujo] of HORAS) {
    const nodo = el(
      `<button aria-pressed="${ed.mapa.amb.hora === hora}" aria-label="${nombre}" title="${nombre}">${dibujo}</button>`
    );
    nodo.onclick = () => {
      cambiar(ed, 'h', ambiente => (ambiente.hora = hora));
      otraVez();
    };

    lista.append(nodo);
  }

  return lista;
}
function perilla(
  ed: Editor,
  nombre: string,
  que: 'luz' | 'torres' | 'gente',
  [min, max]: [number, number]
): HTMLElement {
  const nodo = el(
    `<label class="op vol ed-rango"><span>${nombre}</span><input type="range" min="${min * 100}" max="${max * 100}" step="10" value="${ed.mapa.amb[que] * 100}"><i class="banderin"></i></label>`
  );
  const barra = nodo.querySelector('input')!;
  const pintar = () => barra.style.setProperty('--v', `${((+barra.value / 100 - min) / (max - min)) * 100}%`);
  const aplicar = calma(() => cambiar(ed, que, ambiente => (ambiente[que] = +barra.value / 100)), 120);
  pintar();
  barra.oninput = () => {
    pintar();
    aplicar();
  };

  return nodo;
}
function musica(ed: Editor): HTMLElement {
  const temas = CANCHAS.map((cancha, i): Opcion => [String(i), cancha.nombre]);
  return elegidor('Tema', [...temas, ['-1', 'Silencio']], String(ed.mapa.amb.musica), valor => {
    cambiar(ed, 'm', ambiente => (ambiente.musica = +valor));
    temaMusical(+valor);
  });
}
function sorpresas(ed: Editor): HTMLElement {
  const llaves = FENOMENOS.map(([id, nombre]) =>
    llave(nombre, ICONO.estrella, ed.mapa.amb.sucesos.includes(id), si => {
      cambiar(ed, 's', ambiente => {
        ambiente.sucesos = si ? [...ambiente.sucesos, id] : ambiente.sucesos.filter(s => s !== id);
      });
      if (si) {
        ed.casa.escena.sorpresas.lanzar(id);
      }
    })
  );
  return cuadro('ed-ops', ...llaves);
}
function cadaCuanto(ed: Editor): HTMLElement {
  const actual = String(ed.mapa.amb.cada);
  const estaEnLaLista = CADA.some(([valor]) => valor === actual);
  const opciones: Opcion[] = estaEnLaLista ? CADA : [...CADA, [actual, `${actual} segundos`]];
  return elegidor('Cada', opciones, actual, valor => cambiar(ed, 'ca', ambiente => (ambiente.cada = +valor)));
}
function colores(ed: Editor): HTMLElement {
  const ambiente = ed.mapa.amb;
  const deLaCancha = coloresDe(temaDeMapa({ ...ambiente, col: {} }));
  const campos = (Object.keys(COLORES_MAPA) as ClaveColor[]).map(clave =>
    color(
      { nombre: COLORES_MAPA[clave], valor: ambiente.col[clave], base: deLaCancha[clave], chico: true },
      elegido =>
        cambiar(ed, 'c' + clave, q => {
          q.col = { ...q.col };
          if (elegido) {
            q.col[clave] = elegido;
          } else {
            delete q.col[clave];
          }
        })
    )
  );
  return cuadro('ed-cols', ...campos);
}
const coloresDe = (t: Tema): Record<ClaveColor, string> => ({
  piso: t.piso,
  pared: t.pared,
  obst: t.obst,
  bandera: t.bandera,
  mec1: t.mecanismos[0],
  mec2: t.mecanismos[1],
  cielo1: t.cielo[0],
  cielo2: t.cielo[1],
  mono1: t.mono[0],
  mono2: t.mono[1],
  mono3: t.mono[2],
  bicho1: t.bicho[0],
  bicho2: t.bicho[1],
  bicho3: t.bicho[2],
  sol: t.sol
});
