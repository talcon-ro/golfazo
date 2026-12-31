/* Los instrumentos que llevan la melodía. Cada uno toca una nota: cuán aguda es, con qué volumen y dentro de cuánto */

import { eco, tono } from '../instrumentos';
import { mesa } from '../mesa';

type Voz = (nota: number, volumen: number, cuando: number) => void;

/** Un tono que sale por el volumen de la música */
const musical = (que: Omit<Parameters<typeof tono>[0], 'salida'>) => tono({ ...que, salida: mesa!.musica });
/** El mismo tono, en una sala grande */
const conEco = (que: Omit<Parameters<typeof tono>[0], 'salida'>) =>
  tono({ ...que, salida: eco(mesa!.musica) });

export const VOCES = {
  /** madera: redonda y corta */
  marimba(nota, volumen, cuando) {
    musical({ de: nota, dura: 0.3, volumen, cuando });
    musical({ de: nota * 2, dura: 0.08, volumen: volumen * 0.38, cuando });
  },
  /** metal: queda sonando */
  vibrafono(nota, volumen, cuando) {
    musical({ de: nota, dura: 0.95, volumen: volumen * 0.6, cuando });
    musical({ de: nota * 4, dura: 0.12, volumen: volumen * 0.12, cuando });
    conEco({ de: nota, dura: 0.7, volumen: volumen * 0.25, cuando });
  },
  /** cuerda de guitarra: arranca brillante y se apaga enseguida */
  guitarra(nota, volumen, cuando) {
    musical({ de: nota / 2, dura: 0.55, volumen: volumen * 0.62, onda: 'triangle', cuando, ataque: 0.003 });
    musical({ de: nota, dura: 0.16, volumen: volumen * 0.3, onda: 'triangle', cuando, ataque: 0.002 });
  },
  /** alguien que silba: cada nota llega desde un poquito más abajo */
  silbido(nota, volumen, cuando) {
    musical({ de: nota * 0.96, a: nota, dura: 0.36, volumen: volumen * 0.55, cuando, ataque: 0.045 });
    conEco({ de: nota, dura: 0.3, volumen: volumen * 0.2, cuando, ataque: 0.045 });
  },
  /** soplo largo y suave */
  flauta(nota, volumen, cuando) {
    musical({ de: nota, dura: 0.55, volumen: volumen * 0.5, cuando, ataque: 0.06 });
    musical({ de: nota * 2, dura: 0.4, volumen: volumen * 0.1, cuando, ataque: 0.07 });
  },
  /** organito de calesita: dos tubos apenas desafinados */
  organito(nota, volumen, cuando) {
    for (const desafina of [0.996, 1.004]) {
      musical({
        de: nota * desafina,
        dura: 0.26,
        volumen: volumen * 0.3,
        onda: 'triangle',
        cuando,
        ataque: 0.015
      });
    }

    musical({ de: nota * 2, dura: 0.18, volumen: volumen * 0.16, cuando, ataque: 0.015 });
  },
  /** teclado electrónico: dos voces que se abren, con sala */
  teclado(nota, volumen, cuando) {
    for (const desafina of [0.994, 1.006]) {
      musical({
        de: (nota / 2) * desafina,
        dura: 0.34,
        volumen: volumen * 0.16,
        onda: 'sawtooth',
        cuando,
        ataque: 0.012
      });
    }

    conEco({ de: nota, dura: 0.3, volumen: volumen * 0.3, cuando, ataque: 0.01 });
  }
} satisfies Record<string, Voz>;

export type NombreDeVoz = keyof typeof VOCES;
