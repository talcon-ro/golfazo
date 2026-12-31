/* Cómo suena cada cosa del juego */

import { entre, otroNumero } from '../comun/azar';
import { fanfarria } from './fanfarria';
import { arpegio, soplo, tono } from './instrumentos';

/** Cómo suena algo. La fuerza va de 0 a 1 */
export type Efecto = (fuerza: number) => void;

/** Una nota apenas más aguda o más grave cada vez: lo que se oye a cada rato no suena siempre calcado */
const varia = () => entre(0.95, 1.06);
/** Lo que se canta al embocar. No sale dos veces seguidas la misma */
const AL_EMBOCAR = [
  [523, 659, 784, 1047],
  [784, 659, 784, 1047],
  [587, 740, 880, 1175],
  [523, 784, 698, 880, 1047],
  [659, 784, 988, 1319],
  [440, 554, 659, 880]
];
let ultimaMelodia = -1;

/** Todos los efectos del juego. Para cambiar uno, se toca acá; el de Bahía Burbuja está en `efectosBahia.ts` */
export const EFECTOS = {
  golpe(fuerza) {
    const sube = varia();
    tono({
      de: (520 + fuerza * 260) * sube,
      a: 170 * sube,
      dura: 0.09,
      volumen: 0.5 * (0.4 + fuerza * 0.6),
      onda: 'triangle'
    });
    soplo({ de: 2600, a: 700, dura: 0.05, volumen: 0.4 * fuerza + 0.1, foco: 0.8 });
  },
  rebote(fuerza) {
    tono({
      de: (300 + fuerza * 90) * varia(),
      a: 190,
      dura: 0.08,
      volumen: 0.3 * fuerza,
      onda: 'triangle'
    });
    soplo({ de: 1300, a: 500, dura: 0.04, volumen: 0.2 * fuerza });
  },
  pique(fuerza) {
    tono({ de: 150, a: 80, dura: 0.12, volumen: 0.4 * fuerza });
  },
  bumper(fuerza) {
    const sube = varia();
    tono({ de: 720 * sube, a: 1250 * sube, dura: 0.1, volumen: 0.26 * fuerza, onda: 'square' });
    tono({ de: 1440 * sube, a: 900 * sube, dura: 0.22, volumen: 0.2 * fuerza, cuando: 0.02 });
  },
  trampolin(fuerza) {
    tono({ de: 170, a: 760, dura: 0.34, volumen: 0.4 * fuerza, onda: 'triangle' });
    tono({ de: 180, a: 800, dura: 0.34, volumen: 0.13 * fuerza, onda: 'sawtooth', cuando: 0.03 });
  },
  aspa(fuerza) {
    tono({ de: 210, a: 120, dura: 0.12, volumen: 0.4 * fuerza, onda: 'square' });
    soplo({ de: 700, a: 250, dura: 0.1, volumen: 0.35 * fuerza });
  },
  portal(fuerza) {
    tono({ de: 280, a: 1400, dura: 0.28, volumen: 0.22 * fuerza });
    tono({ de: 420, a: 2100, dura: 0.28, volumen: 0.14 * fuerza, cuando: 0.05 });
    soplo({ de: 600, a: 4200, dura: 0.32, volumen: 0.2 * fuerza, foco: 3 });
  },
  pegote(fuerza) {
    tono({ de: 190, a: 70, dura: 0.18, volumen: 0.35 * fuerza });
    soplo({ de: 500, a: 180, dura: 0.16, volumen: 0.35 * fuerza, foco: 4 });
  },
  impulso(fuerza) {
    tono({ de: 180, a: 900, dura: 0.3, volumen: 0.22 * fuerza, onda: 'sawtooth' });
    soplo({ de: 500, a: 3400, dura: 0.35, volumen: 0.3 * fuerza, foco: 1.5 });
  },
  tornado(fuerza) {
    soplo({ de: 260, a: 1500, dura: 0.8, volumen: 0.5 * fuerza, foco: 3 });
    soplo({ de: 700, a: 240, dura: 0.9, volumen: 0.35 * fuerza, foco: 2, cuando: 0.15 });
    tono({ de: 160, a: 420, dura: 0.7, volumen: 0.16 * fuerza, onda: 'triangle' });
  },
  viento(fuerza) {
    soplo({ de: 400, a: 1700, dura: 0.5, volumen: 0.4 * fuerza, foco: 2 });
    soplo({ de: 1500, a: 500, dura: 0.7, volumen: 0.3 * fuerza, foco: 2, cuando: 0.3 });
  },
  hielo(fuerza) {
    arpegio([1760, 2217, 2637, 3520], 0.07, (nota, cuando) =>
      tono({ de: nota, dura: 0.5, volumen: 0.13 * fuerza, cuando })
    );
    soplo({ de: 5200, a: 2600, dura: 0.6, volumen: 0.16 * fuerza, foco: 2 });
  },
  gas(fuerza) {
    tono({ de: 110, a: 74, dura: 0.3, volumen: 0.3 * fuerza, onda: 'sawtooth' });
    soplo({ de: 320, a: 130, dura: 0.32, volumen: 0.4 * fuerza, foco: 3 });
  },
  empuje(fuerza) {
    tono({ de: 240, a: 520, dura: 0.14, volumen: 0.28 * fuerza, onda: 'square' });
    soplo({ de: 900, a: 300, dura: 0.12, volumen: 0.25 * fuerza });
  },
  rompe(fuerza) {
    soplo({ de: 3200, a: 500, dura: 0.3, volumen: 0.5 * fuerza, foco: 0.8 });
    arpegio([880, 660, 440], 0.05, (nota, cuando) =>
      tono({ de: nota, a: nota * 0.7, dura: 0.12, volumen: 0.2 * fuerza, onda: 'square', cuando })
    );
  },
  quita(fuerza) {
    arpegio([880, 698, 523], 0.07, (nota, cuando) =>
      tono({ de: nota, a: nota * 1.1, dura: 0.12, volumen: 0.24 * fuerza, onda: 'square', cuando })
    );
  },
  labio(fuerza) {
    tono({ de: 900, a: 700, dura: 0.06, volumen: 0.2 * fuerza, onda: 'triangle' });
  },
  bloque(fuerza) {
    arpegio([659, 880, 1319], 0.06, (nota, cuando) =>
      tono({ de: nota, dura: 0.16, volumen: 0.24 * fuerza, onda: 'square', cuando })
    );
  },
  poder(fuerza) {
    arpegio([440, 660, 990], 0.05, (nota, cuando) =>
      tono({ de: nota, a: nota * 1.05, dura: 0.2, volumen: 0.26 * fuerza, onda: 'triangle', cuando })
    );
    soplo({ de: 900, a: 3800, dura: 0.25, volumen: 0.16 * fuerza, foco: 2 });
  },
  malo(fuerza) {
    arpegio([392, 330, 262], 0.09, (nota, cuando) =>
      tono({ de: nota, a: nota * 0.94, dura: 0.18, volumen: 0.24 * fuerza, onda: 'sawtooth', cuando })
    );
  },
  caida(fuerza) {
    tono({ de: 900, a: 110, dura: 0.75, volumen: 0.3 * fuerza });
    soplo({ de: 1600, a: 200, dura: 0.7, volumen: 0.13 * fuerza, foco: 2 });
  },
  hoyo(fuerza) {
    soplo({ de: 400, a: 160, dura: 0.12, volumen: 0.5 * fuerza });
    ultimaMelodia = otroNumero(AL_EMBOCAR.length, ultimaMelodia);
    arpegio(AL_EMBOCAR[ultimaMelodia], 0.085, (nota, cuando) =>
      tono({ de: nota, dura: 0.28, volumen: 0.3 * fuerza, onda: 'triangle', cuando: 0.07 + cuando })
    );
  },
  uno() {
    arpegio([523, 659, 784, 1047, 1319, 1568], 0.09, (nota, cuando) => {
      tono({ de: nota, dura: 0.42, volumen: 0.28, onda: 'triangle', cuando });
      tono({ de: nota * 2, dura: 0.3, volumen: 0.09, onda: 'square', cuando });
    });
    for (let i = 0; i < 7; i++) {
      soplo({ de: 3000, a: 6000, dura: 0.08, volumen: 0.16, cuando: 0.6 + i * 0.09 });
    }
  },
  tension(fuerza) {
    const nota = 330 * Math.pow(2, fuerza * 1.25);
    tono({ de: nota, a: nota * 1.03, dura: 0.045, volumen: 0.1 + fuerza * 0.07, onda: 'triangle' });
    soplo({ de: 3200, a: 1800, dura: 0.02, volumen: 0.05 + fuerza * 0.05, foco: 0.9 });
  },
  boton() {
    tono({ de: 620, a: 760, dura: 0.06, volumen: 0.2, onda: 'triangle' });
  },
  elige() {
    arpegio([523, 784, 1175], 0.045, (nota, cuando) =>
      tono({ de: nota, a: nota * 1.04, dura: 0.11, volumen: 0.22, onda: 'triangle', cuando })
    );
    soplo({ de: 700, a: 2600, dura: 0.16, volumen: 0.1, foco: 2 });
  },
  suelta() {
    tono({ de: 620, a: 380, dura: 0.1, volumen: 0.16, onda: 'triangle' });
  },
  traba(fuerza) {
    tono({ de: 150, a: 96, dura: 0.16, volumen: 0.4 * fuerza, onda: 'triangle' });
    tono({ de: 176, a: 96, dura: 0.16, volumen: 0.3 * fuerza, onda: 'triangle', cuando: 0.13 });
    tono({ de: 202, a: 96, dura: 0.16, volumen: 0.2 * fuerza, onda: 'triangle', cuando: 0.24 });
    soplo({ de: 420, a: 180, dura: 0.1, volumen: 0.3 * fuerza, foco: 2 });
  },
  achica(fuerza) {
    tono({ de: 240, a: 1250, dura: 0.16, volumen: 0.3 * fuerza, onda: 'triangle' });
    tono({ de: 1250, a: 1900, dura: 0.07, volumen: 0.16 * fuerza, cuando: 0.14 });
    soplo({ de: 900, a: 3600, dura: 0.12, volumen: 0.22 * fuerza, foco: 2, cuando: 0.02 });
  },
  cambio(fuerza) {
    tono({ de: 300, a: 1300, dura: 0.5, volumen: 0.2 * fuerza, onda: 'triangle' });
    tono({ de: 1300, a: 300, dura: 0.5, volumen: 0.2 * fuerza, onda: 'triangle' });
    soplo({ de: 500, a: 3000, dura: 0.5, volumen: 0.22 * fuerza, foco: 3 });
    tono({ de: 880, dura: 0.22, volumen: 0.22 * fuerza, onda: 'square', cuando: 0.56 });
    tono({ de: 660, dura: 0.22, volumen: 0.18 * fuerza, onda: 'square', cuando: 0.62 });
  },
  voto() {
    tono({ de: 700, a: 1050, dura: 0.12, volumen: 0.24, onda: 'triangle' });
  },
  turno() {
    tono({ de: 587, dura: 0.14, volumen: 0.24, onda: 'triangle' });
    tono({ de: 880, dura: 0.22, volumen: 0.24, onda: 'triangle', cuando: 0.11 });
  },
  tictac() {
    tono({ de: 1100, a: 1000, dura: 0.05, volumen: 0.2, onda: 'square' });
  },
  torre(fuerza) {
    tono({ de: 70, a: 150, dura: 0.5, volumen: 0.4 * fuerza, onda: 'triangle' });
    soplo({ de: 240, a: 700, dura: 0.5, volumen: 0.4 * fuerza, foco: 2 });
    tono({ de: 330, a: 440, dura: 0.1, volumen: 0.2 * fuerza, onda: 'square', cuando: 0.5 });
  },
  redoble(fuerza) {
    for (let i = 0; i < 42; i++) {
      soplo({
        de: 1500 + (i % 2) * 500,
        a: 700,
        dura: 0.05,
        volumen: (0.06 + (i / 42) * 0.2) * fuerza,
        foco: 1.2,
        cuando: i * 0.052
      });
    }
    tono({ de: 110, a: 165, dura: 2.1, volumen: 0.1 * fuerza, onda: 'triangle' });
  },
  salva(fuerza) {
    tono({ de: 120, a: 40, dura: 0.3, volumen: 0.6 * fuerza });
    soplo({ de: 2200, a: 300, dura: 0.35, volumen: 0.6 * fuerza, foco: 0.7 });
    soplo({ de: 5000, a: 7000, dura: 0.5, volumen: 0.14 * fuerza, cuando: 0.12 });
  },
  fin() {
    arpegio([392, 523, 659, 784, 659, 784, 1047], 0.13, (nota, cuando) => {
      tono({ de: nota, dura: 0.34, volumen: 0.28, onda: 'triangle', cuando });
      tono({ de: nota / 2, dura: 0.34, volumen: 0.15, cuando });
    });
  },
  carga: fanfarria
} satisfies Record<string, Efecto>;
export type Sonido = keyof typeof EFECTOS;
