/* Dónde se dibuja cada pelota. Las reglas la mueven de a
   saltitos, o llega por la red cada tanto: acá se ve seguido */

import type { V3 } from '../comun/tipos';
import { VIVO } from '../configuracion/colores/jugadores';
import { FISICA } from '../configuracion/fisica';
import type { Jugador } from '../partida/tipos';
import { juego } from './estado';

/** Dónde estaba un paso antes: se dibuja en el medio */
const pasoAnterior = new Map<number, V3>();
/** Las que se mueven en otro equipo: lo último que llegó, y dónde se la ve mientras se acerca a eso */
const llegadas = new Map<number, { p: V3; v: V3; t: number }>();
const suavizadas = new Map<number, V3>();
/** Con Swap Places las dos pelotas cruzan por el aire. Es solo dibujo: en las reglas ya cambiaron */
const cruces = new Map<number, { de: V3; t: number }>();
/** Dónde se la dibujó por última vez */
const dibujadas = new Map<number, V3>();

/** Segundos que tarda el cruce de Swap Places */
const DURA_CRUCE = 0.75;
/** Cuánto se adelanta, como mucho, una pelota de otro equipo si no llega nada nuevo */
const ADELANTO = 0.14;

/** Empieza otro hoyo */
export function olvidarPelotas() {
  for (const memoria of [pasoAnterior, llegadas, suavizadas, cruces, dibujadas]) {
    memoria.clear();
  }
}
/** Una pelota apareció en otro lado: no se la dibuja yendo hasta ahí, ni se le estira la estela */
export function olvidarCamino(jugador: number) {
  pasoAnterior.delete(jugador);
  suavizadas.delete(jugador);
  juego.escena.estela.olvidar(jugador);
}
/** Antes de cada paso de las reglas */
export function recordarLugares() {
  for (const jugador of juego.partida.jugadores) {
    pasoAnterior.set(jugador.i, { ...jugador.bola.p });
  }
}
/** Llegó por la red dónde está la pelota de otro */
export function llegoUnaPosicion(jugador: number, p: V3, v: V3) {
  llegadas.set(jugador, { p, v, t: performance.now() });
}
/** Sale volando desde donde se la veía hasta su lugar nuevo. Devuelve de dónde sale */
export function cruzarPorElAire(jugador: Jugador): V3 {
  const de = dibujadas.get(jugador.i) ?? jugador.bola.p;
  cruces.set(jugador.i, { de: { ...de }, t: 0 });
  llegadas.delete(jugador.i);
  olvidarCamino(jugador.i);
  return de;
}

/** Dónde se dibuja cada pelota en este cuadro */
export function ubicarPelotas(dt: number): Map<number, V3> {
  const lugares = new Map<number, V3>();
  for (const jugador of juego.partida.jugadores) {
    const p = enElCruce(jugador, seguido(jugador, dt), dt);
    dibujadas.set(jugador.i, { ...p });
    lugares.set(jugador.i, p);
  }

  return lugares;
}
/** El lugar en las reglas, sin los saltitos */
function seguido(jugador: Jugador, dt: number): V3 {
  return juego.partida.propio(jugador) ? entreDosPasos(jugador) : acercarAloQueLlego(jugador, dt);
}
function entreDosPasos(jugador: Jugador): V3 {
  const b = jugador.bola.p;
  const a = pasoAnterior.get(jugador.i);
  const k = juego.hoyo.acumulado / FISICA.PASO;
  if (!a || Math.hypot(a.x - b.x, a.z - b.z) > 1 || k >= 1 || k < 0) {
    return b;
  }

  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
}
function acercarAloQueLlego(jugador: Jugador, dt: number): V3 {
  const llegada = llegadas.get(jugador.i);
  let meta = jugador.bola.p;
  if (llegada && jugador.fase === 'rueda') {
    const { p, v, t } = llegada;
    const pasaron = Math.min(ADELANTO, (performance.now() - t) / 1000);
    meta = { x: p.x + v.x * pasaron, y: p.y + v.y * pasaron, z: p.z + v.z * pasaron };
  }

  const suave = suavizadas.get(jugador.i);
  if (!suave || Math.hypot(suave.x - meta.x, suave.z - meta.z) > 4) {
    suavizadas.set(jugador.i, { ...meta });
    return meta;
  }

  const k = Math.min(1, dt * 16);
  suave.x += (meta.x - suave.x) * k;
  suave.y += (meta.y - suave.y) * k;
  suave.z += (meta.z - suave.z) * k;
  return suave;
}

/** Si está cruzando por Swap Places, el punto del arco; si no, su lugar */
function enElCruce(jugador: Jugador, llega: V3, dt: number): V3 {
  const cruce = cruces.get(jugador.i);
  if (!cruce) {
    return llega;
  }

  const colores = [VIVO[jugador.color], '#ffffff'];
  cruce.t += dt / DURA_CRUCE;
  if (cruce.t >= 1) {
    cruces.delete(jugador.i);
    aterrizar(llega, colores);
    return llega;
  }

  const p = puntoDelArco(cruce.de, llega, cruce.t);
  juego.escena.chispas.emitir(3, {
    p,
    colores,
    velocidad: 0.5,
    sube: 0.2,
    vida: 0.5,
    gravedad: 0,
    tamano: 0.12,
    luz: 2.4
  });
  return p;
}
function puntoDelArco(de: V3, a: V3, t: number): V3 {
  const k = t * t * (3 - 2 * t);
  const dx = a.x - de.x;
  const dz = a.z - de.z;
  const largo = Math.hypot(dx, dz) || 1;
  const altura = Math.sin(Math.PI * k);
  // cada una se abre para su lado: no se chocan
  const costado = Math.min(2.6, largo * 0.24) * altura;
  return {
    x: de.x + dx * k - (dz / largo) * costado,
    y: de.y + (a.y - de.y) * k + altura * (1 + largo * 0.13),
    z: de.z + dz * k + (dx / largo) * costado
  };
}
function aterrizar(p: V3, colores: string[]) {
  const { chispas, estela, altura, pintable } = juego.escena;
  chispas.emitir(22, { p, colores, velocidad: 2.6, sube: 2.4, vida: 0.55, tamano: 0.11, luz: 2 });
  const y = altura(p.x, p.z);
  if (!Number.isNaN(y)) {
    estela.salpicar({ ...p, y }, 1.2, pintable, colores[0], 0.7);
  }
}
