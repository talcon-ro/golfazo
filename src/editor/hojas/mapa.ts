/* Panel del mapa: nombre, autor y frase; bajarlo a un archivo y abrir uno */

import { aviso } from '../../interfaz/avisos';
import { el, txt } from '../../interfaz/dom';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { escribir, leer } from '../../mapas/archivo';
import { guardarMapa, traerMapa } from '../../mapas/guardado';
import { nuevoId } from '../../mapas/nuevo';
import type { Mapa } from '../../mapas/tipos';
import { sonar } from '../../sonido/sonar';
import { armarHoyo } from '../armar';
import { retratarMapa } from '../cambios';
import type { Editor } from '../editor';
import { E } from '../iconos';
import { abrirHoja, cerrarHoja } from '../paneles';
import { panelAtajos } from './atajos';
import { panelMisMapas } from './biblioteca';
import { boton, cuadro, nota, texto } from './campos';

const SIN_NOMBRE = 'Mapa sin nombre';
const PESO_MAXIMO = 20_000_000;

export function panelMapa(ed: Editor) {
  if (ed.hojaAbierta === 'mapa') {
    cerrarHoja(ed);
    return;
  }

  const panel = cuadro(
    'ed-pan',
    campoNombre(ed),
    campo(ed, 'autor', 'Lo hizo', 24).nodo,
    campo(ed, 'lema', 'Frase', 60).nodo,
    cuadro(
      'ed-ops',
      boton(E.descargar, 'Descargar el mapa', () => descargar(ed)),
      boton(E.carpeta, 'Mis mapas', () => panelMisMapas(ed)),
      boton(E.teclas, 'Atajos de teclado', panelAtajos)
    ),
    nota(
      'Se guarda solo en este navegador. Descargalo para tener una copia, pasárselo a alguien o convertirlo en una cancha oficial.'
    )
  );
  abrirHoja(ed, 'mapa', 'El mapa', panel);
}
const campo = (ed: Editor, dato: 'nombre' | 'autor' | 'lema', nombre: string, largo: number) =>
  texto(nombre, largo, ed.mapa[dato], valor => ed.hacer(() => (ed.mapa[dato] = valor), 'm' + dato));
/** No puede quedar vacío */
function campoNombre(ed: Editor): HTMLElement {
  const { nodo, campo: entrada } = campo(ed, 'nombre', 'Nombre', 28);
  entrada.onblur = () => {
    if (!entrada.value.trim()) {
      entrada.value = SIN_NOMBRE;
      ed.hacer(() => (ed.mapa.nombre = SIN_NOMBRE));
    }
  };

  return nodo;
}

/* ---------- bajar a un archivo ---------- */
export function descargar(ed: Editor) {
  cerrarHoja(ed);
  retratarMapa(ed);
  bajar(ed.mapa);
  armarHoyo(ed);
}
export function bajar(mapa: Mapa) {
  const enlace = document.createElement('a');
  const direccion = URL.createObjectURL(new Blob([escribir(mapa)], { type: 'application/octet-stream' }));
  enlace.href = direccion;
  enlace.download = `${nombreDeArchivo(mapa)}.golfazo`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(direccion), 30000);
  sonar('bloque');
  aviso(`Se descargó ${enlace.download}`);
}
/** "¡Mi Ñandú!" → "mi-nandu" */
const nombreDeArchivo = (mapa: Mapa) =>
  (mapa.nombre || 'mapa')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'mapa';

/* ---------- abrir un archivo ---------- */
export function elegirArchivo(alAbrir: (mapa: Mapa) => void) {
  const entrada = document.createElement('input');
  entrada.type = 'file';
  entrada.onchange = () => {
    if (entrada.files?.[0]) {
      void traer(entrada.files[0], alAbrir);
    }
  };

  entrada.click();
}
export const abrirArchivo = (ed: Editor, archivo: File) =>
  traer(archivo, mapa => {
    ed.abrir(mapa);
    aviso(`Se abrió ${mapa.nombre}`);
  });
/** Lo lee y lo guarda en el navegador. Si ya estaba y es distinto, pregunta */
async function traer(archivo: File, alAbrir: (mapa: Mapa) => void) {
  let mapa: Mapa;
  try {
    if (archivo.size > PESO_MAXIMO) {
      throw new Error('Ese archivo es demasiado grande para ser un mapa.');
    }

    mapa = leer(await archivo.text());
  } catch (error) {
    avisarQueNoSePudo((error as Error).message);
    return;
  }

  const guardar = (elegido: Mapa) => {
    cerrarModal();
    if (!guardarMapa(elegido)) {
      aviso('No entró en el navegador: borrá algún mapa viejo.');
    }

    alAbrir(elegido);
  };

  const elQueYaEstaba = traerMapa(mapa.id);
  if (elQueYaEstaba && loEditable(elQueYaEstaba) !== loEditable(mapa)) {
    preguntarCual(mapa, elQueYaEstaba, guardar);
  } else {
    guardar({ ...mapa, rev: elQueYaEstaba?.rev ?? Date.now() });
  }
}
/** Todo menos la foto y la fecha: si es igual, es el mismo mapa */
function loEditable(mapa: Mapa): string {
  const { foto: _foto, rev: _rev, ...resto } = mapa;
  return JSON.stringify(resto);
}
function avisarQueNoSePudo(motivo: string) {
  const { n: nodo, cuerpo } = ventana('No se pudo abrir', 440, cerrarModal);
  const entendido = el('<button class="b p">Entendido</button>');
  entendido.onclick = cerrarModal;
  cuerpo.append(el(`<p>${txt(motivo)}</p>`), entendido);
  modal(nodo);
}
function preguntarCual(delArchivo: Mapa, mio: Mapa, guardar: (mapa: Mapa) => void) {
  const { n: nodo, cuerpo } = ventana('Ya tenés este mapa', 480, cerrarModal);
  const botones = el(
    `<div class="fila"><button class="b p">Guardar como copia</button><button class="b s">Reemplazar el mío</button></div>`
  );
  const [copia, reemplazo] = botones.querySelectorAll('button');
  copia.onclick = () =>
    guardar({
      ...delArchivo,
      id: nuevoId(),
      nombre: `${delArchivo.nombre} (copia)`.slice(0, 28),
      rev: Date.now()
    });
  reemplazo.onclick = () => guardar({ ...delArchivo, rev: Date.now() });
  cuerpo.append(
    el(
      `<p>En este navegador hay otra versión de <b>${txt(mio.nombre)}</b>. ¿Qué hago con la del archivo?</p>`
    ),
    botones
  );
  modal(nodo);
}
