/* La cámara del creador: moverla, acercarla, girarla y encuadrar el hoyo */

import { GRADO, clamp } from '../comun/numeros';
import { SIN_PARTIDA } from '../escena/escena';
import type * as THREE from 'three';
import { caras } from '../mapas/caras';
import { esCamino, esVista } from '../mapas/piezas';
import { tocarMusica } from '../sonido/musica/musica';
import { altoDePieza, armarHoyo } from './armar';
import { mirarSiTapa } from './arrastrar';
import { dibujarAyudas } from './dibujos/ayudas';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';
import { CERO } from './tipos';

/** Dónde empieza y termina el hoyo en la cancha, y a qué altura está en promedio */
export function limitesDelHoyo(ed: Editor) {
  const puntos: number[][] = [];
  const alturas: number[] = [];
  for (const pieza of ed.hoyo.piezas) {
    const conCaras = esCamino(pieza) || esVista(pieza);
    puntos.push(...(conCaras ? caras(pieza).flatMap(cara => cara.puntos) : [[pieza.x, pieza.v]]));
    if (esCamino(pieza)) {
      alturas.push(...caras(pieza).map(cara => cara.alturas[0]));
    }
  }

  if (!puntos.length) {
    return { x0: -8, x1: 8, v0: -8, v1: 8, y: 0 };
  }

  const xs = puntos.map(([x]) => x);
  const vs = puntos.map(([, v]) => v);
  const suma = alturas.reduce((total, altura) => total + altura, 0);
  return {
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    v0: Math.min(...vs),
    v1: Math.max(...vs),
    y: alturas.length ? suma / alturas.length : 0
  };
}

/* ---- Encuadrar: que el hoyo entre justo en el lugar que dejan libre los botones ---- */

/** Los puntos [x, y, z] del mundo que tienen que verse */
function loQueTieneQueVerse(ed: Editor) {
  const puntos: number[][] = [];
  for (const pieza of ed.hoyo.piezas) {
    if (esCamino(pieza)) {
      for (const { puntos: contorno, alturas } of caras(pieza)) {
        puntos.push(...contorno.map(([x, v], i) => [x, alturas[i] + 0.4, -v]));
      }
    } else if (!esVista(pieza)) {
      const banderin = pieza.t === 'hoyo' ? 2.8 : 0;
      puntos.push([pieza.x, altoDePieza(ed, pieza) + banderin, -pieza.v]);
    }
  }

  return puntos.length
    ? puntos
    : [
        [-8, 0, -8],
        [8, 0, 8]
      ];
}

/** El rectángulo de la pantalla que no tapa ningún panel. Se mide en medias pantallas de alto, desde el centro */
function lugarLibre(ed: Editor) {
  const medidas = (selector: string) => ed.raiz.querySelector(selector)!.getBoundingClientRect();
  const pantallaAncha = innerWidth > 700;
  const margen = innerWidth < 700 ? 8 : 16;
  const panelDerecho = ed.hojaAbierta && pantallaAncha ? '.ed-hoja' : '.ed-lado.de';
  const izquierda = medidas('.ed-lado.iz').right + margen;
  const derecha = Math.max(izquierda + 80, medidas(panelDerecho).left - margen);
  const arriba = medidas('.ed-arriba').bottom + 14;
  const abajo = Math.max(arriba + 60, medidas('.ed-abajo').top - (innerHeight < 481 ? 14 : 34));
  const aire = 0.94;
  return {
    centroX: (izquierda + derecha - innerWidth) / innerHeight,
    centroY: (innerHeight - arriba - abajo) / innerHeight,
    ancho: ((derecha - izquierda) / innerHeight) * 2 * aire,
    alto: ((abajo - arriba) / innerHeight) * 2 * aire
  };
}

