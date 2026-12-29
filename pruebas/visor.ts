/* Visor de hoyos para revisar los gráficos: solo se usa en desarrollo */
import { CANCHAS } from '../src/canchas';
import { compilar, espejar } from '../src/mundo';
import { Escena } from '../src/escena/escena';
const e = new Escena(document.querySelector('canvas')!); e.calidad = 'alta';
Object.assign(window, { visor: (c: number, h: number, modo: 1 | 2, op: { esp?: boolean; moco?: boolean; animo?: 'festejo' | 'lamento'; cuadros?: number; t?: number; yaw?: number; pitch?: number; dist?: number; en?: [number, number, number] } = {}) => {
  const m = compilar(op.esp ? espejar(CANCHAS[c].hoyos[h]) : CANCHAS[c].hoyos[h]), p = { x: m.salida.x, y: m.salida.y + .2, z: m.salida.z }, foco = op.en ? { x: op.en[0], y: op.en[1], z: op.en[2] } : p; e.cargar(m, CANCHAS[c].id, c * 6 + h + 1); e.cam.nuevoHoyo(m, foco, false); e.cam.modo = modo; if (op.yaw !== undefined) e.cam.yaw = op.yaw; if (op.pitch !== undefined) e.cam.pitch = op.pitch; if (op.dist) e.cam.dist = op.dist;
  if (op.animo) e.pub.reaccionar(op.animo, 9);
  const n = op.cuadros ?? 3, bl = m.bloques.map(() => ({ vuelve: 0 })); for (let i = 0; i < n; i++) { e.ponerBolas([{ i: 0, color: 0, p, v: { x: 0, y: 0, z: 0 }, visible: true, rueda: false, fantasma: false, turbo: false, chicle: false, iman: false, mia: true, cae: false, burbuja: false }], .5); if (!op.en) e.flecha.poner(0, p, e.cam.yaw, .7, (x, z) => { void x; void z; return m.salida.y; }); e.isla.actualizar(.4, i * .4 + 1, op.t ?? 1.2, !!op.moco, bl, 9); e.dibujar(.45, foco, true, m.hoyos[0]); }
  const r = e.r.info.render; return { tri: r.triangles, llamadas: r.calls, geo: e.r.info.memory.geometries, tex: e.r.info.memory.textures };
} });
document.title = 'listo';
