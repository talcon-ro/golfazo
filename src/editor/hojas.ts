import { sonar, temaMusical } from '../audio';
import { CANCHAS } from '../canchas/indice';
import { ADORNOS, ASPECTOS, GRUPOS, type Grupo } from '../escena/adornos';
import type { IdFenomeno } from '../escena/fenomenos';
import { TEMAS } from '../escena/temas';
import { I } from '../iconos';
import { aDatos } from '../mapas/aDatos';
import { escribir, leer, LEJOS } from '../mapas/archivo';
import type { Aviso } from '../mapas/avisos';
import { canchaDe, temaDeMapa } from '../mapas/cancha';
import { bordes } from '../mapas/caras';
import { conectar } from '../mapas/conectar';
import { deDatos } from '../mapas/deDatos';
import { borrarMapa, guardarMapa, misMapas, traerMapa } from '../mapas/guardado';
import { ambienteNuevo, mapaNuevo, nuevoId } from '../mapas/nuevo';
import { COLORES_MAPA, con, esCamino, type ClaveColor } from '../mapas/piezas';
import { conCola } from '../mapas/puntas';
import type { Ambiente, HoyoMapa, Mapa, Pieza, Tipo } from '../mapas/tipos';
import { resumen } from '../prueba';
import type { Hora } from '../tipos';
import { aviso, botonCancha, cerrarModal, el, modal, txt, ventana } from '../ui';
import type { Editor } from './editor';
import { E } from './iconos';
import { nombreDe } from './paleta';

