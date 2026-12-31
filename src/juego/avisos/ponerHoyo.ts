/* Carga un hoyo en la escena y lo presenta con la cámara */

import type { DatosCancha } from '../../canchas/tipos';
import type { V3 } from '../../comun/tipos';
import { DEPORTES } from '../../escena/pelotas/deportes';
import { anuncio, aviso } from '../../interfaz/avisos';
import { tituloDeEpisodio } from '../../interfaz/episodio';
import { ponerTema } from '../../interfaz/tema';
import { claveDe, semillaDe, temaDe } from '../../mapas/cancha';
import { mundosDe } from '../../mapas/mundos';
import { temaMusical } from '../../sonido/musica/musica';
import { sonidosDeBahia } from '../../sonido/sonar';
import { centroDeLaCancha } from '../camara';
import { terminarColocar } from '../colocar/colocar';
import { especialDe } from '../../partida/especiales';
import { esDeAca, hoyoNuevo, juego } from '../estado';
import { probarMejoresGraficos } from '../graficos';
import { olvidarPelotas } from '../pelotas';
import { empezarSorpresasDelMapa } from '../sorpresasDelMapa';
import { pelotaDeporteDe } from '../sorteos';

/** Empieza un hoyo: arma la cancha, si no era la misma, y acomoda la cámara */
export function ponerHoyo() {
  const { partida, demo, hud, alrededor } = juego;
  const { cancha } = partida;
  const torneo = partida.config.modo === 'torneo';
  const elegida = partida.config.canchas[partida.iCancha];
  probarMejoresGraficos();
  const tema = temaDe(cancha);
  ponerTema(tema, !demo);
  const corrido = cargarEscena(cancha);
  empezarSorpresasDelMapa(cancha.clima);
  if (!demo) {
    alrededor.empezarHoyo({
      semilla: elegida.hora ?? 0,
      hoyo: partida.iHoyo,
      seguido: !torneo,
      clima: cancha.clima
    });
  }

  temaMusical(cancha.clima?.musica ?? elegida.i, partida.iTarjeta);
  sonidosDeBahia(!demo && !!tema.aero);

  olvidarPelotas();
  hud.soltar();
  terminarColocar();
  juego.hoyo = hoyoNuevo();
  if (demo) {
    mostrarDeFondo(corrido);
  } else {
    presentar(corrido);
  }
}
/** Devuelve cuánto se corrió el mundo si la cancha ya estaba armada */
function cargarEscena(cancha: DatosCancha): V3 | undefined {
  const { partida, demo, escena } = juego;
  const elegida = partida.config.canchas[partida.iCancha];
  const numero = partida.config.modo === 'torneo' ? partida.iTarjeta + 1 : undefined;
  const corrido = escena.cargar({
    mundos: mundosDe(elegida),
    hoyo: partida.iHoyo,
    cancha,
    clave: `${claveDe(elegida)}/${elegida.espejo}/${elegida.caj}/${demo}/${numero ?? ''}`,
    semilla: semillaDe(elegida),
    numero
  });
  // en el menú de una pantalla ancha, los botones tapan la izquierda: la cancha se corre a la derecha
  escena.cam.correr(demo && innerWidth > 820 ? 0.2 : 0);
  return corrido;
}

function mostrarDeFondo(corrido: V3 | undefined) {
  const { partida, escena, menu } = juego;
  partida.empezar();
  if (corrido) {
    escena.cam.mudar(partida.mundo, corrido);
    menu.mudar(corrido);
  } else {
    escena.cam.nuevoHoyo(partida.mundo, centroDeLaCancha(), false);
    menu.nueva();
  }
}

/** La cámara recorre el hoyo mientras se anuncia cuál es */
function presentar(corrido: V3 | undefined) {
  const { partida, escena } = juego;
  const { mundo, datos, cancha, iTarjeta: iT, hoyos, config: cfg } = partida;
  escena.cam.nuevoHoyo(mundo, mundo.salida, true, corrido);
  const lugar = `${iT + 1} de ${hoyos.length}`;
  const especial = especialDe(cfg.canchas[partida.iCancha], partida.iHoyo).nombre;
  const detalles = [cfg.modo === 'torneo' && cancha.nombre, `Par ${mundo.par}`, especial].filter(Boolean);
  if (escena.tema.anime) {
    tituloDeEpisodio(`Episodio ${lugar}`, datos.nombre, detalles.join(' · '));
  } else {
    anuncio(datos.nombre, [`Hoyo ${lugar}`, ...detalles].join(' · '));
  }

  avisarPelotasDeDeporte();
}
function avisarPelotasDeDeporte() {
  const personas = juego.partida.jugadores.filter(esDeAca);
  const conOtra = personas.flatMap(jugador => {
    const cual = pelotaDeporteDe(jugador.i);
    return cual === undefined ? [] : [{ j: jugador, deporte: DEPORTES[cual].nombre }];
  });
  if (!conOtra.length) {
    return;
  }

  if (personas.length === 1) {
    aviso(`En este hoyo te tocó una pelota de ${conOtra[0].deporte}`);
    return;
  }

  const quienes = conOtra.map(({ j: jugador, deporte }) => `${jugador.nombre} juega con una de ${deporte}`);
  aviso(`En este hoyo, ${quienes.join(' y ')}`);
}
