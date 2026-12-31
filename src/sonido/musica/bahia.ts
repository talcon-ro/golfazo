/* Música de Bahía Burbuja: acordes que respiran, marimba, campanitas de vidrio y agua. */

import { eco, gota, tono, vidrio } from '../instrumentos';
import { mesa } from '../mesa';
import { afinar, inventarFrase, type Toque } from './notas';

const RAIZ = 146.83;
const CORCHEA = 60 / 84 / 2;
/** Acordes con séptima y novena, en semitonos desde la raíz */
const ACORDES = [
  [0, 4, 7, 11, 14],
  [9, 12, 16, 19, 23],
  [5, 9, 12, 16, 19],
  [7, 11, 14, 17, 21]
];
const ESCALA = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19];

/** Toca una corchea y devuelve cuánto dura */
export function tocarBahia(toque: Toque, cuando: number): number {
  const salida = mesa!.musica;
  const { paso } = toque;
  const acorde = ACORDES[(paso >> 4) % 4];
  if (paso % 16 === 0) {
    colchon(acorde, CORCHEA * 16, cuando);
    tono({ de: afinar(RAIZ, acorde[0] - 12), dura: 2.4, volumen: 0.3, cuando, salida, ataque: 0.06 });
  }

  if (!toque.frase.length || paso % 64 === 0) {
    toque.frase = inventarFrase(32, ESCALA, 0.6, 0.26);
  }

  const nota = toque.frase[paso % 32];
  if (nota >= 0) {
    tono({ de: afinar(RAIZ, nota + 12), dura: 0.42, volumen: 0.26, cuando, salida });
    tono({ de: afinar(RAIZ, nota + 24) * 1.98, dura: 0.07, volumen: 0.06, cuando, salida });
  }

  if (paso % 2 === 0) {
    const acompana = acorde[1 + ((paso >> 1) % 4)];
    tono({ de: afinar(RAIZ, acompana + 12), dura: 0.3, volumen: 0.1, cuando, salida });
  }

  if (paso % 8 === 3 && Math.random() < 0.7) {
    vidrio(afinar(RAIZ, acorde[(Math.random() * 5) | 0] + 24), 0.07, 1.8, cuando, salida);
  }

  if (Math.random() < 0.07) {
    gota(500 + Math.random() * 700, 0.06, cuando, salida);
  }

  return CORCHEA;
}

/** El acorde de fondo: cada nota va dos veces, apenas desafinada, y se abre y se cierra despacio */
function colchon(acorde: number[], dura: number, cuando: number) {
  const { audio, musica } = mesa!;
  for (const nota of acorde) {
    for (const desafina of [-4, 5]) {
      const t = audio.currentTime + cuando;
      const onda = audio.createOscillator();
      const volumen = audio.createGain();
      const brillo = audio.createBiquadFilter();
      onda.type = 'triangle';
      onda.frequency.value = afinar(RAIZ, nota);
      onda.detune.value = desafina;
      brillo.type = 'lowpass';
      brillo.frequency.setValueAtTime(420, t);
      brillo.frequency.linearRampToValueAtTime(1300, t + dura * 0.5);
      brillo.frequency.linearRampToValueAtTime(420, t + dura * 1.15);
      volumen.gain.setValueAtTime(0, t);
      volumen.gain.linearRampToValueAtTime(0.05, t + dura * 0.35);
      volumen.gain.setValueAtTime(0.05, t + dura * 0.75);
      volumen.gain.linearRampToValueAtTime(0, t + dura * 1.2);
      onda.connect(brillo).connect(volumen);
      volumen.connect(musica);
      volumen.connect(eco(musica));
      onda.start(t);
      onda.stop(t + dura * 1.25);
    }
  }
}