/* Paneles del creador. El fácil y el experto usan los mismos; el de números solo aparece en el experto */
const num = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const leerNum = (s: string) => parseFloat(s.replace(',', '.').replace(/[^\d.eE+-]/g, ''));
const MUESTRAS = [
  '#ffffff',
  '#d4d7e1',
  '#6b7090',
  '#17151f',
  '#ff4b45',
  '#ff8a1f',
  '#ffc83d',
  '#ffe23a',
  '#8fd04e',
  '#2fa84f',
  '#0f9c94',
  '#16c4de',
  '#2f7cf0',
  '#6a35d0',
  '#a02fe8',
  '#ff62c4',
  '#ff9fd0',
  '#f2c78a',
  '#b9724a',
  '#7a4a2f'
];
/* ---------- controles ---------- */
/** Número con − y +. lee devuelve null si hay varias piezas con valores distintos */
function numero(
  n: string,
  lee: () => number | null,
  pone: (v: number) => void,
  op: { paso: number; min?: number; max?: number; u?: string }
): { n: HTMLElement; al: () => void } {
  const f = el(
    `<label class="ed-num"><span>${n}</span><button tabindex="-1" aria-label="Menos">−</button><input inputmode="decimal" autocomplete="off" spellcheck="false"><button tabindex="-1" aria-label="Más">+</button></label>`
  );
  const i = f.querySelector('input')!;
  const [me, ma] = f.querySelectorAll('button');
  const lim = (v: number) => Math.max(op.min ?? -LEJOS, Math.min(op.max ?? LEJOS, v));
  const al = () => {
    if (document.activeElement === i) {
      return;
    }

    const v = lee();
    i.value = v === null ? '' : num(v) + (op.u ?? '');
    i.placeholder = v === null ? 'varios' : '';
  };

  const manda = () => {
    const v = leerNum(i.value);
    if (v === v) {
      pone(lim(v));
    }
  };

  const d = (k: number) => {
    pone(lim(Math.round(((lee() ?? 0) + k * op.paso) * 1000) / 1000));
    al();
  };

  i.onfocus = () => i.select();
  i.onchange = manda;
  i.onblur = () => setTimeout(al);
  i.onkeydown = e => {
    if (e.key === 'Enter') {
      manda();
      i.select();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      manda();
      d((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
      const v = lee();
      if (v !== null) {
        i.value = num(v);
      }
    }
  };

  for (const [b, s] of [
    [me, -1],
    [ma, 1]
  ] as const) {
    let t = 0;
    const para = () => clearTimeout(t);
    b.onpointerdown = e => {
      e.preventDefault();
      d(s);
      const f = () => {
        d(s);
        t = window.setTimeout(f, 70);
      };

      t = window.setTimeout(f, 420);
    };

    b.onpointerup = b.onpointerleave = b.onpointercancel = para;
    b.onclick = e => {
      e.preventDefault();
      if (!e.detail) {
        d(s);
      }
    };
  }

  al();
  return { n: f, al };
}
const llave = (n: string, ic: string, si: boolean, f: (v: boolean) => void) => {
  const b = el(`<button class="ed-op" aria-pressed="${si}">${ic}<span>${n}</span></button>`);
  b.onclick = () => {
    const v = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(v));
    f(v);
  };

  return b;
};
const caja = (cl: string, ...l: (HTMLElement | null)[]) => {
  const d = el(`<div class="${cl}"></div>`);
  d.append(...l.filter((x): x is HTMLElement => !!x));
  return d;
};
const titulo = (t: string) => el(`<h3>${t}</h3>`);
const elegidor = (n: string, ops: [string, string][], v: string, f: (v: string) => void) => {
  const s = el(
    `<label class="ed-eli"><span>${n}</span><select>${ops.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${txt(t)}</option>`).join('')}</select></label>`
  );
  s.querySelector('select')!.onchange = e => f((e.target as HTMLSelectElement).value);
  return s;
};
/** Evita rearmar la cancha en cada movimiento de una perilla */
const calma = (f: () => void, ms = 90) => {
  let t = 0;
  return () => {
    clearTimeout(t);
    t = window.setTimeout(f, ms);
  };
};
/** Un color: muestras a un toque, cualquier otro con la rueda y volver al de la cancha */
function color(
  n: string,
  v: string | undefined,
  base: string,
  f: (c?: string) => void,
  chico = false
): HTMLElement {
  const d = el(
    `<div class="ed-col${chico ? ' chico' : ''}"><span>${n}</span><div>${chico ? '' : MUESTRAS.map(c => `<button data-c="${c}" style="--k:${c}" aria-label="${c}"></button>`).join('')}<label class="otro" style="--k:${v ?? base}" title="Otro color"><input type="color" value="${v ?? base}" aria-label="${n}: elegir color"></label><button class="base" aria-label="${n}: volver al color de la cancha" title="Como la cancha">${E.deshacer}</button></div></div>`
  );
  const i = d.querySelector('input')!;
  const o = d.querySelector<HTMLElement>('.otro')!;
  let ult: string | undefined = v;
  const pin = () => {
    d.querySelectorAll<HTMLElement>('[data-c]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.c === ult))
    );
    d.querySelector<HTMLButtonElement>('.base')!.hidden = !ult;
    o.style.setProperty('--k', ult ?? base);
    i.value = ult ?? base;
    o.classList.toggle('va', !!ult && !MUESTRAS.includes(ult));
  };

  const manda = calma(() => f(ult));
  d.querySelectorAll<HTMLElement>('[data-c]').forEach(
    b =>
      (b.onclick = () => {
        ult = b.dataset.c;
        pin();
        f(ult);
      })
  );
  i.oninput = () => {
    ult = i.value;
    pin();
    manda();
  };

  d.querySelector<HTMLElement>('.base')!.onclick = () => {
    ult = undefined;
    pin();
    f(undefined);
  };

  pin();
  return d;
}
/** Quita la clave si queda vacía: el archivo guarda solo lo que se tocó */
function pon<T extends object>(o: T, k: keyof T, v: unknown) {
  if (v === undefined || v === false) {
    delete o[k];
  } else {
    o[k] = v as T[keyof T];
  }
}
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
export function propiedades(ed: Editor, solo = false) {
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
    ed.cerrarHoja();
    ed.ver(false);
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
    const g = caja(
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
          ed.accion('grilla');
          ed.accion('grilla');
        }
      ),
      caja(
        'ed-ops',
        llave('Imán', E.iman, ed.iman, () => ed.accion('iman')),
        llave('Arrastrar lo que sigue', E.cambiar, ed.sigue, v => {
          ed.sigue = v;
          ed.accion('iman');
          ed.accion('iman');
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
      caja(
        'ed-ops',
        (() => {
          const b = el(`<button class="ed-op">${E.espejo}<span>Espejar el hoyo</span></button>`);
          b.onclick = () => {
            ed.sel = new Set(ed.hoyo.piezas.map(p => p.i));
            ed.accion('espejo');
            ed.sel.clear();
            ed.ver();
          };

          return b;
        })(),
        (() => {
          const b = el(`<button class="ed-op">${E.teclas}<span>Atajos de teclado</span></button>`);
          b.onclick = () => atajos(ed);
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
    ed.hoja('datos', 'Números', g);
    return;
  }

  const mismo = S.every(p => p.t === S[0].t);
  const t = S[0].t;
  const camino = S.some(esCamino);
  const g = caja('ed-pan');
  const R = caja(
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
            ed.girar(v - (((ed.una!.g % 360) + 360) % 360));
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
      caja(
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
        caja(
          'ed-nums',
          N('Punta: X', V(0), Q(0), { paso }),
          N('Punta: Y', V(1), Q(1), { paso }),
          N('Punta: altura', V(2), Q(2), { paso: 0.1 })
        )
      );
      const b = el(`<button class="ed-op">${E.basura}<span>Borrar esta punta</span></button>`);
      b.onclick = () => ed.quitarVertice(ed.una!, k);
      g.append(caja('ed-ops', b));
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
      caja(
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
        ASPECTOS.map((a, i) => [String(i), a.n]),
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
            .filter(([, d]) => d.g === k)
            .map(([i, d]): [string, string] => [i, `${GRUPOS[k]}: ${d.n}`])
        ),
        q,
        v =>
          T('q', p => {
            p.q = v;
            if (p.r) {
              p.r = ADORNOS[v].r;
            }
          })
      ),
      caja(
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
      caja(
        'ed-ops',
        llave(
          'Macizo sobre el camino',
          E.obstaculo,
          S.every(p => !!p.r),
          v => T('r', p => pon(p, 'r', v ? (ADORNOS[p.q ?? 'arbol']?.r ?? 1) : undefined))
        )
      )
    );
  }

  if (mismo && t === 'cubo') {
    const q = S.find(p => p.po?.length)?.po;
    const b = el(
      `<button class="ed-op">${E.poder}<span>${S.length > 1 ? 'Qué dan' : 'Qué da'}: ${q ? resumen(q) : 'lo mismo que las demás'}</span></button>`
    );
    b.onclick = () => ed.accion('poderes');
    g.append(caja('ed-ops', b));
  }

  g.append(
    caja(
      'ed-ops',
      llave(
        'Trabada',
        E.candado,
        S.every(p => p.fija),
        v => T('fija', p => pon(p, 'fija', v))
      )
    )
  );
  ed.hoja('datos', S.length > 1 ? `${S.length} piezas` : txt(nombreDe(S[0])), g);
}
function pintura(ed: Editor): HTMLElement {
  const S = ed.elegidas;
  const p = S.find(esCamino) ?? S.find(q => q.t === 'torre') ?? S[0];
  const ids = [...ed.sel].join();
  const base = { piso: ed.hoyo.col?.piso ?? ed.tema.piso, pared: ed.hoyo.col?.pared ?? ed.tema.pared };
  const g = caja('ed-pan');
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
export function colores(ed: Editor) {
  if (ed.hojaAbierta === 'colores') {
    ed.cerrarHoja();
    return;
  }

  const g = pintura(ed);
  if (ed.elegidas.some(esCamino)) {
    g.append(
      caja(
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

  ed.hoja('colores', 'Pintar', g);
}
/* ---------- avisos ---------- */
export function lista(ed: Editor, l: Aviso[]) {
  if (ed.hojaAbierta === 'avisos') {
    ed.cerrarHoja();
    return;
  }

  const ul = el('<ul class="ed-lav"></ul>');
  for (const a of l) {
    const li = el(`<li class="${a.mal ? 'mal' : ''}">${E.alerta}<span>${txt(a.t)}</span></li>`);
    if (a.p) {
      li.onclick = () => {
        const p = ed.pieza(a.p!);
        if (p) {
          ed.herramienta('mano');
          ed.sel = new Set([p.i]);
          ed.ver();
          ed.mirar(p.x, p.v, ed.alto(p));
        }
      };
    }

    if (a.arreglo) {
      const b = el(`<button class="b s">${a.arreglo}</button>`);
      b.onclick = e => {
        e.stopPropagation();
        ed.arreglo(a);
        ed.cerrarHoja();
      };

      li.append(b);
    }

    ul.append(li);
  }

  ed.hoja('avisos', 'Para revisar', caja('ed-pan', ul));
}
/* ---------- hoyos ---------- */
export function hoyos(ed: Editor) {
  const h = ed.hoyo;
  const m = ed.mapa;
  const g = caja('ed-pan');
  const T = (c: string, f: (h: HoyoMapa) => void) => ed.hacer(() => f(ed.hoyo), 'h' + c + ed.k);
  const nom = el<HTMLLabelElement>(
    `<label class="ed-txt"><span>Nombre</span><input maxlength="32" autocomplete="off" spellcheck="false"></label>`
  );
  const i = nom.querySelector('input')!;
  i.value = h.nombre;
  i.oninput = () =>
    T('n', q => {
      q.nombre = i.value;
    });
  let auto = 3;
  try {
    const d = aDatos({ ...h, par: 0 });
    auto = conectar(d, { ...h, par: 0 }).par;
  } catch {
    /* todavía no se puede calcular */
  }

  const par = numero(
    'PAR',
    () => h.par || auto,
    v =>
      T('p', q => {
        q.par = Math.round(v);
      }),
    { paso: 1, min: 1, max: 99 }
  );
  const pa = llave(`Automático (${auto})`, E.tilde, !h.par, v => {
    T('p', q => {
      q.par = v ? 0 : auto;
    });
    par.al();
  });
  g.append(nom, caja('ed-nums', par.n, pa));
  g.append(
    elegidor(
      'TIMER',
      [
        ['0', 'Según el par'],
        ['20', '20 segundos'],
        ['30', '30 segundos'],
        ['45', '45 segundos'],
        ['60', '1 minuto'],
        ['90', '1 minuto y medio'],
        ['120', '2 minutos'],
        ['180', '3 minutos'],
        ['300', '5 minutos'],
        ['-1', 'Sin límite'],
        ...(h.reloj && ![-1, 20, 30, 45, 60, 90, 120, 180, 300].includes(h.reloj)
          ? [[String(h.reloj), `${h.reloj} segundos`] as [string, string]]
          : [])
      ],
      String(h.reloj ?? 0),
      v => T('r', q => pon(q, 'reloj', +v || undefined))
    )
  );
  if (!ed.facil) {
    g.append(
      caja(
        'ed-nums',
        numero(
          'Segundos',
          () => (h.reloj && h.reloj > 0 ? h.reloj : 0),
          v => T('r', q => pon(q, 'reloj', Math.round(v) || undefined)),
          { paso: 5, min: 0, max: 3600 }
        ).n
      )
    );
  }

  g.append(
    caja(
      'ed-ops',
      llave('Piso helado', E.hielo, !!h.hielo, v => T('hi', q => pon(q, 'hielo', v))),
      llave('Paredes pegajosas', E.pared, !!h.moco, v => T('mo', q => pon(q, 'moco', v)))
    )
  );
  if (ed.tema.aero) {
    g.append(
      elegidor(
        'Dibujo del piso',
        [
          ['', 'Uno distinto en cada hoyo'],
          ['0', 'Hoja con rocío'],
          ['1', 'Fondo de acuario'],
          ['2', 'Ecualizador'],
          ['3', 'Ciudad verde'],
          ['4', 'Globo de vidrio'],
          ['5', 'Aurora']
        ],
        String(h.suelo ?? ''),
        v => T('su', q => pon(q, 'suelo', v === '' ? undefined : +v))
      )
    );
  }

  const C = (k: 'piso' | 'pared' | 'obst', n: string) =>
    color(
      n,
      h.col?.[k],
      ed.tema[k],
      c =>
        T('c' + k, q => {
          const o = { ...q.col };
          if (c) {
            o[k] = c;
          } else {
            delete o[k];
          }

          pon(q, 'col', Object.keys(o).length ? o : undefined);
        }),
      true
    );
  g.append(
    titulo('Colores de este hoyo'),
    caja('ed-cols', C('piso', 'Piso'), C('pared', 'Paredes'), C('obst', 'Obstáculos'))
  );
  const A = (ic: string, t: string, f: () => void, no = false) => {
    const b = el<HTMLButtonElement>(`<button class="ed-op">${ic}<span>${t}</span></button>`);
    b.disabled = no;
    b.onclick = f;
    return b;
  };

  const k = ed.k;
  const va = (d: number) => {
    ed.hacer(() => {
      const [q] = m.hoyos.splice(k, 1);
      m.hoyos.splice(k + d, 0, q);
      ed.k = k + d;
    });
    hoyos(ed);
  };

  let seguro = false;
  g.append(
    titulo(`Hoyo ${k + 1} de ${m.hoyos.length}`),
    caja(
      'ed-ops',
      A(E.volver, 'Antes', () => va(-1), !k),
      A(`<span class="da-vuelta">${E.volver}</span>`, 'Después', () => va(1), k === m.hoyos.length - 1),
      A(E.copiar, 'Duplicar', () => {
        const q = structuredClone(h);
        q.nombre = `${h.nombre} (copia)`.slice(0, 32);
        ed.nuevoHoyo(q, k + 1);
        hoyos(ed);
      }),
      A(I.bandera, 'Copiar uno del juego', () => copiarHoyo(ed)),
      (() => {
        const b = A(
          E.basura,
          'Borrar hoyo',
          () => {
            if (!seguro) {
              seguro = true;
              b.querySelector('span')!.textContent = '¿Seguro? Tocá otra vez';
              b.classList.add('rojo');
              return;
            }

            ed.hacer(() => {
              m.hoyos.splice(k, 1);
              ed.k = Math.min(k, m.hoyos.length - 1);
              ed.sel.clear();
            });
            ed.encuadrar();
            hoyos(ed);
          },
          m.hoyos.length < 2
        );
        return b;
      })()
    )
  );
  ed.hoja('hoyos', `Hoyo ${k + 1}`, g);
}
/** Un hoyo oficial como punto de partida */
function copiarHoyo(ed: Editor) {
  const { n, cuerpo } = ventana('Copiar un hoyo del juego', 760, cerrarModal);
  const L = el('<div class="canchas"></div>');
  for (const c of CANCHAS) {
    const b = botonCancha(c, () => {
      const D = caja('ed-ops');
      for (const h of c.hoyos) {
        const q = el(`<button class="ed-op">${I.bandera}<span>${txt(h.nombre)}</span></button>`);
        q.onclick = () => {
          cerrarModal();
          ed.nuevoHoyo(deDatos(h));
          hoyos(ed);
        };

        D.append(q);
      }

      cuerpo.replaceChildren(el(`<p class="lema">${txt(c.nombre)}: ¿cuál?</p>`), D);
    });
    L.append(b);
  }

  cuerpo.append(L);
  modal(n);
}
/* ---------- ambiente: se ve la cancha entera mientras se cambia ---------- */
const HORAS: [Hora, string, string][] = [
  ['dia', 'Día', E.sol],
  ['tarde', 'Atardecer', E.tarde],
  ['noche', 'Noche', E.luna],
  ['nublado', 'Nublado', E.nube]
];
export const FENOMENOS: [IdFenomeno, string][] = [
  ['globos', 'Globos'],
  ['pelotas', 'Lluvia de pelotas'],
  ['confeti', 'Confeti'],
  ['fuegos', 'Fuegos artificiales'],
  ['fugaces', 'Estrellas fugaces'],
  ['luciernagas', 'Luciérnagas'],
  ['nieve', 'Nieve'],
  ['lluvia', 'Lluvia'],
  ['ola', 'La ola del público'],
  ['avioneta', 'Avioneta'],
  ['ovni', 'Ovni'],
  ['ballena', 'Ballena que vuela'],
  ['luna', 'Luna gigante'],
  ['serpentina', 'Paso de la Serpentina'],
  ['carpinchos', 'Carpinchos']
];
export function ambiente(ed: Editor) {
  if (ed.hojaAbierta === 'ambiente') {
    ed.cerrarHoja();
    return;
  }

  ed.sel.clear();
  ed.herramienta('mano');
  ed.previa = true;
  ed.armar();
  temaMusical(ed.mapa.amb.musica);
  const g = caja('ed-pan');
  const T = (c: string, f: (a: Ambiente) => void) => ed.hacer(() => f(ed.mapa.amb), 'amb' + c);
  const pintar = () => {
    const a = ed.mapa.amb;
    const t = temaDeMapa(a);
    const base = temaDeMapa({ ...a, col: {} });
    const L = el('<div class="ed-temas"></div>');
    for (const c of CANCHAS) {
      if (c.id in TEMAS) {
        const q = TEMAS[c.id];
        const b = el(
          `<button aria-pressed="${a.tema === c.id}" style="--piso:${q.piso};--pared:${q.pared};--c1:${q.cielo[0]};--c2:${q.cielo[1]};--m1:${q.mono[0]};--m2:${q.mono[2]}"><i></i><span>${txt(c.nombre)}</span></button>`
        );
        b.onclick = () => {
          T('t', x => {
            x.tema = c.id;
            x.col = {};
            delete x.tinta;
            delete x.estrellas;
            x.musica = CANCHAS.indexOf(c);
            if (c.clima) {
              x.hora = c.clima.hora;
              x.sucesos = [...c.clima.sucesos];
            }
          });
          temaMusical(ed.mapa.amb.musica);
          pintar();
        };

        L.append(b);
      }
    }

    const H = el('<div class="seg ed-horas"></div>');
    for (const [k, n, ic] of HORAS) {
      const b = el(`<button aria-pressed="${a.hora === k}" aria-label="${n}" title="${n}">${ic}</button>`);
      b.onclick = () => {
        T('h', x => {
          x.hora = k;
        });
        pintar();
      };

      H.append(b);
    }

    const R = (n: string, k: 'luz' | 'torres' | 'gente', min: number, max: number) => {
      const f = el(
        `<label class="op vol ed-rango"><span>${n}</span><input type="range" min="${min * 100}" max="${max * 100}" step="10" value="${a[k] * 100}"><i class="banderin"></i></label>`
      );
      const r = f.querySelector('input')!;
      const ver = () => r.style.setProperty('--v', `${((+r.value / 100 - min) / (max - min)) * 100}%`);
      const manda = calma(
        () =>
          T(k, x => {
            x[k] = +r.value / 100;
          }),
        120
      );
      ver();
      r.oninput = () => {
        ver();
        manda();
      };

      return f;
    };

    const CO = caja(
      'ed-cols',
      ...(Object.keys(COLORES_MAPA) as ClaveColor[]).map(k => {
        const de: Record<ClaveColor, string> = {
          piso: base.piso,
          pared: base.pared,
          obst: base.obst,
          bandera: base.bandera,
          mec1: base.mec[0],
          mec2: base.mec[1],
          cielo1: base.cielo[0],
          cielo2: base.cielo[1],
          mono1: base.mono[0],
          mono2: base.mono[1],
          mono3: base.mono[2],
          bicho1: base.bicho[0],
          bicho2: base.bicho[1],
          bicho3: base.bicho[2],
          sol: base.sol
        };
        return color(
          COLORES_MAPA[k],
          a.col[k],
          de[k],
          c =>
            T('c' + k, x => {
              x.col = { ...x.col };
              if (c) {
                x.col[k] = c;
              } else {
                delete x.col[k];
              }
            }),
          true
        );
      })
    );
    const S = caja(
      'ed-ops',
      ...FENOMENOS.map(([k, n]) =>
        llave(n, I.estrella, a.sucesos.includes(k), v => {
          T('s', x => {
            x.sucesos = v ? [...x.sucesos, k] : x.sucesos.filter(z => z !== k);
          });
          if (v) {
            ed.casa.esc.fen.lanzar(k);
          }
        })
      )
    );
    g.replaceChildren(
      titulo('Estilo'),
      L,
      titulo('Momento del día'),
      H,
      R('Luz', 'luz', 0.3, 2),
      titulo('Alrededor'),
      R('Torres', 'torres', 0, 2),
      R('Público', 'gente', 0, 2),
      caja(
        'ed-ops',
        llave('La Serpentina vuela', E.cambiar, a.bicho, v =>
          T('b', x => {
            x.bicho = v;
          })
        ),
        llave('Contorno de dibujito', E.dibujo, !!t.tinta, v =>
          T('ti', x => {
            x.tinta = v;
          })
        ),
        llave('Estrellas', I.estrella, !!t.estrellas, v =>
          T('es', x => {
            x.estrellas = v;
          })
        )
      ),
      titulo('Música'),
      elegidor(
        'Tema',
        [...CANCHAS.map((c, i): [string, string] => [String(i), c.nombre]), ['-1', 'Silencio']],
        String(a.musica),
        v => {
          T('m', x => {
            x.musica = +v;
          });
          temaMusical(+v);
        }
      ),
      titulo('Sorpresas en el cielo'),
      S,
      ...(a.sucesos.length || !ed.facil
        ? [
            elegidor(
              'Cada',
              [
                ['15', '15 segundos'],
                ['25', '25 segundos'],
                ['40', '40 segundos'],
                ['60', '1 minuto'],
                ['120', '2 minutos'],
                ...(![15, 25, 40, 60, 120].includes(a.cada)
                  ? [[String(a.cada), `${a.cada} segundos`] as [string, string]]
                  : [])
              ],
              String(a.cada),
              v =>
                T('ca', x => {
                  x.cada = +v;
                })
            )
          ]
        : []),
      titulo('Colores'),
      CO
    );
  };

  pintar();
  ed.hoja('ambiente', 'Ambiente', g, () => {
    ed.previa = false;
    if (ed.vivo) {
      ed.armar();
    }
  });
}
/* ---------- el mapa: nombre, autor y archivo ---------- */
export function delMapa(ed: Editor) {
  if (ed.hojaAbierta === 'mapa') {
    ed.cerrarHoja();
    return;
  }

  const m = ed.mapa;
  const g = caja('ed-pan');
  for (const [k, n, l] of [
    ['nombre', 'Nombre', 28],
    ['autor', 'Lo hizo', 24],
    ['lema', 'Frase', 60]
  ] as const) {
    const f = el(
      `<label class="ed-txt"><span>${n}</span><input maxlength="${l}" autocomplete="off" spellcheck="false"></label>`
    );
    const i = f.querySelector('input')!;
    i.value = m[k];
    i.oninput = () =>
      ed.hacer(() => {
        ed.mapa[k] = i.value;
      }, 'm' + k);
    i.onblur = () => {
      if (k === 'nombre' && !i.value.trim()) {
        i.value = 'Mapa sin nombre';
        ed.hacer(() => {
          ed.mapa.nombre = i.value;
        });
      }
    };

    g.append(f);
  }

  const A = (ic: string, t: string, f: () => void) => {
    const b = el(`<button class="ed-op">${ic}<span>${t}</span></button>`);
    b.onclick = f;
    return b;
  };

  g.append(
    caja(
      'ed-ops',
      A(E.descargar, 'Descargar el mapa', () => void descargar(ed)),
      A(E.carpeta, 'Mis mapas', () => misMapasEd(ed)),
      A(E.teclas, 'Atajos de teclado', () => atajos(ed))
    ),
    el(
      '<p class="nota">Se guarda solo en este navegador. Descargalo para tener una copia, pasárselo a alguien o convertirlo en una cancha oficial.</p>'
    )
  );
  ed.hoja('mapa', 'El mapa', g);
}
const archivo = (m: Mapa) =>
  (m.nombre || 'mapa')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'mapa';
export function bajar(m: Mapa) {
  const a = document.createElement('a');
  const u = URL.createObjectURL(new Blob([escribir(m)], { type: 'application/octet-stream' }));
  a.href = u;
  a.download = `${archivo(m)}.golfazo`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
  sonar('bloque');
  aviso(`Se descargó ${a.download}`);
}
export async function descargar(ed: Editor) {
  ed.cerrarHoja();
  ed.retratar();
  bajar(ed.mapa);
  ed.armar();
}
/** Lee un archivo elegido por la persona. Si ya hay un mapa con la misma identidad y cambió, pregunta */
export async function traer(f: File, listo: (m: Mapa) => void) {
  let m: Mapa;
  try {
    if (f.size > 2e7) {
      throw new Error('Ese archivo es demasiado grande para ser un mapa.');
    }

    m = leer(await f.text());
  } catch (e) {
    const { n, cuerpo } = ventana('No se pudo abrir', 440, cerrarModal);
    const b = el('<button class="b p">Entendido</button>');
    cuerpo.append(el(`<p>${txt((e as Error).message)}</p>`), b);
    b.onclick = cerrarModal;
    modal(n);
    return;
  }

  const ya = traerMapa(m.id);
  const sin = (q: Mapa) => {
    const { foto: _, rev: __, ...r } = q;
    return JSON.stringify(r);
  };

  const fin = (q: Mapa) => {
    cerrarModal();
    if (!guardarMapa(q)) {
      aviso('No entró en el navegador: borrá algún mapa viejo.');
    }

    listo(q);
  };

  if (!ya || sin(ya) === sin(m)) {
    fin(ya ? { ...m, rev: ya.rev } : { ...m, rev: Date.now() });
    return;
  }

  const { n, cuerpo } = ventana('Ya tenés este mapa', 480, cerrarModal);
  const F = el(
    `<div class="fila"><button class="b p">Guardar como copia</button><button class="b s">Reemplazar el mío</button></div>`
  );
  const [c, r] = F.querySelectorAll('button');
  cuerpo.append(
    el(
      `<p>En este navegador hay otra versión de <b>${txt(ya.nombre)}</b>. ¿Qué hago con la del archivo?</p>`
    ),
    F
  );
  c.onclick = () => fin({ ...m, id: nuevoId(), nombre: `${m.nombre} (copia)`.slice(0, 28), rev: Date.now() });
  r.onclick = () => fin({ ...m, rev: Date.now() });
  modal(n);
}
export function elegirArchivo(listo: (m: Mapa) => void) {
  const i = document.createElement('input');
  i.type = 'file';
  i.onchange = () => {
    if (i.files?.[0]) {
      void traer(i.files[0], listo);
    }
  };

  i.click();
}
export const abrirArchivo = (ed: Editor, f: File) =>
  traer(f, m => {
    ed.abrir(m);
    aviso(`Se abrió ${m.nombre}`);
  });
/* ---------- mis mapas ---------- */
export interface Biblio {
  editar(m: Mapa): void;
  jugar(m: Mapa): void;
  volver(): void;
  /** el que se está editando: no se puede borrar */ abierto?: string;
}
export function biblioteca(b: Biblio, nuevo = false): HTMLElement {
  const { n, cuerpo } = ventana('Mis mapas', 860, b.volver);
  const tit = n.querySelector('h2')!;
  const ver = () => {
    tit.textContent = 'Mis mapas';
    const l = misMapas();
    const g = el('<div class="canchas ed-bib"></div>');
    const top = el(
      `<div class="fila"><button class="b p g">${I.mas}<span>Mapa nuevo</span></button><button class="b">${E.abrir}<span>Abrir un archivo</span></button></div>`
    );
    const [nu, ab] = top.querySelectorAll('button');
    nu.onclick = crear;
    ab.onclick = () => elegirArchivo(b.editar);
    for (const m of l) {
      const c = canchaDe({ i: 0, m });
      const t = botonCancha({ ...c, lema: `${m.hoyos.length} hoyo${m.hoyos.length > 1 ? 's' : ''}` }, () =>
        b.editar(m)
      );
      const a = el('<div class="ed-acc"></div>');
      const A = (ic: string, n: string, f: (q: HTMLElement) => void) => {
        const q = el(`<button class="cu" aria-label="${n}: ${txt(m.nombre)}" title="${n}">${ic}</button>`);
        q.onclick = () => f(q);
        a.append(q);
      };

      A(I.lapiz, 'Editar', () => b.editar(m));
      A(E.probar, 'Jugar', () => b.jugar(m));
      A(E.descargar, 'Descargar', () => bajar(m));
      A(E.copiar, 'Duplicar', () => {
        guardarMapa({
          ...structuredClone(m),
          id: nuevoId(),
          nombre: `${m.nombre} (copia)`.slice(0, 28),
          rev: Date.now(),
          creado: Date.now()
        });
        ver();
      });
      if (m.id !== b.abierto) {
        A(E.basura, 'Borrar', q => {
          if (!q.dataset.ok) {
            q.dataset.ok = '1';
            q.innerHTML = '¿Sí?';
            q.classList.add('rojo');
            setTimeout(() => {
              if (q.isConnected) {
                delete q.dataset.ok;
                q.innerHTML = E.basura;
                q.classList.remove('rojo');
              }
            }, 3500);
            return;
          }

          borrarMapa(m.id);
          sonar('caida', 0.5);
          ver();
        });
      }

      g.append(caja('ed-carta', t, a));
    }

    cuerpo.replaceChildren(
      top,
      l.length
        ? g
        : el('<p class="nota">Todavía no hiciste ninguno. Los mapas quedan guardados en este navegador.</p>')
    );
  };

  const crear = () => {
    tit.textContent = 'Mapa nuevo';
    const v = el(
      `<button class="ed-vacio">${I.mas}<span>Desde cero<small>Un hoyo cortito para empezar a armar</small></span></button>`
    );
    const g = el('<div class="canchas"></div>');
    v.onclick = () => b.editar(mapaNuevo(nombreLibre()));
    for (const c of CANCHAS) {
      g.append(botonCancha(c, () => b.editar(copiaDe(c))));
    }

    const w = el('<div><button class="b s">Volver a mis mapas</button></div>');
    w.firstElementChild!.addEventListener('click', ver);
    cuerpo.replaceChildren(
      v,
      titulo('O arrancá con una copia de una cancha del juego'),
      g,
      ...(misMapas().length ? [w] : [])
    );
  };

  if (nuevo) {
    crear();
  } else {
    ver();
  }

  return n;
}
const nombreLibre = () => {
  const s = new Set(misMapas().map(m => m.nombre));
  for (let i = 1; ; i++) {
    const n = i > 1 ? `Mi mapa ${i}` : 'Mi mapa';
    if (!s.has(n)) {
      return n;
    }
  }
};
export function copiaDe(c: (typeof CANCHAS)[number]): Mapa {
  const m = mapaNuevo(`${c.nombre} (copia)`.slice(0, 28));
  m.lema = c.lema;
  m.hoyos = c.hoyos.map(deDatos);
  m.amb = ambienteNuevo(c.id in TEMAS ? c.id : 'plaza');
  m.amb.musica = CANCHAS.indexOf(c);
  if (c.amb) {
    m.amb = structuredClone(c.amb) as Ambiente;
  } else if (c.clima) {
    Object.assign(m.amb, structuredClone(c.clima));
  }

  return m;
}
export function misMapasEd(ed: Editor) {
  ed.cerrarHoja();
  ed.retratar();
  ed.armar();
  modal(
    biblioteca({
      abierto: ed.mapa.id,
      editar: m => {
        cerrarModal();
        if (m.id !== ed.mapa.id || m.rev !== ed.mapa.rev) {
          ed.abrir(m);
        }
      },
      jugar: m => {
        cerrarModal();
        ed.pausar();
        ed.casa.jugar(m);
      },
      volver: cerrarModal
    })
  );
}
/* ---------- atajos ---------- */
export function atajos(_: Editor) {
  const { n, cuerpo } = ventana('Atajos del creador', 640, cerrarModal);
  const L: [string, string][] = [
    ['Botón derecho', 'girar la cámara'],
    ['Rueda', 'acercar y alejar'],
    ['Espacio + arrastrar', 'mover la cámara'],
    ['Shift + clic', 'elegir varias, o un recuadro desde el vacío'],
    ['Alt', 'mover sin cuadrícula ni imán'],
    ['Tab', 'desde arriba o en 3D'],
    ['F', 'ver todo'],
    ['V, B, W, E', 'mover, dibujar, paredes, goma'],
    ['R', 'girar; con Shift, para el otro lado'],
    ['Flechas', 'mover un paso; con Shift, diez'],
    ['Re Pág, Av Pág', 'subir y bajar'],
    ['Ctrl + Z, Ctrl + Y', 'deshacer y rehacer'],
    ['Ctrl + C, X, V', 'copiar, cortar y pegar, también en otro hoyo o mapa'],
    ['Ctrl + D', 'duplicar'],
    ['Ctrl + G', 'agrupar o separar'],
    ['Ctrl + A', 'elegir todo'],
    ['Ctrl + S', 'descargar el mapa'],
    ['M', 'espejar'],
    ['L', 'trabar; con Alt + clic se elige igual'],
    ['G, I', 'cuadrícula, imán'],
    ['N', 'números'],
    ['P', 'probar'],
    ['Supr', 'borrar la pieza o la punta elegida']
  ];
  cuerpo.append(
    el(
      `<dl class="ed-ata">${L.map(
        ([k, t]) =>
          `<dt>${k
            .split(', ')
            .map(q => `<kbd>${q}</kbd>`)
            .join(' ')}</dt><dd>${t}</dd>`
      ).join('')}</dl>`
    )
  );
  modal(n);
}
