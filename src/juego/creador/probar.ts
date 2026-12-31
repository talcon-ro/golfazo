/* Juega el mapa que se está armando */

import { barajar } from '../../comun/azar';
import { IDS, MAX_PODERES, PODERES, type IdPoder } from '../../configuracion/poderes';
import { ventanaMano } from '../../editor/hojas/poderes/mano';
import { opcionesPrueba, pruebaSana } from '../../editor/hojas/poderes/prueba';
import { cajasDelHoyo } from '../../editor/hoyos';
import { aviso } from '../../interfaz/avisos';
import { $ } from '../../interfaz/dom';
import { pantalla } from '../../interfaz/ventanas';
import type { Mapa } from '../../mapas/tipos';
import type { Ficha } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { terminarColocar } from '../colocar/colocar';
import { comenzar } from '../comenzar';
import { cancelarLoProgramado } from '../espera';
import { juego, soltarMira, yo } from '../estado';
import { jugarDeFondo } from '../fondo';
import { ir } from '../ir';
import { sumarBots } from '../pantallas/preparar';
import { guardarPreferencias, preferencias } from '../preferencias';
import { ponerBarra, sacarBarra } from './barra';

const COLOR_DEL_BOT = 5;

/** Juega el mapa que se está armando, desde un hoyo. bot: lo prueba un bot en lugar de una persona */
export function probar(mapa: Mapa, hoyo: number, bot: boolean) {
  cancelarLoProgramado();
  pantalla(null);
  const { nombre, color, prueba } = preferencias;
  const jugadores: Ficha[] = [];
  if (bot) {
    jugadores.push({ nombre: 'Bot', color: COLOR_DEL_BOT, tipo: 'bot' });
  } else {
    jugadores.push({ nombre: nombre || 'Vos', color, tipo: 'humano' });
    sumarBots(jugadores, pruebaSana(prueba).bots);
  }

  comenzar(
    {
      prueba: true,
      modo: 'casual',
      canchas: [{ i: 0, espejo: false, m: mapa }],
      turnos: false,
      jugadores
    },
    undefined,
    Math.min(hoyo, mapa.hoyos.length - 1)
  );
  ponerBarra({
    editar: volverAEditar,
    opciones: cambiarPrueba,
    poderes: yo() ? elegirPoderes : undefined
  });
}
/** Vuelve a sacar el mapa del creador: los poderes del hoyo se cambian ahí */
const probarDeNuevo = (hoyo: number) => probar(structuredClone(juego.editor!.mapa), hoyo, false);

/** Pregunta con cuántos bots se prueba y qué poderes salen en el hoyo. corriendo: ya se está probando */
export function elegirPrueba(corriendo: boolean, hoyo: number, listo: () => void) {
  const { editor } = juego;
  if (!editor) {
    return;
  }

  opcionesPrueba(
    pruebaSana(preferencias.prueba),
    { corriendo, cajas: cajasDelHoyo(editor, hoyo) },
    elegida => {
      preferencias.prueba = elegida;
      guardarPreferencias();
      listo();
    }
  );
}
/** Lo mismo durante la prueba: al aceptar, el hoyo empieza de nuevo */
export function cambiarPrueba() {
  const hoyo = juego.partida.iHoyo;
  elegirPrueba(true, hoyo, () => probarDeNuevo(hoyo));
}

/** Termina la prueba y vuelve al creador, en el hoyo que se estaba jugando */
export function volverAEditar() {
  const { partida, editor, hud } = juego;
  cancelarLoProgramado();
  terminarColocar();
  soltarMira();
  partida.config.prueba = false;
  sacarBarra();
  pantalla(null);
  hud.ver(false);
  hud.rotulos([]);
  $('#anuncio').replaceChildren();
  if (!editor) {
    jugarDeFondo();
    ir.alInicio();
    return;
  }

  editor.iHoyo = Math.min(partida.iHoyo, editor.mapa.hoyos.length - 1);
  editor.volver();
}

/* ---- poderes a pedido, sin buscar cubos ---- */

function elegirPoderes() {
  if (yo()) {
    terminarColocar();
    ventanaMano(() => yo()!.poderes, juego.partida.jugadores.length < 2, darODevolver);
  }
}
/** Lo da, o lo saca si ya lo tenía. Devuelve false si hubo que empezar de nuevo para sumar un rival */
function darODevolver(id: IdPoder): boolean {
  const jugador = yo()!;
  const { poderes } = jugador;
  const casillero = poderes.indexOf(id);
  if (casillero >= 0) {
    poderes.splice(casillero, 1);
    return true;
  }

  if (!PODERES[id].solo && juego.partida.jugadores.length < 2) {
    sumarRival(id, poderes);
    return false;
  }

  if (poderes.length >= MAX_PODERES) {
    poderes.shift();
  }

  poderes.push(id);
  sonar('poder', 0.6);
  if (id === 'steal') {
    darAlgoParaRobar();
  }

  return true;
}
function sumarRival(id: IdPoder, teniaPoderes: IdPoder[]) {
  preferencias.prueba = pruebaSana({ bots: 1 });
  guardarPreferencias();
  probarDeNuevo(juego.partida.iHoyo);
  yo()!.poderes = [...teniaPoderes];
  aviso(`${PODERES[id].nombre} necesita un rival: se sumó un bot`);
  darODevolver(id);
}
function darAlgoParaRobar() {
  const rivales = juego.partida.jugadores.filter(jugador => jugador !== yo());
  if (!rivales.some(jugador => jugador.poderes.length)) {
    const [regalo] = barajar(IDS.filter(q => q !== 'steal'));
    rivales[0].poderes.push(regalo);
  }
}
