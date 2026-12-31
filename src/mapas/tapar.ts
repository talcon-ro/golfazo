/* Que en un mapa hecho en el creador ninguna pieza tape un hoyo. La regla es la misma que jugando: fisica/entradas.ts */

import { GRADO } from '../comun/numeros';
import { MEDIDAS } from '../configuracion/medidas';
import { AIRE_MURO, entradas, ocupado, pisaCopa, pisaTornado } from '../fisica/entradas';
import { compilar } from '../mundo/compilar';
import { distanciaACaja, distSeg } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { aDatos } from './aDatos';
import { con, esCamino, r3, vaEnPiso } from './piezas';
import type { HoyoMapa, Par, Pieza, Tipo } from './tipos';

/** Si un punto del hoyo sirve o no. En los mapas la segunda coordenada es v, que crece al revés que la z del mundo */
type Sirve = (x: number, v: number) => boolean;

/** Punto del piso más cercano a (x, v), con aire hasta los bordes. `plano`: que no sea una rampa. Si no hay ninguno, va
    aflojando: primero menos aire, después aunque sea en rampa */
export function pisoCerca(
  mundo: Mundo,
  x: number,
  v: number,
  aire = 0.7,
  plano = false,
  sirve: Sirve = () => true
): Par | null {
  const vale = (suX: number, suV: number) =>
    hayPisoAlrededor(mundo, suX, suV, aire, plano) && sirve(suX, suV);
  if (vale(x, v)) {
    return [r3(x), r3(v)];
  }

  // en círculos cada vez más grandes
  for (let radio = 0.2; radio < 90; radio += radio < 8 ? 0.2 : 0.8) {
    const partes = Math.max(12, Math.ceil(radio * 5));
    for (let parte = 0; parte < partes; parte++) {
      const angulo = (parte / partes) * 2 * Math.PI;
      const suX = x + Math.cos(angulo) * radio;
      const suV = v + Math.sin(angulo) * radio;
      if (vale(suX, suV)) {
        return [r3(suX), r3(suV)];
      }
    }
  }

  if (aire > 0.25) {
    return pisoCerca(mundo, x, v, aire - 0.25, plano, sirve);
  }

  return plano ? pisoCerca(mundo, x, v, 0.5, false, sirve) : null;
}
function hayPisoAlrededor(mundo: Mundo, x: number, v: number, aire: number, plano: boolean) {
  const y = suelo(mundo, x, -v);
  if (Number.isNaN(y)) {
    return false;
  }

  for (let octavo = 0; octavo < 8; octavo++) {
    const angulo = (octavo * Math.PI) / 4;
    const alLado = suelo(mundo, x + Math.cos(angulo) * aire, -(v + Math.sin(angulo) * aire));
    if (Number.isNaN(alLado) || (plano && Math.abs(alLado - y) > 0.03)) {
      return false;
    }
  }

  return true;
}

/** Hay algo macizo en (x, v) que no deja lugar para `radio`. Con `esteHoyo` (el lugar del hoyo que se está ubicando)
    tampoco puede quedar pegado a otro */
export const tapado = (mundo: Mundo, x: number, v: number, radio: number, esteHoyo?: Par) => {
  const hayUno = (cosas: { x: number; z: number }[], distancia: number) =>
    cosas.some(cosa => Math.hypot(cosa.x - x, -cosa.z - v) < distancia);
  const otrosHoyos = esteHoyo
    ? mundo.hoyos.filter(hoyo => Math.hypot(hoyo.x - esteHoyo[0], -hoyo.z - esteHoyo[1]) > 0.01)
    : [];
  return (
    mundo.cajas.some(caja => distanciaACaja(caja, x, -v) < radio) ||
    hayUno(mundo.bumpers, MEDIDAS.RADIO_BUMPER + radio) ||
    hayUno(mundo.portales, MEDIDAS.RADIO_PORTAL + radio) ||
    hayUno(mundo.trampolines, MEDIDAS.RADIO_TRAMPOLIN + radio) ||
    hayUno(otrosHoyos, MEDIDAS.RADIO_HOYO * 2)
  );
};

