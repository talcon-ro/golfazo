import { CANCHAS } from '../../src/canchas/indice';
import type { V3 } from '../../src/comun/tipos';
import { F } from '../../src/configuracion/fisica';
import { M } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar, barrido, laEmpujan } from '../../src/fisica/lugares';
import { distNav } from '../../src/mundo/navegar';
import { suelo } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';
import { comprobar } from '../comun/comprobar';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

// una pelota quieta donde pasa un aspa o un bloque: siempre la corre, nunca la atraviesa, y si la tira al vacío no suma golpe y vuelve donde ya no la alcanza
const mal: string[] = [];
let n = 0;
let corridas = 0;
let espera = 0;
let cayeron = 0;
let largo = 0;
const libre = (m: Mundo, x: number, z: number) => {
  const y = suelo(m, x, z);
  const b = nuevaBola({ x, y, z });
  return (
    !Number.isNaN(y) &&
    distNav(m.nav, x, z) < Infinity &&
    !acomodar(m, b) &&
    !m.bumpers.some(q => Math.hypot(q.x - x, q.z - z) < M.R_BUMPER + M.RB) &&
    !m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < 1) &&
    !m.trampolines.some(q => Math.hypot(q.x - x, q.z - z) < 1.2) &&
    !m.portales.some(q => Math.hypot(q.x - x, q.z - z) < 1)
  );
};

CANCHAS.forEach((c, ic) =>
  c.hoyos.forEach((_, ih) => {
    let { p, l } = partidaNueva(1, { c: ic, h: ih });
    let j = p.jug[0];
    const m = p.m;
    if (!m.aspas.length && !m.moviles.length) {
      return;
    }

    for (const [q, r] of [
      ...m.aspas.map(a => [a, a.largo + M.R_ASPA] as const),
      ...m.moviles.map(b => [b, Math.hypot(b.mx, b.mz) + Math.min(b.w, b.d) / 2] as const)
    ]) {
      for (let k = 0; k < 14; k++) {
        const a = k * 2.4;
        const d = q.hasOwnProperty('n')
          ? M.R_EJE + M.RB + 0.05 + (r - M.R_EJE - M.RB - 0.05) * ((k * 0.37) % 1)
          : 0;
        const x = q.x + (d ? Math.cos(a) * d : (q as { mx: number }).mx * Math.cos(a));
        const z = q.z + (d ? Math.sin(a) * d : (q as { mz: number }).mz * Math.cos(a));
        if (!libre(m, x, z)) {
          continue;
        }

        if (p.estado !== 'juego') {
          ({ p, l } = partidaNueva(1, { c: ic, h: ih }));
          j = p.jug[0];
        }

        const y = suelo(m, x, z);
        p.en.t = k * 1.31;
        const hondo = (b: { p: V3; r: number }, f: number) =>
          m.aspas.some(a => {
            const dx = b.p.x - a.x;
            const dz = b.p.z - a.z;
            if (Math.abs(b.p.y - a.y - M.ALTO_ASPA) > 0.3) {
              return false;
            }

            for (let i = 0; i < a.n; i++) {
              const an = a.fase + a.w * p.en.t + (i * Math.PI * 2) / a.n;
              const ux = Math.cos(an);
              const uz = -Math.sin(an);
              const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
              if (Math.hypot(dx - ux * s, dz - uz * s) < M.R_ASPA + b.r - f) {
                return true;
              }
            }

            return false;
          });
        for (let i = 0; i < 400; i++) {
          if (!laEmpujan(m, nuevaBola({ x, y, z }), p.en.t) && !hondo(nuevaBola({ x, y, z }), 0)) {
            break;
          }

          p.en.t += 0.05;
        } // la dejamos cuando no hay nada encima

        Object.assign(j, {
          bola: nuevaBola({ x, y, z }),
          salio: true,
          reloj: 1e6,
          golpes: 2,
          fase: 'apunta',
          empujado: false
        });
        l.length = 0;
        n++;
        let t = 0;
        let t0 = -1;
        let dentro = 0;
        let peor = 0;
        let cae = false;
        let vuelve = false;
        const T = 9;
        for (; t < T; t += F.DT) {
          p.paso();
          const L = l.splice(0);
          if (t0 < 0 && L.some(e => e.a === 'empuje' && e.por === 'aspa')) {
            t0 = t;
          }

          if (L.some(e => e.a === 'caida') && j.golpes > 2) {
            mal.push(`${c.id} ${ih + 1}: sumó golpe`);
          }

          if (L.some(e => e.a === 'caida')) {
            cae = true;
          }

          if (L.some(e => e.a === 'vuelve')) {
            vuelve = true;
            if (barrido(m, j.bola.p.x, j.bola.p.z, j.bola.p.y - j.bola.r)) {
              mal.push(`${c.id} ${ih + 1}: vuelve donde la alcanza`);
            }
          }

          const b = j.bola;
          if (j.fase !== 'cae' && j.fase !== 'listo') {
            dentro = hondo(b, 0.09) ? dentro + F.DT : 0;
            peor = Math.max(peor, dentro);
          }

          if (j.embocada) {
            break;
          }
        }

        if (t0 >= 0) {
          corridas++;
          espera = Math.max(espera, t0);
        } else {
          mal.push(`${c.id} ${ih + 1} (${x.toFixed(1)}, ${(-z).toFixed(1)}): no la corrió`);
        }

        if (cae) {
          cayeron++;
          if (!vuelve && t > T - 1.5) {
            cayeron--;
          }
        }

        largo = Math.max(largo, peor);
        if (peor > 0.12) {
          mal.push(
            `${c.id} ${ih + 1} (${x.toFixed(1)}, ${(-z).toFixed(1)}): el brazo le pasó por adentro ${peor.toFixed(2)} s`
          );
        }
      }
    }
  })
);
comprobar(
  !mal.length && corridas === n,
  `aspas: ${n} pelotas quietas en el camino de aspas y bloques, ${corridas} corridas (la que más esperó, ${espera.toFixed(1)} s) y ${cayeron} al vacío sin sumar golpe; un brazo encima de la pelota, ${largo.toFixed(3)} s como mucho${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 8).join('; ') : ''}`
);
