/* Dibuja los planos de todos los hoyos en un HTML, para revisar el diseño: npm run planos -- salida.html [cancha] */

import { writeFileSync } from 'node:fs';
import { CANCHAS } from '../../src/canchas/indice';
import { compilar } from '../../src/mundo/compilar';
import { distNav } from '../../src/mundo/navegar';
import type { Mundo } from '../../src/mundo/tipos';

const [, , sal = 'mapa.html', solo] = process.argv;
let h =
  '<style>body{margin:0;background:#223;color:#fff;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px}figure{margin:0;background:#334;padding:4px}svg{display:block}</style>';
const G = 180 / Math.PI;
const col = (y: number) => `hsl(${190 - y * 28} 60% ${46 + y * 6}%)`;
for (const c of CANCHAS) {
  if (!solo || solo === c.id) {
    for (const [i, d] of c.hoyos.entries()) {
      let m: Mundo;
      try {
        m = compilar(d);
      } catch (e) {
        h += `<figure>${d.nombre}: ${e}</figure>`;
        console.log(String(e));
        continue;
      }

      const k = { ...m.caja };
      for (const q of d.torres ?? []) {
        const r = Math.max(q[2], q[3]) / 2;
        k.x0 = Math.min(k.x0, q[0] - r);
        k.x1 = Math.max(k.x1, q[0] + r);
        k.z0 = Math.min(k.z0, -q[1] - r);
        k.z1 = Math.max(k.z1, -q[1] + r);
      }

      const W = k.x1 - k.x0 + 6;
      const H = k.z1 - k.z0 + 6;
      const e = Math.min(520 / W, 470 / H);
      const pt = (x: number, z: number) => `${x.toFixed(2)},${z.toFixed(2)}`;
      let s = m.contornos
        .map(
          p =>
            `<polygon points="${p.map(v => pt(v.x, v.z)).join(' ')}" fill="${col(p.reduce((a, v) => a + v.y, 0) / p.length)}" stroke="#0003" stroke-width=".04"/>`
        )
        .join('');
      s += m.paredes
        .map(
          w =>
            `<polygon points="${[...w.adentroX.map((x, punto) => pt(x, w.adentroZ[punto])), ...(w.cerrada ? [pt(w.adentroX[0], w.adentroZ[0]), pt(w.afueraX[0], w.afueraZ[0])] : []), ...w.afueraX.map((x, punto) => pt(x, w.afueraZ[punto])).reverse()].join(' ')}" fill="#fff" stroke="#222" stroke-width=".05"/>`
        )
        .join('');
      s +=
        m.cajas
          .map(
            b =>
              `<polygon points="${b.esquinas.map(v => pt(v[0], v[1])).join(' ')}" fill="${b.muro ? '#fff' : '#f95'}"/>`
          )
          .join('') + m.bumpers.map(b => `<circle cx="${b.x}" cy="${b.z}" r=".52" fill="#f33"/>`).join('');
      s +=
        m.trampolines
          .map(
            b =>
              `<circle cx="${b.x}" cy="${b.z}" r=".8" fill="#ff0"/><line x1="${b.x}" y1="${b.z}" x2="${b.destino.x}" y2="${b.destino.z}" stroke="#ff0" stroke-width=".12" stroke-dasharray=".4"/>`
          )
          .join('') +
        m.portales
          .map(
            (b, q) =>
              `<circle cx="${b.x}" cy="${b.z}" r=".66" fill="${['#f0f', '#fa0', '#0f0', '#0ff'][b.color]}"/><line x1="${b.x}" y1="${b.z}" x2="${b.x + b.dx * 1.4}" y2="${b.z + b.dz * 1.4}" stroke="#fff" stroke-width=".15"/><text x="${b.x}" y="${b.z}" font-size="1">${q}</text>`
          )
          .join('');
      s +=
        m.ventiladores
          .map(
            b =>
              `<rect x="0" y="${-b.ancho / 2}" width="${b.largo}" height="${b.ancho}" fill="#fff3" transform="translate(${b.x} ${b.z}) rotate(${Math.atan2(b.dz, b.dx) * G})"/>`
          )
          .join('') +
        m.impulsos
          .map(
            b =>
              `<path d="M${-b.largo / 2},${-b.ancho / 2}L${b.largo / 2},0L${-b.largo / 2},${b.ancho / 2}z" fill="#fd0" transform="translate(${b.x} ${b.z}) rotate(${Math.atan2(b.dz, b.dx) * G})"/>`
          )
          .join('');
      s +=
        m.aspas.map(a => `<circle cx="${a.x}" cy="${a.z}" r="${a.largo}" fill="#f003"/>`).join('') +
        m.moviles
          .map(
            b =>
              `<g fill="#f0a"><rect x="${-b.ancho / 2}" y="${-b.largo / 2}" width="${b.ancho}" height="${b.largo}" transform="translate(${b.x} ${b.z}) rotate(${-b.giro * G})"/><line x1="${b.x - b.recorridoX}" y1="${b.z - b.recorridoZ}" x2="${b.x + b.recorridoX}" y2="${b.z + b.recorridoZ}" stroke="#f0a" stroke-width=".2"/></g>`
          )
          .join('');
      s +=
        m.bloques
          .map(
            b =>
              `<rect x="${b.x - 0.3}" y="${b.z - 0.3}" width=".6" height=".6" fill="#fff" stroke="#000" stroke-width=".08"/>`
          )
          .join('') +
        m.hoyos
          .map(b => `<circle cx="${b.x}" cy="${b.z}" r=".5" fill="#000" stroke="#ff0" stroke-width=".15"/>`)
          .join('') +
        `<circle cx="${m.salida.x}" cy="${m.salida.z}" r=".35" fill="#fff" stroke="#000" stroke-width=".1"/>`;
      s =
        (d.torres ?? [])
          .map(
            q =>
              `<rect x="${-q[2] / 2}" y="${-q[3] / 2}" width="${q[2]}" height="${q[3]}" fill="#8c4a" stroke="#8c4" stroke-width=".1" transform="translate(${q[0]} ${-q[1]}) rotate(${-q[5]})"/>`
          )
          .join('') +
        s +
        (d.adornos ?? [])
          .map(
            q =>
              `<text x="${q[1]}" y="${-q[2]}" font-size=".7" fill="#ff8" text-anchor="middle">${q[0]}</text>`
          )
          .join('');
      h += `<figure><svg width="${W * e}" height="${H * e}" viewBox="${k.x0 - 3} ${k.z0 - 3} ${W} ${H}">${s}</svg>${i + 1} ${d.nombre} · par ${d.par} · ${distNav(m.nav, m.salida.x, m.salida.z).toFixed(0)} u</figure>`;
    }
  }
}
writeFileSync(sal, h);
