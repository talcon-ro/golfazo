/* La página donde se pintan las láminas de Colina Sakura (la abre pinturas.ts). ?una=nubes pinta solo esa, para probar */
import { pintarNubes } from './pinturas/nubes';
import { pintarPlantas } from './pinturas/plantas';
import { pintarSuelo } from './pinturas/suelo';

const LAMINAS: Record<string, () => HTMLCanvasElement> = {
  nubes: pintarNubes,
  plantas: pintarPlantas,
  suelo: pintarSuelo
};

const pedida = new URLSearchParams(location.search).get('una');
const hechas: Record<string, string> = {};
for (const [nombre, pintar] of Object.entries(LAMINAS)) {
  if (!pedida || pedida === nombre) {
    const tela = pintar();
    document.body.append(tela);
    hechas[nombre] = tela.toDataURL('image/webp', 0.74);
  }
}

Object.assign(window, { hechas });
document.title = 'listo';
