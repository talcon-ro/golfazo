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
import { juego, soltarMira, type ModoAparte } from './estado';

/** Empieza una partida. foto: en línea, por dónde va la que ya empezó. desde: con qué hoyo arranca */
export function comenzar(config: Config, foto?: Foto, desde = 0) {
  if (!config.demo) {
    juego.anterior = config;
  }

  empezarCon(new Partida(config, atender, pedirPlan), { foto, desde });
}
interface AlEmpezar {
  foto?: Foto;
  desde?: number;
  /** no es golf: es un modo aparte, con sus reglas y su HUD */
  aparte?: ModoAparte;
}
/** Pone en pantalla una partida ya creada, en lugar de la que hubiera */
export function empezarCon(partida: Partida, { foto, desde = 0, aparte }: AlEmpezar) {
  const { escena, hud, alrededor, sala } = juego;
  const demo = !!partida.config.demo;
  cancelarLoProgramado();
  soltarMira();
  terminarColocar();
  juego.aparte?.irse();
  juego.aparte = aparte ?? null;
  partida.anfitrion = !!sala?.anfitrion;
  juego.partida = partida;
  juego.demo = demo;
  if (!demo) {
    pantalla(null);
    cerrarModal();
    hud.ver(!aparte);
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
