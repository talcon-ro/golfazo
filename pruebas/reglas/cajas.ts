/* Las cajas "?" dan todos los poderes por igual, y si el mapa eligió cuáles dan, solo esos. Cada caja se rompe en una
   partida de verdad */

import { IDS, PODERES, type IdPoder } from '../../src/configuracion/poderes';
import { empujar, nuevaBola } from '../../src/fisica/bola';
import type { Partida } from '../../src/partida/partida';
import type { Aviso } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Una pelota rompe esa caja. Devuelve el poder que le dio */
function romper(partida: Partida, avisos: Aviso[], cual: number): IdPoder | null {
  const [j] = partida.jugadores;
  const caja = partida.bloques[cual];
  caja.vuelve = 0;
  Object.assign(j, { poderes: [], reloj: 1e6, fase: 'rueda', salio: true, bola: nuevaBola({ ...caja.p }) });
  empujar(j.bola, 1, 0, 0);
  avisos.length = 0;
  partida.paso();
  const rota = avisos.find(aviso => aviso.a === 'bloque');
  return rota?.poder ?? null;
}

/** Rompe miles y mira que ninguno salga de más ni de menos, con la prueba de chi cuadrado: suma cuánto se aparta cada uno
    de lo parejo. Hasta el tope, la diferencia puede ser casualidad */
function todosPorIgual(cuantosJuegan: number, posibles: IdPoder[]) {
  const { partida, avisos } = partidaNueva(cuantosJuegan);
  const esperado = 2000;
  const rotas = esperado * posibles.length;
  const salieron = new Map<IdPoder, number>();
  for (let i = 0; i < rotas; i++) {
    const poder = romper(partida, avisos, i % partida.bloques.length);
    if (!poder) {
      comprobar(false, 'cajas: una caja no dio poder');
      return;
    }

    salieron.set(poder, (salieron.get(poder) ?? 0) + 1);
  }

  const chi2 = posibles.reduce((suma, id) => suma + ((salieron.get(id) ?? 0) - esperado) ** 2 / esperado, 0);
  const libertad = posibles.length - 1;
  const tope = libertad + 3.1 * Math.sqrt(2 * libertad) + 6;
  const porCiento = (veces: number) => ((veces / rotas) * 100).toFixed(2);
  const veces = [...salieron.values()];
  comprobar(
    salieron.size === posibles.length && chi2 < tope,
    `cajas, ${cuantosJuegan > 1 ? 'con rivales' : 'en solitario'}: ${rotas} rotas, salieron los ${salieron.size} poderes, entre ${porCiento(Math.min(...veces))} % y ${porCiento(Math.max(...veces))} % cada uno (parejo sería ${porCiento(esperado)} %); chi² ${chi2.toFixed(1)}, tope ${tope.toFixed(1)}`
  );
}

interface Eleccion {
  cuantosJuegan: number;
  /** probando un mapa desde el creador: sale lo elegido aunque juegue una sola persona */
  probando?: boolean;
  /** los poderes que eligió el mapa para todo el hoyo y para la primera caja */
  delHoyo?: IdPoder[];
  deLaCaja?: IdPoder[];
  sale: string;
}
/** Manda lo propio de la caja; después, lo del hoyo */
function loQueEligioElMapa({ cuantosJuegan, probando = false, delHoyo, deLaCaja, sale }: Eleccion) {
  const { partida, avisos } = partidaNueva(cuantosJuegan);
  partida.config.prueba = probando;
  partida.mundo = {
    ...partida.mundo,
    datos: {
      ...partida.mundo.datos,
      poderes: delHoyo,
      deCubo: partida.bloques.map((_, i) => (i ? null : (deLaCaja ?? null)))
    }
  };
  const salieron = new Set(Array.from({ length: 200 }, () => romper(partida, avisos, 0)));
  const lista = [...salieron].sort();
  comprobar(
    lista.join() === sale,
    `cajas: el hoyo da ${delHoyo?.join('+') ?? 'cualquiera'} y la caja ${deLaCaja?.join('+') ?? 'lo mismo'}${probando ? ', probando' : ''}, con ${cuantosJuegan}: sale ${lista.join('+')}`
  );
}

todosPorIgual(2, IDS);
todosPorIgual(
  1,
  IDS.filter(id => PODERES[id].solo)
);
loQueEligioElMapa({ cuantosJuegan: 2, delHoyo: ['wind', 'swap'], sale: 'swap,wind' });
loQueEligioElMapa({ cuantosJuegan: 2, delHoyo: ['wind', 'swap'], deLaCaja: ['zany'], sale: 'zany' });
loQueEligioElMapa({ cuantosJuegan: 2, deLaCaja: ['ice'], sale: 'ice' });
loQueEligioElMapa({ cuantosJuegan: 1, probando: true, delHoyo: ['swap'], sale: 'swap' });
loQueEligioElMapa({ cuantosJuegan: 1, delHoyo: ['swap', 'wind'], sale: 'wind' });
