/* Las pelotas no se enciman: la que está quieta le hace lugar a la que llega, y si dos se frenan en el mismo lugar se
   separan. Es apenas un roce, para que nadie pierda por culpa de otro:
   - a la que viene rodando no le cambia nada, así el tiro sale igual que si no hubiera nadie;
   - a la quieta la corre más o menos medio metro, nunca al vacío ni adentro de un hoyo, y su dueño puede tirar igual;
   - no cuenta como golpe */

import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { rodar } from '../fisica/bola';
import { caminoFirme } from '../fisica/caminoFirme';
import { frio } from '../fisica/suelo';
import type { Bola } from '../fisica/tipos';
import { ponerARodar } from './empujones';
import type { Partida } from './partida';
import type { Jugador } from './tipos';

/** Desde esta rapidez (m/s) una pelota "viene rodando": sigue su camino y es la otra la que se corre */
const VIENE_RODANDO = 0.6;
/** Con qué rapidez sale la que se corre: una parte de la que traía la otra, entre estos dos topes */
const PARTE_DEL_GOLPE = 0.22;
const SALIDA_MINIMA = 0.5;
const SALIDA_MAXIMA = 1;
/** Mientras están encimadas se separan a esta rapidez (m/s): se nota poco y se ven una al lado de la otra */
const RAPIDEZ_AL_SEPARARSE = 4;
/** Hasta dónde se la lleva por delante la misma pelota, en metros. De ahí en más, que le pase por encima */
const LEJOS = 0.6;
/** Cuántas veces se separan dos quietas entre un tiro y el siguiente. Si con eso no alcanzó, no hay lugar */
const INTENTOS = 6;
/** Segundos entre que empieza un roce y puede empezar otro. Con Sticky Walls la que se corre queda pegada a la pared
    enseguida: sin esta pausa la volverían a empujar en cada paso */
const PAUSA = 0.4;
/** Cada cuánto llega por la red el lugar de una pelota ajena, en segundos: entre medio avanza sin que se sepa */
const ENTRE_NOTICIAS = 0.06;
/** Para dónde se prueba correrla, en radianes: derecho y, si ahí no se puede, cada vez más de costado */
const DESVIOS = [0, 0.6, -0.6, 1.2, -1.2, 2, -2];

/** Un punto del piso visto desde arriba, o hacia dónde queda algo */
interface Plano {
  x: number;
  z: number;
}

/** Separa a las que se están tocando. Cada equipo mueve solo sus pelotas */
export function separarPelotas(partida: Partida) {
  const enJuego = partida.jugadores.filter(ocupaLugar);
  for (const jugador of enJuego) {
    if (!partida.propio(jugador) || !leToca(partida, jugador)) {
      continue;
    }

    for (const otro of enJuego) {
      if (otro !== jugador) {
        hacerLugar(partida, jugador, otro);
      }
    }

    if (jugador.empujado && jugador.esRoce) {
      cuidar(partida, jugador);
    }
  }
}

/** Las que todavía no salieron comparten la salida, y la fantasma no toca a nadie */
const ocupaLugar = ({ fase, salio, bola }: Jugador) =>
  salio && (fase === 'apunta' || fase === 'rueda') && !bola.mods.ghost;

/** ¿Es de las que se corren? Las quietas y las que ya está corriendo otra. A la que rueda por su tiro no se la toca: si al
    frenar quedó encima de alguna, recién ahí se separan */
function leToca({ entorno }: Partida, { fase, empujado, esRoce, proximoRoce }: Jugador): boolean {
  return fase === 'apunta' ? entorno.t >= proximoRoce : empujado && esRoce;
}
const rapidezDe = ({ v }: Bola) => Math.hypot(v.x, v.y, v.z);

/** Si la otra se le vino encima, la corre un poquito y la deja rodando despacio para el mismo lado */
function hacerLugar(partida: Partida, jugador: Jugador, otro: Jugador) {
  const { bola } = jugador;
  const suLugar = dondeEsta(partida, otro, bola.p);
  const encimadas = cuantoSeEnciman(bola, suLugar, otro.bola.r);
  if (encimadas <= 0) {
    return;
  }

  const golpe = rapidezDe(otro.bola);
  const laChocan = golpe >= VIENE_RODANDO;
  const yaHizoLugar = laChocan ? cuantoSeCorrio(jugador) > LEJOS : jugador.vecesSeparada >= INTENTOS;
  if (yaHizoLugar) {
    return;
  }

  const salida = conQueRapidezSale(partida, bola, golpe);
  const ideal = laChocan ? haciaElCostado(jugador, otro, suLugar) : paraElOtroLado(jugador, suLugar);
  const hacia = elegirLado(partida, bola, ideal, encimadas + salida * 0.5);
  if (!hacia) {
    return;
  }

  if (jugador.fase === 'apunta') {
    jugador.proximoRoce = partida.entorno.t + PAUSA;
    jugador.vecesSeparada += laChocan ? 0 : 1;
    ponerARodar(partida, jugador, { por: 'pelota', velocidad: [0, 0, 0] });
  }

  correr(bola, hacia, Math.min(encimadas, RAPIDEZ_AL_SEPARARSE * FISICA.PASO), salida);
}

