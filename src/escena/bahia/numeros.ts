/* Las banderas de la bahía: un botón brillante con su número */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';

const POR_FILA = 6;
/** Medidas con que se dibuja cada una */
const ANCHO = 256;
const ALTO = 192;

const degrade = (lapiz: CanvasRenderingContext2D, alto: number, colores: [number, string][]) => {
  const d = lapiz.createLinearGradient(0, 0, 0, alto);
  for (const [donde, color] of colores) {
    d.addColorStop(donde, color);
  }

  return d;
};

function dibujarBoton(lapiz: CanvasRenderingContext2D, color: string, texto: string) {
  const hacia = (otro: string, cuanto: number) =>
    '#' + new THREE.Color(color).lerp(new THREE.Color(otro), cuanto).getHexString();
  lapiz.fillStyle = degrade(lapiz, ALTO, [
    [0, hacia('#ffffff', 0.35)],
    [0.5, hacia('#ffffff', 0)],
    [0.52, hacia('#00264a', 0.16)],
    [1, hacia('#ffffff', 0.3)]
  ]);
  lapiz.fillRect(0, 0, ANCHO, ALTO);
  // el reflejo de arriba
  lapiz.fillStyle = degrade(lapiz, ALTO / 2, [
    [0, 'rgba(255,255,255,.75)'],
    [1, 'rgba(255,255,255,.12)']
  ]);
  lapiz.beginPath();
  lapiz.ellipse(ANCHO / 2, 0, 210, 92, 0, 0, TAU);
  lapiz.fill();
  lapiz.fillStyle = '#ffffff';
  lapiz.shadowColor = 'rgba(0,50,100,.65)';
  lapiz.shadowBlur = 10;
  lapiz.shadowOffsetY = 4;
  lapiz.font = '700 128px Hind, Rubik, sans-serif';
  lapiz.textAlign = 'center';
  lapiz.textBaseline = 'middle';
  lapiz.fillText(texto, 122, 106);
  lapiz.shadowColor = 'transparent';
}

/** Todas en una sola imagen, de a seis por fila */
export function banderas(color: string, numeros: number[], filas: number): THREE.CanvasTexture {
  // con muchos hoyos se achican, para que la imagen entre en la placa de video
  const alto = Math.min(ALTO, Math.floor(4096 / filas));
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO * POR_FILA;
  lienzo.height = alto * filas;
  const lapiz = lienzo.getContext('2d')!;
  numeros.forEach((numero, i) => {
    const fila = Math.floor(i / POR_FILA);
    lapiz.setTransform(1, 0, 0, alto / ALTO, (i % POR_FILA) * ANCHO, fila * alto);
    dibujarBoton(lapiz, color, String(numero));
  });
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}
