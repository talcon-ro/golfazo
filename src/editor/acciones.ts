/* Botones y atajos: girar, agrandar, subir, copiar, pegar, agrupar y quitar */

import { aviso } from '../interfaz/avisos';
import { encima } from '../mapas/altura';
import { libreId } from '../mapas/arreglar';
import { caras } from '../mapas/caras';
import { espejo, mover } from '../mapas/mover';
import { con, esCamino } from '../mapas/piezas';
import { conCola, pegar, puntasLibres } from '../mapas/puntas';
import type { Pieza } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import { altoDePieza } from './armar';
import { colorDeParLibre, parejaDe } from './arrastrar';
import { girarSobreElPiso } from './asas';
import { acercarVista, cambiarVista, encuadrar, mirarLugar, puntoDelHoyo } from './camara';
import { huellaDe } from './dibujo';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import { panelAmbiente } from './hojas/ambiente';
import { panelAtajos } from './hojas/atajos';
import { panelMisMapas } from './hojas/biblioteca';
import { panelHoyos } from './hojas/hoyos';
import { panelLista } from './hojas/lista';
import { panelMapa } from './hojas/mapa';
import { panelColores, panelPropiedades } from './hojas/propiedades';
import { ventanaCajas } from './hojas/prueba';
import { agregarHoyo, cajasDelHoyo, probarMapa } from './hoyos';
import { cerrarHoja, ponerAlDia } from './paneles';
import { clamp, hechas, r2 } from './tipos';