/** ya: salta a la vista nueva, sin el viaje */
export function encuadrar(ed: Editor, ya = false) {
  const puntos = loQueTieneQueVerse(ed);
  const libre = lugarLibre(ed);
  const camara = ed.camaraDeseada;
  camara.yaw = Math.PI / 2;
  const apertura = Math.tan((camara.fov * GRADO) / 2);
  const seno = Math.sin(camara.pitch);
  const coseno = Math.cos(camara.pitch);
  const masCerca = (9 * 0.62) / apertura;
  const masLejos = (240 * 0.49) / apertura;

  // prueba una vista, mira cuánto le falta o le sobra y la corrige: con 40 vueltas ya no se mueve
  let [x, y, z] = [0, 0, 0];
  let distancia = 20;
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    const enPantallaX: number[] = [];
    const enPantallaY: number[] = [];
    for (const punto of puntos) {
      const dx = punto[0] - x;
      const dy = punto[1] - y;
      const dz = punto[2] - z;
      const alFondo = Math.max(0.1, distancia - dy * seno - dz * coseno) * apertura;
      enPantallaX.push(dx / alFondo);
      enPantallaY.push((dy * coseno - dz * seno) / alFondo);
    }

    const [x0, x1] = [Math.min(...enPantallaX), Math.max(...enPantallaX)];
    const [y0, y1] = [Math.min(...enPantallaY), Math.max(...enPantallaY)];
    const aLaDerecha = ((x0 + x1) / 2 - libre.centroX) * distancia * apertura;
    const haciaArriba = ((y0 + y1) / 2 - libre.centroY) * distancia * apertura;
    x += aLaDerecha;
    y += coseno * haciaArriba;
    z -= seno * haciaArriba;
    const sobra = Math.max((x1 - x0) / libre.ancho, (y1 - y0) / libre.alto);
    distancia = clamp(distancia * clamp(sobra, 0.5, 2), masCerca, masLejos);
  }

  Object.assign(camara, { x, y, z, dist: distancia });
  if (ya) {
    ed.cam = { ...camara };
  }
}

/* ---- Mover la vista ---- */

/** Pasa de la vista en 3D al plano visto de arriba, y al revés, sin que el hoyo cambie de tamaño */
export function cambiarVista(ed: Editor, arriba = !ed.arriba) {
  const camara = ed.camaraDeseada;
  const mitadDelAlto = Math.tan((camara.fov * GRADO) / 2) * camara.dist;
  camara.pitch = arriba ? 1.5698 : 0.98;
  camara.fov = arriba ? 24 : 52;
  camara.dist = (mitadDelAlto / Math.tan((camara.fov * GRADO) / 2)) * (arriba ? 1 : 1.05);
  ponerAlDia(ed);
}

/** Punto (x, v) del hoyo que está debajo de un punto de la pantalla, a cierta altura. null: apunta al cielo */
export function puntoDelHoyo(ed: Editor, x: number, y: number, altura = 0): [number, number] | null {
  const { o: origen, d: direccion } = ed.casa.escena.rayo(x, y);
  const lejos = (altura - origen.y) / direccion.y;
  return lejos > 0 && lejos < 900
    ? [origen.x + direccion.x * lejos, -(origen.z + direccion.z * lejos)]
    : null;
}

/** Arrastra la vista: el punto que estaba bajo el dedo sigue bajo el dedo */
export function correrVista(ed: Editor, x0: number, y0: number, x1: number, y1: number) {
  const desde = puntoDelHoyo(ed, x0, y0, ed.nivel);
  const hasta = puntoDelHoyo(ed, x1, y1, ed.nivel);
  if (!desde || !hasta) {
    return;
  }

  const dx = clamp(desde[0] - hasta[0], -30, 30);
  const dv = clamp(desde[1] - hasta[1], -30, 30);
  for (const camara of [ed.cam, ed.camaraDeseada]) {
    camara.x += dx;
    camara.z -= dv;
  }

  ed.casa.escena.cam.actualizar(0, CERO, false);
}

/** Acerca (cuanto < 1) o aleja (cuanto > 1) hacia un punto de la pantalla, que queda en su lugar */
export function acercarVista(ed: Editor, cuanto: number, x = innerWidth / 2, y = innerHeight / 2) {
  const camara = ed.camaraDeseada;
  const distancia = clamp(camara.dist * cuanto, 5, ed.arriba ? 460 : 240);
  const punto = puntoDelHoyo(ed, x, y, ed.nivel);
  const cambio = distancia / camara.dist;
  if (punto) {
    camara.x += (punto[0] - camara.x) * (1 - cambio);
    camara.z += (-punto[1] - camara.z) * (1 - cambio);
  }

  camara.dist = distancia;
}

/** Gira la cámara lo que se movió el dedo, en píxeles */
export function girarVista(ed: Editor, dx: number, dy: number) {
  const camara = ed.camaraDeseada;
  camara.yaw -= dx * 0.0062;
  // en el plano visto de arriba solo gira, salvo que se arrastre hacia arriba: ahí vuelve al 3D
  if (!ed.arriba || dy < -3) {
    if (ed.arriba) {
      cambiarVista(ed, false);
    }

    camara.pitch = clamp(camara.pitch + dy * 0.005, 0.25, 1.45);
  }
}

