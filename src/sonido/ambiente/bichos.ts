/* Los animales que se escuchan de fondo. Cada llamada inventa su frase y sale de otro lado. */

import { tono } from '../instrumentos';
import { mesa } from '../mesa';

/** Un lugar en el espacio para un bicho: de un lado y a lo lejos */
function lugar(cerca: number): AudioNode {
  const { audio, mundo } = mesa!;
  const lado = audio.createStereoPanner();
  const volumen = audio.createGain();
  lado.pan.value = Math.random() * 1.5 - 0.75;
  volumen.gain.value = cerca;
  volumen.connect(lado).connect(mundo);
  setTimeout(() => {
    volumen.disconnect();
    lado.disconnect();
  }, 9000);
  return volumen;
}

/** Dos a cinco silbidos cortos */
export function pajaro(vol: number) {
  const salida = lugar(0.6 + Math.random() * 0.4);
  const base = 2100 + Math.random() * 1300;
  const silbidos = (2 + Math.random() * 4) | 0;
  const empieza = Math.random() < 0.5 ? 0.82 : 1.16;
  const cada = 0.11 + Math.random() * 0.09;
  let cuando = 0;
  for (let i = 0; i < silbidos; i++) {
    const nota = base * (1 + (Math.random() - 0.5) * 0.22);
    tono({
      de: nota * empieza,
      a: nota,
      dura: 0.07 + Math.random() * 0.05,
      volumen: vol,
      cuando,
      salida,
      ataque: 0.014
    });
    if (Math.random() < 0.3) {
      tono({
        de: nota,
        a: nota * 1.12,
        dura: 0.05,
        volumen: vol * 0.7,
        cuando: cuando + 0.06,
        salida,
        ataque: 0.01
      });
    }

    cuando += cada;
  }
}

/** Tandas de cric-cric parejos */
export function grillo(vol: number) {
  const salida = lugar(0.5 + Math.random() * 0.5);
  const nota = 3700 + Math.random() * 500;
  const tandas = (3 + Math.random() * 5) | 0;
  for (let i = 0; i < tandas; i++) {
    for (let k = 0; k < 3; k++) {
      tono({
        de: nota,
        a: nota * 0.985,
        dura: 0.032,
        volumen: vol,
        cuando: i * 0.52 + k * 0.046,
        salida,
        ataque: 0.01
      });
    }
  }
}

/** Uh, uh, uuuh */
export function lechuza(vol: number) {
  const salida = lugar(0.7);
  const nota = 330 + Math.random() * 50;
  for (const [cuando, dura] of [
    [0, 0.2],
    [0.34, 0.16],
    [0.56, 0.55]
  ]) {
    tono({ de: nota * 1.05, a: nota * 0.93, dura: dura + 0.12, volumen: vol, cuando, salida, ataque: 0.06 });
    tono({ de: nota * 2.1, a: nota * 1.86, dura, volumen: vol * 0.12, cuando, salida, ataque: 0.06 });
  }
}

/** Dos croares seguidos */
export function rana(vol: number) {
  const salida = lugar(0.8);
  const nota = 170 + Math.random() * 60;
  for (let i = 0; i < 2; i++) {
    for (let k = 0; k < 5; k++) {
      tono({
        de: nota * (1 + k * 0.05),
        a: nota * (1.06 + k * 0.05),
        dura: 0.035,
        volumen: vol,
        onda: 'triangle',
        cuando: i * 0.42 + k * 0.032,
        salida,
        ataque: 0.008
      });
    }
  }
}

/** Chicharras del atardecer: un zumbido fino que sube y se va, nunca de corrido */
export function chicharras(vol: number) {
  const { audio, ruido } = mesa!;
  const t = audio.currentTime;
  const dura = 3.4 + Math.random() * 1.8;
  const fuente = audio.createBufferSource();
  const pasa = audio.createBiquadFilter();
  const temblor = audio.createGain();
  const alas = audio.createOscillator();
  const hondura = audio.createGain();
  const volumen = audio.createGain();
  fuente.buffer = ruido;
  fuente.loop = true;
  pasa.type = 'bandpass';
  pasa.frequency.value = 3300 + Math.random() * 500;
  pasa.Q.value = 9;
  alas.frequency.value = 23;
  hondura.gain.value = 0.45;
  temblor.gain.value = 0.55;
  alas.connect(hondura).connect(temblor.gain);
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(vol, t + dura * 0.5);
  volumen.gain.linearRampToValueAtTime(0, t + dura);
  fuente.connect(pasa).connect(temblor).connect(volumen).connect(lugar(0.8));
  fuente.start(t, Math.random());
  alas.start(t);
  fuente.stop(t + dura + 0.05);
  alas.stop(t + dura + 0.05);
}

/** Una ráfaga suave que cruza de un lado al otro: crece y se apaga sola */
export function brisa(altura: number, vol: number) {
  const { audio, ruido, mundo } = mesa!;
  const t = audio.currentTime;
  const dura = 4 + Math.random() * 3;
  const lado = Math.random() * 1.2 - 0.6;
  const fuente = audio.createBufferSource();
  const pasa = audio.createBiquadFilter();
  const volumen = audio.createGain();
  const cruza = audio.createStereoPanner();
  fuente.buffer = ruido;
  fuente.loop = true;
  pasa.type = 'lowpass';
  pasa.Q.value = 0.5;
  pasa.frequency.setValueAtTime(altura * 0.6, t);
  pasa.frequency.linearRampToValueAtTime(altura, t + dura * 0.45);
  pasa.frequency.linearRampToValueAtTime(altura * 0.5, t + dura);
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(vol, t + dura * 0.45);
  volumen.gain.linearRampToValueAtTime(0, t + dura);
  cruza.pan.setValueAtTime(-lado, t);
  cruza.pan.linearRampToValueAtTime(lado, t + dura);
  fuente.connect(pasa).connect(volumen).connect(cruza).connect(mundo);
  fuente.start(t, Math.random());
  fuente.stop(t + dura + 0.05);
}
