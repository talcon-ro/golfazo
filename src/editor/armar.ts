/* Pasa el mapa a la escena 3D, y a qué altura se ve cada pieza */

import * as THREE from 'three';
import type { DatosCancha } from '../canchas/tipos';
import { Campo } from '../escena/cancha/campo';
import { entornoDe } from '../fisica/entorno';
import { ponerTema } from '../interfaz/tema';
import { aDatos } from '../mapas/aDatos';
import { avisos } from '../mapas/avisos';
import { canchaDe, semillaDe, temaDeMapa } from '../mapas/cancha';
import { caras } from '../mapas/caras';
import { aPieza, con, esCamino, vaEnPiso } from '../mapas/piezas';
import type { Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { triangular } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import { limitesDelHoyo } from './camara';
import type { Editor } from './editor';
import { E } from './iconos';
import { HSL } from './tipos';

/** Vuelve a buscar los avisos del hoyo. Mientras se está arrastrando algo, espera */
export function revisarHoyo(ed: Editor) {
  if (!ed.vivo || ed.gesto) {
    return;
  }

  try {
    ed.avisos = avisos(ed.hoyo);
  } catch (e) {
    console.warn(e);
    ed.avisos = [];
  }

  const b = ed.raiz.querySelector<HTMLElement>('.ed-av')!;
  b.hidden = !ed.avisos.length;
  b.classList.toggle(
    'mal',
    ed.avisos.some(aviso => aviso.grave)
  );
  b.innerHTML = `${E.alerta}<b>${ed.avisos.length}</b>`;
  b.setAttribute('aria-label', `${ed.avisos.length} ${ed.avisos.length > 1 ? 'cosas' : 'cosa'} para revisar`);
}
/** Saca la pieza transparente que se ve antes de soltar una nueva */
export function soltarFantasma(ed: Editor) {
  if (!ed.fantasma) {
    return;
  }

  ed.casa.escena.raiz.remove(ed.fantasma.g);
  ed.fantasma.c.soltar();
  ed.fantasma = null;
}
/** Lo que se arrastra es una cancha en miniatura con esas piezas: se ve tal cual va a quedar */
export function armarFantasma(ed: Editor, l: Pieza[]) {
  soltarFantasma(ed);
  const mundo = compilar(aDatos({ ...ed.hoyo, piezas: l }, true), true);
  const c = new Campo([{ mundo, origen: { x: 0, y: 0, z: 0 } }], ed.tema, 1, { solo: true });
  const g = new THREE.Group();
  c.irAlHoyo(0);
  g.add(c.raiz);
  ed.casa.escena.raiz.add(g);
  ed.casa.escena.campo.irAlHoyo(0);
  ed.fantasma = { c, g };
}
/* ---------------- escena ---------------- */
/** Arma el hoyo en 3D. sin: piezas que se están arrastrando y se dibujan aparte */
export function armarHoyo(ed: Editor, sin?: Set<number>) {
  const { escena: esc } = ed.casa;
  esc.cam.correr(0);
  const t = JSON.stringify(ed.tema);
  ed.tema = temaDeMapa(ed.mapa.amb);
  if (JSON.stringify(ed.tema) !== t || !ed.vecesArmado) {
    ponerTema(ed.tema, false);
  }

  if (ed.previa) {
    if (innerWidth >= 700) {
      esc.cam.correr(-0.15);
    }

    const c = canchaDe({ i: 0, m: ed.mapa });
    esc.cargar({
      mundos: c.hoyos.map(datos => compilar(datos, true)),
      hoyo: ed.iHoyo,
      cancha: c,
      clave: 'previa' + ++ed.vecesArmado,
      semilla: semillaDe({ i: 0, m: ed.mapa })
    });
    ed.mundo = esc.mundo;
    ed.entorno = entornoDe(ed.mundo, ed.entorno.t);
    esc.poderes.actualizar(ed.entorno, 3);
    ed.piso.visible = false;
    return;
  }

  const h = ed.hoyo;
  const H = sin ? { ...h, piezas: h.piezas.filter(p => !sin.has(p.i)) } : h;
  const d = aDatos(H, true);
  ed.mundo = compilar(d, true);
  const { torres, gente, bicho, musica, hora, cada } = ed.mapa.amb;
  const ca: DatosCancha = {
    id: 'editor',
    nombre: '',
    lema: '',
    hoyos: [d],
    tema: ed.tema,
    clima: { torres, gente, bicho, musica, hora, cada, sucesos: [] }
  };
  esc.cargar({
    mundos: [ed.mundo],
    hoyo: 0,
    cancha: ca,
    clave: 'ed' + ++ed.vecesArmado,
    semilla: 1,
    solo: true
  });
  ed.entorno = entornoDe(ed.mundo, ed.entorno.t);
  esc.poderes.actualizar(ed.entorno, 3);
  ed.nivel = limitesDelHoyo(ed).y;
  ed.piso.visible = ed.grilla;
  (ed.piso.material as THREE.ShaderMaterial).uniforms.c.value.set(esc.tema.cielo[1]).getHSL(HSL);
  (ed.piso.material as THREE.ShaderMaterial).uniforms.c.value.set(HSL.l > 0.45 ? '#1d1538' : '#ffffff');
  ed.pisoDeCadaPieza.clear();
  for (const p of H.piezas) {
    if (esCamino(p)) {
      const l: number[] = [];
      for (const cara of caras(p)) {
        const V = cara.puntos.map(([x, v], i) => ({ x, y: cara.alturas[i], z: -v }));
        let A = 0;
        V.forEach((a, i) => {
          const b = V[(i + 1) % V.length];
          A += a.x * -b.z + b.x * a.z;
        });
        if (A < 0) {
          V.reverse();
        }

        for (const i of triangular(V)) {
          l.push(V[i].x, V[i].y, V[i].z);
        }
      }

      ed.pisoDeCadaPieza.set(p.i, l);
    }
  }

  clearTimeout(ed.esperaAvisos);
  ed.esperaAvisos = window.setTimeout(() => revisarHoyo(ed), 220);
}
/** Altura del piso en (x, v). NaN donde no hay */
export function alturaDelPiso(ed: Editor, x: number, v: number) {
  return suelo(ed.mundo, x, -v);
}
/** A qué altura se ve una pieza */
export function altoDePieza(ed: Editor, p: Pieza): number {
  if (esCamino(p)) {
    return p.h + (con(p).su || 0) / 2;
  }

  if (p.t === 'torre' || p.t === 'gente' || p.t === 'viento') {
    return p.t === 'viento' ? ed.mundo.salida.y + 2 : p.h;
  }

  const y = alturaDelPiso(ed, p.x, p.v);
  if (!Number.isNaN(y)) {
    return y;
  }

  if (vaEnPiso(p)) {
    return pisoMasCerca(ed, p.x, p.v);
  }

  if (p.t === 'ventilador') {
    return (
      ed.mundo.ventiladores.find(ventilador => Math.hypot(ventilador.x - p.x, -ventilador.z - p.v) < 0.01)
        ?.y ?? 0
    );
  }

  return p.h;
}
/** Altura del camino que está más cerca, para lo que quedó en el aire */
export function pisoMasCerca(ed: Editor, x: number, v: number) {
  let y = 0;
  let d = Infinity;
  for (const l of ed.pisoDeCadaPieza.values()) {
    for (let i = 0; i < l.length; i += 3) {
      const q = Math.hypot(l[i] - x, -l[i + 2] - v);
      if (q < d) {
        d = q;
        y = l[i + 1];
      }
    }
  }

  return y;
}
/** La torre que hay en (x, v), sin contar las de `salvo` */
export function torreDebajo(ed: Editor, x: number, v: number, salvo?: Set<number>) {
  let r: Pieza | null = null;
  for (const p of ed.hoyo.piezas) {
    if (p.t === 'torre' && !salvo?.has(p.i)) {
      const a = con(p);
      const [l, s] = aPieza(p, x, v);
      if (Math.abs(l) <= a.an / 2 && Math.abs(s) <= a.la / 2 && (!r || p.h > r.h)) {
        r = p;
      }
    }
  }

  return r;
}
