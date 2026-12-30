/* Lo que se dibuja encima de la escena: contornos, manijas, medidas y carteles */

import { ADORNOS } from '../escena/adornos/adornos';
import { bordes, caras } from '../mapas/caras';
import { aHoyo, con, esCamino } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { altoDePieza, alturaDelPiso } from './armar';
import { anguloEnPantalla, asasDeLaPieza } from './asas';
import { enPantalla } from './camara';
import { bordeDebajo } from './debajo';
import type { Editor } from './editor';
import { r2, type Asa, type Gesto } from './tipos';
import { trazoAPieza } from './trazo';

export function dibujarLinea(
  ed: Editor,
  l: { x: number; y: number; z: number }[],
  col: string,
  w: number,
  cierra = false,
  raya: number[] = []
) {
  const c = ed.cx;
  if (l.some(q => q.z > 1)) {
    return;
  }

  for (const [cl, an] of [
    ['#1d1538', w + 4],
    [col, w]
  ] as const) {
    c.beginPath();
    l.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
    if (cierra) {
      c.closePath();
    }

    c.setLineDash(cl === col ? raya : []);
    c.lineDashOffset = -ed.latido * 18;
    c.strokeStyle = cl;
    c.lineWidth = an;
    c.lineJoin = c.lineCap = 'round';
    c.stroke();
  }

  c.setLineDash([]);
}
/** Lugar que ocupa un objeto: medio ancho, medio largo, desde y hasta qué altura */
export function huellaDe(p: Pieza): [number, number, number, number] {
  const a = con(p);
  switch (p.t) {
    case 'muro':
      return a.as ? [a.la / 2, a.la / 2, 0, 0.5] : [a.la / 2, 0.16, 0, 0.5];
    case 'caja':
    case 'movil':
      return [a.an / 2, a.la / 2, 0, a.al];
    case 'impulso':
      return [a.an / 2, a.la / 2, 0, 0.1];
    case 'torre':
      return [a.an / 2, a.la / 2, -3, 0.1];
    case 'gente':
      return [1.1, 1.1, -1, 3];
    case 'adorno': {
      const r = (ADORNOS[a.q]?.radio ?? 1) * a.s;
      return [r, r, 0, ADORNOS[a.q]?.plano ? 0.1 : r * 1.6];
    }
    case 'aspa':
      return [0.6, 0.6, 0, 0.7];
    case 'ventilador':
      return [0.7, 0.7, 0, 2.3];
    case 'salto':
      return [0.8, 0.8, 0, 0.2];
    case 'hoyo':
      return [0.45, 0.45, 0, 3.2];
    case 'portal':
      return [0.8, 0.8, 0, 0.9];
    case 'negro':
    case 'tornado':
      return [1.1, 1.1, 0, 1.8];
    case 'viento':
      return [1.3, 1.3, -1, 1];
    case 'bumper':
      return [0.7, 0.7, 0, 0.5];
    default:
      return [0.5, 0.5, 0, 0.9];
  }
}
export function dibujarContorno(ed: Editor, p: Pieza, col: string) {
  if (esCamino(p)) {
    for (const b of bordes(p)) {
      dibujarLinea(ed, [enPantalla(ed, b.a[0], b.a[1], b.ha), enPantalla(ed, b.b[0], b.b[1], b.hb)], col, 4);
    }

    return;
  }

  if (p.t === 'impulso') {
    dibujarLinea(ed, dibujarImpulso(ed, p), col, 4, true);
    return;
  } // sigue la pendiente

  const y = altoDePieza(ed, p);
  const [a, b] = huellaDe(p);
  const red =
    !['muro', 'caja', 'movil', 'impulso', 'torre', 'gente'].includes(p.t) || (p.t === 'muro' && !!p.as);
  const l = red
    ? Array.from({ length: 28 }, (_, i) =>
        aHoyo(p, Math.cos((i * Math.PI) / 14) * a, Math.sin((i * Math.PI) / 14) * b)
      )
    : (
        [
          [-a, -b],
          [a, -b],
          [a, b],
          [-a, b]
        ] as const
      ).map(q => aHoyo(p, q[0], q[1]));
  dibujarLinea(
    ed,
    l.map(q => enPantalla(ed, q[0], q[1], y + 0.05)),
    col,
    4,
    true
  );
  if (p.t === 'aspa') {
    dibujarLinea(
      ed,
      Array.from({ length: 40 }, (_, i) =>
        aHoyo(p, Math.cos((i * Math.PI) / 20) * con(p).la, Math.sin((i * Math.PI) / 20) * con(p).la)
      ).map(q => enPantalla(ed, q[0], q[1], y + 0.1)),
      col,
      2,
      true,
      [6, 8]
    );
  }

  if (p.t === 'negro' || p.t === 'tornado') {
    dibujarLinea(
      ed,
      Array.from({ length: 40 }, (_, i) =>
        aHoyo(
          p,
          Math.cos((i * Math.PI) / 20) * (p.t === 'negro' ? 3.2 : 2.3),
          Math.sin((i * Math.PI) / 20) * (p.t === 'negro' ? 3.2 : 2.3)
        )
      ).map(q => enPantalla(ed, q[0], q[1], y + 0.1)),
      col,
      2,
      true,
      [6, 8]
    );
  }

  if (p.t === 'movil') {
    const q = con(p);
    const u = aHoyo(p, -q.rx, -q.rv);
    const w = aHoyo(p, q.rx, q.rv);
    dibujarLinea(
      ed,
      [enPantalla(ed, u[0], u[1], y + 0.2), enPantalla(ed, w[0], w[1], y + 0.2)],
      '#ffc83d',
      3,
      false,
      [7, 8]
    );
  }

  if (p.t === 'portal') {
    const o = ed.hoyo.piezas.find(q => q.t === 'portal' && q.par === p.par && q.i !== p.i);
    if (o) {
      dibujarLinea(
        ed,
        [enPantalla(ed, p.x, p.v, y + 0.6), enPantalla(ed, o.x, o.v, altoDePieza(ed, o) + 0.6)],
        '#ff8ad0',
        3,
        false,
        [4, 10]
      );
    }
  }
}
/** El contorno de un acelerador, apoyado en el piso punto por punto */
export function dibujarImpulso(ed: Editor, p: Pieza) {
  const [a, b] = huellaDe(p);
  const y0 = altoDePieza(ed, p);
  const l: [number, number][] = [];
  for (const [u, v, w, z] of [
    [-a, -b, a, -b],
    [a, -b, a, b],
    [a, b, -a, b],
    [-a, b, -a, -b]
  ]) {
    for (let k = 0; k < 8; k++) {
      l.push([u + ((w - u) * k) / 8, v + ((z - v) * k) / 8]);
    }
  }

  return l.map(([u, s]) => {
    const [x, v] = aHoyo(p, u * 0.98, s * 0.98);
    const y = alturaDelPiso(ed, x, v);
    return enPantalla(ed, x, v, (Math.abs(y - y0) < 1.7 * Math.hypot(u, s) ? y : y0) + 0.05);
  });
}
export function dibujarAsa(ed: Editor, a: Asa, activa: boolean) {
  const c = ed.cx;
  const R = a.ic === 'mas' ? 9 : a.ic === 'punto' ? 11 : 17;
  const sel = a.ic === 'punto' && a.k === 'v' + ed.vert;
  c.save();
  c.translate(a.sx, a.sy);
  c.beginPath();
  c.arc(0, 0, R, 0, 7);
  c.fillStyle = activa || sel ? '#ffc83d' : a.ic === 'mas' ? '#ffffffcc' : '#ffffff';
  c.strokeStyle = '#1d1538';
  c.lineWidth = 3;
  c.fill();
  c.stroke();
  c.strokeStyle = c.fillStyle = '#1d1538';
  c.lineCap = c.lineJoin = 'round';
  const pu = (x: number, y: number, g: number, s = 5.5) => {
    c.save();
    c.translate(x, y);
    c.rotate(g);
    c.beginPath();
    c.moveTo(s, 0);
    c.lineTo(-s * 0.7, s * 0.85);
    c.lineTo(-s * 0.7, -s * 0.85);
    c.closePath();
    c.fill();
    c.restore();
  };

  if (a.ic === 'flecha' || a.ic === 'va') {
    c.rotate(a.a ?? 0);
    pu(8, 0, 0);
    pu(-8, 0, Math.PI);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-5, 0);
    c.lineTo(5, 0);
    c.stroke();
  } else if (a.ic === 'alto') {
    pu(0, -8, -Math.PI / 2);
    pu(0, 8, Math.PI / 2);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, -5);
    c.lineTo(0, 5);
    c.stroke();
  } else if (a.ic === 'gira') {
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 7.5, -2.4, 1.6);
    c.stroke();
    pu(-1, 7.5, Math.PI, 5);
  } else if (a.ic === 'mas') {
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(4, 0);
    c.moveTo(0, -4);
    c.lineTo(0, 4);
    c.stroke();
  }

  c.restore();
}
export function dibujarAyudas(ed: Editor) {
  const c = ed.cx;
  const k = Math.min(2, devicePixelRatio);
  const W = innerWidth;
  const H = innerHeight;
  if (ed.lz.width !== Math.round(W * k) || ed.lz.height !== Math.round(H * k)) {
    ed.lz.width = Math.round(W * k);
    ed.lz.height = Math.round(H * k);
  }

  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, W, H);
  if (ed.previa) {
    return;
  }

  const g = ed.gesto;
  for (const p of ed.hoyo.piezas) {
    if (p.t === 'viento' && !(g?.t === 'mover' && g.l.some(q => q.i === p.i))) {
      dibujarViento(ed, p, p.x, p.v);
    }
  }

  if (g?.t !== 'mover') {
    for (const p of ed.elegidas) {
      dibujarContorno(ed, p, g?.t === 'asa' && g.tapa ? '#ff3d5e' : '#ffc83d');
    }
  }

  if (g?.t === 'mover') {
    const q = g.d;
    if (g.tapa) {
      dibujarContorno(ed, { ...q }, '#ff3d5e');
      if (ed.cursor) {
        dibujarRotulo(ed, 'Tapa el hoyo', ed.cursor, '#d81f45');
      }
    } else if (['negro', 'tornado'].includes(q.t)) {
      dibujarContorno(ed, { ...q }, '#ffffff');
    } else if (q.t === 'viento') {
      dibujarViento(ed, q, q.x, q.v);
    }

    if (g.en) {
      const s = enPantalla(ed, g.en[0], g.en[1], q.h);
      c.beginPath();
      c.arc(s.x, s.y, 13 + Math.sin(ed.latido * 9) * 3, 0, 7);
      c.strokeStyle = '#1d1538';
      c.lineWidth = 9;
      c.stroke();
      c.strokeStyle = '#ffc83d';
      c.lineWidth = 5;
      c.stroke();
    }
  }

  if (g?.t === 'dibujo' && g.l.length > 1) {
    const p = trazoAPieza(ed, g.l, g.h);
    if (p) {
      c.globalAlpha = 0.75;
      for (const q of caras(p)) {
        c.beginPath();
        q.p.forEach(([x, v], i) => {
          const s = enPantalla(ed, x, v, q.h[i]);
          if (i) {
            c.lineTo(s.x, s.y);
          } else {
            c.moveTo(s.x, s.y);
          }
        });
        c.closePath();
        c.fillStyle = ed.tema.piso;
        c.strokeStyle = ed.tema.piso;
        c.lineWidth = 1;
        c.fill();
        c.stroke();
      }

      c.globalAlpha = 1;
      for (const b of bordes(p)) {
        dibujarLinea(
          ed,
          [enPantalla(ed, b.a[0], b.a[1], b.ha), enPantalla(ed, b.b[0], b.b[1], b.hb)],
          '#ffffff',
          3
        );
      }
    }
  }

  if (g?.t === 'marco') {
    c.fillStyle = '#ffc83d33';
    c.strokeStyle = '#ffc83d';
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    c.fillRect(g.x, g.y, g.x1 - g.x, g.y1 - g.y);
    c.strokeRect(g.x, g.y, g.x1 - g.x, g.y1 - g.y);
    c.setLineDash([]);
  }

  if (ed.herr === 'pared' && ed.cursor) {
    const b = bordeDebajo(ed, ed.cursor.x, ed.cursor.y);
    if (b) {
      dibujarLinea(
        ed,
        [enPantalla(ed, b.b.a[0], b.b.a[1], b.b.ha + 0.3), enPantalla(ed, b.b.b[0], b.b.b[1], b.b.hb + 0.3)],
        b.abierto ? '#7dff8a' : '#ff5b6e',
        7
      );
    }
  }

  if (ed.herr === 'pared') {
    for (const p of ed.hoyo.piezas) {
      if (p.ab?.length && esCamino(p)) {
        const ab = new Set(p.ab);
        for (const b of bordes(p)) {
          if (ab.has(b.k)) {
            dibujarLinea(
              ed,
              [enPantalla(ed, b.a[0], b.a[1], b.ha + 0.05), enPantalla(ed, b.b[0], b.b[1], b.hb + 0.05)],
              '#7dff8a',
              3,
              false,
              [6, 7]
            );
          }
        }
      }
    }
  }

  for (const p of ed.hoyo.piezas) {
    if (
      p.t === 'cubo' &&
      p.po?.length &&
      !(g?.t === 'mover' && g.l.some(q => q.i === p.i)) &&
      !ed.avs.some(a => a.p === p.i)
    ) {
      dibujarChapa(ed, p);
    }
  }

  if (!g) {
    for (const a of ed.avs) {
      const p = a.p ? ed.pieza(a.p) : null;
      if (!p) {
        continue;
      }

      const s = enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 1.2);
      const b = Math.sin(ed.latido * 5) * 3;
      if (s.z > 1) {
        continue;
      }

      c.beginPath();
      c.arc(s.x, s.y - 14 + b, 13, 0, 7);
      c.fillStyle = a.mal ? '#ff3d5e' : '#ffa51f';
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      c.fill();
      c.stroke();
      c.fillStyle = '#fff';
      c.font = '900 17px Rubik';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('!', s.x, s.y - 13 + b);
    }
  }

  const act = g?.t === 'asa' ? g.k : '';
  for (const a of asasDeLaPieza(ed)) {
    if (!act || a.k === act) {
      dibujarAsa(ed, a, a.k === act);
    }
  }

  if (g?.t === 'asa' && g.movio) {
    dibujarMedida(ed, g);
  }
}
/** Chapita sobre las cajas con poderes propios: un rayo y cuántos son */
export function dibujarChapa(ed: Editor, p: Pieza) {
  const c = ed.cx;
  const q = enPantalla(ed, p.x, p.v, altoDePieza(ed, p) + 1.15);
  if (q.z > 1) {
    return;
  }

  const n = String(p.po!.length);
  c.save();
  c.translate(q.x, q.y - 13);
  c.font = '900 15px Rubik';
  const w = 23 + c.measureText(n).width;
  c.beginPath();
  c.roundRect(-w / 2 - 6, -12, w + 12, 24, 7);
  c.fillStyle = '#ffc83d';
  c.strokeStyle = '#1d1538';
  c.lineWidth = 3;
  c.fill();
  c.stroke();
  c.fillStyle = '#1d1538';
  const x = -w / 2 + 6;
  c.beginPath();
  [
    [2, -8],
    [-5, 1.5],
    [-0.5, 1.5],
    [-2, 8],
    [5, -1.8],
    [0.6, -1.8]
  ].forEach(([a, b], i) => (i ? c.lineTo(x + a, b) : c.moveTo(x + a, b)));
  c.closePath();
  c.fill();
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(n, x + 11, 1);
  c.restore();
}
export function dibujarViento(ed: Editor, p: Pieza, x: number, v: number) {
  const y = ed.m.salida.y + 2;
  const c = ed.cx;
  const q = enPantalla(ed, x, v, y);
  if (q.z > 1) {
    return;
  }

  const a = anguloEnPantalla(ed, { ...p, x, v }, 0);
  const on = ed.sel.has(p.i);
  c.save();
  c.translate(q.x, q.y);
  c.beginPath();
  c.arc(0, 0, 25, 0, 7);
  c.fillStyle = on ? '#ffc83d' : '#ffffff';
  c.strokeStyle = '#1d1538';
  c.lineWidth = 3;
  c.fill();
  c.stroke();
  c.rotate(a);
  c.strokeStyle = '#2aa9d8';
  c.lineWidth = 4;
  c.lineCap = 'round';
  for (const d of [-8, 0, 8]) {
    const s = ((((ed.latido * 30 + d * 3) % 12) + 12) % 12) - 6;
    c.beginPath();
    c.moveTo(-9 + s, d);
    c.lineTo(5 + s, d);
    c.stroke();
  }

  c.restore();
}
/** Medida que se está cambiando, al lado del dedo */
export function dibujarMedida(ed: Editor, g: Extract<Gesto, { t: 'asa' }>) {
  const p = ed.pieza(g.i);
  const q = ed.cursor;
  if (!p || !q || (ed.facil && g.k !== 'alza')) {
    return;
  }

  const a = con(p);
  const T: Record<string, string> = {
    fin: `${r2(a.la)}`,
    ini: `${r2(a.la)}`,
    largo: `${r2(a.la)}`,
    largo2: `${r2(a.la)}`,
    ancho: `${r2(a.an)}`,
    anchoT: `${r2(a.an)}`,
    arco: `${r2(Math.abs(a.gr))}°`,
    gira: `${r2(((p.g % 360) + 360) % 360)}°`,
    rampa: `${a.su > 0 ? '+' : ''}${r2(a.su)}`,
    alza: `${r2(p.h)}`,
    radio: `${r2(a.r)}`,
    radio2: `${r2(a.ri)}`,
    tam: `×${r2(a.s)}`,
    salto: `${r2(a.al)}`,
    va: `${r2(a.rx)} ; ${r2(a.rv)}`,
    punta0: `${r2(a.la)}`,
    punta1: `${r2(a.la)}`
  };
  const t = T[g.k];
  if (t) {
    dibujarRotulo(ed, t, q);
  }
}
export function dibujarRotulo(ed: Editor, t: string, q: { x: number; y: number }, col = '#1d1538') {
  const c = ed.cx;
  c.font = '700 16px Rubik';
  const w = c.measureText(t).width + 18;
  const x = Math.min(q.x + 20, innerWidth - w - 6);
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, q.y - 46, w, 28, 7);
  c.fill();
  c.fillStyle = '#fff';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(t, x + 9, q.y - 31);
}