let porta: Pieza[] = [];
export function numeroDeGrupo(ed: Editor) {
  return ed.hoyo.piezas.reduce((a, p) => Math.max(a, p.gru ?? 0), 0) + 1;
}
/** En modo fácil siempre quedan una salida, un hoyo y un pedazo de camino */
export function sePuedeQuitar(ed: Editor, l: Pieza[]) {
  if (!ed.facil) {
    return true;
  }

  const s = new Set(l.map(p => p.i));
  const q = ed.hoyo.piezas.filter(p => !s.has(p.i));
  const f =
    !q.some(p => p.t === 'salida') && l.some(p => p.t === 'salida')
      ? 'La salida tiene que estar: movela en vez de borrarla.'
      : !q.some(p => p.t === 'hoyo') && l.some(p => p.t === 'hoyo')
        ? 'El hoyo tiene que estar: movelo en vez de borrarlo.'
        : !q.some(esCamino) && l.some(esCamino)
          ? 'Ese es el último pedazo de camino.'
          : '';
  if (f && performance.now() - ed.avisado > 1500) {
    ed.avisado = performance.now();
    aviso(f);
  }

  return !f;
}
export function quitarPiezas(ed: Editor, l = ed.elegidas) {
  if (!l.length || !sePuedeQuitar(ed, l)) {
    return;
  }

  const s = new Set(l.map(p => p.i));
  const pares = new Set(l.filter(p => p.t === 'portal').map(p => p.par));
  ed.hacer(() => {
    ed.hoyo.piezas = ed.hoyo.piezas.filter(p => !s.has(p.i) && !(p.t === 'portal' && pares.has(p.par)));
    ed.sel.clear();
  });
  sonar('caida', 0.5);
}
/* ---------------- acciones ---------------- */
export function hacerAccion(ed: Editor, a: string) {
  const T = (f: (p: Pieza) => void, c = a) => ed.hacer(() => ed.elegidas.forEach(f), c + [...ed.sel].join());
  switch (a) {
    case 'salir':
      ed.salir();
      break;
    case 'archivo':
      panelMisMapas(ed);
      break;
    case 'nombre':
      panelMapa(ed);
      break;
    case 'deshacer':
      ed.deshacer();
      break;
    case 'rehacer':
      ed.rehacer();
      break;
    case 'probar':
      probarMapa(ed);
      break;
    case 'como':
      ed.casa.opciones(() => probarMapa(ed));
      break;
    case 'vista':
      cambiarVista(ed);
      break;
    case 'encuadrar':
      encuadrar(ed);
      break;
    case 'cerca':
      acercarVista(ed, 0.72);
      break;
    case 'lejos':
      acercarVista(ed, 1.38);
      break;
    case 'grilla':
      ed.grilla = !ed.grilla;
      ed.piso.visible = ed.grilla;
      ed.pref();
      ponerAlDia(ed);
      break;
    case 'iman':
      ed.iman = !ed.iman;
      ed.pref();
      ponerAlDia(ed);
      break;
    case 'datos':
      panelPropiedades(ed);
      break;
    case 'modo':
      ed.facil = !ed.facil;
      ed.pref();
      if (ed.facil) {
        cerrarHoja(ed);
        if (ed.herr === 'marco') {
          elegirHerramienta(ed, 'mano');
        }
      }

      ponerAlDia(ed);
      aviso(ed.facil ? 'Modo fácil' : 'Modo experto: números, paredes, grupos y atajos');
      if (!ed.facil && innerWidth > 900) {
        panelPropiedades(ed);
        encuadrar(ed);
      }

      break;
    case 'ambiente':
      panelAmbiente(ed);
      break;
    case 'avisos':
      panelLista(ed, ed.avs);
      break;
    case 'mas-hoyo':
      agregarHoyo(ed);
      break;
    case 'hoyos':
      panelHoyos(ed);
      break;
    case 'girar':
      girarElegidas(ed, ed.facil ? 45 : 15);
      break;
    case 'mayor':
      T(p => escalarPieza(ed, p, 1));
      break;
    case 'menor':
      T(p => escalarPieza(ed, p, -1));
      break;
    case 'subir':
    case 'bajar':
      subirElegidas(ed, a === 'subir' ? 1 : -1);
      break;
    case 'copiar':
      duplicarElegidas(ed);
      break;
    case 'basura':
      quitarPiezas(ed);
      break;
    case 'pintar':
      panelColores(ed);
      break;
    case 'cambiar':
      T(p => {
        if (p.t === 'caja' || p.t === 'movil') {
          p.as = ((p.as ?? 0) + 1) % 13;
        } else if (p.t === 'adorno' || p.t === 'torre') {
          p.c = ((p.c ?? 0) + 1) % 6;
          delete p.col;
        } else if (p.t === 'aspa') {
          p.n = (con(p).n % 6) + 1;
        } else if (p.t === 'curva') {
          p.gr = -con(p).gr;
        } else if (p.t === 'esquina') {
          p.lado = -(p.lado ?? 1);
        }
      });
      break;
    case 'poderes':
      ventanaCajas(cajasDelHoyo(ed));
      break;
    case 'espejo':
      ed.hacer(() => {
        const l = ed.elegidas;
        const x = l.reduce((s, p) => s + p.x, 0) / l.length;
        espejo(l, x);
      });
      break;
    case 'grupo':
      agruparElegidas(ed);
      break;
    case 'candado':
      T(p => {
        if (p.fija) {
          delete p.fija;
        } else {
          p.fija = true;
        }
      });
      break;
    case 'atajos':
      panelAtajos(ed);
      break;
    case 'pegar':
      pegarCopiadas(ed);
      break;
  }
}
export function girarElegidas(ed: Editor, d: number) {
  ed.hacer(() => {
    const l = ed.elegidas;
    if (l.length === 1) {
      girarSobreElPiso(ed, l[0], ed.hoyo.piezas, d);
    } else if (l.length) {
      const x = l.reduce((s, p) => s + p.x, 0) / l.length;
      const v = l.reduce((s, p) => s + p.v, 0) / l.length;
      const T = [...l, ...encima(l.filter(esCamino), ed.hoyo.piezas).filter(p => !ed.sel.has(p.i))];
      mover(T, x, v, d, 0, 0);
    }
  });
  sonar('voto');
}
export function escalarPieza(ed: Editor, p: Pieza, d: number) {
  const a = con(p);
  const P = ed.hoyo.piezas;
  const k = d > 0 ? 1.25 : 0.8;
  const m = (n: number, min: number) => Math.max(min, r2(n * k));
  switch (p.t) {
    case 'recto':
    case 'escalera':
      conCola(p, P, () => {
        p.la = Math.max(2, r2(a.la + d * 2));
      });
      break;
    case 'curva':
      conCola(p, P, () => {
        p.gr = r2(clamp(Math.abs(a.gr) + d * 22.5, 22.5, 337.5) * (Math.sign(a.gr) || 1));
      });
      break;
    case 'esquina':
      conCola(p, P, () => {
        p.an = m(a.an, 2);
        p.la = m(a.la, 2);
        p.co = Math.min(a.co, p.an - 0.5);
      });
      break;
    case 'disco':
      p.r = Math.max(1.6, r2(a.r + d * 0.8));
      break;
    case 'anillo':
      p.r = Math.max(3, r2(a.r + d));
      p.ri = Math.max(0.6, r2(a.ri + d * 0.6));
      break;
    case 'trazo':
      p.an = Math.max(1, r2(a.an + d * 0.8));
      break;
    case 'forma':
      p.pts = p.pts!.map((n, i) => (i % 3 === 2 ? n : r2(n * k)));
      break;
    case 'caja':
    case 'movil':
      p.an = m(a.an, 0.3);
      p.la = m(a.la, 0.3);
      p.al = m(a.al, 0.2);
      break;
    case 'muro':
      p.la = Math.max(0.6, r2(a.la + d * 0.8));
      break;
    case 'aspa':
      p.la = Math.max(0.8, r2(a.la + d * 0.4));
      break;
    case 'ventilador':
      p.la = Math.max(2, r2(a.la + d * 1.5));
      break;
    case 'impulso':
      p.la = Math.max(1, r2(a.la + d * 0.8));
      break;
    case 'torre':
      p.an = m(a.an, 1);
      p.la = m(a.la, 1);
      break;
    case 'adorno':
      p.s = clamp(r2(a.s * k), 0.2, 12);
      break;
    case 'salto':
      p.al = Math.max(0.6, r2(a.al + d * 0.6));
      break;
    case 'viento':
      p.fz = clamp(r2(a.fz + d * 2), 1, 40);
      break;
  }
}
/** En los tramos con dos puntas, sube la de adelante (queda una rampa); lo demás sube entero */
export function subirElegidas(ed: Editor, d: number) {
  ed.hacer(
    () => {
      const l = ed.elegidas;
      const p = ed.una;
      const P = ed.hoyo.piezas;
      if (p && ed.facil && ['recto', 'curva', 'escalera'].includes(p.t)) {
        conCola(p, P, () => {
          p.su = r2(clamp(con(p).su + d * 0.6, -6, 6));
        });
      } else {
        mover(l, 0, 0, 0, 0, 0, d * (ed.facil ? 0.6 : ed.paso || 0.1));
      }

      if (p?.t === 'salto') {
        p.al = Math.max(0.6, r2(con(p).al + d * 0.6));
      }
    },
    'subir' + d + [...ed.sel].join()
  );
}
export function duplicarElegidas(ed: Editor) {
  const l = ed.elegidas;
  if (!l.length) {
    return;
  }

  pegarPiezas(ed, l.map(hechas), true);
}
export function copiarElegidas(ed: Editor) {
  if (!ed.sel.size) {
    return;
  }

  porta = ed.elegidas.map(hechas);
  aviso(`${porta.length} ${porta.length > 1 ? 'piezas copiadas' : 'pieza copiada'}`);
  ponerAlDia(ed);
}
export function pegarCopiadas(ed: Editor) {
  if (porta.length) {
    pegarPiezas(ed, porta.map(hechas), false);
  }
}
export function pegarPiezas(ed: Editor, l: Pieza[], cerca: boolean) {
  const P = ed.hoyo.piezas;
  let sig = libreId(ed.hoyo);
  let par = colorDeParLibre(ed);
  let gru = numeroDeGrupo(ed);
  const pares = new Map<number, number>();
  const grupos = new Map<number, number>();
  for (const p of l) {
    p.i = sig++;
    if (p.t === 'portal') {
      const k = p.par ?? 0;
      if (!pares.has(k)) {
        pares.set(k, par++);
      }

      p.par = pares.get(k);
    }

    if (p.gru) {
      if (!grupos.has(p.gru)) {
        grupos.set(p.gru, gru++);
      }

      p.gru = grupos.get(p.gru);
    }

    delete p.fija;
  }

  let dx = 0;
  let dv = 0;
  if (cerca) {
    const uno = l.length === 1 && esCamino(l[0]) ? l[0] : null;
    const base = ed.una;
    if (uno && base && puntasLibres(base, P).length) {
      const ks = puntasLibres(base, P);
      const k = ks[ks.length - 1];
      pegar(uno, 0, base, k);
    } else {
      const w =
        Math.max(
          ...l.map(p =>
            esCamino(p) ? Math.max(...caras(p).flatMap(c => c.p.map(q => q[0]))) : p.x + huellaDe(p)[0]
          )
        ) -
        Math.min(
          ...l.map(p =>
            esCamino(p) ? Math.min(...caras(p).flatMap(c => c.p.map(q => q[0]))) : p.x - huellaDe(p)[0]
          )
        );
      dx = r2(w + 0.4);
    }
  } else {
    const c = ed.cursor
      ? puntoDelHoyo(ed, ed.cursor.x, ed.cursor.y, 0)
      : puntoDelHoyo(ed, innerWidth / 2, innerHeight / 2, 0);
    if (c) {
      dx = r2(c[0] - l.reduce((s, p) => s + p.x, 0) / l.length);
      dv = r2(c[1] - l.reduce((s, p) => s + p.v, 0) / l.length);
    }
  }

  const cabe = ed.hacer(
    () => {
      for (const p of l) {
        p.x = r2(p.x + dx);
        p.v = r2(p.v + dv);
      }

      P.push(...l);
      for (const p of l) {
        if (p.t === 'salida') {
          ed.hoyo.piezas = ed.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
        }
      }

      ed.sel = new Set(l.map(p => p.i));
      if (l.length === 1 && l[0].t === 'portal') {
        parejaDe(ed, l[0]);
      }
    },
    '',
    cerca ? undefined : new Set(l.map(p => p.i))
  );
  if (!cabe) {
    return;
  }

  ed.ultSel = l[0].i;
  sonar('bloque', 0.7);
  const p = l[0];
  mirarLugar(ed, p.x, p.v, altoDePieza(ed, p));
}
export function agruparElegidas(ed: Editor) {
  const l = ed.elegidas;
  if (l.length < 2 && !l[0]?.gru) {
    return;
  }

  const junto = l.length > 1 && l.every(p => p.gru && p.gru === l[0].gru);
  ed.hacer(() => {
    const g = numeroDeGrupo(ed);
    for (const p of l) {
      if (junto || l.length < 2) {
        delete p.gru;
      } else {
        p.gru = g;
      }
    }
  });
  aviso(junto ? 'Grupo separado' : 'Ahora se mueven juntas');
}
