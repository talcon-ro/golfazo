/* Un mapa del creador convertido en cancha: colores, ambiente y hoyos */

import { ARENAS } from '../canchas/arenas';
import { CANCHAS } from '../canchas/indice';
import type { DatosCancha, DatosHoyo } from '../canchas/tipos';
import { TEMAS } from '../configuracion/colores/canchas';
import type { Tema } from '../configuracion/colores/tema';
import { aDatos } from './aDatos';
import { conectar } from './conectar';
import type { Ambiente, Mapa } from './tipos';

/** Lo que se eligió para jugar: el número de una cancha del juego (negativo: una arena), o un mapa del creador */
interface Elegida {
  i: number;
  m?: Mapa;
}

/** Los hoyos ya convertidos: calcularlos tarda. Un mapa que cambia tiene otra revisión, así que no se confunden */
const hoyosListos = new Map<string, DatosHoyo>();
/** Un hoyo de un mapa, listo para jugar */
function hoyoListo(mapa: Mapa, numero: number): DatosHoyo {
  const clave = `${mapa.id}@${mapa.rev}#${numero}`;
  const listo = hoyosListos.get(clave);
  if (listo) {
    return listo;
  }

  const datos = aDatos(mapa.hoyos[numero]);
  conectar(datos, mapa.hoyos[numero]);
  guardarCon(hoyosListos, clave, datos, 240);
  return datos;
}
/** Suma algo a una memoria. Si ya tiene demasiado, primero la vacía */
function guardarCon<T>(memoria: Map<string, T>, clave: string, valor: T, maximo: number) {
  if (memoria.size > maximo) {
    memoria.clear();
  }

  memoria.set(clave, valor);
}

