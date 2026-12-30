/* El creador de mapas sin gráficos: el archivo no pierde nada, las 7 canchas pasan enteras por el formato y los avisos se arreglan solos. npx tsx pruebas/mapas.ts */

import { CANCHAS } from '../src/canchas/indice';
import { FICHAS, ORDEN } from '../src/editor/paleta';
import { ADORNOS } from '../src/escena/adornos/adornos';
import { aDatos } from '../src/mapas/aDatos';
import { escribir, leer } from '../src/mapas/archivo';
import { arreglar } from '../src/mapas/arreglar';
import { avisos } from '../src/mapas/avisos';
import { conectar } from '../src/mapas/conectar';
import { deDatos } from '../src/mapas/deDatos';
import { mapaNuevo } from '../src/mapas/nuevo';
import { DEF } from '../src/mapas/piezas';
import { despejar, foto, tapan, tapones } from '../src/mapas/tapar';
import type { HoyoMapa, Mapa, Pieza, Tipo } from '../src/mapas/tipos';
import { compilar } from '../src/mundo/compilar';
import { distNav } from '../src/mundo/navegar';
import { suelo } from '../src/mundo/suelo';
import type { Mundo } from '../src/mundo/tipos';
import './comun/azar';

const orden = (o: unknown): unknown => {
  if (Array.isArray(o)) {
    return o.map(orden);
  }

  if (o && typeof o === 'object') {
    return Object.fromEntries(
      Object.entries(o)
        .filter(([, v]) => v !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => [k, orden(v)])
    );
  }

  return o;
};
const J = (o: unknown) => JSON.stringify(orden(o));
let mal = 0;
const dice = (ok: boolean, t: string) => {
  if (!ok) {
    mal++;
  }

  console.log(`${ok ? '✓' : '✗'} ${t}`);
};
const ida = (mapa: Mapa) => leer(escribir(mapa));
const area = (mundo: Mundo) => {
  let s = 0;
  for (let i = 0; i < mundo.piso.length; i += 9) {
    const q = mundo.piso;
    s += Math.abs((q[i + 3] - q[i]) * (q[i + 8] - q[i + 2]) - (q[i + 6] - q[i]) * (q[i + 5] - q[i + 2])) / 2;
  }

  return s;
};
const largo = (mundo: Mundo, p: boolean) =>
  mundo.costados
    .filter(costado => costado.pared === p)
    .reduce((a, costado) => a + Math.hypot(costado.a.x - costado.b.x, costado.a.z - costado.b.z), 0);
