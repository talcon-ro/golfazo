/* Pasa el mapa a la escena 3D, y a qué altura se ve cada pieza */

import * as THREE from 'three';
import type { DatosCancha, DatosHoyo } from '../canchas/tipos';
import { Campo } from '../escena/cancha/campo';
import { entornoDe } from '../fisica/entorno';
import { ponerTema } from '../interfaz/tema';
import { aDatos } from '../mapas/aDatos';
import { avisos } from '../mapas/avisos';
import { canchaDe, semillaDe, temaDeMapa } from '../mapas/cancha';
import { caras, type Cara } from '../mapas/caras';
import { aPieza, apoyoDe, con, esCamino, vaEnPiso } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { enTriangulos } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import { limitesDelHoyo } from './camara';
import type { Editor } from './editor';
import { E } from './iconos';
import { HSL } from './tipos';

/** Vuelve a buscar los avisos del hoyo. Mientras se está arrastrando algo, espera */
export function revisarHoyo(ed: Editor) {
  if (!ed.vivo || ed.gesto) {
    return;
  }

  try {
    ed.avisos = avisos(ed.hoyo);
  } catch (error) {
    console.warn(error);
    ed.avisos = [];
  }

  const boton = ed.raiz.querySelector<HTMLElement>('.ed-av')!;
  boton.hidden = !ed.avisos.length;
  boton.classList.toggle(
    'mal',
    ed.avisos.some(aviso => aviso.grave)
  );
  boton.innerHTML = `${E.alerta}<b>${ed.avisos.length}</b>`;
  boton.setAttribute(
    'aria-label',
    `${ed.avisos.length} ${ed.avisos.length > 1 ? 'cosas' : 'cosa'} para revisar`
  );
}
/** Saca la pieza transparente que se ve antes de soltar una nueva */
export function soltarFantasma(ed: Editor) {
  if (!ed.fantasma) {
    return;
  }

  ed.casa.escena.raiz.remove(ed.fantasma.grupo);
  ed.fantasma.campo.soltar();
  ed.fantasma = null;
}
/** Lo que se arrastra es una cancha en miniatura con esas piezas: se ve tal cual va a quedar */
export function armarFantasma(ed: Editor, piezas: Pieza[]) {
  soltarFantasma(ed);
  const mundo = compilar(aDatos({ ...ed.hoyo, piezas }, true), true);
  const campo = new Campo([{ mundo, origen: { x: 0, y: 0, z: 0 } }], ed.tema, 1, { solo: true });
  const grupo = new THREE.Group();
  campo.irAlHoyo(0);
  grupo.add(campo.raiz);
  ed.casa.escena.raiz.add(grupo);
  ed.casa.escena.campo.irAlHoyo(0);
  ed.fantasma = { campo, grupo };
}
/* ---------------- escena ---------------- */
/** Arma el hoyo en 3D. sin: piezas que se están arrastrando y se dibujan aparte */
export function armarHoyo(ed: Editor, sin?: Set<number>) {
  const { escena } = ed.casa;
  escena.cam.correr(0);
  ponerColores(ed);
  if (ed.previa) {
    armarVistaPrevia(ed);
    return;
  }

  const piezas = sin ? ed.hoyo.piezas.filter(pieza => !sin.has(pieza.i)) : ed.hoyo.piezas;
  const datos = aDatos({ ...ed.hoyo, piezas }, true);
  ed.mundo = compilar(datos, true);
  escena.cargar({
    mundos: [ed.mundo],
    hoyo: 0,
    cancha: canchaDeUnHoyo(ed, datos),
    clave: 'ed' + ++ed.vecesArmado,
    semilla: 1,
    solo: true
  });
  ponerEntorno(ed);
  ed.nivel = limitesDelHoyo(ed).y;
  ponerGrilla(ed);
  guardarPisos(ed, piezas);
  // los avisos esperan a que se termine de cambiar
  clearTimeout(ed.esperaAvisos);
  ed.esperaAvisos = window.setTimeout(() => revisarHoyo(ed), 220);
}
/** Los colores del mapa pasan también a los botones. Es lento: solo si cambiaron */
function ponerColores(ed: Editor) {
  const antes = JSON.stringify(ed.tema);
  ed.tema = temaDeMapa(ed.mapa.amb);
  if (JSON.stringify(ed.tema) !== antes || !ed.vecesArmado) {
    ponerTema(ed.tema, false);
  }
}
/** El mapa entero como se va a ver al jugar, con público y torres de fondo */
function armarVistaPrevia(ed: Editor) {
  const { escena } = ed.casa;
  const esPantallaAncha = innerWidth >= 700;
  if (esPantallaAncha) {
    // el panel queda a un costado: la cancha se corre para el otro
    escena.cam.correr(-0.15);
  }

  const elegida = { i: 0, m: ed.mapa };
  const cancha = canchaDe(elegida);
  escena.cargar({
    mundos: cancha.hoyos.map(datos => compilar(datos, true)),
    hoyo: ed.iHoyo,
    cancha,
    clave: 'previa' + ++ed.vecesArmado,
    semilla: semillaDe(elegida)
  });
  ed.mundo = escena.mundo;
  ponerEntorno(ed);
  ed.piso.visible = false;
}
/** Una cancha con el hoyo que se está editando y nada más */
function canchaDeUnHoyo(ed: Editor, datos: DatosHoyo): DatosCancha {
  const { torres, gente, bicho, musica, hora, cada } = ed.mapa.amb;
  return {
    id: 'editor',
    nombre: '',
    lema: '',
    hoyos: [datos],
    tema: ed.tema,
    clima: { torres, gente, bicho, musica, hora, cada, sucesos: [] }
  };
}
/** Ventiladores, bloques móviles y aspas siguen desde donde estaban */
function ponerEntorno(ed: Editor) {
  ed.entorno = entornoDe(ed.mundo, ed.entorno.t);
  ed.casa.escena.poderes.actualizar(ed.entorno, 3);
}
/** La grilla del fondo se ve oscura contra un cielo claro y clara contra uno oscuro */
function ponerGrilla(ed: Editor) {
  ed.piso.visible = ed.grilla;
  const { value: color } = (ed.piso.material as THREE.ShaderMaterial).uniforms.c;
  color.set(ed.casa.escena.tema.cielo[1]).getHSL(HSL);
  color.set(HSL.l > 0.45 ? '#1d1538' : '#ffffff');
}
/** Guarda los triángulos del piso de cada camino, para saber qué pieza hay debajo del dedo */
function guardarPisos(ed: Editor, piezas: Pieza[]) {
  ed.pisoDeCadaPieza.clear();
  for (const pieza of piezas.filter(esCamino)) {
    ed.pisoDeCadaPieza.set(pieza.i, caras(pieza).flatMap(triangulosDe));
  }
}
const triangulosDe = (cara: Cara) =>
  enTriangulos(cara.puntos.map(([x, v], i) => ({ x, y: cara.alturas[i], z: -v })));

