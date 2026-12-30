/* Cómo suena cada cosa en Bahía Burbuja */

import type { Efecto, Sonido } from './efectos';
import { arpegio, gota, soplo, tono, vidrio } from './instrumentos';

/** Bahía Burbuja: gotas, burbujas y cristal, nada raspa ni golpea. Lo que no está acá suena como en las demás canchas */
export const EFECTOS_BAHIA: Partial<Record<Sonido, Efecto>> = {
  golpe(fuerza) {
    gota(520 + fuerza * 260, 0.5 * (0.4 + fuerza * 0.6));
    tono({ de: 190, a: 120, dura: 0.12, volumen: 0.3 * fuerza });
    soplo({ de: 1500, a: 500, dura: 0.09, volumen: 0.1 * fuerza, foco: 1.2 });
  },
  rebote(fuerza) {
    tono({ de: 420 + fuerza * 120, a: 360, dura: 0.1, volumen: 0.24 * fuerza });
    vidrio(1180 + Math.random() * 240, 0.07 * fuerza, 0.5);
  },
  pique(fuerza) {
    gota(300, 0.3 * fuerza);
  },
  bumper(fuerza) {
    gota(660, 0.3 * fuerza);
    vidrio(1318, 0.13 * fuerza, 0.7, 0.04);
  },
  trampolin(fuerza) {
    tono({ de: 220, a: 900, dura: 0.36, volumen: 0.28 * fuerza });
    gota(1200, 0.14 * fuerza, 0.22);
  },
  aspa(fuerza) {
    tono({ de: 260, a: 180, dura: 0.14, volumen: 0.3 * fuerza });
    vidrio(880, 0.07 * fuerza, 0.4);
  },
  portal(fuerza) {
    for (let i = 0; i < 6; i++) {
      gota(420 * Math.pow(1.23, i), 0.2 * fuerza, i * 0.045);
    }
    soplo({ de: 500, a: 2200, dura: 0.4, volumen: 0.12 * fuerza, foco: 2 });
  },
  pegote(fuerza) {
    gota(240, 0.3 * fuerza);
    gota(190, 0.24 * fuerza, 0.08);
  },
  impulso(fuerza) {
    arpegio([523, 784, 1047, 1568], 0.035, (nota, cuando) => gota(nota, 0.18 * fuerza, cuando));
    soplo({ de: 700, a: 3000, dura: 0.4, volumen: 0.13 * fuerza, foco: 1.4 });
  },
  hielo(fuerza) {
    arpegio([1760, 2217, 2637, 3520], 0.07, (nota, cuando) => vidrio(nota, 0.1 * fuerza, 0.9, cuando));
  },
  empuje(fuerza) {
    gota(480, 0.28 * fuerza);
  },
  rompe(fuerza) {
    arpegio([2093, 1568, 1319, 1047], 0.035, (nota, cuando) => vidrio(nota, 0.13 * fuerza, 0.6, cuando));
  },
  quita(fuerza) {
    arpegio([880, 698, 523], 0.07, (nota, cuando) => gota(nota, 0.24 * fuerza, cuando));
  },
  labio(fuerza) {
    vidrio(1400, 0.12 * fuerza, 0.4);
  },
  bloque(fuerza) {
    arpegio([784, 988, 1319, 1568], 0.06, (nota, cuando) => vidrio(nota, 0.15 * fuerza, 0.9, cuando));
  },
  poder(fuerza) {
    arpegio([587, 880, 1175, 1760], 0.055, (nota, cuando) => vidrio(nota, 0.16 * fuerza, 1.1, cuando));
    soplo({ de: 900, a: 3200, dura: 0.4, volumen: 0.07 * fuerza, foco: 1.6 });
  },
  malo(fuerza) {
    arpegio([440, 370, 294], 0.11, (nota, cuando) =>
      tono({ de: nota, a: nota * 0.96, dura: 0.32, volumen: 0.22 * fuerza, cuando })
    );
  },
  caida(fuerza) {
    tono({ de: 620, a: 130, dura: 0.5, volumen: 0.24 * fuerza });
    soplo({ de: 700, a: 260, dura: 0.5, volumen: 0.3 * fuerza, foco: 1.1, cuando: 0.32 });
    for (let i = 0; i < 8; i++) {
      gota(300 + Math.random() * 700, 0.12 * fuerza, 0.45 + i * 0.07 + Math.random() * 0.04);
    }
  },
  hoyo(fuerza) {
    gota(392, 0.35 * fuerza);
    arpegio([659, 784, 988, 1319], 0.1, (nota, cuando) => vidrio(nota, 0.2 * fuerza, 1.5, 0.09 + cuando));
  },
  uno() {
    gota(392, 0.35);
    arpegio([523, 659, 784, 988, 1175, 1568, 1976], 0.09, (nota, cuando) =>
      vidrio(nota, 0.2, 1.9, 0.08 + cuando)
    );
    for (let i = 0; i < 14; i++) {
      gota(700 + Math.random() * 1300, 0.08, 0.8 + i * 0.06);
    }
  },
  tension(fuerza) {
    const nota = 330 * Math.pow(2, fuerza * 1.1);
    tono({ de: nota, a: nota * 1.02, dura: 0.07, volumen: 0.08 + fuerza * 0.05 });
  },
  boton() {
    gota(880, 0.2);
    vidrio(1760, 0.05, 0.35, 0.03);
  },
  elige() {
    arpegio([659, 988, 1319], 0.05, (nota, cuando) => vidrio(nota, 0.13, 0.6, cuando));
  },
  suelta() {
    gota(420, 0.16);
  },
  voto() {
    gota(740, 0.24);
  },
  turno() {
    vidrio(784, 0.18, 0.9);
    vidrio(1175, 0.18, 1.1, 0.13);
  },
  tictac() {
    gota(1200, 0.16);
  },
  fin() {
    arpegio([523, 659, 784, 988, 1175, 1319, 1568], 0.14, (nota, cuando) => {
      vidrio(nota, 0.17, 1.6, cuando);
      tono({ de: nota / 2, dura: 0.6, volumen: 0.1, cuando });
    });
  },
  viento(fuerza) {
    soplo({ de: 500, a: 1500, dura: 0.8, volumen: 0.3 * fuerza, foco: 1.4 });
    soplo({ de: 1300, a: 600, dura: 0.8, volumen: 0.2 * fuerza, foco: 1.4, cuando: 0.35 });
  }
};