const D = (mundo: Mundo) => distNav(mundo.nav, mundo.salida.x, mundo.salida.z);
{
  // --- las canchas del juego, convertidas en mapa y de vuelta ---
  const dif: string[] = [];
  const solos: string[] = [];
  const lejos: string[] = [];
  const pares: number[] = [];
  let n = 0;
  let ms = 0;
  let peor = 0;
  for (const c of CANCHAS) {
    c.hoyos.forEach((datos, i) => {
      const mundo = compilar(datos);
      const mapa: Mapa = { ...mapaNuevo('x'), hoyos: [deDatos(datos)] };
      const hoyo = ida(mapa).hoyos[0];
      const e = aDatos(hoyo);
      const m1 = compilar({ ...e, enlaces: datos.enlaces }, true);
      const t = performance.now();
      n++;
      if (J(hoyo) !== J(mapa.hoyos[0])) {
        dif.push(`${c.id} ${i + 1}: el archivo cambió algo`);
      }

      const v = [
        [area(mundo), area(m1), 0.2],
        [largo(mundo, true), largo(m1, true), 2],
        [largo(mundo, false), largo(m1, false), 2],
        [D(mundo), D(m1), 0.8],
        [mundo.cajas.length, m1.cajas.length, 0],
        [mundo.portales.length, m1.portales.length, 0],
        [mundo.salida.y, m1.salida.y, 0.01]
      ];
      v.forEach(([p, q, tol], k) => {
        if (!(Math.abs(p - q) <= tol)) {
          dif.push(
            `${c.id} ${i + 1}: ${['área', 'paredes', 'bordes abiertos', 'camino', 'cajas', 'portales', 'altura'][k]} ${p.toFixed(2)} → ${q.toFixed(2)}`
          );
        }
      });
      // sin nada escrito a mano: los huecos, los saltadores y el par tienen que salir solos
      const s: HoyoMapa = {
        ...hoyo,
        par: 0,
        piezas: hoyo.piezas.map(p => {
          if (p.t !== 'salto') {
            return p;
          }

          const { dx: _dx, dv: _dv, ...q } = p;
          return q;
        })
      };
      const z = aDatos(s);
      const m2 = conectar(z, s);
      if (!(D(m2) < Infinity)) {
        solos.push(`${c.id} ${i + 1}`);
      }

      pares.push(z.par - datos.par);
      if (Math.abs(z.par - datos.par) > 2) {
        lejos.push(`${c.id} ${i + 1} (${z.par} contra ${datos.par})`);
      }

      const q = performance.now() - t;
      ms += q;
      peor = Math.max(peor, q);
    });
  }

  dice(
    !dif.length,
    `${n} hoyos del juego pasan por el formato de mapa y quedan iguales${dif.length ? ':\n  ' + dif.join('\n  ') : ''}`
  );
  dice(
    !solos.length,
    `en los ${n} se encuentra solo el camino de la salida al hoyo, con sus saltos${solos.length ? '. Fallan: ' + solos.join(', ') : ''}. Media ${(ms / n).toFixed(0)} ms, peor ${peor.toFixed(0)}`
  );
  // el par automático del creador solo mira el largo; los hoyos del juego además cuentan obstáculos, así que alcanza con que no se aleje más de dos (salvo Gran salto, donde el largo se hace volando)
  dice(
    lejos.length <= 1,
    `par calculado contra el elegido a mano: igual en ${pares.filter(p => !p).length}, a uno en ${pares.filter(p => Math.abs(p) === 1).length}, a dos en ${pares.filter(p => Math.abs(p) === 2).length}${lejos.length ? `, a más en ${lejos.join(', ')}` : ''}`
  );
}
{
  // --- un hoyo con todas las piezas, dadas vuelta y con decimales ---
  const T = Object.keys(DEF) as Tipo[];
  const piezas: Pieza[] = T.map((t, i) => ({
    i: i + 1,
    t,
    x: (i % 6) * 7.123,
    v: ((i / 6) | 0) * 7.77,
    h: (i % 5) * 0.37,
    g: i * 23.5,
    ...DEF[t],
    col: '#12ab9f',
    cw: '#ff00aa',
    gru: 3,
    fija: true,
    hie: t === 'recto' || undefined,
    po: t === 'cubo' ? ['ghost', 'ice'] : undefined,
    ab: t === 'recto' ? ['b', 'i'] : undefined
  })) as Pieza[];
  Object.keys(ADORNOS).forEach((q, k) =>
    piezas.push({ i: 100 + k, t: 'adorno', q, x: k, v: -20, h: -3, g: k * 7, s: 1.25, c: 2 })
  );
  const m = mapaNuevo('Todo junto', 'Prueba');
  m.amb = {
    ...m.amb,
    tema: 'neon',
    col: { piso: '#123456', cielo1: '#abcdef' },
    tinta: true,
    estrellas: false,
    hora: 'noche',
    luz: 1.3,
    torres: 0.5,
    gente: 2,
    bicho: false,
    musica: 3,
    sucesos: ['ovni', 'nieve'],
    cada: 22
  };
  m.lema = 'Con "comillas" y ñandú';
  m.hoyos = [
    {
      nombre: 'Uno',
      par: 4,
      piezas,
      hielo: true,
      moco: true,
      poderes: ['swap'],
      reloj: -1,
      col: { piso: '#00ff00' }
    },
    m.hoyos[0]
  ];
  const limpio = J(m);
  const v = ida(m);
  dice(
    J(v) === limpio && J(ida(v)) === limpio,
    `un mapa con las ${T.length} piezas y los ${Object.keys(ADORNOS).length} adornos se guarda y se abre idéntico (${(escribir(m).length / 1024).toFixed(0)} KB)`
  );
  let ok = true;
  try {
    conectar(aDatos(m.hoyos[0]), m.hoyos[0]);
    avisos(m.hoyos[0]);
  } catch (e) {
    ok = false;
    console.log(e);
  }

  dice(ok, 'ese hoyo se arma sin errores');
}
{
  // --- avisos y arreglos: de un hoyo roto a uno jugable, tocando solo los botones ---
  const casos: [string, HoyoMapa][] = [
    ['vacío', { nombre: '', par: 0, piezas: [] }],
    ['sin nada encima', { nombre: '', par: 0, piezas: [{ i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 30 }] }],
    [
      'cosas en el aire',
      {
        nombre: '',
        par: 0,
        piezas: [
          { i: 1, t: 'disco', x: 0, v: 0, h: 0, g: 0 },
          { i: 2, t: 'salida', x: 20, v: 0, h: 0, g: 0 },
          { i: 3, t: 'hoyo', x: -20, v: 9, h: 0, g: 0 },
          { i: 4, t: 'bumper', x: 0, v: 30, h: 0, g: 0 },
          { i: 5, t: 'portal', x: 1, v: 1, h: 0, g: 0, par: 0 }
        ]
      }
    ],
    [
      'dos islas',
      {
        nombre: '',
        par: 0,
        piezas: [
          { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0 },
          { i: 2, t: 'recto', x: 14, v: 22, h: 1, g: 40 },
          { i: 3, t: 'salida', x: 0, v: -2, h: 0, g: 0 },
          { i: 4, t: 'hoyo', x: 14, v: 22, h: 0, g: 0 }
        ]
      }
    ],
    [
      'todo encimado',
      {
        nombre: '',
        par: 0,
        piezas: [
          { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0 },
          { i: 2, t: 'salida', x: 0, v: 0, h: 0, g: 0 },
          { i: 3, t: 'hoyo', x: 0, v: 0, h: 0, g: 0 },
          { i: 4, t: 'caja', x: 0, v: 0, h: 0, g: 0 }
        ]
      }
    ]
  ];
  for (const [n, h] of casos) {
    const de = avisos(h).map(aviso => aviso.id);
    let v = 0;
    for (; v < 12; v++) {
      const aviso = avisos(h).find(a => a.arreglo);
      if (!aviso) {
        break;
      }

      arreglar(h, aviso);
    }

    const q = avisos(h);
    const mundo = conectar(aDatos(h), h);
    dice(
      !q.length && D(mundo) < Infinity,
      `${n}: ${de.join(', ')} → ${q.length ? 'quedan ' + q.map(aviso => aviso.id).join(', ') : 'jugable'} en ${v} arreglos`
    );
  }
}
{
  // --- nada tapa un hoyo ni se corre solo: lo que ya estaba vuelve a su lugar, y lo que aparece sin que nadie elija dónde busca un lugar libre ---
  const T: Tipo[] = [
    'bumper',
    'negro',
    'tornado',
    'salto',
    'portal',
    'aspa',
    'muro',
    'caja',
    'movil',
    'adorno'
  ];
  const m: string[] = [];
  const lej: Record<string, number> = {};
  let n = 0;
  let movidas = 0;
  let ms = 0;
  const dos = (h: HoyoMapa, t: Tipo, k: number) => {
    const H = h.piezas.find(p => p.t === 'hoyo')!;
    const a = k * 2.4;
    const d = (k % 6) * 0.35;
    return {
      ...DEF[t],
      ...(t === 'adorno' ? { r: 1 } : {}),
      ...(t === 'movil' ? { rx: k % 2 } : {}),
      i: 90 + k,
      t,
      x: H.x + Math.cos(a) * d,
      v: H.v + Math.sin(a) * d,
      h: 0,
      g: k * 37
    } as Pieza;
  };

  let vuelven = 0;
  const suelta = (h: HoyoMapa, que: string, f: () => Pieza) => {
    const antes = foto(h.piezas);
    const i = f().i;
    const puesta = JSON.stringify(h.piezas.find(p => p.i === i));
    const tapaba = tapones(h, antes).some(p => p.i === i);
    const t = performance.now();
    despejar(h, antes);
    ms = Math.max(ms, performance.now() - t);
    n++;
    const p = h.piezas.find(q => q.i === i);
    const a = antes.get(i);
    if (!p) {
      m.push(`${que} desapareció`);
      return;
    }

    if (!tapaba && JSON.stringify(p) !== puesta) {
      m.push(`${que} se corrió sin tapar nada`);
    }

    if (tapaba && a) {
      vuelven++;
      if (JSON.stringify(p) !== a) {
        m.push(`${que} no volvió a su lugar`);
      }
    }

    if (tapaba && !a) {
      movidas++;
      const o = JSON.parse(puesta);
      const d = Math.hypot(p.x - o.x, p.v - o.v);
      lej[que] = Math.max(lej[que] ?? 0, d);
      if (d > 7) {
        m.push(`${que} se fue a ${d.toFixed(1)}`);
      }
    }

    const q = tapan(h).filter(par => par.p === p || par.h === p);
    const mundo = compilar(aDatos(h, true), true);
    const y = suelo(mundo, p.x, -p.v);
    if (q.length && !a) {
      m.push(`${que} queda tapando`);
    }

    if (Number.isNaN(y) && p.t !== 'hoyo') {
      m.push(`${que} quedó en el aire`);
    }
  };

  for (const t of T) {
    for (let k = 0; k < 36; k++) {
      const h: HoyoMapa = {
        nombre: '',
        par: 0,
        piezas: [
          {
            i: 1,
            t: k % 3 ? 'recto' : 'disco',
            x: 0,
            v: 0,
            h: 0,
            g: (k % 4) * 20,
            ...(k % 3 ? { la: 14, an: k % 3 > 1 ? 7 : 4.4 } : { r: 6 })
          },
          { i: 2, t: 'salida', x: 0, v: -3, h: 0, g: 0 },
          { i: 3, t: 'hoyo', x: 0, v: k % 2 ? 1.5 : 0, h: 0, g: 0 }
        ]
      };
      suelta(h, t, () => {
        const p = dos(h, t, k);
        h.piezas.push(p);
        return p;
      });
    }
  }

  for (const t of T.filter(tipo => tipo !== 'tornado')) {
    for (let k = 0; k < 12; k++) {
      const h: HoyoMapa = {
        nombre: '',
        par: 0,
        piezas: [
          { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, la: 20, an: 7 },
          { i: 2, t: 'salida', x: 0, v: -8, h: 0, g: 0 },
          { i: 3, t: 'hoyo', x: 0, v: 7, h: 0, g: 0 },
          { ...dos({ nombre: '', par: 0, piezas: [{ i: 0, t: 'hoyo', x: 0, v: -1, h: 0, g: 0 }] }, t, k) }
        ]
      };
      suelta(h, 'hoyo', () => {
        const H = h.piezas[2];
        H.x = h.piezas[3].x;
        H.v = h.piezas[3].v;
        return H;
      });
    }
  }

  // de a varios bumpers alrededor: el último no puede cerrar la única entrada que queda
  for (let k = 0; k < 20; k++) {
    const h: HoyoMapa = {
      nombre: '',
      par: 0,
      piezas: [
        { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, la: 20, an: 9 },
        { i: 2, t: 'salida', x: 0, v: -8, h: 0, g: 0 },
        { i: 3, t: 'hoyo', x: 0, v: 2, h: 0, g: 0 }
      ]
    };
    for (let j = 0; j < 9; j++) {
      suelta(h, 'rodeo', () => {
        const a = ((j + k * 0.13) * Math.PI) / 3.5;
        const p: Pieza = {
          i: 10 + j,
          t: 'bumper',
          x: Math.cos(a) * 1.55,
          v: 2 + Math.sin(a) * 1.55,
          h: 0,
          g: 0
        };
        h.piezas.push(p);
        return p;
      });
    }

    if (tapan(h).length) {
      m.push(`rodeo ${k} cerrado`);
    }
  }

  dice(
    !m.length,
    `nada tapa un hoyo: ${n} piezas soltadas encima o pegadas, ${vuelven} volvieron a donde estaban y ${movidas} recién creadas buscaron lugar (${Object.entries(
      lej
    )
      .map(([a, b]) => `${a} ${b.toFixed(1)}`)
      .join(
        ', '
      )}), ${ms.toFixed(0)} ms la peor${m.length ? ` | MAL ${m.length}: ${[...new Set(m)].slice(0, 8).join('; ')}` : ''}`
  );
  const h = {
    nombre: '',
    par: 0,
    piezas: [
      { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, la: 14 },
      { i: 2, t: 'salida', x: 0, v: -5, h: 0, g: 0 },
      { i: 3, t: 'hoyo', x: 0, v: 3, h: 0, g: 0 },
      { i: 4, t: 'bumper', x: 0.9, v: 3, h: 0, g: 0 }
    ]
  } as HoyoMapa;
  const ant = foto(h.piezas);
  h.piezas[3].c = 2;
  dice(
    !despejar(h, ant) && h.piezas[3].x === 0.9 && avisos(h).some(aviso => aviso.id === 'estrecho'),
    'un mapa viejo con algo pegado al hoyo no se toca solo: avisa y ofrece correrlo'
  );
}
{
  // --- basura: nada de lo que venga en un archivo puede romper el juego ---
  let n = 0;
  let raros = 0;
  const base = escribir({ ...mapaNuevo('b'), hoyos: [deDatos(CANCHAS[4].hoyos[2])] });
  for (let k = 0; k < 400; k++) {
    let s = base;
    for (let j = 0; j < 1 + (k % 9); j++) {
      const i = (Math.random() * s.length) | 0;
      s =
        s.slice(0, i) +
        ['', '9', '-', '"', '1e9', 'null', '{}', '[]', '.'][(Math.random() * 9) | 0] +
        s.slice(i + ((Math.random() * 4) | 0));
    }

    try {
      const mapa = leer(s);
      n++;
      if (k % 8 === 0) {
        for (const hoyo of mapa.hoyos) {
          conectar(aDatos(hoyo), hoyo);
        }
      }
    } catch (e) {
      if (!/mapa/i.test((e as Error).message)) {
        raros++;
        console.log((e as Error).message);
      }
    }
  }

  dice(!raros, `400 archivos dañados: ${n} se abren igual con lo que se entiende, el resto avisa`);
}
{
  // --- los dibujos de la paleta: uno por pieza ---
  const faltan = FICHAS.filter(f => !ORDEN.includes(f.id)).map(f => f.id);
  const sobran = ORDEN.filter(k => !FICHAS.some(f => f.id === k));
  dice(
    !faltan.length && !sobran.length,
    `${FICHAS.length} piezas del creador con su dibujo${faltan.length + sobran.length ? ` (faltan ${faltan.join(', ') || 'ninguna'}; sobran ${sobran.join(', ') || 'ninguna'}): correr npm run dibujar:fichas` : ''}`
  );
}
process.exitCode = mal ? 1 : 0;
