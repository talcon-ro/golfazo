/* Textos en relieve para el cartel y los números del podio */
import * as THREE from 'three';
import { ALTO_LETRA, anchoDe, contornosDe, type Punto } from '../letras';

const aEscala = (contorno: Punto[], corrida: number, escala: number) =>
  contorno.map(([x, y]) => new THREE.Vector2((x + corrida) * escala, (y - ALTO_LETRA / 2) * escala));

interface Relieve {
  alto: number;
  hondo: number;
  bisel: number;
  /** espacio de más entre letra y letra */
  aire?: number;
}
/** Un texto en relieve, centrado y mirando a +z */
export function relieve(
  texto: string,
  { alto, hondo, bisel, aire = -0.02 }: Relieve
): THREE.BufferGeometry[] {
  const escala = alto / ALTO_LETRA;
  const letras: THREE.BufferGeometry[] = [];
  let x = 0;
  for (const letra of texto) {
    if (letra === ' ') {
      x += 0.3;
      continue;
    }

    const [afuera, ...agujeros] = contornosDe(letra).map(c => aEscala(c, x, escala));
    const forma = new THREE.Shape(afuera);
    forma.holes.push(...agujeros.map(a => new THREE.Path(a)));
    letras.push(
      new THREE.ExtrudeGeometry(forma, {
        depth: hondo,
        bevelEnabled: true,
        bevelThickness: bisel * 0.7,
        bevelSize: bisel,
        bevelSegments: 1
      })
    );
    x += anchoDe(letra) + aire;
  }

  for (const letra of letras) {
    letra.translate((-(x - aire) * escala) / 2, 0, 0);
  }

  return letras;
}
