/* Bordes que llevan a otra isla: se sale con el mismo rumbo respecto del borde, la misma velocidad y del
   mismo lado; volviendo sobre los pasos se llega a donde se empezó */

import type { DatosHoyo } from '../../src/canchas/tipos';
import type { V3 } from '../../src/comun/tipos';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { copiaBola, golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { paso } from '../../src/fisica/paso';
import { compilar } from '../../src/mundo/compilar';
import { distNav } from '../../src/mundo/navegar';
import { cruzar, giroPaso } from '../../src/mundo/pasos';
import { copaCerca } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

const mal: string[] = [];
let n = 0;
const isla = (x: number, v: number): NonNullable<DatosHoyo['pisos']>[number] => ({
  p: [x - 6, v - 6, x + 6, v - 6, x + 6, v + 6, x - 6, v + 6],
  h: [0, 0, 0, 0]
});
const lado = (x: number, v: number, g: number, l: number) => {
  const a = (g * Math.PI) / 2;
  const c = Math.round(Math.cos(a));
  const s = Math.round(Math.sin(a));
  return [x + c * 6 - s * l, v + s * 6 + c * l, x + c * 6 + s * l, v + s * 6 - c * l];
};

for (const esp of [false, true]) {
  for (const ga of [0, 1, 2, 3]) {
    for (const gb of [0, 1, 2, 3]) {
      for (const rev of [false, true]) {
        for (const xl of [false, true]) {
          const A = lado(0, 6, ga, 3);
          const B0 = lado(30, 6, gb, 3);
          const B = rev ? [B0[2], B0[3], B0[0], B0[1]] : B0;
          const mundo = compilar(
            {
              nombre: 'x',
              par: 2,
              salida: [0, 6],
              hoyos: [[34, 10]],
              pisos: [isla(0, 6), isla(30, 6)],
              pasos: [[...A, ...B] as never]
            },
            esp
          );
          for (const d of [-0.3, 0, 0.3]) {
            const p = mundo.pasos[0];
            const q = mundo.pasos[p.pareja];
            const x = p.x - p.nx * 5;
            const z = p.z - p.nz * 5;
            const bola = nuevaBola({ x, y: 0, z });
            const entorno = nuevoEntorno(0);
            const dx = p.nx * Math.cos(d) - p.nz * Math.sin(d);
            const dz = p.nz * Math.cos(d) + p.nx * Math.sin(d);
            let cr: { p: V3; q: V3 } | null = null;
            if (xl) {
              bola.p.y += MEDIDAS.RADIO_SUPER_SIZE - bola.r;
              bola.r = MEDIDAS.RADIO_SUPER_SIZE;
            }

            golpear(bola, dx, dz, 0.5, {});
            let v0 = 0;
            n++;
            for (let k = 0; k < 900 && !cr; k++) {
              v0 = Math.hypot(bola.v.x, bola.v.z);
              if (
                paso(mundo, bola, entorno, evento => {
                  if (evento.tipo === 'paso') {
                    cr = { p: evento.p, q: evento.q };
                  }
                }) !== 'rueda'
              ) {
                break;
              }
            }

            const c = cr as { p: V3; q: V3 } | null;
            const id = `${ga}→${gb}${rev ? ' al revés' : ''}${esp ? ' en espejo' : ''}${xl ? ' XL' : ''} a ${d}`;
            if (!c) {
              mal.push(id + ': no cruzó');
              continue;
            }

            const v = Math.hypot(bola.v.x, bola.v.z);
            const sale = Math.atan2(
              -(bola.v.x * -q.nz + bola.v.z * q.nx),
              -(bola.v.x * q.nx + bola.v.z * q.nz)
            );
            const sp = (c.p.x - p.x) * p.tx + (c.p.z - p.z) * p.tz;
            const sq = (c.q.x - q.x) * q.tx + (c.q.z - q.z) * q.tz;
            if (Math.abs(v - v0) > 0.2) {
              mal.push(`${id}: ${v0.toFixed(1)} → ${v.toFixed(1)}`);
            }

            if (Math.abs(sale - d) > 0.02) {
              mal.push(`${id}: sale a ${sale.toFixed(2)}`);
            }

            if (Math.abs(sp + sq) > 0.02) {
              mal.push(`${id}: entra por ${sp.toFixed(2)} y sale por ${sq.toFixed(2)}`);
            }

            const [co, si] = giroPaso(q, p);
            const l = cruzar(q, p, sq, 0);
            const u = bola.v.x * co - bola.v.z * si;
            const w = bola.v.x * si + bola.v.z * co;
            if (Math.hypot(l.x - c.p.x, l.z - c.p.z) > 0.1 || Math.hypot(u / v - dx, w / v - dz) > 0.02) {
              mal.push(id + ': ida y vuelta no coincide');
            }
          }
        }
      }
    }
  }
}

comprobar(
  !mal.length,
  `pasos: ${n} cruces entre bordes en todas las direcciones, derecho, en espejo y XL, salen con el mismo rumbo, velocidad y lugar${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 6).join('; ') : ''}`
);
// en las canchas de verdad: tiros al azar encadenados. Nadie se cae por un borde pintado ni queda en un lugar sin salida
const m2: string[] = [];
const pasan = [0, 0];
let tiros = 0;
let caen = 0;
let largo = 0;
for (const { n: id, m } of HOYOS.filter(q => q.m.pasos.length)) {
  for (const xl of [false, true]) {
    const sale = () => {
      const bola = nuevaBola(m.salida);
      if (xl) {
        bola.p.y += MEDIDAS.RADIO_SUPER_SIZE - bola.r;
        bola.r = MEDIDAS.RADIO_SUPER_SIZE;
      }

      return bola;
    };

    let b = sale();
    for (let k = 0; k < 260; k++) {
      const bola = copiaBola(b);
      const entorno = nuevoEntorno(Math.random() * 20);
      const a = Math.random() * 6.283;
      golpear(bola, Math.cos(a), Math.sin(a), 0.15 + Math.random() * 0.85, {});
      let r = 'rueda';
      let x = bola.p;
      let T = 0;
      tiros++;
      while (r === 'rueda') {
        x = { ...bola.p };
        r = paso(m, bola, entorno, evento => {
          if (evento.tipo === 'paso') {
            pasan[+xl]++;
          }
        });
        T += FISICA.PASO;
        if (T > 60) {
          break;
        }
      }

      largo = Math.max(largo, T);
      if (r === 'rueda') {
        m2.push(id + ' no termina');
      }

      if (r === 'afuera') {
        caen++;
        if (
          bola.p.y < -1 &&
          m.pasos.some(
            p =>
              Math.abs((bola.p.x - p.x) * p.tx + (bola.p.z - p.z) * p.tz) < p.largo / 2 - 0.3 &&
              Math.abs((x.x - p.x) * p.nx + (x.z - p.z) * p.nz) < 0.6
          )
        ) {
          m2.push(`${id} se cayó por un borde pintado`);
        }
      }

      if (r === 'quieta') {
        acomodar(m, bola);
        if (!(distNav(m.nav, bola.p.x, bola.p.z) < Infinity)) {
          m2.push(`${id} quedó sin salida en ${bola.p.x.toFixed(1)}, ${bola.p.z.toFixed(1)}`);
        }

        const h = copaCerca(m, bola.p);
        b = Math.hypot(h.x - bola.p.x, h.z - bola.p.z) < 1 ? sale() : bola;
      } else {
        b = sale();
      }
    }
  }
}

comprobar(
  !m2.length && Math.min(...pasan) > tiros * 0.06,
  `pasos: ${tiros} tiros en las islas, ${pasan[0]} cruces con la pelota común y ${pasan[1]} con la XL, ${caen} caídas afuera, el tiro más largo ${largo.toFixed(1)} s${m2.length ? ' | MAL ' + [...new Set(m2)].slice(0, 6).join('; ') : ''}`
);
