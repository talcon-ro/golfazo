/* Cómo se ven las medallas del final: el ícono y el color de cada una. Quién se lleva cuál se decide en partida/medallas.ts */

import type { IdMedalla, Medalla } from '../partida/medallas';
import { txt } from './dom';
import { ICONO, ICONO_PODER } from './iconos';

const DORADO = '#c98a2b';
const AZUL = '#3a86b8';
const VERDE = '#4b9566';
const VIOLETA = '#8a63ad';
const ROJO = '#bf5f69';
const GRIS = '#77809a';

const ASPECTO: Record<IdMedalla, [icono: string, color: string]> = {
  exito: [ICONO.estrella, DORADO],
  pelito: [ICONO.copa, DORADO],
  paseo: [ICONO.copa, DORADO],
  tumbos: [ICONO.copa, DORADO],
  copa: [ICONO.copa, DORADO],
  empate: [ICONO_PODER.swap, DORADO],
  uno: [ICONO.bandera, DORADO],
  gracia: [ICONO.tirar, VERDE],
  talones: [ICONO.sube, AZUL],
  remonta: [ICONO.sube, VERDE],
  volando: [ICONO_PODER.wind, AZUL],
  reloj: [ICONO.reloj, AZUL],
  maldito: [ICONO_PODER.negro, VIOLETA],
  vacio: [ICONO.cae, ROJO],
  mago: [ICONO_PODER.steal, VIOLETA],
  cajas: [ICONO.poder, VIOLETA],
  flipper: [ICONO_PODER.bumper, ROJO],
  iman: [ICONO_PODER.magnet, ROJO],
  bestia: [ICONO_PODER.super, ROJO],
  seda: [ICONO_PODER.fun, VERDE],
  canguro: [ICONO_PODER.chip, VERDE],
  pasaporte: [ICONO_PODER.teleport, VIOLETA],
  calma: [ICONO.reloj, GRIS],
  pulmon: [ICONO.solo, VERDE],
  firme: [ICONO_PODER.steady, VERDE],
  parejo: [ICONO.centro, AZUL],
  cierre: [ICONO.bandera, VERDE],
  entrada: [ICONO.turnos, AZUL],
  plata: [ICONO.copa, GRIS],
  bronce: [ICONO.copa, '#a9714c'],
  deporte: [ICONO.estrella, AZUL]
};

/** La medalla de un jugador, en un solo renglón: ícono, nombre y por qué se la ganó */
export function cintaDeMedalla({ id, nombre, porque }: Medalla): string {
  const [icono, color] = ASPECTO[id];
  return `<div class="medalla" style="--c:${color}">
    <span class="ch">${icono}</span><b>${nombre}</b><small>${txt(porque)}</small>
  </div>`;
}