/* ---------------- alturas ---------------- */
/** Altura del piso en (x, v). NaN donde no hay */
export function alturaDelPiso(ed: Editor, x: number, v: number) {
  return suelo(ed.mundo, x, -v);
}
/** A qué altura se ve una pieza */
export function altoDePieza(ed: Editor, pieza: Pieza): number {
  if (esCamino(pieza)) {
    return pieza.h + (con(pieza).su || 0) / 2;
  }

  if (pieza.t === 'torre' || pieza.t === 'gente' || pieza.t === 'viento') {
    return pieza.t === 'viento' ? ed.mundo.salida.y + 2 : pieza.h;
  }

  const y = alturaDelPiso(ed, ...apoyoDe(pieza));
  if (!Number.isNaN(y)) {
    return y;
  }

  if (vaEnPiso(pieza)) {
    return pisoMasCerca(ed, pieza.x, pieza.v);
  }

  if (pieza.t === 'ventilador') {
    return (
      ed.mundo.ventiladores.find(
        ventilador => Math.hypot(ventilador.x - pieza.x, -ventilador.z - pieza.v) < 0.01
      )?.y ?? 0
    );
  }

  return pieza.h;
}
/** Altura del camino que está más cerca, para lo que quedó en el aire */
export function pisoMasCerca(ed: Editor, x: number, v: number) {
  let altura = 0;
  let menor = Infinity;
  for (const puntas of ed.pisoDeCadaPieza.values()) {
    for (let i = 0; i < puntas.length; i += 3) {
      const distancia = Math.hypot(puntas[i] - x, -puntas[i + 2] - v);
      if (distancia < menor) {
        menor = distancia;
        altura = puntas[i + 1];
      }
    }
  }

  return altura;
}
/** La torre más alta que hay en (x, v), sin contar las de `salvo` */
export function torreDebajo(ed: Editor, x: number, v: number, salvo?: Set<number>): Pieza | null {
  let masAlta: Pieza | null = null;
  for (const pieza of ed.hoyo.piezas) {
    if (pieza.t !== 'torre' || salvo?.has(pieza.i)) {
      continue;
    }

    const { an: ancho, la: largo } = con(pieza);
    const [alCostado, adelante] = aPieza(pieza, x, v);
    const estaAdentro = Math.abs(alCostado) <= ancho / 2 && Math.abs(adelante) <= largo / 2;
    if (estaAdentro && (!masAlta || pieza.h > masAlta.h)) {
      masAlta = pieza;
    }
  }

  return masAlta;
}
