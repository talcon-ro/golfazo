/* Copas que suman golpes: un aro de color y, adelante, su cartel pintado en el piso. Todo en una sola malla; la textura tiene un cuadro por puntaje */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { MEDIDAS } from '../../configuracion/medidas';
import { enCaja } from '../../mundo/geometria';
import { suelo } from '../../mundo/suelo';
import type { Copa, Mundo } from '../../mundo/tipos';
import { copasDe } from './piso';
import type { Lugar } from './repartir';

/** Verde para el +0, naranja para el +1 y rojo desde el +2 */
const COLORES = ['#439961', '#d78f4c', '#be5e56'];
const ANCHO_ARO = 0.11;
const RADIO_ARO = MEDIDAS.RADIO_HOYO + 0.05;
/** Del centro de la copa al centro del cartel */
const AL_CARTEL = RADIO_ARO + ANCHO_ARO + 0.4;
/* La textura: 5 cuadros por fila, dos filas */
const CUADRO = { ancho: 192, alto: 128, porFila: 5, filas: 2 };

type Direccion = [x: number, z: number];

/** Va juntando los triángulos de todos los carteles */
class Pintura {
  puntos: number[] = [];
  uv: number[] = [];
  indices: number[] = [];

  /** El número del próximo punto */
  get base() {
    return this.puntos.length / 3;
  }

  /** De quién es lo que se pinta: su copa, su hoyo y dónde está */
  constructor(
    public copa: Copa,
    public mundo: Mundo,
    public origen: V3
  ) {}

  /** u y v dentro del cuadro de su puntaje. Sin altura, se apoya en el piso */
  punto(x: number, z: number, u: number, v: number, y = this.altura(x, z)) {
    const { porFila, filas } = CUADRO;
    const n = Math.min(9, this.copa.suma);
    this.puntos.push(x + this.origen.x, y + this.origen.y, z + this.origen.z);
    this.uv.push(((n % porFila) + u) / porFila, 1 - (Math.floor(n / porFila) + 1 - v) / filas);
  }

  private altura(x: number, z: number) {
    const y = suelo(this.mundo, x, z);
    return (Math.abs(y - this.copa.y) < 1.5 ? y : this.copa.y) + 0.014;
  }
}

function pintarAro(p: Pintura) {
  const { x, y, z } = p.copa;
  const base = p.base;
  const vueltas = 40;
  for (let i = 0; i <= vueltas; i++) {
    const c = Math.cos((i / vueltas) * TAU);
    const s = Math.sin((i / vueltas) * TAU);
    p.punto(x + c * RADIO_ARO, z + s * RADIO_ARO, 0.5, 0.07, y + 0.014);
    p.punto(x + c * (RADIO_ARO + ANCHO_ARO), z + s * (RADIO_ARO + ANCHO_ARO), 0.5, 0.07);
    if (i) {
      const b = base + i * 2;
      p.indices.push(b - 2, b, b - 1, b, b + 1, b - 1);
    }
  }
}

/** ¿Entra el cartel de ese lado de la copa? Tiene que haber piso parejo y ningún obstáculo */
function entraCartel({ copa, mundo }: Pintura, [c, s]: Direccion) {
  return [-0.42, 0, 0.42].every(costado =>
    [-0.28, 0.28].every(lejos => {
      const x = copa.x + c * (AL_CARTEL + lejos) - s * costado;
      const z = copa.z + s * (AL_CARTEL + lejos) + c * costado;
      return (
        Math.abs(suelo(mundo, x, z) - copa.y) < 0.6 &&
        !mundo.cajas.some(caja => {
          const [u, v] = enCaja(caja, x, z);
          return Math.abs(u) < caja.ancho / 2 && Math.abs(v) < caja.largo / 2;
        })
      );
    })
  );
}

/** El cartel va del lado de la salida, donde haya piso libre. De las ocho direcciones se prefieren las cuatro derechas */
function ladoDelCartel(p: Pintura): Direccion | null {
  const dx = p.mundo.salida.x - p.copa.x;
  const dz = p.mundo.salida.z - p.copa.z;
  const distancia = Math.hypot(dx, dz) || 1;
  let mejor: Direccion | null = null;
  let puntaje = -Infinity;
  for (let i = 0; i < 8; i++) {
    const lado: Direccion = [Math.cos((i * TAU) / 8), Math.sin((i * TAU) / 8)];
    const haciaSalida = (lado[0] * dx + lado[1] * dz) / distancia - (i % 2 ? 0.2 : 0);
    if (haciaSalida > puntaje && entraCartel(p, lado)) {
      puntaje = haciaSalida;
      mejor = lado;
    }
  }

  return mejor;
}

function pintarCartel(p: Pintura, [c, s]: Direccion) {
  const base = p.base;
  const partes = 4;
  for (let i = 0; i <= partes; i++) {
    const lejos = AL_CARTEL + 0.3 - i * 0.15;
    for (const costado of [-0.45, 0.45]) {
      p.punto(
        p.copa.x + c * lejos + s * costado,
        p.copa.z + s * lejos - c * costado,
        costado > 0 ? 1 : 0,
        i / partes
      );
    }

    if (i) {
      const b = base + i * 2;
      p.indices.push(b - 2, b - 1, b, b - 1, b + 1, b);
    }
  }
}

/** Un cuadro de color por puntaje, del +0 al +9 */
function textura() {
  const { ancho, alto, porFila, filas } = CUADRO;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho * porFila;
  lienzo.height = alto * filas;
  const pincel = lienzo.getContext('2d')!;
  pincel.font = '900 84px Bungee, Rubik, sans-serif';
  pincel.textAlign = 'center';
  pincel.textBaseline = 'middle';
  for (let n = 0; n < porFila * filas; n++) {
    const izquierda = (n % porFila) * ancho;
    const arriba = Math.floor(n / porFila) * alto;
    pincel.fillStyle = COLORES[Math.min(2, n)];
    pincel.fillRect(izquierda, arriba, ancho, alto);
    pincel.fillStyle = '#ffffff';
    pincel.fillText(`+${n}`, izquierda + ancho / 2, arriba + alto / 2 + 5);
  }

  const t = new THREE.CanvasTexture(lienzo);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function ponerPuntajes(lugares: Lugar[], padre: THREE.Group) {
  const pinturas = lugares
    .filter(({ mundo }) => copasDe(mundo).length && mundo.hoyos.some(copa => copa.suma))
    .flatMap(({ mundo, origen }) => mundo.hoyos.map(copa => new Pintura(copa, mundo, origen)));
  if (!pinturas.length) {
    return;
  }

  const puntos: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (const p of pinturas) {
    pintarAro(p);
    const lado = ladoDelCartel(p);
    if (lado) {
      pintarCartel(p, lado);
    }

    const base = puntos.length / 3;
    puntos.push(...p.puntos);
    uv.push(...p.uv);
    indices.push(...p.indices.map(i => i + base));
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  const malla = new THREE.Mesh(
    geometria,
    new THREE.MeshStandardMaterial({
      map: textura(),
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    })
  );
  malla.receiveShadow = true;
  padre.add(malla);
}
