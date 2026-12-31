/* Sorpresas que hacen los que ya están: la ola del público, la serpentina enloquecida y papelitos en las salidas */
import type { Sorpresas } from './sorpresas';
import { CONFETI, type Sorpresa } from './tipos';

/** El público hace la ola, dos veces, y el logo la sigue */
export function ola(sorpresas: Sorpresas): Sorpresa {
  let vueltas = 0;
  return {
    dura: 6.5,
    paso: (_, t) => {
      if (t > vueltas * 3.2) {
        vueltas++;
        sorpresas.escena.publico.ola();
        sorpresas.escena.logo?.ola();
      }
    }
  };
}

/** El bicho que vuela alrededor va más rápido y deja papelitos */
export function serpentina(sorpresas: Sorpresas): Sorpresa {
  const dura = 9;
  sorpresas.escena.serpentina.arcoiris = dura;
  return {
    dura,
    paso: dt => {
      if (Math.random() < dt * 40) {
        sorpresas.chispas.emitir(1, {
          p: sorpresas.escena.serpentina.puntos[3],
          colores: CONFETI,
          velocidad: 0.6,
          sube: 0.6,
          vida: 1.6,
          gravedad: 1.4,
          tamano: 0.16 * sorpresas.tamano,
          papel: true,
          luz: 1.2
        });
      }
    }
  };
}

/** Papelitos desde la salida de cada hoyo, uno tras otro */
export function confeti(sorpresas: Sorpresas): Sorpresa {
  const { lugares } = sorpresas.escena.campo;
  let tirados = 0;
  return {
    dura: 5,
    paso: (_, t) => {
      if (t > tirados * 0.32 && tirados < 12) {
        const { mundo, origen } = lugares[tirados % lugares.length];
        const { x, y, z } = mundo.salida;
        sorpresas.chispas.emitir(34, {
          p: { x: x + origen.x, y: y + origen.y + 0.2, z: z + origen.z },
          colores: CONFETI,
          velocidad: 3.6,
          sube: 9 * sorpresas.tamano,
          vida: 2.8,
          gravedad: 5 * sorpresas.tamano,
          tamano: 0.18 * sorpresas.tamano,
          papel: true,
          luz: 1.15
        });
        tirados++;
      }
    }
  };
}
