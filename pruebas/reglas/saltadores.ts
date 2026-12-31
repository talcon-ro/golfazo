/* Los trampolines devuelven la pelota con el mismo rumbo y casi la misma velocidad */

import { empujar, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import type { Mundo, Trampolin } from '../../src/mundo/tipos';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn } from '../comun/lugares';
import '../comun/azar';

/** Llega al trampolín desde ese ángulo y con esa rapidez. null: desde ahí no se puede, o no lo pisó */
function saltar(mundo: Mundo, trampolin: Trampolin, angulo: number, rapidez: number) {
  const dx = Math.cos(angulo);
  const dz = Math.sin(angulo);
  const lugar = apoyoEn(mundo, trampolin.x - dx * 1.5, trampolin.z - dz * 1.5);
  const hayUnBloque = mundo.cajas.some(caja => Math.hypot(caja.x - lugar.x, caja.z - lugar.z) < 1.6);
  if (!(Math.abs(lugar.y - trampolin.y) <= 0.05) || hayUnBloque) {
    return null;
  }

  const bola = nuevaBola(lugar);
  const entorno = nuevoEntorno();
  let salto = false;
  empujar(bola, dx * rapidez, 0, dz * rapidez);
  for (let i = 0; i < 400 && !salto; i++) {
    const antes = { ...bola.v };
    paso(mundo, bola, entorno, evento => {
      salto ||= evento.tipo === 'trampolin';
    });
    if (salto) {
      const { v } = bola;
      const rapidezAntes = Math.hypot(antes.x, antes.z);
      const rapidezDespues = Math.hypot(v.x, v.z);
      const coseno = (antes.x * v.x + antes.z * v.z) / rapidezAntes / rapidezDespues;
      return {
        desvio: (Math.acos(Math.min(1, coseno)) * 180) / Math.PI,
        queda: rapidezDespues / rapidezAntes
      };
    }
  }

  return null;
}

const saltos = HOYOS.flatMap(({ mundo }) =>
  mundo.trampolines.flatMap(trampolin =>
    Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4 + 0.2).flatMap(angulo =>
      [3, 7, 12].flatMap(rapidez => saltar(mundo, trampolin, angulo, rapidez) ?? [])
    )
  )
);
const desvio = Math.max(...saltos.map(salto => salto.desvio));
const menos = Math.min(...saltos.map(salto => salto.queda));
const mas = Math.max(...saltos.map(salto => salto.queda));
comprobar(
  saltos.length > 60 && desvio < 2 && menos > 0.95 && mas < 1.15,
  `saltadores: ${saltos.length} saltos desde 8 direcciones y 3 velocidades. Desvío máximo ${desvio.toFixed(2)}°, velocidad de salida entre ${menos.toFixed(2)} y ${mas.toFixed(2)} de la de entrada`
);
