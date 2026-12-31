/* Una luna que es una pelota de golf. Al tocarla, rebota */
import * as THREE from 'three';
import { soltar } from '../comun/soltar';
import { normalesGolf } from '../pelotas/hoyuelos';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

/** Segundos que rebota al tocarla */
const REBOTA = 1.885;

export function luna(sorpresas: Sorpresas): Sorpresa {
  const { marco } = sorpresas;
  const radio = marco
    ? marco.media * Math.min(0.24, marco.hueco.r * 0.82)
    : sorpresas.escena.campo.radio * 0.42;
  const malla = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 44),
    new THREE.MeshStandardMaterial({
      color: '#fbfaff',
      roughness: 0.55,
      normalMap: normalesGolf(),
      normalScale: new THREE.Vector2(1.6, 1.6),
      emissive: '#cfd6ff',
      emissiveIntensity: 0.22,
      fog: false,
      transparent: !!marco
    })
  );
  sorpresas.raiz.add(malla);
  const dura = marco ? 26 : 20;
  const desde = marco
    ? sorpresas.enPlano(marco.hueco.x - 0.07, marco.hueco.y - 0.1)
    : sorpresas.alCostado(-0.15, 1.75);
  const hasta = marco
    ? sorpresas.enPlano(marco.hueco.x + 0.07, marco.hueco.y - 0.02)
    : sorpresas.alCostado(1.5, 1.6);
  const p = new THREE.Vector3();
  let rebota = 0;
  let giro = 0;
  return {
    dura,
    paso: (dt, t) => {
      const parte = t / dura;
      const arco = Math.sin(parte * Math.PI);
      p.lerpVectors(desde, hasta, parte);
      if (marco) {
        p.y += arco * marco.media * 0.08;
        malla.material.opacity = Math.min(1, t * 0.4, (dura - t) * 0.4);
      } else {
        p.y = -radio * 1.9 + arco * radio * 1.85;
      }

      let pique = 0;
      if (rebota > 0) {
        rebota = Math.max(0, rebota - dt);
        pique = Math.abs(Math.sin(rebota * 5));
        p.y += (pique * radio * 0.5 * rebota) / 1.9;
        giro += dt * 5;
      }

      giro += dt * 0.16;
      malla.position.copy(p);
      malla.rotation.set(giro * 0.6, giro, 0.3);
      malla.scale.setScalar(radio);
      if (rebota > 0) {
        malla.scale.y *= 1 - Math.pow(1 - pique, 3) * 0.25;
      }
    },
    toca: () => [
      {
        p: malla.position,
        radio,
        alTocar: () => {
          if (!rebota) {
            rebota = REBOTA;
            sorpresas.alTocar('luna', malla.position);
          }
        }
      }
    ],
    fin: () => soltar(malla)
  };
}
