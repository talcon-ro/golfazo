/* Lluvia de pelotas de golf que rebotan en los hoyos */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { COLORES } from '../../configuracion/colores/jugadores';
import { PELOTA } from '../../configuracion/graficos';
import { suelo } from '../../mundo/suelo';
import { soltar } from '../comun/soltar';
import { normalesDeJuguete } from '../pelotas/hoyuelos';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

export function pelotas(sorpresas: Sorpresas): Sorpresa {
  const radio = 0.24 * sorpresas.tamano;
  const cuantas = 90;
  const malla = sorpresas.copias(
    new THREE.SphereGeometry(radio, 18, 14),
    new THREE.MeshStandardMaterial({ roughness: PELOTA.aspereza, normalMap: normalesDeJuguete() }),
    cuantas
  );
  const { lugares } = sorpresas.escena.campo;
  const lista = Array.from({ length: cuantas }, (_, i) => {
    const lugar = lugares[i % lugares.length];
    const { caja } = lugar.mundo;
    let x = 0;
    let z = 0;
    // varios intentos de que caiga sobre el piso y no al vacío
    for (let intento = 0; intento < 12; intento++) {
      x = entre(caja.x0, caja.x1);
      z = entre(caja.z0, caja.z1);
      if (!Number.isNaN(suelo(lugar.mundo, x, z))) {
        break;
      }
    }

    return {
      lugar,
      p: new THREE.Vector3(x + lugar.origen.x, 16 + i * 0.32, z + lugar.origen.z),
      v: new THREE.Vector3(entre(-1.6, 1.6), -3, entre(-1.6, 1.6)),
      giro: Math.random() * 6
    };
  });
  const color = new THREE.Color();
  lista.forEach((_, i) => malla.setColorAt(i, color.set(uno(COLORES)[1])));
  return {
    dura: 9,
    paso: (dt, t) =>
      lista.forEach((b, i) => {
        const { mundo, origen } = b.lugar;
        b.v.y -= 15 * dt;
        b.p.addScaledVector(b.v, dt);
        const piso = suelo(mundo, b.p.x - origen.x, b.p.z - origen.z) + origen.y + radio;
        if (b.v.y < 0 && b.p.y < piso && b.p.y > piso - 1.4) {
          b.p.y = piso;
          if (b.v.y < -5) {
            sorpresas.chispas.emitir(2, {
              p: b.p,
              colores: ['#ffffff'],
              velocidad: 1.5,
              sube: 1.5,
              vida: 0.35,
              tamano: 0.1
            });
          }

          b.v.y *= -0.62;
        }

        b.giro += dt * 5;
        sorpresas.ponerCopia(malla, i, {
          x: b.p.x,
          y: b.p.y,
          z: b.p.z,
          tamano: Math.min(1, (9 - t) * 1.5),
          giro: [b.giro, b.giro * 0.6, 0]
        });
      }),
    fin: () => soltar(malla)
  };
}