/** Radio de las piezas redondas y macizas */
const REDONDAS: Partial<Record<Tipo, number>> = {
  bumper: MEDIDAS.RADIO_BUMPER,
  negro: MEDIDAS.RADIO_BUMPER,
  salto: MEDIDAS.RADIO_TRAMPOLIN,
  portal: MEDIDAS.RADIO_PORTAL,
  aspa: MEDIDAS.RADIO_EJE
};
/** La pieza pisa el hoyo o no deja que la pelota pase entre ella y el borde */
function pisa(pieza: Pieza, hoyo: { x: number; v: number }): boolean {
  const copa = { x: hoyo.x, z: -hoyo.v };
  const { x, v } = pieza;
  const radio = REDONDAS[pieza.t];
  if (radio) {
    return pisaCopa(copa, x, -v, radio);
  }

  const medidas = con(pieza);
  const pisaCaja = (ancho: number, largo: number) =>
    distanciaACaja({ x, z: -v, giro: pieza.g * GRADO, ancho, largo }, copa.x, copa.z) < AIRE_MURO;
  switch (pieza.t) {
    case 'tornado':
      return pisaTornado(copa, x, -v);

    case 'muro': {
      const { muros } = aDatos({ nombre: '', par: 0, piezas: [pieza] }, true);
      return muros!.some(
        ([ax, av, bx, bv]) => distSeg(hoyo.x, hoyo.v, ax, av, bx, bv) < AIRE_MURO + MEDIDAS.ANCHO_MURO / 2
      );
    }

    case 'adorno': {
      const lado = (pieza.r ?? 0) * medidas.s * 1.15;
      return lado > 0 && pisaCaja(lado, lado);
    }

    case 'movil': {
      // uno que va y viene destapa el hoyo solo, así que no cuenta
      const vaYViene = Math.hypot(medidas.rx, medidas.rv) > 0.3;
      return !vaYViene && pisaCaja(medidas.an, medidas.la);
    }

    case 'caja':
      return pisaCaja(medidas.an, medidas.la);

    default:
      return false;
  }
}

/** Una pieza y el hoyo que tapa */
interface Tapon {
  p: Pieza;
  h: Pieza;
}
const NUNCA_TAPAN: Tipo[] = ['hoyo', 'salida', 'cubo', 'impulso', 'paso'];
/** Qué pieza tapa qué hoyo: lo pisa, o entre todas le cierran la última entrada (y ahí la culpa es de cualquiera que,
    sacándola, la abra). `solo`: revisar únicamente estas piezas, por número */
export function tapan(hoyo: HoyoMapa, solo?: Set<number>): Tapon[] {
  const copas = hoyo.piezas.filter(pieza => pieza.t === 'hoyo');
  const sospechosas = hoyo.piezas.filter(
    pieza => (vaEnPiso(pieza) || (pieza.t === 'adorno' && pieza.r)) && !NUNCA_TAPAN.includes(pieza.t)
  );
  const culpables: Tapon[] = copas.flatMap(pieza =>
    sospechosas.filter(p => pisa(p, pieza)).map(p => ({ p, h: pieza }))
  );
  const cercanas = sospechosas.filter(
    pieza =>
      (!solo || solo.has(pieza.i)) && pieza.t !== 'tornado' && copas.some(copa => estaAMano(pieza, copa))
  );
  if (!cercanas.length || !hoyo.piezas.some(esCamino)) {
    return culpables;
  }

  const abiertas = cuantasEntradas(hoyo, hoyo.piezas);
  copas.forEach((pieza, cual) => {
    if (abiertas[cual] > 0) {
      return;
    }

    for (const p of cercanas) {
      const yaEsta = culpables.some(tapon => tapon.p === p && tapon.h === pieza);
      const sinElla = hoyo.piezas.filter(otra => otra !== p);
      if (!yaEsta && cuantasEntradas(hoyo, sinElla)[cual] > 0) {
        culpables.push({ p, h: pieza });
      }
    }
  });
  return culpables;
}
/** Bastante cerca del hoyo como para poder cerrarle una entrada */
function estaAMano(pieza: Pieza, copa: Pieza) {
  const { la: largo, an: ancho } = con(pieza);
  return Math.hypot(pieza.x - copa.x, pieza.v - copa.v) < 4.5 + Math.max(largo ?? 0, ancho ?? 0) / 2;
}
/** Por cuántos rumbos se le puede llegar a cada copa con estas piezas */
function cuantasEntradas(hoyo: HoyoMapa, piezas: Pieza[]): number[] {
  const datos = aDatos({ ...hoyo, piezas }, true);
  const lasDosBocas = datos.portales!.flatMap(([ax, av, , bx, bv]) => [
    [ax, av],
    [bx, bv]
  ]);
  const estorbos = [...datos.negros!, ...datos.trampolines!, ...lasDosBocas];
  return entradas(
    compilar(datos, true),
    estorbos.map(([x, v]) => ({ x, z: -v }))
  ).map(({ rumbos }) => rumbos.length);
}

