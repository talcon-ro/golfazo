/* La pelota de cada jugador: rueda, frena, se cura en su base, vuelve cuando la sacan y emboca */

import { MEDIDAS } from '../configuracion/medidas';
import { PELEA, PREMIOS } from '../configuracion/ultimoHoyo';
import { cambiarRadio, empujar } from '../fisica/bola';
import { despegar } from '../fisica/lugares';
import { paso } from '../fisica/paso';
import { volverABase } from './corazones';
import { chocarGuardian } from './guardianes';
import { corazonesMaximos, enSuBase, radioDe } from './luchador';
import type { Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

/** Lo que le pasa en este paso a un jugador que sigue en juego */
export function pasoDelLuchador(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  const { jugador } = luchador;
  luchador.desdeElTiro += dt;
  luchador.protegido = Math.max(0, luchador.protegido - dt);
  if (jugador.fase === 'cae') {
    jugador.faltaVolver -= dt;
    if (jugador.faltaVolver <= 0) {
      volverABase(partida, luchador);
    }

    return;
  }

  ajustarRadio(partida, luchador);
  curar(partida, luchador, dt);
  if (jugador.fase === 'rueda') {
    rodar(partida, luchador);
  }
}

function ajustarRadio({ mundo }: UltimoHoyo, luchador: Luchador) {
  const { bola } = luchador.jugador;
  const radio = radioDe(luchador);
  if (radio === bola.r) {
    return;
  }

  const crece = radio > bola.r;
  cambiarRadio(bola, radio);
  if (crece) {
    despegar(mundo, bola);
  } else if (luchador.jugador.fase === 'apunta') {
    // si estaba apoyada en la boca de un hoyo, ahora se cae adentro
    empujarSuave(luchador);
  }
}
const empujarSuave = ({ jugador }: Luchador) => {
  empujar(jugador.bola, 0, 0, 0);
  jugador.fase = 'rueda';
  jugador.empujado = true;
};

/** Su base es como una fuente: quedarse ahí devuelve los corazones de a uno */
function curar(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  if (luchador.corazones >= corazonesMaximos(luchador) || !enSuBase(luchador)) {
    luchador.cura = PELEA.CURA;
    return;
  }

  luchador.cura -= dt;
  if (luchador.cura <= 0) {
    luchador.cura = PELEA.CURA;
    luchador.corazones++;
    partida.suceder(luchador, { q: 'cura' });
  }
}

function rodar(partida: UltimoHoyo, luchador: Luchador) {
  const { jugador } = luchador;
  const resultado = paso(partida.mundo, jugador.bola, partida.entorno, evento => {
    partida.avisar({ a: 'fisica', j: jugador, e: evento });
    if (evento.tipo === 'guardian') {
      chocarGuardian(partida, partida.luchadores[evento.de], luchador, evento.fuerza);
    }
  });
  if (resultado === 'hoyo') {
    embocar(partida, luchador);
  } else if (resultado === 'caida') {
    volverABase(partida, luchador);
  } else if (resultado === 'quieta') {
    frenar(partida, luchador);
  }
}
function frenar(partida: UltimoHoyo, luchador: Luchador) {
  const { jugador } = luchador;
  const { empujado } = jugador;
  jugador.fase = 'apunta';
  jugador.empujado = false;
  jugador.bola.mods = {};
  luchador.embiste = luchador.remata = false;
  partida.avisar({ a: 'quieta', j: jugador, bueno: false, empujado });
}

/* ---------- los hoyos ---------- */

function embocar(partida: UltimoHoyo, luchador: Luchador) {
  const { p } = luchador.jugador.bola;
  const duenio = partida.luchadores.find(
    ({ base: { hoyo } }) => Math.hypot(hoyo.x - p.x, hoyo.z - p.z) < MEDIDAS.RADIO_HOYO
  );
  // en el propio no pasa nada: sale otra vez por su base
  if (duenio && duenio !== luchador && !duenio.eliminado) {
    if (duenio.objetos.includes('tapa')) {
      salvar(partida, duenio, luchador);
    } else {
      eliminar(partida, duenio, luchador);
    }
  }

  if (partida.estado === 'juego') {
    volverABase(partida, luchador);
  }
}
function salvar(partida: UltimoHoyo, duenio: Luchador, por: Luchador) {
  duenio.objetos = duenio.objetos.filter(id => id !== 'tapa');
  duenio.cerradoHasta = partida.entorno.t + PELEA.TAPADO;
  partida.suceder(duenio, { q: 'salvado', de: por.jugador });
}
/** Le embocaron: queda afuera con todo lo suyo */
export function eliminar(partida: UltimoHoyo, luchador: Luchador, por: Luchador | null) {
  const { jugador } = luchador;
  luchador.puesto = partida.vivos.length;
  luchador.eliminado = true;
  jugador.fase = 'listo';
  jugador.salio = false;
  partida.bochitas = partida.bochitas.filter(({ de, contra }) => de !== jugador.i && contra !== jugador.i);
  if (por) {
    por.hizo.hoyos++;
    por.monedas += PREMIOS.ELIMINAR;
  }

  partida.suceder(luchador, { q: 'eliminado', por: por?.jugador ?? null });
  if (partida.vivos.length <= 1) {
    seTermino(partida);
  }
}

/** Queda uno solo, o se acabó el tiempo: ahí gana quien más hizo */
export function seTermino(partida: UltimoHoyo) {
  const quedan = [...partida.vivos].sort((a, b) => loQueHizo(b) - loQueHizo(a));
  quedan.forEach((luchador, i) => {
    luchador.puesto = i + 1;
  });
  partida.estado = 'finHoyo';
  partida.avisar({ a: 'finHoyo' });
}
/** Para desempatar: sobre todo cuánto lastimó a los guardianes, después a quién sacó y cuántas bochitas reventó */
const loQueHizo = ({ hizo: { guardian, rivales, bochitas } }: Luchador) =>
  guardian * 3 + rivales * 4 + bochitas * 0.5;
