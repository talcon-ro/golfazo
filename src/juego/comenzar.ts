/* Empieza una partida, sea de verdad o la que se ve de fondo en el menú */

import { pedirPlan } from '../bots/pedirPlan';
import { cerrarModal, pantalla } from '../interfaz/ventanas';
import { seguirDesdeFoto } from '../partida/enRed';
import { Partida } from '../partida/partida';
import type { Config, Foto } from '../partida/tipos';
import { atender } from './avisos/atender';
import { terminarColocar } from './colocar/colocar';
import { empezarNombres } from './cuadro/carteles';
import { cancelarLoProgramado } from './espera';
import { juego, soltarMira } from './estado';

/** Empieza una partida. foto: en línea, por dónde va la que ya empezó. desde: con qué hoyo arranca */
export function comenzar(config: Config, foto?: Foto, desde = 0) {
  const { escena, hud, alrededor, sala } = juego;
  const demo = !!config.demo;
  cancelarLoProgramado();
  soltarMira();
  terminarColocar();
  const partida = new Partida(config, atender, pedirPlan);
  partida.anfitrion = !!sala?.anfitrion;
  juego.partida = partida;
  juego.demo = demo;
  if (!demo) {
    juego.anterior = config;
    pantalla(null);
    cerrarModal();
    hud.ver(true);
  }

  alrededor.terminar();
  if (!demo) {
    escena.serio();
  }

  escena.imagen.enPartida(!demo);
  if (foto) {
    seguirDesdeFoto(partida, foto);
  } else {
    partida.iniciarHoyo(0, desde);
  }

  empezarNombres();
}
