/* Arrastrar piezas de un lugar a otro: agarrarlas, llevarlas y soltarlas.
   Mientras se arrastran, el hoyo no cambia: lo que se ve moverse es una copia (el fantasma). Recién al soltar
   se mueven las piezas de verdad. Así se puede cortar a la mitad sin que quede nada a medio hacer. */

import { GRADO } from '../comun/numeros';
import { encima } from '../mapas/altura';
import { enganchar } from '../mapas/enganche';
import { mover } from '../mapas/mover';
import { pegarAlBorde } from '../mapas/alBorde';
import { esCamino, esVista, vaDeADos, vaEnPiso } from '../mapas/piezas';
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

const numeros = (piezas: Pieza[]) => new Set(piezas.map(pieza => pieza.i));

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
  if (vaDeADos(pieza)) {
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
  const gesto = ed.gesto;
  if (gesto?.tipo !== 'mover') {
    return;
  }

  ed.cursor = { x, y };
  const punto = puntoDelHoyo(ed, x, y, gesto.altura);
  if (!punto) {
    return;
  }

  const tacho = ed.raiz.querySelector('.ed-abajo')!.getBoundingClientRect();
  gesto.enElTacho = y > tacho.top + 6 && x > tacho.left;
  ed.raiz.classList.toggle('tira', gesto.enElTacho);
  const { antes, ahora } = gesto;
  ahora.x = r2(antes.x + punto[0] - gesto.x);
  ahora.v = r2(antes.v + punto[1] - gesto.v);
  ahora.g = antes.g;
  ahora.h = antes.h;
  gesto.enganche = null;
  if (libre || !(pegarPasoAlBorde(ed, gesto) || engancharSiHayCerca(ed, gesto))) {
    ahora.x = aLaGrilla(ed, ahora.x, libre);
    ahora.v = aLaGrilla(ed, ahora.v, libre);
    if (!libre && conIman(ed) && !esCamino(ahora) && !esVista(ahora)) {
      llevarAlCentro(ed, ahora);
    }
  }

  if (ahora.t === 'adorno') {
    const piso = alturaDelPiso(ed, ahora.x, ahora.v);
    const torre = torreDebajo(ed, ahora.x, ahora.v, numeros(gesto.piezas));
    ahora.h = Number.isNaN(piso) ? (torre ?? antes).h : piso;
  }

  gesto.faltaMirar = true;
  ponerPiezas(ed, gesto);
  avisarSiEngancho(ed, gesto);
}
const conIman = (ed: Editor) => ed.facil || ed.iman;
/** Un borde portal salta al borde de camino que tenga a mano. Devuelve si lo hizo */
function pegarPasoAlBorde(ed: Editor, gesto: GestoMover): boolean {
  const { ahora } = gesto;
  const vaSolo = ahora.t === 'paso' && gesto.piezas.length === 1;
  if (!vaSolo || !pegarAlBorde(ahora, ed.hoyo.piezas, 3)) {
    return false;
  }

  gesto.enganche = [ahora.x, ahora.v];
  return true;
}
/** Un camino solo, cerca de la punta de otro, se engancha. Devuelve si lo hizo */
function engancharSiHayCerca(ed: Editor, gesto: GestoMover): boolean {
  const { ahora } = gesto;
  const unCaminoSolo = esCamino(ahora) && gesto.piezas.filter(esCamino).length === 1;
  if (!unCaminoSolo || !conIman(ed)) {
    return false;
  }

  const seMueven = numeros(gesto.piezas);
  const otras = ed.hoyo.piezas.filter(pieza => !seMueven.has(pieza.i));
  const enganche = enganchar(ahora, otras, ed.facil ? 2.4 : 1.5);
  if (!enganche) {
    return false;
  }

  ahora.x = enganche.x;
  ahora.v = enganche.v;
  ahora.g = enganche.g;
  ahora.h = enganche.h;
  gesto.enganche = enganche.en;
  return true;
}
/** Un clic al engancharse. Si se pasa rápido por muchas puntas, suena una sola vez */
function avisarSiEngancho(ed: Editor, gesto: GestoMover) {
  const ahora = performance.now();
  if (gesto.enganche && !ed.pegado && ahora - ed.proximoArmado > 160) {
    sonar('pique', 0.5);
  }

  ed.pegado = !!gesto.enganche;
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

  ed.fantasma.grupo.position.set(x, sube, -v);
  ed.fantasma.grupo.rotation.y = giro;
}
/** ¿Dejarlo así taparía un hoyo? Se ve en rojo antes de soltar */
export function mirarSiTapa(ed: Editor, gesto: GestoManija | GestoMover) {
  const empezo = performance.now();
  gesto.faltaMirar = false;
  if (gesto.tipo === 'manija') {
    gesto.tapaUnHoyo = tapones(ed.hoyo, foto(JSON.parse(gesto.antes))).length > 0;
    if (!gesto.tapaUnHoyo) {
      gesto.sinTapar = JSON.stringify(ed.hoyo.piezas);
    }
  } else {
    gesto.tapaUnHoyo = !gesto.enElTacho && taparia(ed, gesto);
  }

  // si en este equipo tarda, se mira más de vez en cuando
  const ahora = performance.now();
  ed.proximaRevision = ahora + (ahora - empezo) * 3;
}
/** Prueba con copias cómo quedaría el hoyo si se soltara ahora */
function taparia({ hoyo }: Editor, gesto: GestoMover): boolean {
  const seMueven = numeros(gesto.piezas);
  const movidas = gesto.piezas.map(hechas);
  llevarA(movidas, gesto);
  const quietas = hoyo.piezas.filter(pieza => !seMueven.has(pieza.i));
  const quedaria = { ...hoyo, piezas: [...quietas, ...movidas] };
  return tapones(quedaria, foto(hoyo.piezas)).some(pieza => seMueven.has(pieza.i));
}
/** Lleva las piezas juntas a donde quedó la que se agarró */
function llevarA(piezas: Pieza[], { antes, ahora }: GestoMover, sube = 0) {
  mover(piezas, antes.x, antes.v, ahora.g - antes.g, ahora.x - antes.x, ahora.v - antes.v, sube);
}

/* ---------------- soltar ---------------- */

/** cortado: el gesto se interrumpió, así que todo queda como estaba */
export function soltarPiezas(ed: Editor, gesto: GestoMover, cortado: boolean) {
  soltarFantasma(ed);
  ed.raiz.classList.remove('moviendo', 'tira');
  ed.pegado = false;
  if (cortado || (gesto.fichaNueva && gesto.enElTacho)) {
    armarHoyo(ed);
    return;
  }

  if (gesto.enElTacho) {
    quitarPiezas(
      ed,
      gesto.piezas.filter(pieza => ed.seleccion.has(pieza.i))
    );
    if (ed.vivo) {
      armarHoyo(ed);
    }

    return;
  }

  const cabe = ed.hacer(
    () => {
      if (gesto.fichaNueva) {
        ed.hoyo.piezas.push(...gesto.piezas);
        ed.seleccion = numeros(gesto.piezas);
      }

      llevarA(gesto.piezas, gesto, r2(gesto.ahora.h - gesto.antes.h));
      acomodarAlSoltar(ed, gesto.piezas, gesto.fichaNueva);
    },
    '',
    numeros(gesto.piezas)
  );
  armarHoyo(ed);
  if (!cabe) {
    sonar('suelta');
    return;
  }

  sonar('bloque', 0.8);
  levantarPolvo(ed, gesto.ahora);
  if (gesto.fichaNueva) {
    yaVioLaMano(ed);
  }
}
