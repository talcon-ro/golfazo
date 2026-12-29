/* Partidas completas sin gráficos, para controlar turnos, puntajes y poderes. */
import { Partida, type Aviso } from '../src/partida';
import { planear } from '../src/bot';
import { claveDe, hoyoDe } from '../src/mapa';
import { compilar, espejar } from '../src/mundo';

const caso = process.argv[2] || 'todos', cuenta: Record<string, number> = {};
async function jugar(nombre: string, n: number, turnos: boolean, modo: 'casual' | 'torneo', canchas: { i: number; espejo: boolean }[]) {
  const ms = new Map<string, ReturnType<typeof compilar>>(); let fin = false, errores = 0, pasos = 0;
  const p = new Partida({ modo, canchas, turnos, jugadores: Array.from({ length: n }, (_, i) => ({ nombre: `B${i + 1}`, color: i, tipo: 'bot' as const })) },
    (a: Aviso) => { const k = a.a === 'poder' ? 'poder:' + a.id : a.a === 'fisica' ? 'f:' + a.e.tipo : a.a; cuenta[k] = (cuenta[k] || 0) + 1; if (a.a === 'finHoyo') { if (p.ultimoHoyo && p.ultimaCancha) fin = true; else setImmediate(() => { p.siguienteHoyo(); p.empezar(); }); } },
    async q => { const k = `${claveDe(q.cancha)}/${q.hoyo}/${q.cancha.espejo}`; if (!ms.has(k)) { const d = hoyoDe(q.cancha, q.hoyo); ms.set(k, compilar(q.cancha.espejo ? espejar(d) : d, !!q.cancha.m)); } return planear(ms.get(k)!, q.bola, q.mods, q.entorno, q.error, q.visto); });
  p.iniciarHoyo(); p.empezar();
  while (!fin && pasos < 6e6) {
    for (let k = 0; k < 120 && !fin; k++) { p.paso(); pasos++; }
    for (const j of p.jug) if (j.golpes > 400 || j.poderes.length > 3 || !Number.isFinite(j.bola.p.x + j.bola.p.y + j.bola.v.z)) errores++;
    if (turnos && p.jug.filter(j => j.fase === 'rueda' && !j.empujado).length > 1) errores++;
    await new Promise(r => setImmediate(r));
  }
  const pos = p.posiciones(), par = p.pares.reduce((a, b) => a + b, 0);
  console.log(`${fin && !errores ? '✓' : '✗'} ${nombre}: ${p.pares.length} hoyos, par ${par}, ${(pasos / 240 / 60).toFixed(1)} min de juego, errores ${errores} | ${pos.map(x => `${x.puesto}.º ${x.j.nombre} ${x.total}`).join(', ')}`);
  if (!fin || errores) process.exitCode = 1;
}
const C = (...l: number[]) => l.map(i => ({ i, espejo: false }));
if (caso === 'casual' || caso === 'todos') await jugar('casual simultánea, 4', 4, false, 'casual', C(1));
if (caso === 'turnos' || caso === 'todos') await jugar('casual por turnos, 3', 3, true, 'casual', C(4));
if (caso === 'solo' || caso === 'todos') await jugar('solitario', 1, false, 'casual', C(2));
if (caso === 'torneo' || caso === 'todos') await jugar('torneo de 3, 3 jugadores', 3, false, 'torneo', [...C(5, 3), { i: 4, espejo: true }]);
console.log(JSON.stringify(cuenta)); void 0;
