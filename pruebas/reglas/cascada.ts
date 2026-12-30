/* Cascada de la Suerte: después de la salida es todo bajada hasta las copas. Si hubiera un descanso antes,
   alcanzaría con frenar ahí y apuntarle al 0 */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { empujar, golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { compilar } from '../../src/mundo/compilar';
import { enCaja } from '../../src/mundo/geometria';
import { copaCerca, suelo } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import '../comun/azar';

const mal: string[] = [];
const res: string[] = [];
for (const [i, d] of CANCHAS.find(c => c.id === 'cascada')!.hoyos.entries()) {
  const mundo = compilar(d);
  const alto = mundo.salida.y - 0.02;
  const copas = [0, 0, 0];
  let medio = 0;
  let bajan = 0;
  let cae = 0;
  const vf = mundo.hoyos[0].z;
  const N = 500;
  // tiros al azar desde la salida y pelotas soltadas en la última rampa
  for (let k = 0; k < N; k++) {
    const suelta = k % 2 > 0;
    const z = vf + 1.5 + Math.random() * 7;
    const x = (Math.random() - 0.5) * 7;
    const s = suelta ? { x, y: suelo(mundo, x, z), z } : mundo.salida;
    if (
      suelta &&
      mundo.cajas.some(caja => {
        const [u, w] = enCaja(caja, x, z);
        return Math.abs(u) < caja.ancho / 2 + 0.25 && Math.abs(w) < caja.largo / 2 + 0.25;
      })
    ) {
      continue;
    }

    const bola = nuevaBola(s);
    const entorno = nuevoEntorno(Math.random() * 20);
    const a = Math.PI / 2 + (Math.random() - 0.5) * 1.3;
    if (suelta) {
      empujar(bola, 0, 0, 0);
    } else {
      golpear(bola, Math.cos(a), -Math.sin(a), 0.25 + Math.random() * 0.75, {});
    }

    let r = 'rueda';
    let t = 0;
    while (r === 'rueda' && t < 60) {
      r = paso(mundo, bola, entorno);
      entorno.t += FISICA.PASO;
      t += FISICA.PASO;
    }

    if (r === 'hoyo') {
      copas[copaCerca(mundo, bola.p).suma]++;
      bajan++;
    } else if (r === 'caida') {
      cae++;
    } else if (suelo(mundo, bola.p.x, bola.p.z) < alto) {
      medio++;
      bajan++;
    }
  }

  if (medio > Math.max(3, bajan * 0.03)) {
    mal.push(`${i + 1}: ${medio} de ${bajan} quedaron antes de las copas`);
  }

  if (copas[0] > bajan * 0.45) {
    mal.push(`${i + 1}: caen demasiadas en el 0 (${copas[0]} de ${bajan})`);
  }

  if (cae > (bajan + cae) * 0.015 && !d.abiertos?.length && !d.enlaces?.length) {
    mal.push(`${i + 1}: ${cae} saltaron afuera`);
  }

  res.push(`${i + 1}: ${copas.join('/')} y ${medio} a mitad`);
}

comprobar(
  !mal.length,
  `cascada, copas 0/+1/+2 por hoyo: ${res.join(' · ')}${mal.length ? ' | MAL ' + mal.join('; ') : ''}`
);
