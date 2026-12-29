/* Corre todas las pruebas sin gráficos, repartidas en procesos paralelos: npm test */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
const cola = [...['plaza', 'rebote', 'salto', 'ventolera', 'neon', 'puertas', 'rosquilla'].flatMap(c => [1, 2, 3, 4, 5, 6].map(h => ['pruebas/hoyos.ts', c, String(h), '8'])), ...['casual', 'turnos', 'solo', 'torneo'].map(c => ['pruebas/partidas.ts', c]), ...['rampas', 'saltadores', 'poderes', 'canje', 'cajas', 'lugares', 'encima', 'tapado', 'paredes'].map(c => ['pruebas/reglas.ts', c])]; let mal = 0;
const uno = (a: string[]) => new Promise<void>(ok => { const p = spawn(process.execPath, ['--import', 'tsx', ...a]); let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('close', c => { if (c) mal++; console.log(s.trim() + '\n'); ok(); }); });
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => { while (cola.length) await uno(cola.shift()!); })); console.log(mal ? `${mal} pruebas fallaron` : 'Todas las pruebas pasaron'); process.exitCode = mal ? 1 : 0;
