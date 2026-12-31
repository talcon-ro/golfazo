/* La música de casi todas las canchas */

import { tono } from '../instrumentos';
import { mesa } from '../mesa';
import { afinar, inventarFrase, type Toque } from './notas';
import { partituraDe } from './partituras';

/** Toca una corchea y devuelve cuánto dura. La melodía se inventa sola y cambia de a ratos */
export function tocarMarimba(toque: Toque, cuando: number): number {
  const salida = mesa!.musica;
  const { paso } = toque;
  const { escala, bajos, pulso, raiz } = partituraDe(toque.tema);
  const base = afinar(220, raiz);
  if (!toque.frase.length || (paso % 32 === 0 && Math.random() < 0.35)) {
    toque.frase = inventarFrase(16, escala, 0.72, 0.42);
  }

  const nota = toque.frase[paso % 16];
  if (nota >= 0) {
    tono({ de: afinar(base, nota + 12), dura: 0.3, volumen: 0.34, cuando, salida });
    tono({ de: afinar(base, nota + 24), dura: 0.08, volumen: 0.13, cuando, salida });
  }

  const [bajo, contesta] = bajos[(paso >> 3) % 4];
  const grave = { onda: 'triangle', cuando, salida, ataque: 0.01 } as const;
  if (paso % 4 === 0) {
    tono({ de: afinar(base, bajo - 12), dura: 0.5, volumen: 0.5, ...grave });
  }

  if (paso % 8 === 6) {
    tono({ de: afinar(base, contesta - 12), dura: 0.25, volumen: 0.3, ...grave });
  }

  const corchea = 60 / pulso / 2;
  return corchea * (paso % 2 ? 0.92 : 1.08);
}