/* ---------- los colores ---------- */
/** Cuánto hay de rojo, verde y azul en un '#rrggbb', de 0 a 255 */
const canales = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const mezclarColores = (a: string, b: string, parteDeB: number) => {
  const deB = canales(b);
  const mezclados = canales(a).map((canal, i) => Math.round(canal * (1 - parteDeB) + deB[i] * parteDeB));
  return '#' + mezclados.map(canal => canal.toString(16).padStart(2, '0')).join('');
};
/** Qué tan claro se ve un color: 0 es negro y 1, blanco */
const claridad = (color: string) => {
  const [r, g, b] = canales(color).map(canal => Math.pow(canal / 255, 2.2));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
/** Lo que pierde un tema cuando el mapa le saca el contorno */
const SIN_DIBUJO: Partial<Tema> = { tinta: undefined, pueblo: false, anime: false };
/** El tema de un mapa: el de una cancha del juego con los colores que se hayan cambiado */
export function temaDeMapa(elegido: Ambiente): Tema {
  const base = TEMAS[elegido.tema] ?? TEMAS.plaza;
  const propio = elegido.col;
  const conTinta = elegido.tinta ?? !!base.tinta;
  const { fuerzaSol, ambiente, reflejo } = luzPara(base, conTinta);
  const tema: Tema = {
    ...base,
    piso: propio.piso ?? base.piso,
    pared: propio.pared ?? base.pared,
    obst: propio.obst ?? base.obst,
    bandera: propio.bandera ?? base.bandera,
    mecanismos: [propio.mec1 ?? base.mecanismos[0], propio.mec2 ?? base.mecanismos[1]],
    cielo: [propio.cielo1 ?? base.cielo[0], propio.cielo2 ?? base.cielo[1]],
    mono: [propio.mono1 ?? base.mono[0], propio.mono2 ?? base.mono[1], propio.mono3 ?? base.mono[2]],
    bicho: [propio.bicho1 ?? base.bicho[0], propio.bicho2 ?? base.bicho[1], propio.bicho3 ?? base.bicho[2]],
    sol: propio.sol ?? base.sol,
    fuerzaSol: fuerzaSol * elegido.luz,
    ambiente: ambiente * Math.sqrt(elegido.luz),
    reflejo,
    ...(conTinta ? { tinta: base.tinta ?? '#1a1226' } : SIN_DIBUJO),
    estrellas: elegido.estrellas ?? base.estrellas
  };
  if (propio.piso) {
    tema.oscuro = claridad(propio.piso) < 0.03;
  }

  if (propio.pared || propio.piso) {
    tema.interfaz = coloresDeBotones(tema);
  }

  return tema;
}
/** El dibujito con contorno se ilumina distinto. Si el mapa le cambia eso a la cancha, usa la luz de una que sea así */
function luzPara(base: Tema, conTinta: boolean): Tema {
  if (conTinta === !!base.tinta) {
    return base;
  }

  return conTinta ? TEMAS.rosquilla : TEMAS.plaza;
}
/** La barra sale de la pared, ni muy clara (el texto es blanco) ni casi negra; el acento, del piso */
function coloresDeBotones({ pared, piso }: Tema): Tema['interfaz'] {
  let barra = pared;
  while (claridad(barra) > 0.16) {
    barra = mezclarColores(barra, '#000000', 0.12);
  }

  if (claridad(barra) < 0.012) {
    barra = mezclarColores(barra, '#5a4a90', 0.35);
  }

  const acento = mezclarColores(piso, '#ffffff', claridad(piso) < 0.15 ? 0.45 : 0.12);
  return { barra, barra2: mezclarColores(barra, '#000000', 0.3), acento, borde: acento };
}

/* ---------- de mapa a cancha ---------- */
/** -1 es la primera arena, -2 la segunda… */
const delJuego = (i: number): DatosCancha => (i < 0 ? ARENAS[-1 - i] : CANCHAS[i]);
const canchasListas = new Map<string, DatosCancha>();
/** La cancha que se eligió: una del juego o un mapa del creador */
export function canchaDe(elegida: Elegida): DatosCancha {
  const { i, m: mapa } = elegida;
  if (!mapa) {
    return delJuego(i);
  }

  const clave = claveDe(elegida);
  const cancha = canchasListas.get(clave) ?? convertir(mapa, clave);
  guardarCon(canchasListas, clave, cancha, 8);
  // la foto se saca después de armarla, y no cambia la revisión del mapa
  cancha.foto = mapa.foto ?? '';
  return cancha;
}
function convertir(mapa: Mapa, id: string): DatosCancha {
  const { hora, torres, gente, bicho, musica, sucesos, cada } = mapa.amb;
  return {
    id,
    nombre: mapa.nombre || 'Mapa sin nombre',
    lema: mapa.lema || (mapa.autor ? `De ${mapa.autor}` : 'Hecho con el creador'),
    hoyos: mapa.hoyos.map((_, i) => hoyoListo(mapa, i)),
    tema: temaDeMapa(mapa.amb),
    clima: { hora, torres, gente, bicho, musica, sucesos, cada, aire: true }
  };
}
/** Un solo hoyo, sin preparar los demás (para el Worker de los bots) */
export const hoyoDe = ({ i, m: mapa }: Elegida, numero: number): DatosHoyo =>
  mapa ? hoyoListo(mapa, numero) : delJuego(i).hoyos[numero];
/** Un texto que distingue a cada cancha: el número si es del juego, el id y la revisión si es de un mapa */
export const claveDe = ({ i, m: mapa }: Elegida) => (mapa ? `${mapa.id}@${mapa.rev}` : String(i));
/** Los colores de una cancha: los propios de un mapa, o los que le tocan en configuracion/colores */
export const temaDe = (cancha: DatosCancha): Tema => cancha.tema ?? TEMAS[cancha.id];
/** Número propio de cada cancha, para el sorteo del decorado y la música */
export const semillaDe = ({ i, m: mapa }: Elegida) =>
  mapa ? [...mapa.id].reduce((suma, letra) => (suma * 31 + letra.charCodeAt(0)) % 9973, 7) + 1 : i + 1;