/** Corre la pieza al lugar más cercano donde no tape ningún hoyo (o, si es un hoyo, donde nada lo tape), sin encimarla
    con otra. Falso: no hay dónde */
export function destapar(hoyo: HoyoMapa, pieza: Pieza): boolean {
  const otras = hoyo.piezas.filter(otra => otra !== pieza);
  const copas = otras.filter(otra => otra.t === 'hoyo');
  const mundo = compilar(aDatos({ ...hoyo, piezas: otras }, true), true);
  const radio = REDONDAS[pieza.t] ?? 0.3;
  const esHoyo = pieza.t === 'hoyo';
  const estaba: Par = [pieza.x, pieza.v];
  const nadaSePisa: Sirve = (x, v) =>
    esHoyo ? !otras.some(otra => pisa(otra, { x, v })) : !copas.some(copa => pisa({ ...pieza, x, v }, copa));
  const entra: Sirve = (x, v) => esHoyo || !ocupado(mundo, [], x, -v, suelo(mundo, x, -v), radio);
  const dejaEntrar: Sirve = (x, v) => {
    [pieza.x, pieza.v] = [x, v];
    const tapa = tapan(hoyo, new Set([esHoyo ? -1 : pieza.i])).some(
      tapon => tapon.p === pieza || tapon.h === pieza
    );
    [pieza.x, pieza.v] = estaba;
    return !tapa;
  };

  // primero un lugar cómodo; si no hay, cualquiera con piso
  const lugar =
    pisoCerca(
      mundo,
      ...estaba,
      esHoyo ? 0.95 : 0.3,
      esHoyo,
      (x, v) => nadaSePisa(x, v) && entra(x, v) && dejaEntrar(x, v)
    ) ?? pisoCerca(mundo, ...estaba, 0.1, false, (x, v) => nadaSePisa(x, v) && dejaEntrar(x, v));
  if (!lugar) {
    return false;
  }

  [pieza.x, pieza.v] = lugar;
  return true;
}

/** Cómo estaba cada pieza antes de un cambio (por número, escrita como texto), para saber cuáles se tocaron */
export const foto = (piezas: Pieza[]) => new Map(piezas.map(pieza => [pieza.i, JSON.stringify(pieza)]));
/** Qué piezas recién tocadas quedaron tapando un hoyo (o qué hoyo quedó tapado). Lo que ya tapaba de antes no cuenta */
export function tapones(hoyo: HoyoMapa, antes: Map<number, string>): Pieza[] {
  const tocadas = new Set(
    hoyo.piezas
      .filter(pieza => !esCamino(pieza) && antes.get(pieza.i) !== JSON.stringify(pieza))
      .map(pieza => pieza.i)
  );
  if (!tocadas.size) {
    return [];
  }

  const ahora = tapan(hoyo).filter(({ p: pieza, h }) => tocadas.has(pieza.i) || tocadas.has(h.i));
  if (!ahora.length) {
    return [];
  }

  const clave = ({ p: pieza, h }: Tapon) => `${pieza.i}-${h.i}`;
  const comoEstaba = [...antes.values()].map(texto => JSON.parse(texto) as Pieza);
  const yaTapaban = new Set(tapan({ ...hoyo, piezas: comoEstaba }).map(clave));
  return ahora
    .filter(tapon => !yaTapaban.has(clave(tapon)))
    .map(({ p: pieza, h }) => (tocadas.has(pieza.i) ? pieza : h));
}
/** Después de un cambio, nada queda tapando un hoyo. Lo que ya estaba vuelve a como estaba, sin correrse a otro lado; lo
    que apareció sin que nadie eligiera el lugar (una ficha tocada, una copia) busca uno libre. Devuelve cuántas piezas
    volvieron atrás */
export function despejar(hoyo: HoyoMapa, antes: Map<number, string>): number {
  const vueltasAtras = new Set<number>();
  for (let intento = 0; intento < 24; intento++) {
    const [pieza] = tapones(hoyo, antes);
    if (!pieza) {
      break;
    }

    const comoEstaba = antes.get(pieza.i);
    if (comoEstaba) {
      vueltasAtras.add(pieza.i);
      hoyo.piezas[hoyo.piezas.indexOf(pieza)] = JSON.parse(comoEstaba);
    } else if (!destapar(hoyo, pieza)) {
      vueltasAtras.add(pieza.i);
      hoyo.piezas = hoyo.piezas.filter(p => p !== pieza);
    }
  }

  return vueltasAtras.size;
}
