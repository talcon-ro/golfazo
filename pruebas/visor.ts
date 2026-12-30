/* Visor de canchas para revisar los gráficos: solo se usa en desarrollo */

import { CANCHAS } from '../src/canchas/indice';
import type { Apunte } from '../src/escena/efectos/mira/fuerza';
import { Escena } from '../src/escena/escena';
import { nuevoEntorno, type Entorno } from '../src/fisica/entorno';
import { compilar } from '../src/mundo/compilar';
import type { Mundo } from '../src/mundo/tipos';
import type { Efectos } from '../src/partida/tipos';
import '@fontsource/bungee/latin-400.css';

await document.fonts.load('40px Bungee');
const e = new Escena(document.querySelector('canvas')!);
e.imagen.ponerCalidad('alta');
const ms = new Map<number, Mundo[]>();
Object.assign(window, {
  esc: e,
  visor: (
    c: number,
    h: number,
    op: {
      modo?: 1 | 2;
      cuadros?: number;
      t?: number;
      yaw?: number;
      pitch?: number;
      dist?: number;
      en?: [number, number, number];
      ef?: Efectos;
      mira?: number;
      miras?: (
        p: { x: number; y: number; z: number },
        m: Mundo,
        a: number,
        en: Entorno,
        t: number
      ) => Apunte[];
      general?: boolean;
      entorno?: (en: Entorno, m: Mundo) => void;
      animo?: 'festejo' | 'lamento';
      rueda?: boolean;
      sinBola?: boolean;
    } = {}
  ) => {
    if (!ms.has(c)) {
      ms.set(
        c,
        CANCHAS[c].hoyos.map(d => compilar(d))
      );
    }

    const l = ms.get(c)!;
    const m = l[h];
    const p = { x: m.salida.x, y: m.salida.y + 0.2, z: m.salida.z };
    e.cargar({ mundos: l, hoyo: h, cancha: CANCHAS[c], clave: String(c), semilla: c + 1 });
    let foco = op.en ? { x: op.en[0], y: op.en[1], z: -op.en[2] } : { ...p };
    if (op.general) {
      const k = e.campo;
      const o = k.origenDe(h);
      foco = { x: k.centro.x - o.x, y: -o.y, z: k.centro.z - o.z };
    }

    e.cam.nuevoHoyo(m, foco, false);
    e.cam.modo = op.modo ?? 1;
    if (op.yaw !== undefined) {
      e.cam.yaw = op.yaw;
    }

    if (op.pitch !== undefined) {
      e.cam.pitch = op.pitch;
    }

    if (op.dist) {
      e.cam.dist = op.dist;
    }

    if (op.animo) {
      e.publico.reaccionar(op.animo, 9);
    }

    const n = op.cuadros ?? 4;
    const en = nuevoEntorno(op.t ?? 1.2);
    const bl = m.bloques.map(() => ({ vuelve: 0 }));
    const dt = 1 / 30;
    op.entorno?.(en, m);
    const a = e.cam.yaw;
    for (let i = 0; i < n; i++) {
      if (op.rueda) {
        p.x += Math.cos(a) * dt * 7;
        p.z -= Math.sin(a) * dt * 7;
        foco = op.en ? foco : p;
      }

      if (!op.sinBola) {
        e.bolas.poner(
          [
            {
              jugador: 0,
              color: 0,
              p,
              v: op.rueda ? { x: Math.cos(a) * 7, y: 0, z: -Math.sin(a) * 7 } : { x: 0, y: 0, z: 0 },
              w: { x: 0, y: 0, z: 0 },
              radio: op.ef?.super ? 0.35 : op.ef?.fun ? 0.11 : 0.2,
              visible: true,
              rueda: !!op.rueda,
              cae: false,
              efectos: op.ef ?? {},
              propia: false,
              repele: false,
              gas: false
            }
          ],
          dt
        );
      }

      if (op.mira !== undefined) {
        e.mira.poner({
          p,
          radio: 0.2,
          fuerza: op.mira,
          tira: op.mira > 0,
          miras: op.miras?.(p, m, a, en, e.reloj) ?? [{ dir: a, jala: a }],
          altura: e.altura,
          t: e.reloj
        });
      }

      e.poderes.actualizar(en, i ? dt : 1.5);
      en.t += dt;
      if (i === n - 1 || i < 2) {
        e.dibujar(i ? dt : 0.5, { foco, rapida: true, tiempo: en.t, cajas: bl, cerca: [9] });
      } else {
        e.reloj += dt;
      }
    }

    const r = e.imagen.renderer.info.render;
    return {
      tri: r.triangles,
      llamadas: r.calls,
      geo: e.imagen.renderer.info.memory.geometries,
      tex: e.imagen.renderer.info.memory.textures
    };
  }
});
document.title = 'listo';
