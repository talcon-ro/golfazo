/* El creador de mapas sin gráficos: el archivo no pierde nada, las 7 canchas pasan enteras por el formato y los avisos se arreglan solos. npx tsx pruebas/mapas.ts */
import { CANCHAS } from '../src/canchas';
import { compilar, distNav, type Mundo } from '../src/mundo';
import { aDatos, arreglar, avisos, conectar, DEF, deDatos, escribir, leer, mapaNuevo, type HoyoMapa, type Mapa, type Pieza, type Tipo } from '../src/mapa';
import { ADORNOS } from '../src/escena/adornos';
import { FICHAS, ORDEN } from '../src/editor/paleta';

const orden = (o: unknown): unknown => Array.isArray(o) ? o.map(orden) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => [k, orden(v)])) : o, J = (o: unknown) => JSON.stringify(orden(o));
let mal = 0; const dice = (ok: boolean, t: string) => { if (!ok) mal++; console.log(`${ok ? '✓' : '✗'} ${t}`); }, ida = (m: Mapa) => leer(escribir(m));
const area = (m: Mundo) => { let s = 0; for (let i = 0; i < m.piso.length; i += 9) { const q = m.piso; s += Math.abs((q[i + 3] - q[i]) * (q[i + 8] - q[i + 2]) - (q[i + 6] - q[i]) * (q[i + 5] - q[i + 2])) / 2; } return s; }, largo = (m: Mundo, p: boolean) => m.costados.filter(c => c.pared === p).reduce((a, c) => a + Math.hypot(c.a.x - c.b.x, c.a.z - c.b.z), 0), D = (m: Mundo) => distNav(m.nav, m.salida.x, m.salida.z);
{ // --- las canchas del juego, convertidas en mapa y de vuelta ---
  const dif: string[] = [], solos: string[] = [], lejos: string[] = [], pares: number[] = []; let n = 0, ms = 0, peor = 0;
  for (const c of CANCHAS) c.hoyos.forEach((d, i) => {
    const m0 = compilar(d), a: Mapa = { ...mapaNuevo('x'), hoyos: [deDatos(d)] }, h = ida(a).hoyos[0], e = aDatos(h), m1 = compilar({ ...e, enlaces: d.enlaces }, true), t = performance.now(); n++;
    if (J(h) !== J(a.hoyos[0])) dif.push(`${c.id} ${i + 1}: el archivo cambió algo`);
    const v = [[area(m0), area(m1), .2], [largo(m0, true), largo(m1, true), 2], [largo(m0, false), largo(m1, false), 2], [D(m0), D(m1), .8], [m0.cajas.length, m1.cajas.length, 0], [m0.portales.length, m1.portales.length, 0], [m0.salida.y, m1.salida.y, .01]]; v.forEach(([p, q, tol], k) => { if (!(Math.abs(p - q) <= tol)) dif.push(`${c.id} ${i + 1}: ${['área', 'paredes', 'bordes abiertos', 'camino', 'cajas', 'portales', 'altura'][k]} ${p.toFixed(2)} → ${q.toFixed(2)}`); });
    // sin nada escrito a mano: los huecos, los saltadores y el par tienen que salir solos
    const s: HoyoMapa = { ...h, par: 0, piezas: h.piezas.map(p => { if (p.t !== 'salto') return p; const { dx, dv, ...q } = p; return q; }) }, z = aDatos(s), m2 = conectar(z, s); if (!(D(m2) < Infinity)) solos.push(`${c.id} ${i + 1}`); pares.push(z.par - d.par); if (Math.abs(z.par - d.par) > 2) lejos.push(`${c.id} ${i + 1} (${z.par} contra ${d.par})`); const q = performance.now() - t; ms += q; peor = Math.max(peor, q);
  });
  dice(!dif.length, `${n} hoyos del juego pasan por el formato de mapa y quedan iguales${dif.length ? ':\n  ' + dif.join('\n  ') : ''}`); dice(!solos.length, `en los ${n} se encuentra solo el camino de la salida al hoyo, con sus saltos${solos.length ? '. Fallan: ' + solos.join(', ') : ''}. Media ${(ms / n).toFixed(0)} ms, peor ${peor.toFixed(0)}`);
  // el par automático del creador solo mira el largo; los hoyos del juego además cuentan obstáculos, así que alcanza con que no se aleje más de dos (salvo Gran salto, donde el largo se hace volando)
  dice(lejos.length <= 1, `par calculado contra el elegido a mano: igual en ${pares.filter(p => !p).length}, a uno en ${pares.filter(p => Math.abs(p) === 1).length}, a dos en ${pares.filter(p => Math.abs(p) === 2).length}${lejos.length ? `, a más en ${lejos.join(", ")}` : ""}`);
}
{ // --- un hoyo con todas las piezas, dadas vuelta y con decimales ---
  const T = Object.keys(DEF) as Tipo[], piezas: Pieza[] = T.map((t, i) => ({ i: i + 1, t, x: (i % 6) * 7.123, v: (i / 6 | 0) * 7.77, h: i % 5 * .37, g: i * 23.5, ...DEF[t], col: '#12ab9f', cw: '#ff00aa', gru: 3, fija: true, hie: t === 'recto' || undefined, po: t === 'cubo' ? ['ghost', 'ice'] : undefined, ab: t === 'recto' ? ['b', 'i'] : undefined })) as Pieza[]; Object.keys(ADORNOS).forEach((q, k) => piezas.push({ i: 100 + k, t: 'adorno', q, x: k, v: -20, h: -3, g: k * 7, s: 1.25, c: 2 }));
  const m = mapaNuevo('Todo junto', 'Prueba'); m.amb = { ...m.amb, tema: 'neon', col: { piso: '#123456', cielo1: '#abcdef' }, tinta: true, estrellas: false, hora: 'noche', luz: 1.3, torres: .5, gente: 2, bicho: false, musica: 3, sucesos: ['ovni', 'nieve'], cada: 22 }; m.lema = 'Con "comillas" y ñandú'; m.hoyos = [{ nombre: 'Uno', par: 4, piezas, hielo: true, moco: true, poderes: ['swap'], reloj: -1, col: { piso: '#00ff00' } }, m.hoyos[0]];
  const limpio = J(m), v = ida(m); dice(J(v) === limpio && J(ida(v)) === limpio, `un mapa con las ${T.length} piezas y los ${Object.keys(ADORNOS).length} adornos se guarda y se abre idéntico (${(escribir(m).length / 1024).toFixed(0)} KB)`);
  let ok = true; try { conectar(aDatos(m.hoyos[0]), m.hoyos[0]); avisos(m.hoyos[0]); } catch (e) { ok = false; console.log(e); } dice(ok, 'ese hoyo se arma sin errores');
}
{ // --- avisos y arreglos: de un hoyo roto a uno jugable, tocando solo los botones ---
  const casos: [string, HoyoMapa][] = [['vacío', { nombre: '', par: 0, piezas: [] }], ['sin nada encima', { nombre: '', par: 0, piezas: [{ i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 30 }] }], ['cosas en el aire', { nombre: '', par: 0, piezas: [{ i: 1, t: 'disco', x: 0, v: 0, h: 0, g: 0 }, { i: 2, t: 'salida', x: 20, v: 0, h: 0, g: 0 }, { i: 3, t: 'hoyo', x: -20, v: 9, h: 0, g: 0 }, { i: 4, t: 'bumper', x: 0, v: 30, h: 0, g: 0 }, { i: 5, t: 'portal', x: 1, v: 1, h: 0, g: 0, par: 0 }] }], ['dos islas', { nombre: '', par: 0, piezas: [{ i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0 }, { i: 2, t: 'recto', x: 14, v: 22, h: 1, g: 40 }, { i: 3, t: 'salida', x: 0, v: -2, h: 0, g: 0 }, { i: 4, t: 'hoyo', x: 14, v: 22, h: 0, g: 0 }] }], ['todo encimado', { nombre: '', par: 0, piezas: [{ i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0 }, { i: 2, t: 'salida', x: 0, v: 0, h: 0, g: 0 }, { i: 3, t: 'hoyo', x: 0, v: 0, h: 0, g: 0 }, { i: 4, t: 'caja', x: 0, v: 0, h: 0, g: 0 }] }]];
  for (const [n, h] of casos) { const de = avisos(h).map(a => a.id); let v = 0; for (; v < 12; v++) { const a = avisos(h).find(a => a.arreglo); if (!a) break; arreglar(h, a); } const q = avisos(h), m = conectar(aDatos(h), h); dice(!q.length && D(m) < Infinity, `${n}: ${de.join(', ')} → ${q.length ? 'quedan ' + q.map(a => a.id).join(', ') : 'jugable'} en ${v} arreglos`); }
}
{ // --- basura: nada de lo que venga en un archivo puede romper el juego ---
  let n = 0, raros = 0; const base = escribir({ ...mapaNuevo('b'), hoyos: [deDatos(CANCHAS[4].hoyos[2])] }); for (let k = 0; k < 400; k++) { let s = base; for (let j = 0; j < 1 + k % 9; j++) { const i = Math.random() * s.length | 0; s = s.slice(0, i) + ['', '9', '-', '"', '1e9', 'null', '{}', '[]', '.'][Math.random() * 9 | 0] + s.slice(i + (Math.random() * 4 | 0)); } try { const m = leer(s); n++; if (k % 8 === 0) for (const h of m.hoyos) conectar(aDatos(h), h); } catch (e) { if (!/mapa/i.test((e as Error).message)) { raros++; console.log((e as Error).message); } } }
  dice(!raros, `400 archivos dañados: ${n} se abren igual con lo que se entiende, el resto avisa`);
}
{ // --- los dibujos de la paleta: uno por pieza ---
  const faltan = FICHAS.filter(f => !ORDEN.includes(f.id)).map(f => f.id), sobran = ORDEN.filter(k => !FICHAS.some(f => f.id === k)); dice(!faltan.length && !sobran.length, `${FICHAS.length} piezas del creador con su dibujo${faltan.length + sobran.length ? ` (faltan ${faltan.join(', ') || 'ninguna'}; sobran ${sobran.join(', ') || 'ninguna'}): correr pruebas/fichas.cjs` : ''}`);
}
process.exitCode = mal ? 1 : 0;
