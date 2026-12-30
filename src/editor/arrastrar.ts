/* Arrastrar piezas de un lugar a otro: agarrarlas, llevarlas y soltarlas.
   Mientras se arrastran, el hoyo no cambia: lo que se ve moverse es una copia (el fantasma). Recién al soltar
   se mueven las piezas de verdad. Así se puede cortar a la mitad sin que quede nada a medio hacer. */

import { GRADO } from '../comun/numeros';
import { encima } from '../mapas/altura';
import { enganchar } from '../mapas/enganche';
import { mover } from '../mapas/mover';
import { esCamino, esVista, vaEnPiso } from '../mapas/piezas';
import { foto, tapones } from '../mapas/tapar';
import type { Pieza } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import {
  acomodarAlSoltar,
  aLaGrilla,
  alturaBase,
  colorDeParLibre,
  crearPieza,
  levantarPolvo,
  llevarAlCentro
} from './acomodar';
import {
  altoDePieza,
  alturaDelPiso,
  armarFantasma,
  armarHoyo,
  pisoMasCerca,
  soltarFantasma,
  torreDebajo
} from './armar';
import { puntoDelHoyo } from './camara';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import type { Ficha } from './paleta';
import { quitarDemostracion, yaVioLaMano } from './mano/ayuda';
import { quitarPiezas } from './quitar';
import { hechas, r2, type GestoManija, type GestoMover } from './tipos';

const numeros = (piezas: Pieza[]) => new Set(piezas.map(p => p.i));

/* ---------------- agarrar ---------------- */

function gestoDeMover(
  pieza: Pieza,
  piezas: Pieza[],
  [x, v]: number[],
  altura: number,
  fichaNueva: Ficha | null
): GestoMover {
  return {
    tipo: 'mover',
    piezas,
    pieza,
    antes: hechas(pieza),
    ahora: hechas(pieza),
    x,
    v,
    altura,
    fichaNueva,
    enganche: null,
    enElTacho: false
  };
}
/** Agarra lo elegido, con todo lo que tenga apoyado encima. x, y: el dedo, en píxeles */
export function agarrarPiezas(ed: Editor, pieza: Pieza, x: number, y: number) {
  const { elegidas } = ed;
  const apoyadas = encima(elegidas.filter(esCamino), ed.hoyo.piezas).filter(p => !ed.seleccion.has(p.i));
  const piezas = [...elegidas, ...apoyadas].filter(p => !p.fija || ed.seleccion.has(p.i));
  const altura = altoDePieza(ed, pieza);
  const punto = puntoDelHoyo(ed, x, y, altura) ?? [pieza.x, pieza.v];
  const gesto = gestoDeMover(pieza, piezas, punto, altura, null);
  ed.gesto = gesto;
  armarHoyo(ed, numeros(piezas));
  armarFantasma(ed, piezas);
  ed.raiz.classList.add('moviendo');
  ponerPiezas(ed, gesto);
  sonar('voto');
}
/** Saca del estante una pieza nueva. Todavía no es parte del hoyo: se agrega al soltarla */
export function agarrarFicha(ed: Editor, ficha: Ficha, x: number, y: number) {
  const altura = alturaBase(ed);
  const pieza = crearPieza(ed, ficha);
  const punto = puntoDelHoyo(ed, x, y, altura) ?? [0, 0];
  pieza.x = r2(punto[0]);
  pieza.v = r2(punto[1]);
  // lo que solo se mira arranca un poco más abajo que el camino
  pieza.h = ['torre', 'gente', 'adorno'].includes(ficha.tipo) ? r2(altura - 0.6) : altura;
  if (ficha.tipo === 'portal') {
    pieza.par = colorDeParLibre(ed);
  }

  const gesto = gestoDeMover(pieza, [pieza], punto, altura, ficha);
  elegirHerramienta(ed, 'mano');
  ed.gesto = gesto;
  armarFantasma(ed, [pieza]);
  ed.raiz.classList.add('moviendo');
  quitarDemostracion(ed);
  arrastrarPiezas(ed, x, y, false);
  sonar('voto');
}

/* ---------------- llevar ---------------- */

