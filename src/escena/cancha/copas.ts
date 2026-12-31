/* El hoyo donde se emboca: las paredes de la copa y su aro */
import * as THREE from 'three';
import type { Tema } from '../../configuracion/colores/tema';
import { MEDIDAS } from '../../configuracion/medidas';
import { fundir } from '../comun/piezas';
import { matCopa } from './materiales';
import { oscurece } from './obra';
import { copasDe } from './piso';
import type { Lugar } from './repartir';
import { deTodos, Serie } from './repetidos';

const gCopa = () =>
  fundir(
    [
      {
        forma: new THREE.CylinderGeometry(
          MEDIDAS.RADIO_HOYO,
          MEDIDAS.RADIO_HOYO,
          MEDIDAS.PROFUNDIDAD_HOYO,
          36,
          1,
          true
        ),
        color: '#ffffff',
        lugar: [0, -MEDIDAS.PROFUNDIDAD_HOYO / 2, 0]
      },
      {
        forma: new THREE.CircleGeometry(MEDIDAS.RADIO_HOYO, 36),
        color: '#ffffff',
        lugar: [0, -MEDIDAS.PROFUNDIDAD_HOYO, 0],
        giro: [-Math.PI / 2, 0, 0]
      }
    ],
    true
  );

export function ponerCopas(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
  const copas = deTodos(lugares, copasDe);
  const pared = matCopa(oscurece(tema.piso, 0.1), oscurece(tema.pared, 0.3));
  const copa = new Serie(gCopa(), pared, copas, padre, false);
  const aro = new Serie(
    new THREE.RingGeometry(MEDIDAS.RADIO_HOYO - 0.012, MEDIDAS.RADIO_HOYO + 0.05, 56).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#e6e8ef',
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    }),
    copas,
    padre,
    false
  );
  copas.forEach(({ dato: d, origen }, i) => {
    copa.poner(i, objeto => objeto.position.set(d.x + origen.x, d.y + origen.y, d.z + origen.z));
    aro.poner(i, objeto => objeto.position.set(d.x + origen.x, d.y + origen.y + 0.012, d.z + origen.z));
  });
}
