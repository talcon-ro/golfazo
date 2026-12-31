/* La mesa de mezcla: por acá pasa todo lo que suena. No hay archivos de audio, cada sonido se arma en el momento con Web Audio. */

/** Tres volúmenes separados, de 0 a 1: interfaz, mundo y música */
export interface Volumenes {
  vInt: number;
  vMun: number;
  vMus: number;
}
/** Volumen de la interfaz, del mundo y de la música, de 0 a 1 */
export const volumenes: Volumenes = { vInt: 0.8, vMun: 0.8, vMus: 0.4 };

interface Mesa {
  audio: AudioContext;
  interfaz: GainNode;
  mundo: GainNode;
  musica: GainNode;
  /** por cuál de las tres sale un sonido que no lo aclara */
  salida: GainNode;
  /** un segundo de ruido, para soplidos, golpes y aplausos */
  ruido: AudioBuffer;
}
/** No existe hasta el primer toque: los navegadores no dejan sonar nada antes */
export let mesa: Mesa | null = null;

/** Prende el sonido. Los navegadores solo dejan hacerlo después de que alguien toca algo */
export function iniciarAudio() {
  if (mesa) {
    if (mesa.audio.state === 'suspended') {
      void mesa.audio.resume();
    }

    return;
  }

  const Contexto =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (Contexto) {
    mesa = abrir(new Contexto());
    ajustarAudio(volumenes);
  }
}

function abrir(audio: AudioContext): Mesa {
  const general = audio.createGain();
  const compresor = audio.createDynamicsCompressor();
  compresor.threshold.value = -14;
  general.connect(compresor).connect(audio.destination);
  const canal = () => {
    const g = audio.createGain();
    g.connect(general);
    return g;
  };

  const mundo = canal();
  const interfaz = canal();
  const musica = canal();
  return { audio, interfaz, mundo, musica, salida: mundo, ruido: hacerRuido(audio) };
}

function hacerRuido(audio: AudioContext): AudioBuffer {
  const ruido = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const datos = ruido.getChannelData(0);
  for (let i = 0; i < datos.length; i++) {
    datos[i] = Math.random() * 2 - 1;
  }

  return ruido;
}

/** Cuánto suena la música con el volumen elegido. Va al cuadrado porque el oído no mide parejo */
export const gananciaDeMusica = () => volumenes.vMus * volumenes.vMus * 1.6;

/** Cambia los volúmenes */
export function ajustarAudio(nuevos: Partial<Volumenes>) {
  for (const cual of ['vInt', 'vMun', 'vMus'] as const) {
    volumenes[cual] = nuevos[cual] ?? volumenes[cual];
  }

  if (mesa) {
    const { audio, interfaz, mundo, musica } = mesa;
    const { vInt, vMun } = volumenes;
    const ahora = audio.currentTime;
    interfaz.gain.setTargetAtTime(vInt * vInt * 1.2, ahora, 0.02);
    mundo.gain.setTargetAtTime(vMun * vMun * 1.2, ahora, 0.02);
    musica.gain.setTargetAtTime(gananciaDeMusica(), ahora, 0.1);
  }
}

/** Para las pruebas: si el audio está abierto y a cuánto quedó cada volumen */
export const nivelSalida = () =>
  mesa && {
    estado: mesa.audio.state,
    ui: mesa.interfaz.gain.value,
    mundo: mesa.mundo.gain.value,
    musica: mesa.musica.gain.value
  };
