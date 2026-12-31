/* Lo que se ve y suena cuando algo empuja a una pelota quieta */

import { aviso } from '../../interfaz/avisos';
import type { Sonido } from '../../sonido/efectos';
import { sonar } from '../../sonido/sonar';
import { esDeAca, juego } from '../estado';
import { seOye } from '../oido';
import type { Datos } from './tipos';

type Causa = Datos<'empuje'>['por'];
interface Empuje {
  /** lo que se le dice a quien la perdió de lugar */
  texto: string;
  sonido?: Sonido;
  colores?: string[];
}
const DE_REPENTE = ['#ff5fb0', '#ffd0ea'];
/** En las rampas no se avisa nada: la pelota cae sola y se entiende. Las aspas y las otras pelotas, aparte */
const EMPUJES: Partial<Record<Causa, Empuje>> = {
  gas: { texto: 'El gas te movió la pelota', sonido: 'gas', colores: ['#9bdc3a', '#c9f06a', '#5f9e22'] },
  tornado: { texto: '¡Te agarró el tornado!', sonido: 'tornado', colores: ['#ffffff', '#9fd8ff'] },
  viento: { texto: 'El viento se lleva tu pelota' },
  repele: { texto: 'Unlovaball te empujó' },
  bumper: { texto: 'Un bumper te corrió la pelota', sonido: 'bumper' }
};

/** Cada empujón con su efecto y su sonido */
export function empujar({ j: jugador, por }: Datos<'empuje'>) {
  if (por === 'aspa') {
    llevar(jugador);
    return;
  }

  if (por === 'pelota') {
    // es muy leve: ni carteles ni sacudones, solo el toquecito
    sonar('rebote', 0.3 * seOye(jugador.bola.p, jugador));
    return;
  }

  const empuje = EMPUJES[por];
  if (!empuje) {
    return;
  }

  const { escena } = juego;
  sonar(empuje.sonido ?? 'empuje', seOye(jugador.bola.p, jugador));
  escena.chispas.emitir(12, {
    p: jugador.bola.p,
    colores: empuje.colores ?? DE_REPENTE,
    velocidad: 1.8,
    sube: 1.4,
    vida: 0.8,
    gravedad: 0,
    tamano: 0.17
  });
  if (esDeAca(jugador)) {
    escena.cam.golpe(0.4);
    aviso(empuje.texto);
  }
}

/** Un aspa puede empujar muchas veces seguidas: se avisa de tanto en tanto, en milisegundos */
const CADA_CUANTO = 4000;
let ultimoAviso = 0;
function llevar(jugador: Datos<'empuje'>['j']) {
  const ahora = performance.now();
  if (esDeAca(jugador) && ahora - ultimoAviso > CADA_CUANTO) {
    ultimoAviso = ahora;
    aviso('¡Te llevaron por delante!');
  }
}

/** Se rompe un bumper puesto con un poder: aguantan tres golpes */
export function romper({ p }: Datos<'rompe'>) {
  const { chispas, tema } = juego.escena;
  sonar('rompe', seOye(p));
  chispas.emitir(26, {
    p: { ...p, y: p.y + 0.4 },
    colores: ['#ffffff', '#ffe23a', tema.mecanismos[0]],
    velocidad: 4,
    sube: 4,
    vida: 0.7,
    tamano: 0.15,
    luz: 1.4
  });
}
