/* Panel de la pieza elegida */

import { ADORNOS } from '../../escena/adornos/adornos';
import { ASPECTOS } from '../../escena/adornos/aspectos';
import { GRUPOS, type Grupo } from '../../escena/adornos/tipos';
import { el, txt } from '../../interfaz/dom';
import { bordes } from '../../mapas/caras';
import { con, esCamino } from '../../mapas/piezas';
import { conCola } from '../../mapas/puntas';
import type { Pieza, Tipo } from '../../mapas/tipos';
import { hacerAccion } from '../acciones';
import { girarElegidas } from '../transformar';
import { quitarVertice } from '../asas';
import type { Editor } from '../editor';
import { E } from '../iconos';
import { nombreDe } from '../paleta';
import { abrirHoja, cerrarHoja, ponerAlDia } from '../paneles';
import { panelAtajos } from './atajos';
import { color, cuadro, elegidor, llave, numero, pon, titulo } from './campos';
import { resumen } from './prueba';

/* ---------- números de lo elegido (experto) ---------- */
type Campo = [k: string, n: string, op: { paso: number; min?: number; max?: number; u?: string }];
const M = { paso: 0.1, min: 0.2, max: 200 };
const AN: Campo = ['an', 'Ancho', M];
const LA: Campo = ['la', 'Largo', M];
const AL: Campo = ['al', 'Alto', { paso: 0.1, min: 0.05, max: 40 }];
const SU: Campo = ['su', 'Sube o baja', { paso: 0.1, min: -60, max: 60 }];
const PER: Campo = ['per', 'Segundos por vuelta', { paso: 0.5, min: -600, max: 600 }];
const FASE: Campo = ['fase', 'Arranque (0 a 1)', { paso: 0.05, min: -10, max: 10 }];
const CAMPOS: Partial<Record<Tipo, Campo[]>> = {
  hoyo: [['mas', 'Golpes que suma', { paso: 1, min: 0, max: 9 }]],
  recto: [AN, LA, SU],
  curva: [AN, ['r', 'Radio', M], ['gr', 'Ángulo', { paso: 5, min: -720, max: 720, u: '°' }], SU],
  esquina: [AN, LA, ['co', 'Corte', { paso: 0.1, min: 0, max: 100 }]],
  disco: [
    ['r', 'Radio', M],
    ['n', 'Lados', { paso: 1, min: 3, max: 200 }]
  ],
  anillo: [
    ['r', 'Radio', M],
    ['ri', 'Agujero', { paso: 0.1, min: 0, max: 200 }],
    ['gr', 'Vuelta', { paso: 5, min: -360, max: 360, u: '°' }],
    ['n', 'Lados', { paso: 1, min: 3, max: 200 }]
  ],
  escalera: [AN, LA, SU, ['n', 'Escalones', { paso: 1, min: 1, max: 200 }]],
  trazo: [AN],
  forma: [],
  muro: [LA],
  caja: [AN, LA, AL],
  salto: [['al', 'Altura del salto', { paso: 0.1, min: 0.2, max: 40 }]],
  ventilador: [['la', 'Alcance', M], AN, ['fz', 'Fuerza', { paso: 0.5, min: -200, max: 200 }]],
  aspa: [['n', 'Brazos', { paso: 1, min: 1, max: 24 }], ['la', 'Largo de cada uno', M], PER, FASE],
  impulso: [LA, AN],
  movil: [
    AN,
    LA,
    AL,
    ['rx', 'Recorrido a lo ancho', { paso: 0.1, min: -200, max: 200 }],
    ['rv', 'Recorrido a lo largo', { paso: 0.1, min: -200, max: 200 }],
    ['per', 'Segundos por ida y vuelta', { paso: 0.5, min: 0.4, max: 600 }],
    FASE
  ],
  portal: [['par', 'Pareja', { paso: 1, min: 0, max: 999 }]],
  viento: [['fz', 'Fuerza', { paso: 0.5, min: 0, max: 200 }]],
  torre: [AN, LA],
  adorno: [['s', 'Tamaño', { paso: 0.1, min: 0.05, max: 30, u: '×' }]]
};
let firma = '';
let alDia: (() => void)[] = [];
export function panelPropiedades(ed: Editor, solo = false) {
  const S = ed.elegidas;
  const u = ed.una;
  const f =
    S.map(p => p.i + p.t).join() +
    '|' +
    ed.vert +
    '|' +
    (u?.pts?.length ?? 0) +
    '|' +
    ed.k +
    (u
      ? [u.hie, u.fija, u.rec, u.ab?.length ?? 0, u.q, u.as, u.col, u.cw, u.po?.length ?? 0].join()
      : S.some(p => p.fija));
  if (solo && ed.hojaAbierta === 'datos' && f === firma) {
    alDia.forEach(q => q());
    return;
  }

  if (!solo && ed.hojaAbierta === 'datos') {
    cerrarHoja(ed);
    ponerAlDia(ed, false);
    return;
  }

  firma = f;
  alDia = [];
  const ids = [...ed.sel].join();
  const T = (c: string, g: (p: Pieza) => void) =>
    ed.hacer(() => {
      const l = ed.elegidas;
      for (const p of l) {
        if (
          l.length === 1 &&
          esCamino(p) &&
          (ed.sigue || ed.facil) &&
          ['la', 'gr', 'su', 'r', 'an', 'co'].includes(c)
        ) {
          conCola(p, ed.hoyo.piezas, () => g(p));
        } else {
          g(p);
        }
      }
    }, c + ids);
  const igual = (g: (p: Pieza) => number) => () => {
    const l = ed.elegidas.map(g);
    return l.length && l.every(v => Math.abs(v - l[0]) < 0.002) ? l[0] : null;
  };

  const N = (
    n: string,
    lee: () => number | null,
    pone: (v: number) => void,
    op: Parameters<typeof numero>[3]
  ) => {
    const q = numero(n, lee, pone, op);
    alDia.push(q.al);
    return q.n;
  };

  const paso = ed.paso || 0.1;
  if (!S.length) {
    const g = cuadro(
      'ed-pan',
      el('<p class="nota">Elegí una pieza para ver sus números. Con Shift elegís varias.</p>'),
      titulo('Cuadrícula'),
      elegidor(
        'Paso',
        [
          ['0', 'Libre'],
          ['0.1', '0,1'],
          ['0.25', '0,25'],
          ['0.5', '0,5'],
          ['1', '1'],
          ['2', '2'],
          ['2.2', '2,2']
        ],
        String(ed.paso),
        v => {
          ed.paso = +v;
          hacerAccion(ed, 'grilla');
          hacerAccion(ed, 'grilla');
        }
      ),
      cuadro(
        'ed-ops',
        llave('Imán', E.iman, ed.iman, () => hacerAccion(ed, 'iman')),
        llave('Arrastrar lo que sigue', E.cambiar, ed.sigue, v => {
          ed.sigue = v;
          hacerAccion(ed, 'iman');
          hacerAccion(ed, 'iman');
        })
      ),
      titulo('Pincel de caminos'),
      N(
        'Ancho',
        () => ed.anchoT,
        v => {
          ed.anchoT = v;
        },
        M
      ),
      titulo('Todo el hoyo'),
      cuadro(
        'ed-ops',
        (() => {
          const b = el(`<button class="ed-op">${E.espejo}<span>Espejar el hoyo</span></button>`);
          b.onclick = () => {
            ed.sel = new Set(ed.hoyo.piezas.map(p => p.i));
            hacerAccion(ed, 'espejo');
            ed.sel.clear();
            ponerAlDia(ed);
          };

          return b;
        })(),
        (() => {
          const b = el(`<button class="ed-op">${E.teclas}<span>Atajos de teclado</span></button>`);
          b.onclick = () => panelAtajos(ed);
          return b;
        })(),
        S.length || !ed.hoyo.piezas.some(p => p.fija)
          ? null
          : (() => {
              const b = el(`<button class="ed-op">${E.candado}<span>Destrabar todo</span></button>`);
              b.onclick = () =>
                ed.hacer(() => {
                  for (const p of ed.hoyo.piezas) {
                    delete p.fija;
                  }
                });
              return b;
            })()
      )
    );
    abrirHoja(ed, 'datos', 'Números', g);
    return;
  }

  const mismo = S.every(p => p.t === S[0].t);
  const t = S[0].t;
  const camino = S.some(esCamino);
  const g = cuadro('ed-pan');
  const R = cuadro(
    'ed-nums',
    N(
      'X',
      igual(p => p.x),
      v =>
        T('x', p => {
          p.x = v;
        }),
      { paso }
    ),
    N(
      'Y',
      igual(p => p.v),
      v =>
        T('v', p => {
          p.v = v;
        }),
      { paso }
    )
  );
  if (S.some(p => esCamino(p) || p.t === 'torre' || p.t === 'gente' || p.t === 'adorno')) {
    R.append(
      N(
        'Altura',
        igual(p => p.h),
        v =>
          T('h', p => {
            p.h = v;
          }),
        { paso: 0.1, min: -200, max: 200 }
      )
    );
  }

  if (
    S.length === 1
      ? !['salida', 'hoyo', 'bumper', 'cubo', 'negro', 'tornado', 'gente', 'salto'].includes(t)
      : true
  ) {
    R.append(
      N(
        'Giro',
        igual(p => ((p.g % 360) + 360) % 360),
        v => {
          if (S.length === 1) {
            girarElegidas(ed, v - (((ed.una!.g % 360) + 360) % 360));
          } else {
            T('g', p => {
              p.g = v;
            });
          }
        },
        { paso: 5, min: -720, max: 720, u: '°' }
      )
    );
  }

  if (mismo) {
    for (const [k, n, op] of CAMPOS[t] ?? []) {
      R.append(
        N(
          n,
          igual(p => (con(p) as unknown as Record<string, number>)[k]),
          v =>
            T(k, p => {
              (p as unknown as Record<string, number>)[k] = v;
              if (p.t === 'anillo') {
                p.ri = Math.min(con(p).ri, con(p).r - 0.3);
              }

              if (p.t === 'esquina') {
                p.co = Math.min(con(p).co, Math.min(con(p).an, con(p).la) - 0.1);
              }
            }),
          op
        )
      );
    }
  }

  g.append(R);
  if (u?.pts) {
    const nV = u.pts.length / 3;
    if (ed.vert >= nV) {
      ed.vert = -1;
    }

    const k = ed.vert;
    g.append(
      titulo(`Puntas (${nV})`),
      cuadro(
        'ed-ops',
        ...(u.t === 'trazo' || u.t === 'forma'
          ? [llave('Esquinas rectas', E.pared, !!u.rec, v => T('rec', p => pon(p, 'rec', v)))]
          : [])
      ),
      el('<p class="nota">Tocá una punta para moverla. Los puntos más chicos agregan una punta nueva.</p>')
    );
    if (k >= 0) {
      const V = (j: number) => () => ed.una?.pts?.[k * 3 + j] ?? null;
      const Q = (j: number) => (v: number) =>
        T('v' + k + j, p => {
          p.pts![k * 3 + j] = v;
        });
      g.append(
        cuadro(
          'ed-nums',
          N('Punta: X', V(0), Q(0), { paso }),
          N('Punta: Y', V(1), Q(1), { paso }),
          N('Punta: altura', V(2), Q(2), { paso: 0.1 })
        )
      );
      const b = el(`<button class="ed-op">${E.basura}<span>Borrar esta punta</span></button>`);
      b.onclick = () => quitarVertice(ed, ed.una!, k);
      g.append(cuadro('ed-ops', b));
    }
  }

  if (camino) {
    const todas = (si: boolean) =>
      ed.hacer(() => {
        for (const p of ed.elegidas) {
          if (esCamino(p)) {
            if (si) {
              delete p.ab;
            } else {
              p.ab = [...new Set(bordes(p).map(b => b.k))];
            }
          }
        }
      });
    const a = el(`<button class="ed-op">${E.pared}<span>Todas las paredes</span></button>`);
    const b = el(`<button class="ed-op">${E.goma}<span>Sin paredes</span></button>`);
    a.onclick = () => todas(true);
    b.onclick = () => todas(false);
    g.append(
      titulo('Paredes y piso'),
      cuadro(
        'ed-ops',
        a,
        b,
        llave(
          'Hielo',
          E.hielo,
          S.every(p => p.hie),
          v =>
            T('hie', p => {
              if (esCamino(p)) {
                pon(p, 'hie', v);
              }
            })
        )
      ),
      pintura(ed)
    );
  } else if (S.some(p => p.t === 'torre')) {
    g.append(titulo('Color'), pintura(ed));
  }

  if (mismo && (t === 'caja' || t === 'movil')) {
    g.append(
      elegidor(
        'Aspecto',
        ASPECTOS.map((a, i) => [String(i), a.nombre]),
        String(u?.as ?? S[0].as ?? 0),
        v =>
          T('as', p => {
            p.as = +v;
          })
      )
    );
  }

  if (mismo && t === 'adorno') {
    const q = S[0].q ?? 'arbol';
    g.append(
      elegidor(
        'Adorno',
        (Object.keys(GRUPOS) as Grupo[]).flatMap(k =>
          Object.entries(ADORNOS)
            .filter(([, d]) => d.grupo === k)
            .map(([i, d]): [string, string] => [i, `${GRUPOS[k]}: ${d.nombre}`])
        ),
        q,
        v =>
          T('q', p => {
            p.q = v;
            if (p.r) {
              p.r = ADORNOS[v].radio;
            }
          })
      ),
      cuadro(
        'ed-nums',
        N(
          'Variante',
          igual(p => p.c ?? 0),
          v =>
            T('c', p => {
              p.c = v;
            }),
          { paso: 1, min: 0, max: 99 }
        )
      ),
      cuadro(
        'ed-ops',
        llave(
          'Macizo sobre el camino',
          E.obstaculo,
          S.every(p => !!p.r),
          v => T('r', p => pon(p, 'r', v ? (ADORNOS[p.q ?? 'arbol']?.radio ?? 1) : undefined))
        )
      )
    );
  }

  if (mismo && t === 'cubo') {
    const q = S.find(p => p.po?.length)?.po;
    const b = el(
      `<button class="ed-op">${E.poder}<span>${S.length > 1 ? 'Qué dan' : 'Qué da'}: ${q ? resumen(q) : 'lo mismo que las demás'}</span></button>`
    );
    b.onclick = () => hacerAccion(ed, 'poderes');
    g.append(cuadro('ed-ops', b));
  }

  g.append(
    cuadro(
      'ed-ops',
      llave(
        'Trabada',
        E.candado,
        S.every(p => p.fija),
        v => T('fija', p => pon(p, 'fija', v))
      )
    )
  );
  abrirHoja(ed, 'datos', S.length > 1 ? `${S.length} piezas` : txt(nombreDe(S[0])), g);
}
function pintura(ed: Editor): HTMLElement {
  const S = ed.elegidas;
  const p = S.find(esCamino) ?? S.find(q => q.t === 'torre') ?? S[0];
  const ids = [...ed.sel].join();
  const base = { piso: ed.hoyo.col?.piso ?? ed.tema.piso, pared: ed.hoyo.col?.pared ?? ed.tema.pared };
  const g = cuadro('ed-pan');
  if (S.some(esCamino)) {
    g.append(
      color('Piso', p.col, base.piso, c =>
        ed.hacer(() => {
          for (const q of ed.elegidas) {
            if (esCamino(q)) {
              pon(q, 'col', c);
            }
          }
        }, 'col' + ids)
      ),
      color('Pared', p.cw, base.pared, c =>
        ed.hacer(() => {
          for (const q of ed.elegidas) {
            if (esCamino(q)) {
              pon(q, 'cw', c);
            }
          }
        }, 'cw' + ids)
      )
    );
  }

  if (S.some(q => q.t === 'torre')) {
    g.append(
      color('Torre', S.find(q => q.t === 'torre')!.col, ed.tema.mono[0], c =>
        ed.hacer(() => {
          for (const q of ed.elegidas) {
            if (q.t === 'torre') {
              pon(q, 'col', c);
            }
          }
        }, 'colt' + ids)
      )
    );
  }

  return g;
}
export function panelColores(ed: Editor) {
  if (ed.hojaAbierta === 'colores') {
    cerrarHoja(ed);
    return;
  }

  const g = pintura(ed);
  if (ed.elegidas.some(esCamino)) {
    g.append(
      cuadro(
        'ed-ops',
        llave(
          'Piso de hielo',
          E.hielo,
          ed.elegidas.filter(esCamino).every(p => p.hie),
          v =>
            ed.hacer(() => {
              for (const p of ed.elegidas) {
                if (esCamino(p)) {
                  pon(p, 'hie', v);
                }
              }
            })
        )
      )
    );
  }

  abrirHoja(ed, 'colores', 'Pintar', g);
}
