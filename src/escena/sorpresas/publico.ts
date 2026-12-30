/* Sorpresas que hacen los que ya están: la ola del público, la serpentina enloquecida y papelitos en las salidas */
import type { Sorpresas } from './sorpresas';
import { CONFETI, type Sorpresa } from './tipos';

/** El público hace la ola, dos veces, y el logo la sigue */
export function ola(s: Sorpresas): Sorpresa {
  let vueltas = 0;
  return {
    dura: 6.5,
    paso: (_, t) => {
      if (t > vueltas * 3.2) {
        vueltas++;
        s.escena.publico.ola();
        s.escena.logo?.ola();
      }
    }
  };
}

/** El bicho que vuela alrededor va más rápido y deja papelitos */
export function serpentina(s: Sorpresas): Sorpresa {
  const dura = 9;
  s.escena.serpentina.arcoiris = dura;
  return {
    dura,
    paso: dt => {
      if (Math.random() < dt * 40) {
        s.chispas.emitir(1, {
          p: s.escena.serpentina.puntos[3],
          colores: CONFETI,
          velocidad: 0.6,
          sube: 0.6,
          vida: 1.6,
          gravedad: 1.4,
          tamano: 0.16 * s.tamano,
          papel: true,
          luz: 1.2
        });
      }
    }
  };
}

/** Papelitos desde la salida de cada hoyo, uno tras otro */
export function confeti(s: Sorpresas): Sorpresa {
  const { lugares } = s.escena.campo;
  let tirados = 0;
  return {
    dura: 5,
    paso: (_, t) => {
      if (t > tirados * 0.32 && tirados < 12) {
        const { mundo, origen: o } = lugares[tirados % lugares.length];
        const { x, y, z } = mundo.salida;
        s.chispas.emitir(34, {
          p: { x: x + o.x, y: y + o.y + 0.2, z: z + o.z },
          colores: CONFETI,
          velocidad: 3.6,
          sube: 9 * s.tamano,
          vida: 2.8,
          gravedad: 5 * s.tamano,
          tamano: 0.18 * s.tamano,
          papel: true,
          luz: 1.15
        });
        tirados++;
      }
    }
  };
}
