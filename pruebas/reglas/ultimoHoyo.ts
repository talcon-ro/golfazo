/* Las reglas de Último Hoyo, el modo aparte: qué abre un hoyo, a quién le dispara un guardián, y que siempre haya un ganador
   a tiempo. Si está parejo se mide con otra herramienta: npm run equilibrio */

import { OBJETOS } from '../../src/configuracion/objetos';
import { IDS_PERSONAJES, type IdPersonaje } from '../../src/configuracion/personajes';
import { PELEA, TIEMPOS } from '../../src/configuracion/ultimoHoyo';
import { FISICA } from '../../src/configuracion/fisica';
import { nuevaBola } from '../../src/fisica/bola';
import type { V3 } from '../../src/comun/tipos';
import { comprar } from '../../src/ultimoHoyo/tienda';
import type { Luchador } from '../../src/ultimoHoyo/tipos';
import { UltimoHoyo } from '../../src/ultimoHoyo/ultimoHoyo';
import { comprobar } from '../comun/comprobar';
import '../comun/azar';

/** Dos jugadores que no hacen nada solos. Las bochitas no salen, salvo que se pidan */
function dueloQuieto(conBochitas = false) {
  const partida = dueloDe(['chispa', 'bocha'], 'humano');
  partida.proximaTanda = conBochitas ? 0 : Infinity;
  return partida;
}
function dueloDe(personajes: IdPersonaje[], tipo: 'humano' | 'bot') {
  const jugadores = personajes.map((nombre, color) => ({ nombre, color, tipo }));
  const partida = new UltimoHoyo(jugadores, () => {}, { personajes, contar: () => {} });
  partida.iniciarHoyo();
  partida.empezar();
  return partida;
}
/** Hasta que se cumpla algo, o tantos segundos. Devuelve si se cumplió */
function pasar(partida: UltimoHoyo, segundos: number, hasta = () => false): boolean {
  for (let i = 0; i < segundos / FISICA.PASO; i++) {
    if (hasta()) {
      return true;
    }

    partida.paso();
  }

  return hasta();
}
/** Deja su pelota ahí, con esa velocidad */
function ponerEn({ jugador }: Luchador, p: V3, v: { x: number; z: number } = { x: 0, z: 0 }) {
  jugador.bola = nuevaBola(p, jugador.i);
  Object.assign(jugador.bola.v, v);
  jugador.fase = v.x || v.z ? 'rueda' : 'apunta';
}
const haciaElCentro = ({ x, y, z }: V3, metros: number): V3 => {
  const largo = Math.hypot(x, z);
  return { x: x - (x / largo) * metros, y, z: z - (z / largo) * metros };
};
/** Tira derecho al hoyo desde el lado del centro, sin pasar por el guardián */
function embocarEn(partida: UltimoHoyo, quien: Luchador, { base: { hoyo } }: Luchador) {
  ponerEn(quien, { x: hoyo.x, y: hoyo.y + 0.05, z: hoyo.z });
  quien.jugador.fase = 'rueda';
  pasar(partida, 0.6);
}
const voltear = ({ guardian }: Luchador) => {
  guardian.vida = 0;
  guardian.caido = 9;
};

/* ---------- el hoyo ---------- */
{
  let entraron = 0;
  const TIROS = 24;
  for (const abierto of [false, true]) {
    entraron = 0;
    for (let k = 0; k < TIROS; k++) {
      const partida = dueloQuieto();
      const [yo, rival] = partida.luchadores;
      const { hoyo } = rival.base;
      if (abierto) {
        voltear(rival);
      }

      const angulo = (k / TIROS) * Math.PI * 2;
      const desde = { x: hoyo.x + Math.cos(angulo) * 1.8, y: hoyo.y, z: hoyo.z + Math.sin(angulo) * 1.8 };
      ponerEn(yo, desde, { x: -Math.cos(angulo) * 3.4, z: -Math.sin(angulo) * 3.4 });
      pasar(partida, 1.5, () => rival.eliminado);
      entraron += rival.eliminado ? 1 : 0;
    }

    comprobar(
      abierto ? entraron > 0 && entraron < TIROS / 2 : entraron === 0,
      abierto
        ? `con el guardián caído se entra solo por el hueco: ${entraron} de ${TIROS} tiros`
        : 'con el guardián en pie no entra ningún tiro'
    );
  }

  const partida = dueloQuieto();
  const [yo] = partida.luchadores;
  const { hoyo, salida } = yo.base;
  ponerEn(yo, salida, { x: (hoyo.x - salida.x) * 4, z: (hoyo.z - salida.z) * 4 });
  const paso = pasar(
    partida,
    3,
    () => Math.hypot(yo.jugador.bola.p.x - salida.x, yo.jugador.bola.p.z - salida.z) > 3.5
  );
  comprobar(paso, 'el propio hoyo no se traga los tiros que salen de la base');
}

