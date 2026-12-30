/* Corre todas las pruebas sin gráficos, repartidas en procesos paralelos: npm test. Una parte: npm test -- hoyos, reglas, partidas o el nombre de una cancha */

import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { CANCHAS } from '../src/canchas/indice';

const una = process.argv[2];
const partes = ['hoyos', 'reglas', 'partidas'];
const hoyos = CANCHAS.filter(c => !una || partes.includes(una) || c.id === una).flatMap(c =>
  c.hoyos.map((_, h) => ['pruebas/hoyos.ts', c.id, String(h + 1), '8'])
);
if (una && !hoyos.length) {
  console.error(`No hay ninguna cancha "${una}".`);
  process.exit(1);
}
const unos = CANCHAS.filter(c => !una || partes.includes(una) || c.id === una).map(c => [
  'pruebas/unos.ts',
  c.id
]);
const partidas = ['casual', 'turnos', 'solo', 'torneo'].map(c => ['pruebas/partidas.ts', c]);
/** Una prueba por archivo: agregar uno a la carpeta alcanza para que se corra */
const archivosDeReglas = readdirSync(new URL('reglas', import.meta.url)).filter(f => f.endsWith('.ts'));
const reglas = [['pruebas/mapas.ts'], ...archivosDeReglas.map(f => [`pruebas/reglas/${f}`])];
const cola =
  una === 'reglas'
    ? reglas
    : una === 'partidas'
      ? partidas
      : una
        ? [...unos, ...hoyos]
        : [...reglas, ...unos, ...hoyos, ...partidas];
let mal = 0;
const uno = (a: string[]) =>
  new Promise<void>(ok => {
    // la prueba de los pasos usa una cancha que todavía está a medio hacer
    const env = { ...process.env, OBRAS: a[0].endsWith('pasos.ts') ? '1' : (process.env.OBRAS ?? '') };
    const p = spawn(process.execPath, ['--import', 'tsx', ...a], { env });
    let s = '';
    p.stdout.on('data', d => (s += d));
    p.stderr.on('data', d => (s += d));
    p.on('close', c => {
      if (c) {
        mal++;
      }

      console.log(s.trim() + '\n');
      ok();
    });
  });
await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    while (cola.length) {
      await uno(cola.shift()!);
    }
  })
);
console.log(mal ? `${mal} pruebas fallaron` : 'Todas las pruebas pasaron');
process.exitCode = mal ? 1 : 0;
