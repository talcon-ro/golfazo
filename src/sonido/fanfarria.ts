/* La fanfarria de estadio para cuando ganás: órgano y trompetas que cargan, y la tribuna que contesta. */

import { eco, soplo, tono } from './instrumentos';
import { gananciaDeMusica, mesa } from './mesa';

/** Lo que dura un tiempo de la melodía */
const TIEMPO = 0.125;
/** Nota, en qué tiempo entra y cuántos tiempos dura */
const MELODIA = [
  [392, 0, 1],
  [523.25, 1, 1],
  [659.25, 2, 1],
  [783.99, 3, 2.7],
  [659.25, 6, 1],
  [783.99, 7, 6.6]
];
/** Bombo y platillo: en qué tiempo y con qué volumen */
const GOLPES = [
  [3, 0.5],
  [7, 0.8]
];
/** Cuándo contesta la tribuna */
const GRITO = 14.4 * TIEMPO;

export function fanfarria() {
  const salida = abrirSalida();
  bajarMusica();
  for (const [nota, entra, tiempos] of MELODIA) {
    const cuando = entra * TIEMPO;
    const dura = tiempos * TIEMPO - 0.02;
    organo(nota, dura, 0.3, cuando, salida);
    organo(nota / 2, dura, 0.12, cuando, salida);
    trompeta(nota, dura, 0.1, cuando, salida);
    if (tiempos > 2) {
      organo(nota * 0.75, dura, 0.11, cuando, salida);
      organo(nota * 0.6674, dura, 0.11, cuando, salida);
    }
  }

  for (const [entra, vol] of GOLPES) {
    const cuando = entra * TIEMPO;
    tono({ de: 130, a: 46, dura: 0.3, volumen: vol, cuando, salida });
    soplo({ de: 3800, a: 6800, dura: 0.5 * vol, volumen: 0.2 * vol, foco: 0.6, cuando, filtro: 'highpass' });
  }

  tribuna(GRITO, 1.15, 1.25, salida);
  tono({ de: 130, a: 44, dura: 0.32, volumen: 0.8, cuando: GRITO, salida });
  soplo({ de: 4200, a: 7200, dura: 0.8, volumen: 0.16, foco: 0.6, cuando: GRITO, filtro: 'highpass' });
}

/** Una salida propia, con un poco de eco, que se cierra cuando termina */
function abrirSalida(): AudioNode {
  const { audio, interfaz } = mesa!;
  const salida = audio.createGain();
  const lejos = audio.createGain();
  salida.gain.value = 0.72;
  salida.connect(interfaz);
  lejos.gain.value = 0.3;
  salida.connect(lejos).connect(eco(interfaz));
  setTimeout(() => {
    salida.disconnect();
    lejos.disconnect();
  }, 7000);
  return salida;
}

/** La música se corre un momento para que se escuche */
function bajarMusica() {
  const { audio, musica } = mesa!;
  const ahora = audio.currentTime;
  const normal = gananciaDeMusica();
  musica.gain.setTargetAtTime(normal * 0.12, ahora, 0.04);
  musica.gain.setTargetAtTime(normal, ahora + 3.1, 0.35);
}

/** Los tubos de cada nota del órgano: cuántas veces más agudo y con qué volumen */
const TUBOS = [
  [0.5, 0.5],
  [1, 1],
  [1.5, 0.3],
  [2, 0.62],
  [3, 0.3],
  [4, 0.24],
  [6, 0.08]
];
/** Órgano de estadio: varios tubos a la vez, que duran parejo y laten apenas */
function organo(nota: number, dura: number, vol: number, cuando: number, salida: AudioNode) {
  const { audio } = mesa!;
  const t = audio.currentTime + cuando;
  const volumen = audio.createGain();
  const latido = audio.createOscillator();
  const hondura = audio.createGain();
  latido.frequency.value = 6.4;
  hondura.gain.value = vol * 0.13;
  latido.connect(hondura).connect(volumen.gain);
  latido.start(t);
  latido.stop(t + dura + 0.1);
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(vol, t + 0.012);
  volumen.gain.setValueAtTime(vol, t + dura - 0.02);
  volumen.gain.linearRampToValueAtTime(0, t + dura + 0.05);
  volumen.connect(salida);
  for (const [agudo, v] of TUBOS) {
    const tubo = audio.createOscillator();
    const suyo = audio.createGain();
    tubo.frequency.value = nota * agudo;
    suyo.gain.value = v * 0.34;
    tubo.connect(suyo).connect(volumen);
    tubo.start(t);
    tubo.stop(t + dura + 0.1);
  }
}

