/* Prepara el juego al abrir la página */

import { Escena } from '../escena/escena';
import type { Calidad } from '../escena/imagen/imagen';
import { sonarBotones } from '../interfaz/botones';
import { $, el, todos } from '../interfaz/dom';
import { Hud } from '../interfaz/hud/hud';
import { pantalla, ventana } from '../interfaz/ventanas';
import { Menu } from '../menu/menu';
import { ajustarAudio } from '../sonido/mesa';
import { Alrededor } from './alrededor';
import { centrarCamara, centroDeLaCancha } from './camara';
import { terminarColocar } from './colocar/colocar';
import { elegirRival } from './colocar/rivales';
import { tocarPoder } from './colocar/tocarPoder';
import { mirarAlSiguiente } from './cuadro/foco';
import { juego } from './estado';
import { ajustes } from './pantallas/ajustes';
import { verPuntajes } from './pantallas/puntajes';
import { direccion, guardarPreferencias, preferencias } from './preferencias';

/** Crea lo que dura mientras la página esté abierta: la escena, el HUD y el menú */
export function abrirJuego() {
  juego.lienzo = $<HTMLCanvasElement>('#lienzo');
  juego.escena = abrirEscena(juego.lienzo);
  juego.escena.imagen.ponerCalidad((direccion.get('calidad') as Calidad) || preferencias.calidad);
  juego.escena.imagen.ponerSol(preferencias.sol);
  ajustarAudio(preferencias);
  sonarBotones();
  juego.hud = armarHud();
  juego.alrededor = new Alrededor(juego.escena);
  juego.escena.sorpresas.tapado = loQueTapaElHud;
  juego.menu = new Menu({
    escena: juego.escena,
    partida: () => juego.partida,
    pref: preferencias,
    guardar: guardarPreferencias,
    centro: centroDeLaCancha,
    portada: () => juego.menu.abierta
  });
}

function abrirEscena(lienzo: HTMLCanvasElement): Escena {
  try {
    return new Escena(lienzo);
  } catch (e) {
    const { n, cuerpo } = ventana('No se pudo iniciar el 3D', 520);
    cuerpo.append(
      el(
        '<p>Este navegador no tiene WebGL disponible. Probá con una versión actual de Chrome, Firefox, Edge o Safari, con la aceleración por hardware activada.</p>'
      )
    );
    pantalla(n, true);
    throw e;
  }
}

/** Qué hace cada botón de los que se ven mientras se juega */
function armarHud(): Hud {
  return new Hud({
    camara: () => juego.escena.cam.cambiar(),
    centrar: centrarCamara,
    ojo: () => juego.hud.alternarLimpia(),
    tabla: verPuntajes,
    ajustes: () => ajustes(),
    usar: tocarPoder,
    cancelar: terminarColocar,
    seguir: mirarAlSiguiente,
    apurar: () => {
      juego.hoyo.apurar = true;
    },
    jugadores: si => {
      juego.conRivales = si;
    },
    elegirRival: i => elegirRival(juego.partida.jugadores[i])
  });
}
/** Las sorpresas que cruzan el cielo buscan pasar por donde el HUD no las tape */
const loQueTapaElHud = () =>
  todos('#hud .barra, #hud .cu, #hud .ficha, #hud .ran, #hud .pista')
    .map(parte => parte.getBoundingClientRect())
    .filter(caja => caja.width);
