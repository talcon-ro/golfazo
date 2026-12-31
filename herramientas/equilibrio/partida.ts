/* Una partida entera de Último Hoyo entre bots, sin dibujarla, y lo que se anota de ella */

import type { IdObjeto } from '../../src/configuracion/objetos';
import type { IdPersonaje } from '../../src/configuracion/personajes';
import { FISICA } from '../../src/configuracion/fisica';
import { loQueQuiere } from '../../src/ultimoHoyo/bots';
import { UltimoHoyo } from '../../src/ultimoHoyo/ultimoHoyo';

export interface Anotado {
  personajes: IdPersonaje[];
  /** el puesto de cada uno, en el mismo orden */
  puestos: number[];
  /** el primer objeto que quería cada uno: sale por sorteo al empezar, así que compara parejo. (Contar los que tiene al
      final engaña: el que va ganando compra más) */
  queria: IdObjeto[];
  objetos: number[];
  segundos: number;
  bochitas: number[];
  rivales: number[];
  guardian: number[];
  golpes: number[];
  monedas: number[];
  /** embocaron con el guardián en pie */
  porElHueco: number;
}

/** Segundos: si una llega a tanto, algo se trabó */
const DEMASIADO = 900;

export function jugarSola(personajes: IdPersonaje[]): Anotado {
  let porElHueco = 0;
  const partida = new UltimoHoyo(
    personajes.map((_, i) => ({ nombre: `Bot ${i}`, color: i, tipo: 'bot' })),
    () => {},
    {
      personajes,
      contar: (luchador, { q }) => {
        porElHueco += Number(q === 'eliminado' && luchador.guardian.caido <= 0);
      }
    }
  );
  partida.iniciarHoyo();
  partida.empezar();
  const queria = partida.luchadores.map(luchador => loQueQuiere(luchador)!);
  while (partida.estado === 'juego') {
    partida.paso();
    if (partida.entorno.t > DEMASIADO) {
      throw new Error(`Una partida de ${personajes.join(' y ')} no termina nunca`);
    }
  }

  const { luchadores, entorno, jugadores } = partida;
  return {
    personajes,
    puestos: luchadores.map(({ puesto }) => puesto),
    queria,
    objetos: luchadores.map(({ objetos }) => objetos.length),
    segundos: Math.round(entorno.t / FISICA.PASO) * FISICA.PASO,
    bochitas: luchadores.map(({ hizo }) => hizo.bochitas),
    rivales: luchadores.map(({ hizo }) => hizo.rivales),
    guardian: luchadores.map(({ hizo }) => hizo.guardian),
    golpes: jugadores.map(({ golpes }) => golpes),
    monedas: luchadores.map(({ monedas }) => monedas),
    porElHueco
  };
}
