/* Banco de pruebas: cada hoyo se juega muchas veces con bots y tiros al azar.
   Uso: npx tsx pruebas/hoyos.ts salto 2 30   (cancha, hoyo, repeticiones) */

import { ERROR, normal, planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import { FISICA } from '../src/configuracion/fisica';
import { MEDIDAS } from '../src/configuracion/medidas';
import { copiaBola, golpear, nuevaBola } from '../src/fisica/bola';
import { nuevoEntorno } from '../src/fisica/entorno';
import { acomodar } from '../src/fisica/lugares';
import { paso } from '../src/fisica/paso';
import { simular } from '../src/fisica/simular';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import { enCaja } from '../src/mundo/geometria';
import { distNav } from '../src/mundo/navegar';
import { copaCerca, suelo } from '../src/mundo/suelo';
import './comun/azar';

const [, , soloC, soloH, rep = '12'] = process.argv;
let mal = 0;
for (const c of CANCHAS) {
  if (soloC && soloC !== c.id) {
    continue;
  }

  for (const [i, d] of c.hoyos.entries()) {
    if (soloH && soloH !== 'todos' && +soloH !== i + 1) {
      continue;
    }

    const prob: string[] = [];
    for (const esp of [false, true]) {
      let m;
      try {
        m = compilar(esp ? espejar(d) : d);
      } catch (e) {
        prob.push(String(e));
        break;
      }

      const d0 = distNav(m.nav, m.salida.x, m.salida.z);
      if (!(d0 < Infinity)) {
        prob.push('sin camino de la salida al hoyo');
        break;
      }

      for (const b of m.bloques) {
        if (!(distNav(m.nav, b.x, b.z) < Infinity)) {
          prob.push(`bloque inaccesible ${b.x},${-b.z}`);
        }
      }

      const en = () => nuevoEntorno(Math.random() * 16);
      // bots, sin poderes
      let N = esp ? 2 : +rep;
      const golpes: number[] = [];
      let ok = 0;
      let caidas = 0;
      let tMax = 0;
      let ms = 0;
      let planes = 0;
      for (let k = 0; k < N; k++) {
        let bola = nuevaBola(m.salida);
        let g = 0;
        let listo = false;
        while (g < 14 && !listo) {
          const entorno = en();
          const t0 = performance.now();
          const p = planear(m, bola, {}, entorno);
          ms += performance.now() - t0;
          planes++;
          const a = p.angulo + normal() * ERROR.angulo;
          const r = simular(
            m,
            bola,
            Math.cos(a),
            -Math.sin(a),
            Math.min(1, Math.max(0.04, p.fuerza * (1 + normal() * ERROR.fuerza))),
            {},
            entorno
          );
          g++;
          tMax = Math.max(tMax, r.b.t);
          if (r.fin === 'hoyo') {
            listo = true;
            g += copaCerca(m, r.b.p).suma;
          } else if (r.fin === 'caida') {
            caidas++;
          } else {
            bola = r.b;
          }
        }

        if (listo) {
          ok++;
        }

        golpes.push(g);
        if (k === N - 1 && ok < N * 0.9 && N < 20) {
          N = 20;
        } // quedó justo: con una muestra más grande se sabe si es azar o es el hoyo
      }

      // tiros al azar encadenados: atrapes, paredes atravesadas, pelotas perdidas
      let b = nuevaBola(m.salida);
      let atrap = 0;
      let cruces = 0;
      let caidasAz = 0;
      let acom = 0;
      const cerrado = !d.abiertos?.length && !d.trampolines?.length && !d.enlaces?.length;
      const baja = m.caja.y0 < m.salida.y - 2;
      for (let k = 0; k < (esp ? 60 : 300); k++) {
        const bola = copiaBola(b);
        const entorno = en();
        const a = Math.random() * 6.283;
        const f = k % 5 === 0;
        entorno.moco = k % 11 === 0;
        entorno.hielo = k % 17 === 0;
        golpear(bola, Math.cos(a), Math.sin(a), 0.1 + Math.random() * 0.9, {
          ghost: f,
          sticky: k % 13 === 0,
          zany: k % 23 === 0
        });
        let r;
        do {
          const px = bola.p.x;
          const pz = bola.p.z;
          r = paso(m, bola, entorno);
          entorno.t += FISICA.PASO;
          if (
            !f &&
            r === 'rueda' &&
            bola.p.y < suelo(m, bola.p.x, bola.p.z) + 0.35 &&
            Math.hypot(px - bola.p.x, pz - bola.p.z) < 0.5
          ) {
            for (const caja of m.cajas) {
              const [u, y] = enCaja(caja, bola.p.x, bola.p.z);
              if (Math.abs(u) < caja.ancho / 2 && Math.abs(y) < caja.largo / 2) {
                cruces++;
                break;
              }
            }
          }
        } while (r === 'rueda');

        tMax = Math.max(tMax, bola.t);
        if (r === 'quieta') {
          if (acomodar(m, bola) && !f && k % 13) {
            acom++;
          }

          if (!(distNav(m.nav, bola.p.x, bola.p.z) < Infinity)) {
            atrap++;
          }

          b = bola;
        } else {
          if (r === 'caida' && !f) {
            caidasAz++;
          }

          b = nuevaBola(m.salida);
        }
      }

      if (ok < N * (N < 20 ? 0.9 : 0.85)) {
        prob.push(`solo ${ok}/${N} completos${esp ? ' (espejo)' : ''}`);
      }

      if (atrap) {
        prob.push(`${atrap} atrapadas`);
      }

      if (cruces) {
        prob.push(`${cruces} cruces de pared`);
      }

      if (cerrado && caidasAz > (baja ? 14 : 4)) {
        prob.push(`${caidasAz} caídas en cancha cerrada`);
      }

      if (!esp) {
        golpes.sort((x, y) => x - y);
        console.log(
          `${c.id} ${i + 1} ${d.nombre.padEnd(22)} par ${d.par} | media ${(golpes.reduce((x, y) => x + y) / N).toFixed(2)} (${golpes[0]}–${golpes[N - 1]}) | caídas ${caidas} / azar ${caidasAz} | acomodadas ${acom} | t máx ${tMax.toFixed(1)}s | ${(ms / planes).toFixed(0)} ms por plan | d ${d0.toFixed(0)} | tri ${m.cuantosTriangulos}`
        );
      }
    }

    if (prob.length) {
      mal++;
      console.log(`   ✗ ${c.id} ${i + 1}: ${prob.join('; ')}`);
    }
  }
}
void MEDIDAS;
console.log(mal ? `${mal} hoyos con problemas` : 'Todos los hoyos pasan');
process.exitCode = mal ? 1 : 0;
