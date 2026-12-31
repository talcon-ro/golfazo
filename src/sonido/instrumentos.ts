/* Los instrumentos con que se arman los sonidos. Las notas van en hercios, los tiempos en segundos y los
   volúmenes de 0 a 1. */

import { mesa } from './mesa';

interface Tono {
  /** nota con que empieza y, si se desliza, con la que termina */
  de: number;
  a?: number;
  dura: number;
  volumen: number;
  onda?: OscillatorType;
  /** segundos que espera para sonar */
  cuando?: number;
  salida?: AudioNode;
  /** lo que tarda en llegar al volumen */
  ataque?: number;
}
/** Una nota que se apaga sola */
export function tono(que: Tono) {
  const {
    de,
    a = de,
    dura,
    volumen: vol,
    onda = 'sine',
    cuando = 0,
    salida = mesa!.salida,
    ataque = 0.004
  } = que;
  const { audio } = mesa!;
  const t = audio.currentTime + cuando;
  const nota = audio.createOscillator();
  const volumen = audio.createGain();
  nota.type = onda;
  nota.frequency.setValueAtTime(de, t);
  if (a !== de) {
    nota.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + dura);
  }

  volumen.gain.setValueAtTime(0.0001, t);
  volumen.gain.linearRampToValueAtTime(vol, t + ataque);
  volumen.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  nota.connect(volumen).connect(salida);
  nota.start(t);
  nota.stop(t + dura + 0.03);
}

interface Soplo {
  /** altura del ruido, al empezar y al terminar */
  de: number;
  a: number;
  dura: number;
  volumen: number;
  /** cuanto más alto, más parecido a un silbido */
  foco?: number;
  cuando?: number;
  filtro?: BiquadFilterType;
}
/** Ruido filtrado: soplidos, roces, golpes secos */
export function soplo({ de, a, dura, volumen: vol, foco = 1, cuando = 0, filtro = 'bandpass' }: Soplo) {
  const { audio, ruido, salida } = mesa!;
  const t = audio.currentTime + cuando;
  const fuente = audio.createBufferSource();
  const pasa = audio.createBiquadFilter();
  const volumen = audio.createGain();
  fuente.buffer = ruido;
  pasa.type = filtro;
  pasa.Q.value = foco;
  pasa.frequency.setValueAtTime(de, t);
  pasa.frequency.exponentialRampToValueAtTime(Math.max(30, a), t + dura);
  volumen.gain.setValueAtTime(vol, t);
  volumen.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  fuente.connect(pasa).connect(volumen).connect(salida);
  fuente.start(t, Math.random() * 0.5, dura + 0.05);
}

/** Varias notas, una cada tantos segundos */
export const arpegio = (notas: number[], cada: number, tocar: (nota: number, cuando: number) => void) =>
  notas.forEach((nota, i) => tocar(nota, i * cada));

/** Burbuja: un tono redondo que sube rápido hasta la nota */
export function gota(nota: number, vol: number, cuando = 0, salida: AudioNode = mesa!.salida) {
  tono({ de: nota * 0.45, a: nota, dura: 0.055, volumen: vol, cuando, salida, ataque: 0.003 });
  tono({
    de: nota,
    a: nota * 1.12,
    dura: 0.09,
    volumen: vol * 0.5,
    cuando: cuando + 0.04,
    salida,
    ataque: 0.006
  });
}

/** Lo que suena adentro de una nota de vidrio: cuántas veces más aguda, qué volumen y cuánto dura. No son múltiplos exactos, como en una copa */
const PARCIALES = [
  [1, 1, 1],
  [2.76, 0.34, 0.55],
  [5.4, 0.13, 0.3]
];
/** Campanita de vidrio, con eco */
export function vidrio(nota: number, vol: number, dura = 1.1, cuando = 0, salida: AudioNode = mesa!.salida) {
  const fuerte = salida === mesa!.musica ? vol : vol * 0.72;
  for (const [aguda, v, d] of PARCIALES) {
    tono({ de: nota * aguda, dura: dura * d, volumen: fuerte * v, cuando, salida, ataque: 0.003 });
  }

  tono({ de: nota, dura: dura * 0.8, volumen: fuerte * 0.3, cuando, salida: eco(salida), ataque: 0.003 });
}

const ecos = new Map<AudioNode, GainNode>();
let cola: AudioBuffer | null = null;
/** Eco largo y suave. Hay uno por volumen, para que cada control calle también a su eco */
export function eco(salida: AudioNode): GainNode {
  let entrada = ecos.get(salida);
  if (!entrada) {
    const { audio } = mesa!;
    cola ??= hacerCola(audio);
    const sala = audio.createConvolver();
    sala.buffer = cola;
    entrada = audio.createGain();
    entrada.gain.value = 0.5;
    entrada.connect(sala).connect(salida);
    ecos.set(salida, entrada);
  }

  return entrada;
}

/** Lo que tarda en callarse una sala: ruido suavizado que se apaga */
function hacerCola(audio: AudioContext): AudioBuffer {
  const largo = (audio.sampleRate * 2.6) | 0;
  const buffer = audio.createBuffer(2, largo, audio.sampleRate);
  for (let canal = 0; canal < 2; canal++) {
    const datos = buffer.getChannelData(canal);
    let suave = 0;
    for (let i = 0; i < largo; i++) {
      suave += (Math.random() * 2 - 1 - suave) * 0.35;
      datos[i] = suave * Math.pow(1 - i / largo, 2.6);
    }
  }

  return buffer;
}
