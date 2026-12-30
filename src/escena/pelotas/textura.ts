/* Pinta una imagen para envolver una pelota */

import * as THREE from 'three';

const ANCHO = 512;
const ALTO = 256;

/** Una textura que envuelve una esfera: se pregunta qué va en cada punto. Contesta rojo, verde y azul, de 0 a 255 */
export function texturaDeEsfera(
  puntoEn: (x: number, y: number, z: number, vuelta: number) => ArrayLike<number>,
  opciones: { color?: boolean } = {}
): THREE.DataTexture {
  const datos = new Uint8Array(ANCHO * ALTO * 4);
  for (let fila = 0; fila < ALTO; fila++) {
    const caida = (1 - (fila + 0.5) / ALTO) * Math.PI;
    const radio = Math.sin(caida);
    const y = Math.cos(caida);
    for (let columna = 0; columna < ANCHO; columna++) {
      const vuelta = ((columna + 0.5) / ANCHO) * Math.PI * 2;
      const punto = puntoEn(-Math.cos(vuelta) * radio, y, Math.sin(vuelta) * radio, vuelta);
      const i = (fila * ANCHO + columna) * 4;
      datos[i] = Math.min(255, punto[0]);
      datos[i + 1] = Math.min(255, punto[1]);
      datos[i + 2] = Math.min(255, punto[2]);
      datos[i + 3] = 255;
    }
  }

  const textura = new THREE.DataTexture(datos, ANCHO, ALTO);
  textura.wrapS = THREE.RepeatWrapping;
  textura.magFilter = THREE.LinearFilter;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.generateMipmaps = true;
  textura.anisotropy = 4;
  if (opciones.color) {
    textura.colorSpace = THREE.SRGBColorSpace;
  }

  textura.needsUpdate = true;
  return textura;
}
