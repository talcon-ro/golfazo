/* Abre una página de esta carpeta en un navegador que no se ve, para sacarle dibujos */

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

/** Lo que se usa de Playwright. No viene con el proyecto porque pesa mucho y solo lo necesitan los dibujos */
interface Pagina {
  goto(url: string): Promise<unknown>;
  waitForFunction(codigo: string): Promise<unknown>;
  evaluate<T>(codigo: string): Promise<T>;
  screenshot(op: { path: string; type: 'jpeg'; quality: number }): Promise<unknown>;
  on(que: 'pageerror', alFallar: (e: Error) => void): void;
}
interface Playwright {
  chromium: {
    launch(op: { args: string[] }): Promise<{
      newPage(op: { viewport: { width: number; height: number } }): Promise<Pagina>;
      close(): Promise<void>;
    }>;
  };
}

const SIN_PLACA = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

/** Levanta el proyecto, abre la página, espera a que esté lista y la cierra al terminar */
export async function conPagina(
  archivo: string,
  [width, height]: [number, number],
  dibujar: (pagina: Pagina) => Promise<void>
) {
  const { chromium } = traerPlaywright();
  const servidor = await createServer({ root: rutaDelProyecto(''), logLevel: 'error' });
  await servidor.listen();
  const navegador = await chromium.launch({ args: SIN_PLACA });
  try {
    const pagina = await navegador.newPage({ viewport: { width, height } });
    pagina.on('pageerror', e => console.error(e));
    await pagina.goto(`${servidor.resolvedUrls!.local[0]}herramientas/dibujos/${archivo}`);
    await pagina.waitForFunction('document.title === "listo"');
    await dibujar(pagina);
  } finally {
    await navegador.close();
    await servidor.close();
  }
}
function traerPlaywright(): Playwright {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    console.error('Falta Playwright: npm install --no-save playwright && npx playwright install chromium');
    process.exit(1);
  }
}

export const rutaDelProyecto = (ruta: string) => fileURLToPath(new URL(`../../${ruta}`, import.meta.url));
/** Pasa a bytes una imagen que llega como texto ("data:image/webp;base64,…") */
export const deTexto = (imagen: string) => Buffer.from(imagen.split(',')[1], 'base64');