/** Si algo quedó fuera de la vista, la cámara lo busca */
export function mirarLugar(ed: Editor, x: number, v: number, y = 0) {
  const lugar = enPantalla(ed, x, v, y);
  const margenX = innerWidth * 0.16;
  const margenY = innerHeight * 0.22;
  const seVe =
    lugar.z <= 1 &&
    lugar.x >= margenX &&
    lugar.x <= innerWidth - margenX &&
    lugar.y >= margenY &&
    lugar.y <= innerHeight - margenY * 1.25;
  if (!seVe) {
    ed.camaraDeseada.x += (x - ed.camaraDeseada.x) * 0.7;
    ed.camaraDeseada.z += (-v - ed.camaraDeseada.z) * 0.7;
  }
}

/** Dónde se ve en la pantalla un punto del hoyo */
export function enPantalla(ed: Editor, x: number, v: number, y: number) {
  return ed.casa.escena.aPantalla({ x, y, z: -v });
}

/* ---- Cada cuadro ---- */

/** Lo que hace el creador en cada cuadro: mover la cámara de a poco y hacer lo que quedó pendiente */
export function cuadroDelEditor(ed: Editor, dt: number) {
  const { escena } = ed.casa;
  seguirLaCamara(ed, dt);
  escena.cam.libre = ed.previa ? camaraDeLaPrevia(ed, dt) : ed.cam;
  moverCuadricula(ed);

  ed.latido += dt;
  ed.entorno.t += dt;
  escena.poderes.actualizar(ed.entorno, dt);
  if (ed.fantasma) {
    ed.fantasma.campo.actualizar(dt, escena.reloj, {
      ...SIN_PARTIDA,
      tiempo: ed.entorno.t,
      camara: escena.cam.lente.position
    });
  }

  escena.dibujar(dt, { ...SIN_PARTIDA, tiempo: ed.entorno.t });
  dibujarAyudas(ed);
  tocarMusica();
  hacerLoPendiente(ed);
}

/** La cámara va hacia la deseada de a poco: rápido al principio y frenando al llegar */
function seguirLaCamara({ cam: camara, camaraDeseada: deseada }: Editor, dt: number) {
  const avance = 1 - Math.exp(-dt * 12);
  for (const cual of ['x', 'y', 'z', 'yaw', 'pitch', 'fov'] as const) {
    camara[cual] += (deseada[cual] - camara[cual]) * avance;
  }

  // la distancia se mezcla con logaritmos: así acercarse y alejarse se sienten igual de rápido
  const cerca = Math.log(camara.dist);
  camara.dist = Math.exp(cerca + (Math.log(deseada.dist) - cerca) * avance);
}

/** Vista previa del mapa entero: la cámara da vueltas alrededor, salvo mientras se la mueve con la mano */
function camaraDeLaPrevia(ed: Editor, dt: number) {
  if (ed.gesto?.tipo !== 'camara') {
    ed.giro += dt * 0.07;
  }

  const { campo } = ed.casa.escena;
  const origen = campo.origenDe(campo.actual);
  const parada = innerWidth < innerHeight;
  const distancia = Math.max(24, campo.radio * (parada ? 3.3 : 2.1));
  // en una pantalla angosta el panel tapa la mitad de abajo
  const baja = innerWidth < 700 ? distancia * 0.3 : 0;
  return {
    x: campo.centro.x - origen.x,
    y: -origen.y - baja,
    z: campo.centro.z - origen.z,
    yaw: ed.giro,
    pitch: 0.62,
    dist: distancia,
    fov: 52
  };
}

/** La cuadrícula del piso sigue a la cámara, y llega más lejos cuanto más se aleja */
function moverCuadricula({ piso, nivel, cam: camara }: Editor) {
  piso.position.set(camara.x, nivel - 0.03, camara.z);
  const { uniforms } = piso.material as THREE.ShaderMaterial;
  uniforms.o.value.set(camara.x, camara.z);
  uniforms.R.value = 14 + Math.tan((camara.fov * GRADO) / 2) * camara.dist * 1.5;
}

/** Lo que un arrastre deja para después, porque hacerlo en cada movimiento lo trabaría */
function hacerLoPendiente(ed: Editor) {
  const { gesto } = ed;
  const ahora = performance.now();
  if (ed.armadoPendiente && ahora > ed.armadoPendiente) {
    ed.armadoPendiente = 0;
    armarHoyo(ed);
  }

  const arrastra = gesto?.tipo === 'mover' || gesto?.tipo === 'manija';
  if (arrastra && gesto.faltaMirar && ahora > ed.proximaRevision) {
    mirarSiTapa(ed, gesto);
  }
}
