/* Panel de ambiente: colores, hora, clima y música */

import { CANCHAS } from '../../canchas/indice';
import type { Hora } from '../../canchas/tipos';
import { TEMAS } from '../../configuracion/colores/canchas';
import type { IdFenomeno } from '../../escena/sorpresas/tipos';
import { el, txt } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { temaDeMapa } from '../../mapas/cancha';
import { COLORES_MAPA, type ClaveColor } from '../../mapas/piezas';
import type { Ambiente } from '../../mapas/tipos';
import { temaMusical } from '../../sonido/musica/musica';
import { armarHoyo } from '../armar';
import type { Editor } from '../editor';
import { elegirHerramienta } from '../elegir';
import { E } from '../iconos';
import { abrirHoja, cerrarHoja } from '../paneles';
import { calma, color, cuadro, elegidor, llave, titulo } from './campos';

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
export function panelAmbiente(ed: Editor) {
  if (ed.hojaAbierta === 'ambiente') {
    cerrarHoja(ed);
    return;
  }

  ed.sel.clear();
  elegirHerramienta(ed, 'mano');
  ed.previa = true;
  armarHoyo(ed);
  temaMusical(ed.mapa.amb.musica);
  const g = cuadro('ed-pan');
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

    const CO = cuadro(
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
    const S = cuadro(
      'ed-ops',
      ...FENOMENOS.map(([k, n]) =>
        llave(n, ICONO.estrella, a.sucesos.includes(k), v => {
          T('s', x => {
            x.sucesos = v ? [...x.sucesos, k] : x.sucesos.filter(z => z !== k);
          });
          if (v) {
            ed.casa.esc.sorpresas.lanzar(k);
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
      cuadro(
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
        llave('Estrellas', ICONO.estrella, !!t.estrellas, v =>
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
  abrirHoja(ed, 'ambiente', 'Ambiente', g, () => {
    ed.previa = false;
    if (ed.vivo) {
      armarHoyo(ed);
    }
  });
}
