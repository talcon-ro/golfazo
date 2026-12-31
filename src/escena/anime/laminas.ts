/* Las láminas pintadas de Colina Sakura: nubes, plantas y pinceladas. Las pinta herramientas/dibujos/pinturas.ts. Se
   descargan la primera vez que hacen falta; hasta que llegan, el cielo va sin nubes y los árboles sin hojas */
import * as THREE from 'three';
import nubes from './laminas/nubes.webp';
import plantas from './laminas/plantas.webp';
import suelo from './laminas/suelo.webp';

/** Un solo píxel, para mientras tanto */
function unPixel(claro: number, tapa: number) {
  const textura = new THREE.DataTexture(new Uint8Array([claro, claro, claro, tapa]), 1, 1);
  textura.needsUpdate = true;
  return textura;
}

/** Los datos que leen los shaders. tNubes y tPlantas: la claridad, y cuánto tapan. tPincel: una textura por canal */
export const LAMINAS: Record<'tNubes' | 'tPlantas' | 'tPincel', { value: THREE.Texture }> = {
  tNubes: { value: unPixel(0, 0) },
  tPlantas: { value: unPixel(0, 0) },
  tPincel: { value: unPixel(128, 255) }
};

let pedido: Promise<void> | null = null;

/** Las descarga, si todavía no se hizo. Termina cuando están puestas */
export function pedirLaminas(): Promise<void> {
  pedido ??= Promise.all([traer(nubes), traer(plantas), traer(suelo)]).then(
    ([lasNubes, lasPlantas, elSuelo]) => {
      LAMINAS.tNubes.value = lamina(lasNubes);
      LAMINAS.tNubes.value.wrapS = THREE.RepeatWrapping;
      LAMINAS.tPlantas.value = lamina(lasPlantas);
      LAMINAS.tPincel.value = juntarPinceladas(elSuelo);
    },
    () => {
      // sin conexión: se juega igual, y la próxima cancha lo intenta de nuevo
      pedido = null;
    }
  );
  return pedido;
}

async function traer(direccion: string): Promise<HTMLImageElement> {
  const imagen = new Image();
  imagen.src = direccion;
  await imagen.decode();
  return imagen;
}

function lamina(imagen: HTMLImageElement): THREE.Texture {
  const textura = new THREE.Texture(imagen);
  // así los bordes transparentes no se oscurecen al achicarse
  textura.premultiplyAlpha = true;
  textura.needsUpdate = true;
  return textura;
}

/** Llegan una al lado de la otra y quedan encimadas: pasto en el rojo, copas en el verde y aguada en el azul */
function juntarPinceladas(tira: HTMLImageElement): THREE.Texture {
  const lado = tira.height;
  const tela = document.createElement('canvas');
  tela.width = tira.width;
  tela.height = lado;
  const lapiz = tela.getContext('2d', { willReadFrequently: true })!;
  lapiz.drawImage(tira, 0, 0);
  const datos = new Uint8Array(lado * lado * 4).fill(255);
  for (let canal = 0; canal < 3; canal++) {
    const { data } = lapiz.getImageData(canal * lado, 0, lado, lado);
    for (let i = 0; i < data.length; i += 4) {
      datos[i + canal] = data[i];
    }
  }

  const textura = new THREE.DataTexture(datos, lado, lado);
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.magFilter = THREE.LinearFilter;
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  textura.generateMipmaps = true;
  textura.anisotropy = 2;
  textura.needsUpdate = true;
  return textura;
}
