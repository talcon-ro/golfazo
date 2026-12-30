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
    .sort((a, b) => totalDe(a) - totalDe(b) || a.i - b.i)
    .map(j => {
      const golpes = hoyos.map(k => casillero(k, golpesEn(j, k, partida.iTarjeta) ?? '·'));
      const nombre = `<span>${caraDe(j)}<u>${txt(j.nombre)}</u></span>`;
      return `<div class="r${j === mira ? ' yo' : ''}">${nombre}${golpes.join('')}<strong>${totalDe(j)}</strong></div>`;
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
export function estados(partida: Partida, q: Jugador | null): string {
  const ficha = (id: IdPoder, falta = '') =>
    `<span style="--c:${colorDe(id)}">${PODERES[id].icono}${PODERES[id].nombre}${falta}</span>`;
  const fichas: string[] = [];
  if (q?.tipo === 'humano') {
    const suyos = q.fase === 'rueda' && !q.empujado ? q.esteTiro : q.proximoTiro;
    fichas.push(...EFECTOS.filter(e => suyos[e]).map(e => ficha(e)));
  }

  if (q && q.quedaUnlovaball > 0) {
    fichas.push(ficha('unlova', enSegundos(q.quedaUnlovaball)));
  }

  if (q && q.quedaGas > 0) {
    fichas.push(ficha('gas', enSegundos(q.quedaGas)));
  }

  const { moco, hielo, rafagas, t } = partida.entorno;
  if (moco) {
    fichas.push(ficha('walls'));
  }

  if (hielo) {
    fichas.push(ficha('ice'));
  }

  // las que no terminan nunca van sin cuenta
  fichas.push(...rafagas.map(r => ficha('wind', r.fin > 1e8 ? '' : enSegundos(Math.max(0, r.fin - t)))));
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
  const nombre = (j?: Jugador) => (j ? `<b style="--c:${COLORES[j.color][1]}">${txt(j.nombre)}</b>` : '');
  const elPoder = poder ? `<b class="po" style="--c:${colorDe(poder)}">${PODERES[poder].nombre}</b>` : '';
  const completo = txt(texto).replace('{a}', nombre(a)).replace('{b}', nombre(b)).replace('{p}', elPoder);
  return `<p style="--c:${a ? COLORES[a.color][1] : '#fff'}"><i>[Hoyo ${hoyo}]</i> ${completo}</p>`;
}