/** Metros desde donde estaba quieta: ponerARodar lo anota en `previa` */
const cuantoSeCorrio = ({ fase, empujado, esRoce, previa, bola: { p } }: Jugador) =>
  fase === 'rueda' && empujado && esRoce ? Math.hypot(p.x - previa.p.x, p.z - previa.p.z) : 0;

/** Mientras rueda por un roce no se la deja salir del piso firme: se frena justo antes. Y si la corrieron varias a la
    vez, no junta más velocidad que con una sola */
function cuidar({ mundo, entorno }: Partida, { bola }: Jugador) {
  const { v, r } = bola;
  const rapidez = Math.hypot(v.x, v.z);
  if (rapidez < 1e-3) {
    return;
  }

  const hacia: [number, number] = [v.x / rapidez, v.z / rapidez];
  const tope = caminoFirme(mundo, entorno, bola, hacia, r) ? Math.min(rapidez, SALIDA_MAXIMA) : 0;
  v.x = hacia[0] * tope;
  v.z = hacia[1] * tope;
  rodar(bola);
}

/** Dónde está la otra. De las ajenas se sabe cada tanto: vale el punto de su camino que pasa más cerca */
function dondeEsta(partida: Partida, otro: Jugador, desde: V3): V3 {
  const { p, v } = otro.bola;
  const rapidez2 = v.x * v.x + v.z * v.z;
  if (partida.propio(otro) || otro.fase !== 'rueda' || rapidez2 < 1e-6) {
    return p;
  }

  const cuandoPasaCerca = ((desde.x - p.x) * v.x + (desde.z - p.z) * v.z) / rapidez2;
  const t = Math.max(0, Math.min(ENTRE_NOTICIAS, cuandoPasaCerca));
  return { x: p.x + v.x * t, y: p.y + v.y * t, z: p.z + v.z * t };
}

/** Cuántos metros hay que correrla, sobre el piso, para que se toquen sin encimarse. Cero o menos: no se tocan */
function cuantoSeEnciman({ p, r }: Bola, otra: V3, suRadio: number): number {
  const juntas = r + suRadio;
  const alto = Math.abs(p.y - otra.y);
  if (alto >= juntas) {
    return 0;
  }

  // si una es más grande o viene por el aire, los centros no están a la misma altura
  return Math.sqrt(juntas * juntas - alto * alto) - Math.hypot(p.x - otra.x, p.z - otra.z);
}

/** Sobre hielo frena mucho menos: sale más despacio para terminar igual de cerca */
function conQueRapidezSale({ mundo, entorno }: Partida, bola: Bola, golpe: number): number {
  const salida = Math.max(SALIDA_MINIMA, Math.min(SALIDA_MAXIMA, golpe * PARTE_DEL_GOLPE));
  return frio(mundo, bola, entorno) ? salida * Math.sqrt(FISICA.EN_HIELO.ROCE) : salida;
}

/** La chocan: sale un poco para adelante y sobre todo para el costado, así la otra pasa */
function haciaElCostado({ i, bola: { p } }: Jugador, { bola: { v } }: Jugador, suLugar: V3): Plano {
  const rapidez = Math.hypot(v.x, v.z);
  if (rapidez < 1e-3) {
    return { x: Math.cos(i * 2.4), z: Math.sin(i * 2.4) };
  }

  const adelante = { x: v.x / rapidez, z: v.z / rapidez };
  const corrida = (p.z - suLugar.z) * adelante.x - (p.x - suLugar.x) * adelante.z;
  const lado = corrida >= 0 ? 1 : -1;
  return {
    x: adelante.x * 0.5 - adelante.z * lado * 0.87,
    z: adelante.z * 0.5 + adelante.x * lado * 0.87
  };
}

/** Se frenaron en el mismo lugar: cada una para su lado. Si están justo una sobre otra, cualquiera sirve */
function paraElOtroLado({ i, bola: { p } }: Jugador, otra: V3): Plano {
  const x = p.x - otra.x;
  const z = p.z - otra.z;
  const distancia = Math.hypot(x, z);
  return distancia < 1e-3
    ? { x: Math.cos(i * 2.4), z: Math.sin(i * 2.4) }
    : { x: x / distancia, z: z / distancia };
}

/** El lado más parecido al ideal con piso firme. Si no hay ninguno se queda donde está, y que se corra la otra */
function elegirLado(
  { mundo, entorno }: Partida,
  bola: Bola,
  ideal: Plano,
  recorrido: number
): Plano | undefined {
  for (const desvio of DESVIOS) {
    const coseno = Math.cos(desvio);
    const seno = Math.sin(desvio);
    const x = ideal.x * coseno - ideal.z * seno;
    const z = ideal.x * seno + ideal.z * coseno;
    if (caminoFirme(mundo, entorno, bola, [x, z], recorrido)) {
      return { x, z };
    }
  }
}

/** La corre esos metros y le deja, como mínimo, esa rapidez para ese lado */
function correr(bola: Bola, hacia: Plano, metros: number, rapidez: number) {
  const { p, v } = bola;
  p.x += hacia.x * metros;
  p.z += hacia.z * metros;
  const leFalta = rapidez - (v.x * hacia.x + v.z * hacia.z);
  if (leFalta > 0) {
    v.x += hacia.x * leFalta;
    v.z += hacia.z * leFalta;
    rodar(bola);
  }
}
