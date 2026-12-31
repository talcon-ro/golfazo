/* Lo que se escribe en cada parte del marcador. */

import { COLORES } from '../../configuracion/colores/jugadores';
import { colorDe, PODERES, type IdPoder } from '../../configuracion/poderes';
import { SIN_RELOJ } from '../../configuracion/reglas';
import type { Partida } from '../../partida/partida';
import type { Efecto, Jugador } from '../../partida/tipos';
import { caraDe } from '../cara';
import { txt } from '../dom';
import { golpesEn, totalDe } from '../tablas';

/** Minutos y segundos. Sin límite de tiempo, ∞ */
export function textoReloj(segundos: number): string {
  if (segundos > SIN_RELOJ) {
    return '∞';
  }

  return `${(segundos / 60) | 0}:${String(segundos % 60).padStart(2, '0')}`;
}

/** Hasta 6 hoyos: con más, los de alrededor del que se juega */
export function hoyosALaVista(partida: Partida): number[] {
  const cuantos = partida.hoyos.length;
  const primero = Math.max(0, Math.min(cuantos - 6, partida.iTarjeta - 3));
  return Array.from({ length: Math.min(6, cuantos) }, (_, k) => primero + k);
}

/** La tarjeta chica del SCORECARD, de menos a más golpes */
export function miniTarjeta(partida: Partida, hoyos: number[], mira: Jugador | null): string {
  const casillero = (hoyo: number, texto: string | number) =>
    `<em class="${hoyo === partida.iTarjeta ? 'act' : ''}">${texto}</em>`;
  const cabeza = `<div class="r cab"><span></span>${hoyos.map(k => casillero(k, k + 1)).join('')}<strong>Σ</strong></div>`;
  const renglones = [...partida.jugadores]
    .sort((jugador, b) => totalDe(jugador) - totalDe(b) || jugador.i - b.i)
    .map(jugador => {
      const golpes = hoyos.map(k => casillero(k, golpesEn(jugador, k, partida.iTarjeta) ?? '·'));
      const nombre = `<span>${caraDe(jugador)}<u>${txt(jugador.nombre)}</u></span>`;
      return `<div class="r${jugador === mira ? ' yo' : ''}">${nombre}${golpes.join('')}<strong>${totalDe(jugador)}</strong></div>`;
    });
  return cabeza + renglones.join('');
}

/** Los poderes que cambian el tiro, en el orden en que se muestran */
const EFECTOS: Efecto[] = [
  'super',
  'fun',
  'ghost',
  'magnet',
  'steady',
  'chip',
  'zany',
  'guess',
  'sticky',
  'twisted',
  'toomany',
  'reversi'
];
const enSegundos = (t: number) => ` ${Math.ceil(t)} s`;
/** Lo que le está pasando a quien juega y a la cancha */
export function estados(partida: Partida, jugador: Jugador | null): string {
  const ficha = (id: IdPoder, falta = '') =>
    `<span style="--c:${colorDe(id)}">${PODERES[id].icono}${PODERES[id].nombre}${falta}</span>`;
  const fichas: string[] = [];
  if (jugador?.tipo === 'humano') {
    const suyos = jugador.fase === 'rueda' && !jugador.empujado ? jugador.esteTiro : jugador.proximoTiro;
    fichas.push(...EFECTOS.filter(e => suyos[e]).map(e => ficha(e)));
  }

  if (jugador && jugador.quedaUnlovaball > 0) {
    fichas.push(ficha('unlova', enSegundos(jugador.quedaUnlovaball)));
  }

  if (jugador && jugador.quedaGas > 0) {
    fichas.push(ficha('gas', enSegundos(jugador.quedaGas)));
  }

  const { moco, hielo, rafagas, t } = partida.entorno;
  if (moco) {
    fichas.push(ficha('walls'));
  }

  if (hielo) {
    fichas.push(ficha('ice'));
  }

  // las que no terminan nunca van sin cuenta
  fichas.push(
    ...rafagas.map(rafaga => ficha('wind', rafaga.fin > 1e8 ? '' : enSegundos(Math.max(0, rafaga.fin - t))))
  );
  return fichas.join('');
}

/** Lo que cuenta una línea del registro. En el texto, {a} y {b} son jugadores y {p} un poder */
export interface Suceso {
  hoyo: number;
  texto: string;
  a?: Jugador;
  b?: Jugador;
  poder?: IdPoder;
}
/** Un renglón de lo que va pasando, con los nombres en el color de cada uno */
export function lineaDelRegistro({ hoyo, texto, a, b, poder }: Suceso): string {
  const nombre = (jugador?: Jugador) =>
    jugador ? `<b style="--c:${COLORES[jugador.color][1]}">${txt(jugador.nombre)}</b>` : '';
  const elPoder = poder ? `<b class="po" style="--c:${colorDe(poder)}">${PODERES[poder].nombre}</b>` : '';
  const completo = txt(texto).replace('{a}', nombre(a)).replace('{b}', nombre(b)).replace('{p}', elPoder);
  return `<p style="--c:${a ? COLORES[a.color][1] : '#fff'}"><i>[Hoyo ${hoyo}]</i> ${completo}</p>`;
}
