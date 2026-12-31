/* Qué se ve y qué se escucha con cada cosa que pasa en Último Hoyo */

import type { V3 } from '../../comun/tipos';
import { OBJETOS } from '../../configuracion/objetos';
import { PERSONAJES } from '../../configuracion/personajes';
import type { ArenaEnEscena } from '../../escena/ultimoHoyo/arena';
import { anuncio, aviso } from '../../interfaz/avisos';
import type { CartelesDelUltimo } from '../../interfaz/ultimoHoyo/carteles';
import { DIBUJO } from '../../interfaz/ultimoHoyo/dibujos';
import type { Sonido } from '../../sonido/efectos';
import { sonar } from '../../sonido/sonar';
import type { Luchador, Suceso } from '../../ultimoHoyo/tipos';
import { colorVivo } from '../avisos/comun';
import { colorEnCarteles, juego } from '../estado';
import { seOye } from '../oido';
import { olvidarCamino } from '../pelotas';
import type { ModoUltimoHoyo } from './modo';

interface Donde {
  modo: ModoUltimoHoyo;
  arena: ArenaEnEscena;
  carteles: CartelesDelUltimo;
}
type De<Q extends Suceso['q']> = Extract<Suceso, { q: Q }>;
type Muestra<Q extends Suceso['q']> = (donde: Donde, luchador: Luchador, suceso: De<Q>) => void;