/** Trompeta: dos ondas apenas desafinadas que se abren al soplar */
function trompeta(nota: number, dura: number, vol: number, cuando: number, salida: AudioNode) {
  const { audio } = mesa!;
  const t = audio.currentTime + cuando;
  const volumen = audio.createGain();
  const brillo = audio.createBiquadFilter();
  brillo.type = 'lowpass';
  brillo.Q.value = 0.9;
  brillo.frequency.setValueAtTime(nota * 1.4, t);
  brillo.frequency.linearRampToValueAtTime(nota * 5, t + 0.05);
  brillo.frequency.setTargetAtTime(nota * 3.2, t + 0.06, 0.12);
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(vol, t + 0.025);
  volumen.gain.setTargetAtTime(vol * 0.78, t + 0.04, 0.08);
  volumen.gain.setTargetAtTime(0, t + dura, 0.03);
  brillo.connect(volumen).connect(salida);
  for (const desafina of [-5, 6]) {
    const onda = audio.createOscillator();
    onda.type = 'sawtooth';
    onda.detune.setValueAtTime(desafina - 60, t);
    onda.detune.linearRampToValueAtTime(desafina, t + 0.03);
    onda.frequency.value = nota;
    onda.connect(brillo);
    onda.start(t);
    onda.stop(t + dura + 0.25);
  }
}

/** La forma de una boca que dice "¡eeeh!": altura, foco y volumen de cada resonancia */
const BOCA = [
  [560, 5, 1],
  [1750, 8, 0.6],
  [2550, 9, 0.32]
];
/** La tribuna grita: muchas voces distintas, todas juntas */
function tribuna(cuando: number, dura: number, vol: number, salida: AudioNode) {
  const { audio, ruido } = mesa!;
  const t = audio.currentTime + cuando;
  const voces = audio.createGain();
  const volumen = audio.createGain();
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(vol, t + 0.07);
  volumen.gain.setValueAtTime(vol, t + dura * 0.45);
  volumen.gain.exponentialRampToValueAtTime(0.0008, t + dura);
  volumen.gain.linearRampToValueAtTime(0, t + dura + 0.02);
  volumen.connect(salida);
  for (const [altura, foco, v] of BOCA) {
    const resuena = audio.createBiquadFilter();
    const suyo = audio.createGain();
    resuena.type = 'bandpass';
    resuena.frequency.value = altura;
    resuena.Q.value = foco;
    suyo.gain.value = v * 2.2;
    voces.connect(resuena).connect(suyo).connect(volumen);
  }

  for (let i = 0; i < 16; i++) {
    voz(i % 2 ? 128 : 215, t, t + dura, voces);
  }

  const aire = audio.createBufferSource();
  const suave = audio.createGain();
  aire.buffer = ruido;
  aire.loop = true;
  suave.gain.value = 0.5;
  aire.connect(suave).connect(voces);
  aire.start(t, Math.random() * 0.5);
  aire.stop(t + dura + 0.05);
}

/** Una persona de la tribuna: no entra ni canta igual que las demás */
function voz(nota: number, t: number, fin: number, salida: AudioNode) {
  const { audio } = mesa!;
  const garganta = audio.createOscillator();
  const volumen = audio.createGain();
  const suya = nota * (0.86 + Math.random() * 0.34);
  const entra = t + Math.random() * 0.07;
  garganta.type = 'sawtooth';
  garganta.frequency.setValueAtTime(suya * 0.86, entra);
  garganta.frequency.linearRampToValueAtTime(suya * 1.1, entra + 0.16);
  garganta.frequency.linearRampToValueAtTime(suya * 0.84, fin);
  volumen.gain.value = 0.085;
  garganta.connect(volumen).connect(salida);
  garganta.start(entra);
  garganta.stop(fin + 0.05);
}
