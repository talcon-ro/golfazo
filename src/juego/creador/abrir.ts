/* Abre y cierra el creador de mapas */

import type * as Creador from '../../editor/entrada';
import { pruebaSana } from '../../editor/hojas/poderes/prueba';
import type { Casa } from '../../editor/tipos';
import { aviso } from '../../interfaz/avisos';
import { cerrarModal, pantalla } from '../../interfaz/ventanas';
import { hayMapas } from '../../mapas/guardado';
import type { Mapa } from '../../mapas/tipos';
import { juego } from '../estado';
import { jugarDeFondo } from '../fondo';
import { ir } from '../ir';
import { preparar } from '../pantallas/preparar';
import { preferencias } from '../preferencias';
import { actualizarYAbrirCreador, hayOtraVersion } from './actualizar';
import { elegirPrueba, probar } from './probar';

let descarga: Promise<typeof Creador> | null = null;

/** Muestra los mapas guardados, para seguir uno o empezar otro */
export function abrirCreador() {
  descarga ??= import('../../editor/entrada');
  const demora = setTimeout(() => aviso('Cargando el creador…'), 500);
  descarga
    .then(creador => {
      clearTimeout(demora);
      mostrarBiblioteca(creador);
    })
    .catch(async e => {
      clearTimeout(demora);
      descarga = null;
      console.warn(e);
      if (await hayOtraVersion()) {
        aviso('Hay una versión nueva de Golfazo. Actualizando…');
        actualizarYAbrirCreador();
      } else {
        aviso('No se pudo cargar el creador. Revisá tu conexión y probá de nuevo.');
      }
    });
}
function mostrarBiblioteca({ Editor, panelBiblioteca }: typeof Creador) {
  const editar = (mapa: Mapa) => {
    cerrarModal();
    pantalla(null);
    juego.hud.ver(false);
    juego.escena.serio();
    cerrarEditor();
    juego.editor = new Editor(CASA, mapa);
  };

  const jugar = (mapa: Mapa) => {
    cerrarModal();
    preparar('bots', mapa);
  };

  const volver = () => {
    cerrarEditor();
    ir.alInicio();
  };

  pantalla(panelBiblioteca({ editar, jugar, volver }, !hayMapas()), true);
}
function cerrarEditor() {
  juego.editor?.borrar();
  juego.editor = null;
}

/** Lo que el creador le pide al juego */
const CASA: Casa = {
  get escena() {
    return juego.escena;
  },
  bots: () => pruebaSana(preferencias.prueba).bots,
  opciones: listo => elegirPrueba(false, juego.editor!.iHoyo, listo),
  probar,
  jugar: mapa => {
    cerrarEditor();
    jugarDeFondo();
    preparar('bots', mapa);
  },
  salir: () => {
    cerrarEditor();
    jugarDeFondo();
    ir.alInicio();
  }
};
