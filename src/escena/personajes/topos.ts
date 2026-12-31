/* Topos con casco que se asoman de su hoyo, espían y se esconden */
import * as THREE from 'three';
import { giro } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { GESTO, ponerCara } from './cara';
import type { Sorteo } from './nacer';
import type { Animo, Cuadro } from './tipos';
import type { Tropa } from './tropa';

const { sin, min } = Math;
const COLORES = ['#7a5ba6', '#8a6a5a', '#5f6b9a'];
/** Cuánto asoma cuando espía */
const A_MEDIAS = 0.42;

/** Un topo y su hoyo */
export interface Topo {
  lugar: V3;
  tamano: number;
  giro: number;
  fase: number;
  /** cuánto asoma ahora y cuánto quiere asomar, de 0 a 1 */
  asoma: number;
  meta: number;
  /** segundos hasta cambiar de idea */
  falta: number;
  /** segundos que le quedan de festejo */
  grita: number;
  color: string;
}

const MUNDO = new THREE.Matrix4();
const hoyo = new THREE.Matrix4();
const cuerpo = new THREE.Matrix4();

/** Empieza escondido */
export const nuevoTopo = (lugar: V3, tamano: number, sorteo: Sorteo): Topo => ({
  lugar,
  tamano,
  giro: 0,
  fase: sorteo.azar() * 9,
  asoma: 0,
  meta: 0,
  falta: 1 + sorteo.azar() * 5,
  grita: 0,
  color: sorteo.uno(COLORES)
});

/** Se asoma por lo que pasó en el juego: con un lamento, hasta la mitad */
export function reaccionarTopo(topo: Topo, animo: Animo, dura: number) {
  topo.meta = animo === 'lamento' ? A_MEDIAS : 1;
  topo.falta = dura + Math.random();
  topo.grita = animo === 'lamento' ? 0 : dura;
}

/** Escondido → espía → sale del todo (o se arrepiente) → se esconde */
function cambiarDeIdea(topo: Topo) {
  const seAnima = Math.random() < 0.75;
  if (topo.meta > 0.5) {
    topo.meta = 0;
  } else if (topo.meta > 0) {
    topo.meta = seAnima ? 1 : 0;
  } else {
    topo.meta = A_MEDIAS;
  }

  if (topo.meta === 0) {
    topo.falta = 1.5 + Math.random() * 4;
  } else if (topo.meta < 1) {
    topo.falta = 0.8 + Math.random() * 1.4;
  } else {
    topo.falta = 3 + Math.random() * 4;
  }
}

/** Un cuadro de un topo: decide si sale o entra, y se mueve */
export function actualizarTopo(topo: Topo, tropa: Tropa, { dt, reloj, foco }: Cuadro) {
  topo.falta -= dt;
  if (topo.falta < 0) {
    cambiarDeIdea(topo);
  }

  const { lugar, tamano } = topo;
  const t = reloj + topo.fase;
  topo.grita = Math.max(0, topo.grita - dt);
  topo.asoma += (topo.meta - topo.asoma) * min(1, dt * 9);
  const haciaElFoco = Math.atan2(foco.x - lugar.x, foco.z - lugar.z) + sin(t * 0.6) * 0.5;
  topo.giro = giro(topo.giro, haciaElFoco, min(1, dt * 2.5));

  tropa.ubicar(hoyo, MUNDO, { ...lugar, ry: topo.fase, tamano });
  tropa.poner('hoyito', hoyo);

  const festeja = topo.grita > 0 ? 1 : 0;
  const hundido = (1 - topo.asoma) * 1.02 * tamano;
  tropa.ubicar(cuerpo, MUNDO, {
    x: lugar.x,
    y: lugar.y - hundido - 0.14 * tamano + Math.abs(sin(t * 8)) * 0.16 * tamano * festeja,
    z: lugar.z,
    ry: topo.giro,
    rz: sin(t * 1.4) * 0.05,
    tamano
  });
  tropa.poner('topo', cuerpo, {}, topo.color);
  tropa.poner('topoDet', cuerpo);
  tropa.poner('casco', cuerpo, { y: 0.665, z: -0.01, rx: -0.12 + sin(t * 1.1) * 0.03 });
  for (const lado of [1, -1]) {
    tropa.poner('topoMano', cuerpo, {
      x: lado * 0.27,
      y: 0.42,
      z: 0.08,
      rx: festeja ? 0 : -0.75,
      rz: lado * (festeja ? 2.6 + sin(t * 14 + lado) * 0.3 : 0.35)
    });
  }

  ponerCara(
    tropa,
    cuerpo,
    {
      ojos: 2,
      separacion: 0.105,
      y: 0.635,
      z: 0.238,
      giro: 0.3,
      tamano: 0.74,
      colorParpado: topo.color,
      boca: { y: 0.43, z: 0.345, tamano: 0.7 }
    },
    {
      ...GESTO,
      parpado: sin(t * 1.9) > 0.985 ? 1 : 0,
      boca: festeja ? 'bRie' : null,
      miraX: sin(t * 0.9),
      cejas: festeja
    }
  );
}
