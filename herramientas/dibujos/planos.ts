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
for (const cancha of CANCHAS) {
  if (!solo || solo === cancha.id) {
    for (const [i, d] of cancha.hoyos.entries()) {
      let mundo: Mundo;
      try {
        mundo = compilar(d);
      } catch (e) {
        h += `<figure>${d.nombre}: ${e}</figure>`;
        console.log(String(e));
        continue;
      }

      const k = { ...mundo.caja };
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
      let s = mundo.contornos
        .map(
          p =>
            `<polygon points="${p.map(v => pt(v.x, v.z)).join(' ')}" fill="${col(p.reduce((a, v) => a + v.y, 0) / p.length)}" stroke="#0003" stroke-width=".04"/>`
        )
        .join('');
      s += mundo.paredes
        .map(
          pared =>
            `<polygon points="${[...pared.adentroX.map((x, punto) => pt(x, pared.adentroZ[punto])), ...(pared.cerrada ? [pt(pared.adentroX[0], pared.adentroZ[0]), pt(pared.afueraX[0], pared.afueraZ[0])] : []), ...pared.afueraX.map((x, punto) => pt(x, pared.afueraZ[punto])).reverse()].join(' ')}" fill="#fff" stroke="#222" stroke-width=".05"/>`
        )
        .join('');
      s +=
        mundo.cajas
          .map(
            caja =>
              `<polygon points="${caja.esquinas.map(v => pt(v[0], v[1])).join(' ')}" fill="${caja.muro ? '#fff' : '#f95'}"/>`
          )
          .join('') +
        mundo.bumpers.map(b => `<circle cx="${b.x}" cy="${b.z}" r=".52" fill="#f33"/>`).join('');
      s +=
        mundo.trampolines
          .map(
            b =>
              `<circle cx="${b.x}" cy="${b.z}" r=".8" fill="#ff0"/><line x1="${b.x}" y1="${b.z}" x2="${b.destino.x}" y2="${b.destino.z}" stroke="#ff0" stroke-width=".12" stroke-dasharray=".4"/>`
          )
          .join('') +
        mundo.portales
          .map(
            (b, q) =>
              `<circle cx="${b.x}" cy="${b.z}" r=".66" fill="${['#f0f', '#fa0', '#0f0', '#0ff'][b.color]}"/><line x1="${b.x}" y1="${b.z}" x2="${b.x + b.dx * 1.4}" y2="${b.z + b.dz * 1.4}" stroke="#fff" stroke-width=".15"/><text x="${b.x}" y="${b.z}" font-size="1">${q}</text>`
          )
          .join('');
      s +=
        mundo.ventiladores
          .map(
            ventilador =>
              `<rect x="0" y="${-ventilador.ancho / 2}" width="${ventilador.largo}" height="${ventilador.ancho}" fill="#fff3" transform="translate(${ventilador.x} ${ventilador.z}) rotate(${Math.atan2(ventilador.dz, ventilador.dx) * G})"/>`
          )
          .join('') +
        mundo.impulsos
          .map(
            b =>
              `<path d="M${-b.largo / 2},${-b.ancho / 2}L${b.largo / 2},0L${-b.largo / 2},${b.ancho / 2}z" fill="#fd0" transform="translate(${b.x} ${b.z}) rotate(${Math.atan2(b.dz, b.dx) * G})"/>`
          )
          .join('');
      s +=
        mundo.aspas
          .map(aspa => `<circle cx="${aspa.x}" cy="${aspa.z}" r="${aspa.largo}" fill="#f003"/>`)
          .join('') +
        mundo.moviles
          .map(
            movil =>
              `<g fill="#f0a"><rect x="${-movil.ancho / 2}" y="${-movil.largo / 2}" width="${movil.ancho}" height="${movil.largo}" transform="translate(${movil.x} ${movil.z}) rotate(${-movil.giro * G})"/><line x1="${movil.x - movil.recorridoX}" y1="${movil.z - movil.recorridoZ}" x2="${movil.x + movil.recorridoX}" y2="${movil.z + movil.recorridoZ}" stroke="#f0a" stroke-width=".2"/></g>`
          )
          .join('');
      s +=
        mundo.bloques
          .map(
            b =>
              `<rect x="${b.x - 0.3}" y="${b.z - 0.3}" width=".6" height=".6" fill="#fff" stroke="#000" stroke-width=".08"/>`
          )
          .join('') +
        mundo.hoyos
          .map(
            copa =>
              `<circle cx="${copa.x}" cy="${copa.z}" r=".5" fill="#000" stroke="#ff0" stroke-width=".15"/>`
          )
          .join('') +
        `<circle cx="${mundo.salida.x}" cy="${mundo.salida.z}" r=".35" fill="#fff" stroke="#000" stroke-width=".1"/>`;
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
      h += `<figure><svg width="${W * e}" height="${H * e}" viewBox="${k.x0 - 3} ${k.z0 - 3} ${W} ${H}">${s}</svg>${i + 1} ${d.nombre} · par ${d.par} · ${distNav(mundo.nav, mundo.salida.x, mundo.salida.z).toFixed(0)} u</figure>`;
    }
  }
}
writeFileSync(sal, h);
