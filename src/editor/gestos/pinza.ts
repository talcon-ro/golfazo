/* Dos dedos: acercar, girar y correr la vista */

import { acercarVista, correrVista, girarVista } from '../camara';
import type { Editor } from '../editor';

/** Cómo están los dos dedos: a qué distancia, con qué ángulo y dónde queda el medio */
export function medirPinza({ dedos }: Editor) {
  const [a, b] = [...dedos.values()];
  return {
    d: Math.hypot(a.x - b.x, a.y - b.y),
    a: Math.atan2(b.y - a.y, b.x - a.x),
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2
  };
}
export function moverPinza(ed: Editor) {
  const antes = ed.pinza!;
  const ahora = medirPinza(ed);
  acercarVista(ed, antes.d / Math.max(20, ahora.d), ahora.x, ahora.y);
  if (ed.arriba) {
    correrVista(ed, antes.x, antes.y, ahora.x, ahora.y);
  } else {
    girarVista(ed, (ahora.x - antes.x) * 0.8, (ahora.y - antes.y) * 0.8);
  }

  ed.camaraDeseada.yaw += porElLadoCorto(ahora.a - antes.a);
  ed.pinza = ahora;
}
function porElLadoCorto(giro: number): number {
  if (giro > Math.PI) {
    return giro - 2 * Math.PI;
  }

  return giro < -Math.PI ? giro + 2 * Math.PI : giro;
}
