/* La música de casi todas las canchas. La melodía se inventa sola, así que no hay dos partidas que suenen igual.
   Va por partes, como una canción: el tema, el tema con otra voz abajo, el estribillo y un respiro */

import { tono } from '../instrumentos';
import { mesa } from '../mesa';
import { afinar, inventarMelodia, retocarMelodia, type Toque } from './notas';
import { partituraDe } from './partituras';
import { VOCES } from './voces';

/** Corcheas de cada parte y de cada frase */
const PARTE = 64;
const FRASE = 16;

/** Qué lleva cada parte */
const PARTES = [
  { melodia: true, segunda: false, madera: false, sube: 0 },
  { melodia: true, segunda: true, madera: true, sube: 0 },
  { melodia: true, segunda: false, madera: true, sube: 1 },
  { melodia: false, segunda: false, madera: true, sube: 0 }
];
/** De un hoyo al otro la canción cambia de tono, en semitonos, y va apenas más rápido */
const TONOS = [0, 2, 5, 3, 7, 2];
const APURO = 0.015;

/** El mismo tono en la octava de siempre, para que ninguna cancha suene muy aguda ni muy grave */
const enLaOctava = (semitonos: number) => ((semitonos + 18) % 12) - 6;

/** Toca una corchea y devuelve cuánto dura */
export function tocarInventada(toque: Toque, cuando: number): number {
  const { paso, hoyo } = toque;
  const { escala, bajos, pulso, raiz, voz } = partituraDe(toque.tema);
  const base = afinar(220, enLaOctava(raiz + TONOS[hoyo % TONOS.length]));
  const parte = PARTES[Math.floor(paso / PARTE) % PARTES.length];
  if (paso % PARTE === 0) {
    prepararFrase(toque, escala.length, !!parte.sube);
  }

  // en el respiro la melodía apenas se asoma: una nota de cada frase
  const enFrase = paso % FRASE;
  const lugar = parte.melodia || !enFrase ? toque.frase[enFrase] : -1;
  if (lugar >= 0) {
    VOCES[voz](afinar(base, escala[Math.min(lugar + parte.sube, escala.length - 1)] + 12), 0.34, cuando);
    if (parte.segunda && enFrase % 4 === 0) {
      VOCES[voz](afinar(base, escala[Math.max(0, lugar - 2)]), 0.14, cuando);
    }
  }

  acompanar(base, bajos[(paso >> 3) % 4], paso, cuando);
  if (parte.madera && paso % 4 === 2) {
    tono({ de: 1180, a: 1080, dura: 0.05, volumen: 0.03, cuando, salida: mesa!.musica, ataque: 0.001 });
  }

  const corchea = 60 / (pulso * (1 + hoyo * APURO)) / 2;
  return corchea * (paso % 2 ? 0.92 : 1.08);
}

/** Al empezar el estribillo, una melodía nueva; en las otras partes, la que venía con un par de notas cambiadas */
function prepararFrase(toque: Toque, notas: number, nueva: boolean) {
  toque.frase =
    nueva || !toque.frase.length
      ? inventarMelodia(FRASE, notas, 0.72, 0.42)
      : retocarMelodia(toque.frase, notas, 3);
}

function acompanar(base: number, [bajo, contesta]: number[], paso: number, cuando: number) {
  const grave = { onda: 'triangle', cuando, salida: mesa!.musica, ataque: 0.01 } as const;
  if (paso % 4 === 0) {
    tono({ de: afinar(base, bajo - 12), dura: 0.5, volumen: 0.5, ...grave });
  }

  if (paso % 8 === 6) {
    tono({ de: afinar(base, contesta - 12), dura: 0.25, volumen: 0.3, ...grave });
  }
}
