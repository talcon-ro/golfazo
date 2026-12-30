/* Para hacer sonar algo: sonar('golpe') */

import { EFECTOS, type Sonido } from './efectos';
import { EFECTOS_BAHIA } from './efectosBahia';
import { tono } from './instrumentos';
import { mesa } from './mesa';

/** Los que van con el volumen de la interfaz. El resto, con el del mundo */
const DE_INTERFAZ = new Set<Sonido>(['boton', 'voto', 'turno', 'tictac', 'fin', 'carga', 'elige', 'suelta']);
/** Si un mismo sonido se repite antes de estos segundos, suena una sola vez */
const DESCANSO = 0.035;
const ultimaVez: Partial<Record<Sonido, number>> = {};
let enLaBahia = false;

/** Cambia todos los sonidos por los de Bahía Burbuja */
export function sonidosDeBahia(si: boolean) {
  enLaBahia = si;
}

export function sonar(cual: Sonido, fuerza = 1) {
  if (!mesa || fuerza < 0.03) {
    return;
  }

  mesa.salida = DE_INTERFAZ.has(cual) ? mesa.interfaz : mesa.mundo;
  const ahora = mesa.audio.currentTime;
  if (ahora - (ultimaVez[cual] ?? -1) >= DESCANSO) {
    ultimaVez[cual] = ahora;
    const efecto = (enLaBahia && EFECTOS_BAHIA[cual]) || EFECTOS[cual];
    efecto(fuerza);
  }
}

const TECLAS = [392, 440, 523.25, 587.33, 659.25, 783.99, 1046.5];
/** Las letras del nombre suenan como un piano */
export function sonarLetra(i: number) {
  if (mesa) {
    mesa.salida = mesa.mundo;
    const nota = TECLAS[i % TECLAS.length];
    tono({ de: nota, dura: 0.42, volumen: 0.3, onda: 'triangle' });
    tono({ de: nota * 2, dura: 0.16, volumen: 0.1 });
  }
}