/** x, y: el dedo, en píxeles. libre: sin imán ni grilla, mientras se aprieta Alt */
export function arrastrarPiezas(ed: Editor, x: number, y: number, libre: boolean) {
  const g = ed.gesto;
  if (g?.tipo !== 'mover') {
    return;
  }

  ed.cursor = { x, y };
  const punto = puntoDelHoyo(ed, x, y, g.altura);
  if (!punto) {
    return;
  }

  const tacho = ed.raiz.querySelector('.ed-abajo')!.getBoundingClientRect();
  g.enElTacho = y > tacho.top + 6 && x > tacho.left;
  ed.raiz.classList.toggle('tira', g.enElTacho);
  const { antes, ahora } = g;
  ahora.x = r2(antes.x + punto[0] - g.x);
  ahora.v = r2(antes.v + punto[1] - g.v);
  ahora.g = antes.g;
  ahora.h = antes.h;
  g.enganche = null;
  if (libre || !engancharSiHayCerca(ed, g)) {
    ahora.x = aLaGrilla(ed, ahora.x, libre);
    ahora.v = aLaGrilla(ed, ahora.v, libre);
    if (!libre && conIman(ed) && !esCamino(ahora) && !esVista(ahora)) {
      llevarAlCentro(ed, ahora);
    }
  }

  if (ahora.t === 'adorno') {
    const piso = alturaDelPiso(ed, ahora.x, ahora.v);
    const torre = torreDebajo(ed, ahora.x, ahora.v, numeros(g.piezas));
    ahora.h = Number.isNaN(piso) ? (torre ?? antes).h : piso;
  }

  g.faltaMirar = true;
  ponerPiezas(ed, g);
  avisarSiEngancho(ed, g);
}
const conIman = (ed: Editor) => ed.facil || ed.iman;
/** Un camino solo, cerca de la punta de otro, se engancha. Devuelve si lo hizo */
function engancharSiHayCerca(ed: Editor, g: GestoMover): boolean {
  const { ahora } = g;
  const unCaminoSolo = esCamino(ahora) && g.piezas.filter(esCamino).length === 1;
  if (!unCaminoSolo || !conIman(ed)) {
    return false;
  }

  const seMueven = numeros(g.piezas);
  const otras = ed.hoyo.piezas.filter(p => !seMueven.has(p.i));
  const enganche = enganchar(ahora, otras, ed.facil ? 2.4 : 1.5);
  if (!enganche) {
    return false;
  }

  ahora.x = enganche.x;
  ahora.v = enganche.v;
  ahora.g = enganche.g;
  ahora.h = enganche.h;
  g.enganche = enganche.en;
  return true;
}
/** Un clic al engancharse. Si se pasa rápido por muchas puntas, suena una sola vez */
function avisarSiEngancho(ed: Editor, g: GestoMover) {
  const ahora = performance.now();
  if (g.enganche && !ed.pegado && ahora - ed.proximoArmado > 160) {
    sonar('pique', 0.5);
  }

  ed.pegado = !!g.enganche;
  ed.proximoArmado = ahora;
}
/** Lleva la copia que se ve a donde está el dedo */
export function ponerPiezas(ed: Editor, { antes, ahora }: GestoMover) {
  if (!ed.fantasma) {
    return;
  }

  // la copia está armada en el lugar de antes: se la gira alrededor del origen y después se la corre
  const giro = (ahora.g - antes.g) * GRADO;
  const coseno = Math.cos(giro);
  const seno = Math.sin(giro);
  const x = ahora.x - (antes.x * coseno - antes.v * seno);
  const v = ahora.v - (antes.x * seno + antes.v * coseno);
  let sube = ahora.h - antes.h;
  if (vaEnPiso(ahora) || ahora.t === 'ventilador') {
    const piso = alturaDelPiso(ed, ahora.x, ahora.v);
    sube = Number.isNaN(piso) ? pisoMasCerca(ed, ahora.x, ahora.v) : piso;
  }

  ed.fantasma.g.position.set(x, sube, -v);
  ed.fantasma.g.rotation.y = giro;
}
/** ¿Dejarlo así taparía un hoyo? Se ve en rojo antes de soltar */
export function mirarSiTapa(ed: Editor, g: GestoManija | GestoMover) {
  const empezo = performance.now();
  g.faltaMirar = false;
  if (g.tipo === 'manija') {
    g.tapaUnHoyo = tapones(ed.hoyo, foto(JSON.parse(g.antes))).length > 0;
    if (!g.tapaUnHoyo) {
      g.sinTapar = JSON.stringify(ed.hoyo.piezas);
    }
  } else {
    g.tapaUnHoyo = !g.enElTacho && taparia(ed, g);
  }

  // si en este equipo tarda, se mira más de vez en cuando
  const ahora = performance.now();
  ed.proximaRevision = ahora + (ahora - empezo) * 3;
}
/** Prueba con copias cómo quedaría el hoyo si se soltara ahora */
function taparia({ hoyo }: Editor, g: GestoMover): boolean {
  const seMueven = numeros(g.piezas);
  const movidas = g.piezas.map(hechas);
  llevarA(movidas, g);
  const quietas = hoyo.piezas.filter(p => !seMueven.has(p.i));
  const quedaria = { ...hoyo, piezas: [...quietas, ...movidas] };
  return tapones(quedaria, foto(hoyo.piezas)).some(p => seMueven.has(p.i));
}
/** Lleva las piezas juntas a donde quedó la que se agarró */
function llevarA(piezas: Pieza[], { antes, ahora }: GestoMover, sube = 0) {
  mover(piezas, antes.x, antes.v, ahora.g - antes.g, ahora.x - antes.x, ahora.v - antes.v, sube);
}

/* ---------------- soltar ---------------- */

/** cortado: el gesto se interrumpió, así que todo queda como estaba */
export function soltarPiezas(ed: Editor, g: GestoMover, cortado: boolean) {
  soltarFantasma(ed);
  ed.raiz.classList.remove('moviendo', 'tira');
  ed.pegado = false;
  if (cortado || (g.fichaNueva && g.enElTacho)) {
    armarHoyo(ed);
    return;
  }

  if (g.enElTacho) {
    quitarPiezas(
      ed,
      g.piezas.filter(p => ed.seleccion.has(p.i))
    );
    if (ed.vivo) {
      armarHoyo(ed);
    }

    return;
  }

  const cabe = ed.hacer(
    () => {
      if (g.fichaNueva) {
        ed.hoyo.piezas.push(...g.piezas);
        ed.seleccion = numeros(g.piezas);
      }

      llevarA(g.piezas, g, r2(g.ahora.h - g.antes.h));
      acomodarAlSoltar(ed, g.piezas, g.fichaNueva);
    },
    '',
    numeros(g.piezas)
  );
  armarHoyo(ed);
  if (!cabe) {
    sonar('suelta');
    return;
  }

  sonar('bloque', 0.8);
  levantarPolvo(ed, g.ahora);
  if (g.fichaNueva) {
    yaVioLaMano(ed);
  }
}
