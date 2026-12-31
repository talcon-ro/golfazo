/* Música de Colina Sakura: un tema propio, de apertura de anime. Canta una cuerda pulsada, como un koto, con flauta y tambor */

import { eco, tono } from '../instrumentos';
import { mesa } from '../mesa';
import { afinar, desplegar, mayor, type Toque } from './notas';

/** Pasos (corcheas) por minuto, y cuántos entran en un compás */
const PULSO = 276;
const COMPAS = 8;
/** Do del medio */
const RAIZ = 262;

/** Todo con las cinco notas de la escala japonesa mayor: 1, 2, 3, 5 y 6 (y las mismas más arriba: 8, 9, 10, 12, 13, 15) */
const ESTROFA =
  '10:3 9:1 8:2 6:2 9:3 8:1 6:2 5:2 5:2 6:2 8:2 10:2 9:2 8:2 6:4 8:3 9:1 10:2 12:2 13:3 12:1 10:2 9:2 8:2 9:2 10:2 9:2 8:6 0:2';
const ESTRIBILLO =
  '13:4 12:2 10:2 12:2 10:2 9:2 8:2 10:4 8:2 5:2 9:6 0:2 13:2 13:2 15:2 13:2 12:2 10:2 8:2 9:2 10:2 9:2 6:2 9:2 8:8';
/** Cuatro compases en que solo suena el acompañamiento */
const RESPIRO = '0:32';
const MELODIA = desplegar([ESTROFA, ESTRIBILLO, RESPIRO].join(' '));
/** Un acorde por compás: el lugar en la escala de su nota más grave */
const ACORDES = [4, 5, 3, 6, 4, 5, 1, 1, 6, 4, 1, 5, 6, 4, 5, 1, 4, 5, 3, 6];
/** En el estribillo la melodía también la lleva la flauta */
const CON_FLAUTA = { desde: 8 * COMPAS, hasta: 16 * COMPAS };

/** Cuánto sube cada nota del acorde, en lugares de la escala */
const ARPEGIO = [0, 4, 7, 4, 9, 7, 4, 7];

/** Toca una corchea y devuelve cuánto dura */
export function tocarAnime(toque: Toque, cuando: number): number {
  // un hoyo empieza por la estrofa y el otro, por el estribillo
  const paso = (toque.paso + (toque.hoyo % 2) * CON_FLAUTA.desde) % MELODIA.length;
  const enCompas = paso % COMPAS;
  const acorde = ACORDES[Math.floor(paso / COMPAS)];
  const grado = MELODIA[paso];
  if (grado) {
    const nota = afinar(RAIZ, mayor(grado));
    koto(nota, 0.2, cuando);
    if (paso >= CON_FLAUTA.desde && paso < CON_FLAUTA.hasta) {
      flauta(nota, cuando);
    }
  }

  tono({
    de: afinar(RAIZ / 2, mayor(acorde + ARPEGIO[enCompas])),
    dura: 0.34,
    volumen: 0.055,
    onda: 'triangle',
    cuando,
    salida: mesa!.musica
  });
  if (enCompas % 4 === 0) {
    tambor(enCompas ? 0.2 : 0.34, cuando);
  } else if (enCompas === 6) {
    madera(cuando);
  }

  return 60 / PULSO;
}

/** Cuerda pulsada: arranca brillante, se apaga rápido y baja apenas la afinación */
function koto(nota: number, volumen: number, cuando: number) {
  const salida = mesa!.musica;
  tono({ de: nota * 1.012, a: nota, dura: 0.7, volumen, onda: 'triangle', cuando, salida, ataque: 0.002 });
  tono({ de: nota * 2, dura: 0.22, volumen: volumen * 0.3, onda: 'triangle', cuando, salida, ataque: 0.002 });
  tono({ de: nota, dura: 0.5, volumen: volumen * 0.25, cuando, salida: eco(salida) });
}

/** Un soplo largo y suave, una octava arriba */
function flauta(nota: number, cuando: number) {
  tono({
    de: nota * 1.98,
    a: nota * 2,
    dura: 0.75,
    volumen: 0.045,
    cuando,
    salida: mesa!.musica,
    ataque: 0.07
  });
}

function tambor(volumen: number, cuando: number) {
  tono({ de: 118, a: 58, dura: 0.26, volumen, cuando, salida: mesa!.musica, ataque: 0.003 });
}

/** Dos maderitas que se golpean */
function madera(cuando: number) {
  tono({ de: 1180, a: 1080, dura: 0.05, volumen: 0.035, cuando, salida: mesa!.musica, ataque: 0.001 });
}
