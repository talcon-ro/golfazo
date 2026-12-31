/* La cámara de la ceremonia: baja del cielo, se arrima a cada torre y se abre al final */
import * as THREE from 'three';
import { clamp } from '../../comun/numeros';
import type { Pelota } from './pelotas';

const { sin, cos, tan, max, exp, PI } = Math;

/** Parte de la pantalla, de 0 a 1 */
export interface Tapado {
  x: number;
  y: number;
}

/** Mueve la cámara durante la ceremonia */
export class CamaraDelPodio {
  private primera = true;
  private tapado: Tapado = { x: 0, y: 0 };
  private lugar = new THREE.Vector3();
  private mira = new THREE.Vector3();
  private aux = new THREE.Vector3();

  /** tapa: qué parte de la pantalla tapa la tabla. termino: ya se mostró todo */
  actualizar(
    camara: THREE.PerspectiveCamera,
    pantalla: { ancho: number; alto: number },
    tapa: Tapado,
    { t, dt, pelotas, termino }: { t: number; dt: number; pelotas: Pelota[]; termino: boolean }
  ) {
    const { tapado } = this;
    const proporcion = pantalla.ancho / pantalla.alto;
    const k = this.primera ? 1 : 1 - exp(-dt * 3.2);
    tapado.x += (tapa.x - tapado.x) * k;
    tapado.y += (tapa.y - tapado.y) * k;

    const { x, y, distancia } = this.encuadre(camara.fov, proporcion, t, pelotas, termino);
    const baja = 1 - llegada(t);
    const angulo = sin(t * 0.2) * 0.2 + baja * 0.8 - x * 0.03;
    const altura = 0.13 + baja * 0.5;
    const desde = this.aux.set(
      x + sin(angulo) * cos(altura) * distancia,
      y + 0.35 + sin(altura) * distancia,
      cos(angulo) * cos(altura) * distancia
    );
    const suavidad = this.primera ? 1 : 1 - exp(-dt * 3.4);
    if (this.primera) {
      this.lugar.copy(desde);
      this.mira.set(x, y, 0);
    } else {
      this.lugar.lerp(desde, suavidad);
      this.mira.lerp(this.aux.set(x, y, 0), suavidad);
    }

    this.primera = false;
    camara.aspect = proporcion;
    const { ancho, alto } = pantalla;
    camara.setViewOffset(ancho, alto, (ancho * tapado.x) / 2, (alto * tapado.y) / 2, ancho, alto);
    camara.position.copy(this.lugar);
    camara.up.set(0, 1, 0);
    camara.lookAt(this.mira);
    camara.updateMatrixWorld();
  }

  /** A qué punto mira y desde qué distancia, para que entre todo en lo que queda libre de pantalla */
  private encuadre(fov: number, proporcion: number, t: number, pelotas: Pelota[], termino: boolean) {
    const apertura = tan((fov * PI) / 360);
    const libreX = 1 - this.tapado.x;
    const libreY = 1 - this.tapado.y;
    const entraTodo =
      max(4.15 / (apertura * libreY), medioAncho(pelotas.length) / (apertura * proporcion * libreX)) + 1.2;
    const protagonista = enEscena(pelotas, t);
    if (protagonista && !termino) {
      const gana = protagonista.puesto === 1;
      return {
        x: protagonista.x * 0.6,
        y: gana ? 3.85 : protagonista.piso * 0.75 + 0.55,
        distancia: max(entraTodo * (gana ? 0.97 : 0.7), 8.5)
      };
    }

    return {
      x: 0,
      y: (proporcion * libreX) / libreY < 1.3 ? 3.1 : 3.35,
      distancia: entraTodo * (1 + (1 - llegada(t)) * 0.55)
    };
  }
}

/** Cuánto bajó del cielo, de 0 a 1 */
const llegada = (t: number) => 1 - (1 - clamp(t / 1.6, 0, 1)) ** 3;

/** Con más jugadores hay que ver más de los costados */
function medioAncho(jugadores: number) {
  if (jugadores > 7) {
    return 6.9;
  }

  return jugadores > 5 ? 6.4 : 5.35;
}

/** A quién se arrima ahora: el de mejor puesto de los que están cayendo o recién cayeron */
const enEscena = (pelotas: Pelota[], t: number) =>
  pelotas
    .filter(
      pelota =>
        pelota.conTorre && t > pelota.sale + 0.1 && t < pelota.cae + (pelota.puesto === 1 ? 1.7 : 0.75)
    )
    .sort((pelota, b) => pelota.puesto - b.puesto)[0];
