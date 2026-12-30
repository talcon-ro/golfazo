/* Cada caja "?" se rompe en una partida de verdad; el azar va
   con semilla para que la prueba dé siempre lo mismo */

import { IDS, PODERES, type IdPoder } from '../../src/configuracion/poderes';
import { empujar, nuevaBola } from '../../src/fisica/bola';
import { comprobar } from '../comun/comprobar';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

const azar = Math.random;
let s = 20260704;
Math.random = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

for (const [n, ids] of [
  [2, IDS],
  [1, IDS.filter(k => PODERES[k].solo)]
] as const) {
  const { p, l } = partidaNueva(n, { h: 0 });
  const j = p.jugadores[0];
  const c = new Map<string, number>();
  const N = 2000 * ids.length;
  let i = 0;
  while (i < N) {
    const b = p.bloques[i % p.bloques.length];
    b.vuelve = 0;
    j.poderes = [];
    j.reloj = 1e6;
    j.fase = 'rueda';
    j.salio = true;
    j.bola = nuevaBola({ ...b.p });
    empujar(j.bola, 1, 0, 0);
    l.length = 0;
    p.paso();
    const a = l.find(aviso => aviso.a === 'bloque');
    if (!a || a.a !== 'bloque' || !a.poder) {
      comprobar(false, 'cajas: una caja no dio poder');
      break;
    }

    c.set(a.poder, (c.get(a.poder) ?? 0) + 1);
    i++;
  }

  const e = N / ids.length;
  const chi = ids.reduce((q, k) => q + ((c.get(k) ?? 0) - e) ** 2 / e, 0);
  const v = [...c.values()];
  const g = ids.length - 1;
  const tope = g + 3.1 * Math.sqrt(2 * g) + 6;
  comprobar(
    c.size === ids.length && chi < tope,
    `cajas, ${n > 1 ? 'con rivales' : 'en solitario'}: ${N} rotas, salieron los ${c.size} poderes, entre ${((Math.min(...v) / N) * 100).toFixed(2)} % y ${((Math.max(...v) / N) * 100).toFixed(2)} % cada uno (parejo sería ${(100 / ids.length).toFixed(2)} %); chi² ${chi.toFixed(1)}, tope ${tope.toFixed(1)}`
  );
}

// lo que se elige en el mapa manda: primero lo propio de la caja, después lo del hoyo
for (const [n, prueba, hoyo, propia, da] of [
  [2, false, ['wind', 'swap'], null, 'swap,wind'],
  [2, false, ['wind', 'swap'], ['zany'], 'zany'],
  [2, false, undefined, ['ice'], 'ice'],
  [1, true, ['swap'], null, 'swap'],
  [1, false, ['swap', 'wind'], null, 'wind']
] as [number, boolean, IdPoder[] | undefined, IdPoder[] | null, string][]) {
  const { p, l } = partidaNueva(n, { h: 0 });
  const j = p.jugadores[0];
  const sale = new Set<string>();
  p.config.prueba = prueba;
  p.mundo = {
    ...p.mundo,
    datos: { ...p.mundo.datos, poderes: hoyo, deCubo: p.bloques.map((_, i) => (i ? null : propia)) }
  };
  for (let i = 0; i < 200; i++) {
    const b = p.bloques[0];
    b.vuelve = 0;
    j.poderes = [];
    j.reloj = 1e6;
    j.fase = 'rueda';
    j.salio = true;
    j.bola = nuevaBola({ ...b.p });
    empujar(j.bola, 1, 0, 0);
    l.length = 0;
    p.paso();
    for (const aviso of l) {
      if (aviso.a === 'bloque' && aviso.poder) {
        sale.add(aviso.poder);
      }
    }
  }

  comprobar(
    [...sale].sort().join() === da,
    `cajas: el hoyo da ${hoyo?.join('+') ?? 'cualquiera'} y la caja ${propia?.join('+') ?? 'lo mismo'}${prueba ? ', probando' : ''}, con ${n}: sale ${[...sale].sort().join('+')}`
  );
}

Math.random = azar;
