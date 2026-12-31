/* Qué hace cada mensaje que llega de otro equipo.
   En cada mensaje, k dice cuál es; las demás letras no se cambian, para que se entiendan versiones distintas
   del juego:
     av  un aviso de las reglas      pos  dónde están las pelotas    voto  alguien votó
     gente  quiénes están            partida  empieza una partida    hoyo  empieza otro hoyo
     fin  la ceremonia               votar, votos, gana  la votación sala  volver a la sala de espera */

import { aviso } from '../../interfaz/avisos';
import { pantalla } from '../../interfaz/ventanas';
import { leer } from '../../mapas/archivo';
import { VERSION, type Mapa } from '../../mapas/tipos';
import { cuentasDeFoto, type Cuentas } from '../../partida/cuentas';
import { recibirAviso } from '../../partida/enRed';
import type { AvisoRed, CanchaElegida, Config, Foto, Jugador } from '../../partida/tipos';
import type { Mensaje, Persona, Sala } from '../../red/sala';
import { comenzar } from '../comenzar';
import { cancelarLoProgramado } from '../espera';
import { juego, soloMira } from '../estado';
import { ceremonia } from '../pantallas/ceremonia';
import { recibirGanadora, recibirVoto, recibirVotos, votar } from '../pantallas/votar';
import { eleccion } from './empezar';
import { ponerPosiciones } from './posiciones';
import { salaDeEspera } from './salaDeEspera';

export function atenderMensaje(mensaje: Mensaje, de: string) {
  const sala = juego.sala!;
  if (sala.anfitrion) {
    atenderComoAnfitrion(sala, mensaje, de);
  } else if (Object.hasOwn(DEL_ANFITRION, mensaje.k)) {
    DEL_ANFITRION[mensaje.k](mensaje, sala);
  }
}

/** Cada uno manda solo lo suyo, y el anfitrión lo reparte a los demás */
function atenderComoAnfitrion(sala: Sala, mensaje: Mensaje, de: string) {
  const { partida, jugandoEnSala } = juego;
  const esSuyo = (jugador: number) => partida.jugadores[jugador]?.red === de;
  if (mensaje.k === 'av' && jugandoEnSala) {
    const recibido = mensaje.r as AvisoRed;
    if (esSuyo(recibido.j)) {
      sala.enviar(mensaje, de);
      recibirAviso(partida, recibido);
    }
  } else if (mensaje.k === 'pos' && jugandoEnSala) {
    const suyas = (mensaje.l as number[][]).filter(([jugador]) => esSuyo(jugador));
    sala.enviar({ k: 'pos', l: suyas }, de);
    ponerPosiciones(suyas);
  } else if (mensaje.k === 'voto') {
    recibirVoto(de, Number(mensaje.o) | 0);
  }
}

/** Lo que hace un invitado con cada mensaje del anfitrión */
const DEL_ANFITRION: Record<string, (mensaje: Mensaje, sala: Sala) => void> = {
  gente: recibirGente,
  partida: recibirPartida,
  hoyo: recibirHoyo,
  av: ({ r }) => {
    if (juego.jugandoEnSala) {
      recibirAviso(juego.partida, r as AvisoRed);
    }
  },
  pos: ({ l }) => ponerPosiciones(l as number[][]),
  fin: ({ cu }) => {
    tomarCuentas(cu as Cuentas[] | undefined);
    ceremonia();
  },
  votar: ({ ops }) => {
    ceremonia();
    votar({ ops: ops as number[] });
  },
  votos: ({ v }) => recibirVotos(v as [string, number][]),
  gana: ({ o }) => recibirGanadora(Number(o)),
  sala: salaDeEspera
};

/** g: quiénes están. s: lo que eligió el anfitrión. j: ya están jugando */
function recibirGente({ g, s, j }: Mensaje, sala: Sala) {
  sala.gente = g as Persona[];
  Object.assign(eleccion, s);
  if (!j && !juego.jugandoEnSala) {
    salaDeEspera();
  }
}

/** m: el modo. c: las canchas. j: los jugadores. f: la foto, si ya había empezado */
function recibirPartida({ m, c, j, f }: Mensaje, sala: Sala) {
  const jugadores = j as { nombre: string; color: number; red: string }[];
  const config: Config = {
    modo: m as Config['modo'],
    canchas: (c as CanchaElegida[]).map(cancha =>
      cancha.m ? { ...cancha, m: revisarMapa(cancha.m) } : cancha
    ),
    turnos: false,
    jugadores: jugadores.map(({ nombre, color, red }) => ({
      nombre,
      color,
      tipo: red === sala.yo ? 'humano' : 'remoto',
      red
    }))
  };
  juego.jugandoEnSala = true;
  comenzar(config, f as Foto | undefined);
  if (f) {
    juego.partida.empezar();
    juego.escena.cam.saltarIntro();
  }

  if (soloMira()) {
    aviso('Estás mirando: entrás en la próxima ronda');
  }
}
/** Un mapa que llega por la red se revisa igual que un archivo */
const revisarMapa = (mapa: unknown): Mapa => leer({ golfazo: VERSION, mapa });

/** Las cuentas del anfitrión: con las mismas, a todos les salen las mismas medallas */
function tomarCuentas(cuentas: Cuentas[] = []) {
  cuentas.forEach((suyas, i) => {
    juego.partida.jugadores[i].cuentas = suyas;
  });
}

/** f: la foto de la partida, para empezar todos con las mismas tarjetas */
function recibirHoyo({ f }: Mensaje) {
  const { partida } = juego;
  const foto = f as Foto;
  cancelarLoProgramado();
  pantalla(null);
  partida.pares = [...foto.pares];
  partida.hoyosPasados = foto.nHoyo;
  foto.j.forEach((guardado, i) => {
    Object.assign(partida.jugadores[i], {
      tarjeta: [...guardado.t],
      cuentas: cuentasDeFoto(guardado),
      poderes: [...guardado.po]
    } satisfies Partial<Jugador>);
  });
  partida.iniciarHoyo(foto.iC, foto.iH);
}
