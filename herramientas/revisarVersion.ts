/* Que no se publique un cambio del juego sin subir la versión, que es la que se ve en una esquina del menú.
   La usa GitHub antes de publicar: npm run revisar:version -- <commit anterior> */

import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const proyecto = fileURLToPath(new URL('..', import.meta.url));
const git = (...pedido: string[]) => execFileSync('git', pedido, { cwd: proyecto, encoding: 'utf8' }).trim();
const versionEn = (commit: string): string => JSON.parse(git('show', `${commit}:package.json`)).version;
/** Lo que llega a la página. El resto (pruebas, textos, herramientas) no cambia el juego */
const DEL_JUEGO = ['src', 'public', 'index.html', 'package-lock.json', 'vite.config.ts'];

const anterior = process.argv[2] || 'HEAD^';
try {
  git('cat-file', '-e', `${anterior}^{commit}`);
} catch {
  console.log('No hay un commit anterior con el que comparar: se sigue.');
  process.exit();
}

const cambiados = git('diff', '--name-only', anterior, 'HEAD', '--', ...DEL_JUEGO);
const [antes, ahora] = [versionEn(anterior), versionEn('HEAD')];
if (cambiados && antes === ahora) {
  console.error(
    `Cambió el juego y la versión sigue en ${ahora}. Subila con: npm version patch --no-git-tag-version`
  );
  process.exit(1);
}

console.log(cambiados ? `Versión ${antes} → ${ahora}` : `El juego no cambió: sigue en ${ahora}`);
