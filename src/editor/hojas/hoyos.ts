/* Panel de hoyos */

import { CANCHAS } from '../../canchas/indice';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { botonCancha } from '../../interfaz/tarjetaCancha';
import { cerrarModal, modal, ventana } from '../../interfaz/ventanas';
import { aDatos } from '../../mapas/aDatos';
import { conectar } from '../../mapas/conectar';
import { deDatos } from '../../mapas/deDatos';
import type { HoyoMapa } from '../../mapas/tipos';
import { encuadrar } from '../camara';
import type { Editor } from '../editor';
import { agregarHoyo } from '../hoyos';
import { E } from '../iconos';
import { abrirHoja } from '../paneles';
import { color, cuadro, elegidor, llave, numero, pon, titulo } from './campos';

/* ---------- hoyos ---------- */
export function panelHoyos(ed: Editor) {
  const h = ed.hoyo;
  const m = ed.mapa;
  const g = cuadro('ed-pan');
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
  g.append(nom, cuadro('ed-nums', par.n, pa));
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
      cuadro(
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
    cuadro(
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
    cuadro('ed-cols', C('piso', 'Piso'), C('pared', 'Paredes'), C('obst', 'Obstáculos'))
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
    panelHoyos(ed);
  };

  let seguro = false;
  g.append(
    titulo(`Hoyo ${k + 1} de ${m.hoyos.length}`),
    cuadro(
      'ed-ops',
      A(E.volver, 'Antes', () => va(-1), !k),
      A(`<span class="da-vuelta">${E.volver}</span>`, 'Después', () => va(1), k === m.hoyos.length - 1),
      A(E.copiar, 'Duplicar', () => {
        const q = structuredClone(h);
        q.nombre = `${h.nombre} (copia)`.slice(0, 32);
        agregarHoyo(ed, q, k + 1);
        panelHoyos(ed);
      }),
      A(ICONO.bandera, 'Copiar uno del juego', () => copiarHoyo(ed)),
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
            encuadrar(ed);
            panelHoyos(ed);
          },
          m.hoyos.length < 2
        );
        return b;
      })()
    )
  );
  abrirHoja(ed, 'hoyos', `Hoyo ${k + 1}`, g);
}
/** Un hoyo oficial como punto de partida */
function copiarHoyo(ed: Editor) {
  const { n, cuerpo } = ventana('Copiar un hoyo del juego', 760, cerrarModal);
  const L = el('<div class="canchas"></div>');
  for (const c of CANCHAS) {
    const b = botonCancha(c, () => {
      const D = cuadro('ed-ops');
      for (const h of c.hoyos) {
        const q = el(`<button class="ed-op">${ICONO.bandera}<span>${txt(h.nombre)}</span></button>`);
        q.onclick = () => {
          cerrarModal();
          agregarHoyo(ed, deDatos(h));
          panelHoyos(ed);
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
