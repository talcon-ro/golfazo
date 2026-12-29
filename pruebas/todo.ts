/* Corre todas las pruebas sin gráficos, repartidas en procesos paralelos: npm test. Una parte: npm test -- hoyos, reglas, partidas o el nombre de una cancha */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { CANCHAS } from '../src/canchas';
const una = process.argv[2], partes = ['hoyos', 'reglas', 'partidas'], hoyos = CANCHAS.filter(c => !una || partes.includes(una) || c.id === una).flatMap(c => c.hoyos.map((_, h) => ['pruebas/hoyos.ts', c.id, String(h + 1), '8'])); if (una && !hoyos.length) { console.error(`No hay ninguna cancha "${una}".`); process.exit(1); }
const partidas = ['casual', 'turnos', 'solo', 'torneo'].map(c => ['pruebas/partidas.ts', c]), reglas = [['pruebas/mapas.ts'], ...['rampas', 'saltadores', 'poderes', 'viento', 'pegajoso', 'canje', 'cajas', 'lugares', 'encima', 'tapado', 'paredes'].map(c => ['pruebas/reglas.ts', c])], cola = una === 'reglas' ? reglas : una === 'partidas' ? partidas : una ? hoyos : [...reglas, ...hoyos, ...partidas]; let mal = 0;
const uno = (a: string[]) => new Promise<void>(ok => { const p = spawn(process.execPath, ['--import', 'tsx', ...a]); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('close', c => { if (c) mal++; console.log(s.trim() + '\n'); ok(); }); });
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => { while (cola.length) await uno(cola.shift()!); })); console.log(mal ? `${mal} pruebas fallaron` : 'Todas las pruebas pasaron'); process.exitCode = mal ? 1 : 0;