/* ---------- ganar ---------- */
{
  const partida = dueloQuieto();
  const [yo, rival] = partida.luchadores;
  rival.objetos.push('tapa');
  voltear(rival);
  embocarEn(partida, yo, rival);
  const salvado = !rival.eliminado && !rival.objetos.includes('tapa') && partida.estado === 'juego';
  embocarEn(partida, yo, rival);
  comprobar(salvado && rival.eliminado, 'la tapa salva el hoyo una vez, y la segunda queda afuera');
  comprobar(
    partida.estado === 'finHoyo' && yo.puesto === 1 && rival.puesto === 2,
    'gana el último hoyo en pie'
  );
}

/* ---------- el guardián ---------- */
{
  const partida = dueloQuieto();
  const [yo, rival] = partida.luchadores;
  const corazones = yo.corazones;
  ponerEn(yo, haciaElCentro(rival.base.guardian, 3));
  comprobar(
    pasar(partida, 4, () => yo.corazones < corazones),
    'si llegás primero, el guardián te dispara a vos'
  );
  comprobar(
    pasar(partida, 12, () => yo.jugador.fase === 'cae'),
    'si te quedás en su círculo, te deja sin corazones'
  );
  comprobar(
    pasar(partida, PELEA.VUELVE + 0.5, () => yo.jugador.fase === 'apunta') && yo.corazones === corazones,
    `y a los ${PELEA.VUELVE} segundos volvés a tu base, con todos los corazones`
  );
}
{
  const partida = dueloQuieto(true);
  const [yo, rival] = partida.luchadores;
  // sin las del rival: si no, se traban en el medio y no llega ninguna
  const enSuCirculo = () => {
    partida.bochitas = partida.bochitas.filter(({ de }) => de === 0);
    return partida.bochitas.some(({ id }) => esBlanco(rival, id));
  };

  const llegaron = pasar(partida, 30, enSuCirculo);
  const corazones = yo.corazones;
  ponerEn(yo, haciaElCentro(rival.base.guardian, 3.4));
  let primeroAMi = false;
  pasar(partida, 20, () => {
    primeroAMi ||= yo.corazones < corazones && enSuCirculo();
    return yo.corazones < corazones;
  });
  comprobar(llegaron && !primeroAMi, 'si tus bochitas llegaron primero, les dispara a ellas y no a vos');
  comprobar(yo.corazones < corazones, 'cuando ya no queda ninguna, te dispara a vos');
}
function esBlanco({ guardian: { blanco } }: Luchador, id: number) {
  return !!blanco && 'bochita' in blanco && blanco.bochita === id;
}

/* ---------- la tiendita ---------- */
{
  const partida = dueloQuieto();
  const [yo] = partida.luchadores;
  yo.monedas = OBJETOS.palo.precio - 1;
  const sinPlata = comprar(partida, yo, 'palo');
  yo.monedas = 500;
  ponerEn(yo, { x: 0, y: 0, z: 5 });
  const lejos = comprar(partida, yo, 'palo');
  ponerEn(yo, yo.base.salida);
  const enCasa = comprar(partida, yo, 'palo');
  const repetido = comprar(partida, yo, 'palo');
  comprobar(
    !sinPlata && !lejos && enCasa && !repetido && yo.monedas === 500 - OBJETOS.palo.precio,
    'se compra solo en la propia base, si alcanza la plata y sin repetir'
  );
}

/* ---------- partidas enteras ---------- */
/** Segundos: ninguna partida puede durar tanto */
const MUCHO = TIEMPOS.SIN_DEFENSAS + 60;
{
  const duran: number[] = [];
  let conGanador = 0;
  const cruces = IDS_PERSONAJES.flatMap(a => IDS_PERSONAJES.map(b => [a, b]));
  for (const personajes of cruces) {
    const partida = dueloDe(personajes, 'bot');
    pasar(partida, MUCHO, () => partida.estado !== 'juego');
    duran.push(partida.entorno.t);
    conGanador += partida.luchadores.filter(({ puesto }) => puesto === 1).length === 1 ? 1 : 0;
  }

  comprobar(
    conGanador === cruces.length && Math.max(...duran) < MUCHO,
    `entre bots siempre gana uno solo, y rápido: la más larga duró ${Math.round(Math.max(...duran))} s`
  );
}
{
  // el peor caso: nadie toca nada en toda la partida, y arrancan desde cualquier rincón
  const rincones: [number, number][] = [
    [9.7, -9.7],
    [11, 11],
    [-11, -11],
    [12, 0],
    [0, 12],
    [7.4, 3.1],
    [0, 0],
    [-9.7, 9.7]
  ];
  let peor = 0;
  let bien = 0;
  for (const [x, z] of rincones) {
    const partida = dueloQuieto();
    const [yo, rival] = partida.luchadores;
    partida.entorno.t = TIEMPOS.SIN_DEFENSAS - 1;
    ponerEn(yo, { x, y: 0, z });
    pasar(partida, 60, () => partida.estado !== 'juego');
    const ganadores = [yo, rival].filter(({ puesto }) => puesto === 1);
    bien += ganadores.length === 1 && ganadores[0].hizo.hoyos === 1 ? 1 : 0;
    peor = Math.max(peor, partida.entorno.t);
  }

  comprobar(
    bien === rincones.length && peor < MUCHO,
    `aunque nadie tire, uno llega al hoyo enemigo: a más tardar a los ${Math.round(peor)} s`
  );
}
