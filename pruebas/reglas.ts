/* Pruebas puntuales de física, poderes y reglas. Uso: tsx pruebas/reglas.ts [rampas|saltadores|poderes] */
import { CANCHAS } from '../src/canchas';
import { compilar, suelo, M, type Mundo } from '../src/mundo';
import { empujar, F, nuevaBola, nuevoEntorno, paso, simular } from '../src/fisica';
import { Partida, sinTiempo, tresMiras, VIDAS, type Aviso, type Ficha } from '../src/partida';
import { IDS, PODERES, type IdPoder } from '../src/poderes';

const caso = process.argv[2] || 'todos', va = (k: string) => caso === 'todos' || caso === k;
const ver = (ok: boolean, t: string) => { console.log(`${ok ? '✓' : '✗'} ${t}`); if (!ok) process.exitCode = 1; };
const todos = CANCHAS.flatMap(c => c.hoyos.map((d, i) => ({ n: `${c.id} ${i + 1}`, m: compilar(d) })));

/** Está en plena pendiente: baja de un lado, sube del otro y todavía le queda rampa por delante */
const enPlena = (m: Mundo, x: number, z: number) => { const y = suelo(m, x, z), D = .12, gx = (suelo(m, x + D, z) - suelo(m, x - D, z)) / 2 / D, gz = (suelo(m, x, z + D) - suelo(m, x, z - D)) / 2 / D, g = Math.hypot(gx, gz); if (!(g > .02 && g < 2)) return false; const ux = -gx / g, uz = -gz / g; return suelo(m, x + ux * .25, z + uz * .25) < y - g * .2 && suelo(m, x - ux * .12, z - uz * .12) > y; };
if (va('rampas')) {
  // una pelota apoyada en cualquier punto de cualquier rampa tiene que irse para abajo y terminar en un piso plano, en el hoyo o afuera
  let puntos = 0, lentas = 0; const mal: string[] = [];
  for (const { n, m } of todos) for (let x = m.caja.x0; x < m.caja.x1; x += .61) for (let z = m.caja.z0; z < m.caja.z1; z += .61) {
    const y = suelo(m, x, z); if (y !== y || !enPlena(m, x, z)) continue; if (m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < Math.max(c.w, c.d)) || m.moviles.length) continue; puntos++;
    const b = nuevaBola({ x, y, z }), en = nuevoEntorno(); empujar(b, 0, 0, 0); let r = 'rueda', t = 0, a = 0; while (r === 'rueda' && t < 30) { r = paso(m, b, en); en.t += F.DT; t += F.DT; if (!a && Math.hypot(b.p.x - x, b.p.z - z) > .5) a = t; }
    if (r === 'rueda' || r === 'quieta' && enPlena(m, b.p.x, b.p.z)) mal.push(`${n} (${x.toFixed(1)}, ${z.toFixed(1)}) ${r}`); if (!a || a > 3) lentas++;
  }
  ver(!mal.length, `rampas: ${puntos} puntos de apoyo, ${mal.length} pelotas frenadas en la pendiente${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`); console.log(`  tardan más de 3 s en moverse medio metro: ${lentas}`);
}
if (va('saltadores')) {
  let saltos = 0, peor = 0, rMin = 9, rMax = 0; const vys = new Set<string>();
  for (const { m } of todos) for (const q of m.trampolines) for (let k = 0; k < 8; k++) for (const v of [3, 7, 12]) {
    const a = k * Math.PI / 4 + .2, dx = Math.cos(a), dz = Math.sin(a), x = q.x - dx * 1.5, z = q.z - dz * 1.5, y = suelo(m, x, z); if (y !== y || Math.abs(y - q.y) > .05 || m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < 1.6)) continue;
    const b = nuevaBola({ x, y, z }), en = nuevoEntorno(); empujar(b, dx * v, 0, dz * v); let antes = { x: 0, z: 0 }, sal = false; for (let i = 0; i < 400 && !sal; i++) { antes = { x: b.v.x, z: b.v.z }; paso(m, b, en, e => { if (e.tipo === 'trampolin') sal = true; }); }
    if (!sal) continue; saltos++; const va = Math.hypot(antes.x, antes.z), vd = Math.hypot(b.v.x, b.v.z), g = Math.acos(Math.min(1, (antes.x * b.v.x + antes.z * b.v.z) / va / vd)) * 180 / Math.PI; peor = Math.max(peor, g); rMin = Math.min(rMin, vd / va); rMax = Math.max(rMax, vd / va); vys.add(b.v.y.toFixed(1));
  }
  ver(saltos > 60 && peor < 2 && rMin > .95 && rMax < 1.15, `saltadores: ${saltos} saltos desde 8 direcciones y 3 velocidades. Desvío máximo ${peor.toFixed(2)}°, velocidad de salida entre ${rMin.toFixed(2)} y ${rMax.toFixed(2)} de la de entrada`);
}
if (va('poderes')) {
  const H = (n: number, tipo: Ficha['tipo'] = 'humano'): Ficha[] => Array.from({ length: n }, (_, i) => ({ nombre: 'J' + i, color: i, tipo }));
  const nueva = (n: number, op: { turnos?: boolean; c?: number; h?: number } = {}) => { const l: Aviso[] = [], p = new Partida({ modo: 'casual', canchas: [{ i: op.c ?? 0, espejo: false }], jugadores: H(n), turnos: !!op.turnos }, a => l.push(a), () => new Promise(() => { })); p.iniciarHoyo(0, op.h ?? 0); p.empezar(); return { p, l }; }, corre = (p: Partida, s: number) => { for (let i = 0; i < s / F.DT; i++) p.paso(); };
  { const { p, l } = nueva(1), j = p.jug[0]; j.reloj = 1e6; let n = 0; for (let i = 0; i < 40; i++) { while (!p.puede(j)) p.paso(); p.disparar(j, i % 2 ? Math.PI : 0, .04); n++; } corre(p, 3); ver(j.golpes === n && j.fase !== 'listo' && !l.some(a => a.a === 'limite'), `sin máximo de golpes: ${n} tiros seguidos y el hoyo sigue abierto`); }
  { const { p } = nueva(1), j = p.jug[0]; j.golpes = 7; j.reloj = .01; corre(p, .1); ver(j.fase === 'listo' && j.golpes === sinTiempo(7, p.m.par) && j.golpes === 9, `reloj agotado con 7 golpes: anota ${j.golpes}`); }
  for (const turnos of [false, true]) {
    const mal: string[] = [], libres: string[] = [], no: string[] = []; for (const id of IDS) {
      const { p } = nueva(3, { turnos }), [a, b, c] = p.jug; for (const j of [a, b, c]) { j.salio = true; } a.fase = 'listo'; a.embocada = true; a.golpes = 2; a.poderes = [id]; b.poderes = ['magnet']; if (turnos) p.turno = b;
      const m = p.m, q = { x: 0, y: 0, z: 0 }; if (PODERES[id].pide === 'punto') { let k = 0; do { q.x = m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0); q.z = m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0); } while (p.motivoNoLugar(a, id, q.x, q.z) && k++ < 4000); }
      const ok = p.usar(a, 0, { p: q, dir: 1, otro: b }), personal = PODERES[id].clase === 'personal'; if (ok === personal) mal.push(id + (ok ? ' se pudo' : ' no se pudo: ' + p.motivoNo(a, id))); (ok ? libres : no).push(id);
      const en = p.en, efecto: Partial<Record<IdPoder, boolean>> = { steal: a.poderes[0] === 'magnet' && !b.poderes.length, unlova: a.repele > 0, gas: b.gas > 0 && c.gas > 0, bumper: en.puestos.length === 1, negro: en.puestos.length === 1, tornado: en.tornados.length === 1, wind: en.rafagas.length === 1, walls: en.moco, ice: en.hielo };
      if (ok && !(efecto[id] ?? ((b.prox as Record<string, boolean>)[id] && (c.prox as Record<string, boolean>)[id] && !(a.prox as Record<string, boolean>)[id]))) mal.push(id + ' sin efecto');
    }
    ver(!mal.length, `después de embocar (${turnos ? 'por turnos' : 'todos a la vez'}) se usan ${libres.length}: ${libres.join(', ')}. Personales, para el próximo hoyo: ${no.join(', ')}${mal.length ? ' | MAL: ' + mal.join('; ') : ''}`);
  }
  { // Wind: las quietas no se mueven; las que ruedan se desvían, en cualquier lugar de la cancha
    let movidas = 0, n = 0, min = 9;
    const { p } = nueva(4, { c: 0, h: 0 }); for (const j of p.jug) j.salio = true; p.jug.forEach((j, i) => { const a = p.m.salida, h = p.m.hoyos[0], u = [0, .3, .6, .9][i], x = a.x + (h.x - a.x) * u, z = a.z + (h.z - a.z) * u, y = suelo(p.m, x, z); if (y === y) Object.assign(j.bola.p, { x, y: y + M.RB, z }); }); const antes = p.jug.map(j => ({ ...j.bola.p })); p.jug[0].poderes = ['wind']; p.usar(p.jug[0], 0, { dir: .7 }); corre(p, 20); p.jug.forEach((j, i) => { n++; if (Math.hypot(j.bola.p.x - antes[i].x, j.bola.p.z - antes[i].z) > 1e-6) movidas++; });
    const plano: Mundo = todos[0].m, en = nuevoEntorno(), s = plano.salida; let dv = 0; for (const lado of [1, -1]) { en.rafagas = [{ dx: 0, dz: lado, fuerza: 6, fin: 99, de: 0 }]; const h = plano.hoyos[0], l = Math.hypot(h.x - s.x, h.z - s.z), ux = (h.x - s.x) / l, uz = (h.z - s.z) / l; en.rafagas[0].dx = -uz * lado; en.rafagas[0].dz = ux * lado; const A = simular(plano, nuevaBola(s), ux, uz, .3, {}, nuevoEntorno()).b.p, B = simular(plano, nuevaBola(s), ux, uz, .3, {}, en).b.p; dv = (B.x - A.x) * -uz * lado + (B.z - A.z) * ux * lado; min = Math.min(min, dv); }
    ver(!movidas && min > .3, `Wind: ${n} pelotas quietas en 20 s, ${movidas} movidas. Un tiro corto se corre ${min.toFixed(2)} hacia donde sopla`); }
  { // Unlovaball: a qué distancia empuja a una pelota quieta y cuánto la corre
    let lejos = 0, corre0 = 0; for (let d = 1; d < 6; d += .1) { const { p } = nueva(2), [a, b] = p.jug, s = p.m.salida, h = p.m.hoyos[0], l = Math.hypot(h.x - s.x, h.z - s.z), ux = (h.x - s.x) / l, uz = (h.z - s.z) / l; a.salio = b.salio = true; const y = suelo(p.m, s.x + ux * d, s.z + uz * d); if (y !== y) continue; Object.assign(b.bola.p, { x: s.x + ux * d, y: y + M.RB, z: s.z + uz * d }); a.poderes = ['unlova']; p.usar(a, 0); corre(p, 4); const q = Math.hypot(b.bola.p.x - s.x, b.bola.p.z - s.z) - d; if (q > .2) { lejos = d; corre0 = Math.max(corre0, q); } }
    ver(lejos >= 3 && corre0 > 4, `Unlovaball: empuja pelotas quietas hasta a ${lejos.toFixed(1)} y las aleja hasta ${corre0.toFixed(1)}`); }
  { // bumpers puestos: tres choques y se rompen
    const { p, l } = nueva(2), [a, b] = p.jug, s = p.m.salida; a.salio = b.salio = true; a.reloj = b.reloj = 1e6; let q = { x: 0, y: 0, z: 0 }; do { const d = 3 + Math.random() * 3, g = Math.random() * 6.3; q = { x: s.x + Math.cos(g) * d, y: 0, z: s.z + Math.sin(g) * d }; } while (p.motivoNoLugar(a, 'bumper', q.x, q.z)); a.poderes = ['bumper']; p.usar(a, 0, { p: q }); const vidas: number[] = []; let n = 0;
    while (p.en.puestos.length && n++ < 12) { Object.assign(b.bola.p, { x: s.x, y: s.y + M.RB, z: s.z }); b.fase = 'apunta'; p.disparar(b, Math.atan2(-(q.z - s.z), q.x - s.x), .5); const g0 = p.en.puestos[0].golpes; for (let i = 0; i < 1200 && p.en.puestos[0]?.golpes === g0; i++) p.paso(); vidas.push(p.en.puestos.length ? VIDAS - p.en.puestos[0].golpes : 0); b.bola.v = { x: 0, y: 0, z: 0 }; }
    ver(vidas.join() === '2,1,0' && l.some(a => a.a === 'rompe'), `bumper puesto: vidas después de cada choque ${vidas.join(', ')}`); }
  { // One Too Many: tres miras que no van juntas
    const T = Array.from({ length: 4000 }, (_, i) => tresMiras(i * .01)), med = (k: number) => T.reduce((a, t) => a + t[k], 0) / T.length, m = [0, 1, 2].map(med), sd = m.map((q, k) => Math.sqrt(T.reduce((a, t) => a + (t[k] - q) ** 2, 0) / T.length)), cor = (i: number, j: number) => T.reduce((a, t) => a + (t[i] - m[i]) * (t[j] - m[j]), 0) / T.length / sd[i] / sd[j]; const c = [cor(0, 1), cor(0, 2), cor(1, 2)];
    ver(c.every(x => Math.abs(x) < .3) && sd.every(x => x > .08), `One Too Many: correlación entre miras ${c.map(x => x.toFixed(2)).join(', ')}; amplitud ${sd.map(x => (x * 180 / Math.PI).toFixed(0) + '°').join(', ')}`); }
}