const MOSTRAR: { [Q in Suceso['q']]: Muestra<Q> } = {
  tanda: () => {},
  revienta({ carteles, modo }, luchador, { p, monedas, grande }) {
    estallar(p, luchador, grande ? 16 : 10);
    suena(grande ? 'rompe' : 'bloque', p, luchador, 0.6);
    if (monedas && luchador === modo.yo) {
      carteles.flotar({ ...p, y: p.y + 0.4 }, `+${monedas}${DIBUJO.moneda}`);
    }
  },
  choque({ modo }, luchador, { p, fuerza, duele, contra }) {
    suena('empuje', p, luchador, Math.min(1, fuerza / 9));
    if (duele) {
      estallar(p, luchador, 14);
      juego.escena.corazones.emitir(3, {
        p,
        colores: ['#e8504f'],
        velocidad: 1,
        sube: 2.4,
        vida: 0.8,
        tamano: 0.2
      });
      if (contra === modo.yo.jugador || luchador === modo.yo) {
        juego.escena.cam.golpe(0.25);
      }
    }
  },
  sinCorazones({ modo }, luchador, { p, por }) {
    estallar(p, luchador, 40);
    suena('malo', p, luchador, 0.9);
    olvidarCamino(luchador.jugador.i);
    if (luchador === modo.yo) {
      juego.arrastre = juego.tecla = null;
      anuncio('Te quedaste sin corazones', 'Volvés a tu base');
    } else if (por === modo.yo.jugador) {
      anuncio(`Sacaste a ${luchador.jugador.nombre}`, 'Es el momento de atacar su hoyo');
    }
  },
  vuelveABase({ modo }, luchador) {
    olvidarCamino(luchador.jugador.i);
    estallar(luchador.jugador.bola.p, luchador, 18);
    if (luchador === modo.yo) {
      juego.arrastre = juego.tecla = null;
      modo.mirarAlRival();
    }
  },
  cura({ modo }, luchador) {
    if (luchador === modo.yo) {
      const { p } = luchador.jugador.bola;
      juego.escena.corazones.emitir(1, {
        p,
        colores: ['#6fcf8c'],
        velocidad: 0.3,
        sube: 2,
        vida: 0.9,
        tamano: 0.22
      });
      sonar('voto', 0.5);
    }
  },
  dispara({ arena, modo }, luchador, { hacia, aJugador }) {
    arena.guardianDe(luchador).disparar(hacia);
    suena('bumper', hacia, luchador, 0.35);
    estallar(hacia, luchador, 8);
    if (aJugador === modo.yo.jugador) {
      juego.escena.cam.golpe(0.25);
      navigator.vibrate?.(30);
    }
  },
  guardianHerido({ arena }, luchador, { p }) {
    arena.guardianDe(luchador).golpear();
    suena('aspa', p, luchador, 0.4);
    estallar({ ...p, y: p.y + 0.3 }, luchador, 6);
  },
  guardianCae({ modo }, luchador) {
    const { guardian } = luchador.base;
    estallar({ ...guardian, y: guardian.y + 0.8 }, luchador, 60);
    juego.escena.cam.golpe(0.4);
    sonar('torre', 0.8);
    if (luchador === modo.yo) {
      anuncio('Cayó tu guardián', 'Tu hoyo quedó abierto: defendelo', '#f0a09a');
    } else {
      anuncio('¡Cayó el guardián!', 'Embocá por el hueco del escudo', '#ffc83d');
    }
  },
  guardianVuelve({ modo }, luchador) {
    suena('poder', luchador.base.guardian, luchador, 0.7);
    aviso(
      luchador === modo.yo ? 'Tu guardián se levantó' : 'Se levantó el guardián rival: el hoyo está cerrado'
    );
  },
  habilidad({ modo }, luchador, { id, de }) {
    const { p } = luchador.jugador.bola;
    suena('poder', p, luchador, 0.8);
    estallar(de, luchador, 20);
    if (id === 'destello') {
      olvidarCamino(luchador.jugador.i);
      estallar(p, luchador, 26);
    }

    if (luchador !== modo.yo) {
      const { habilidades } = PERSONAJES[luchador.personaje.id];
      aviso(`${luchador.jugador.nombre} usó ${habilidades.find(habilidad => habilidad.id === id)!.nombre}`);
    }
  },
  compra({ modo }, luchador, { id }) {
    if (luchador === modo.yo) {
      sonar('uno', 0.5);
      aviso(`Compraste ${OBJETOS[id].nombre}`);
    }
  },
  salvado({ modo }, luchador) {
    sonar('traba');
    const { hoyo } = luchador.base;
    estallar(hoyo, luchador, 40);
    anuncio(
      luchador === modo.yo ? 'La tapa salvó tu hoyo' : 'Tenía una tapa de repuesto',
      luchador === modo.yo ? 'La próxima ya no hay' : 'Una vez más y ganás'
    );
  },
  eliminado(_, luchador, { por }) {
    const { escena, hoyo } = juego;
    const copa = luchador.base.hoyo;
    escena.confeti(copa, 120);
    escena.animar('festejo', 4, 1, copa);
    sonar('hoyo');
    hoyo.fijo = { p: copa, t: 2.6 };
    if (por) {
      estallar(copa, luchador, 30);
    }
  },
  rectaFinal() {
    sonar('redoble', 0.6);
    anuncio('Recta final', 'Los escudos se van abriendo y los guardianes ya no vuelven', '#ffc83d');
  },
  sinDefensas() {
    sonar('redoble', 0.6);
    anuncio('¡Los hoyos te llevan!', 'Cayeron las defensas: gana quien llegue primero', '#ffc83d');
  }
};

export function mostrarSuceso(donde: Donde, luchador: Luchador, suceso: Suceso) {
  const mostrar = MOSTRAR[suceso.q] as Muestra<Suceso['q']>;
  mostrar(donde, luchador, suceso as never);
}

/** Chispas del color de quien lo hizo */
function estallar(p: V3, { jugador }: Luchador, cuantas: number) {
  juego.escena.chispas.emitir(cuantas, {
    p: { ...p, y: p.y + 0.15 },
    colores: ['#ffffff', colorVivo(jugador), colorEnCarteles(jugador)],
    velocidad: 1.8 + cuantas / 25,
    sube: 2.2,
    vida: 0.55,
    tamano: 0.1,
    luz: 1.4
  });
}
const suena = (cual: Sonido, p: V3, { jugador }: Luchador, fuerza: number) =>
  sonar(cual, fuerza * seOye(p, jugador));
