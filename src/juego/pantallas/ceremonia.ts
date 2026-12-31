/* Empieza la entrega de premios */

import type { V3 } from '../../comun/tipos';
import { gala } from '../../interfaz/podio';
import { cerrarModal, pantalla } from '../../interfaz/ventanas';
import { canchaDe } from '../../mapas/cancha';
import { posicionesFinales } from '../../partida/resultados';
import { sonar } from '../../sonido/sonar';
import { terminarColocar } from '../colocar/colocar';
import { cancelarLoProgramado } from '../espera';
import { esDeAca, juego, soltarMira } from '../estado';
import { pelotaDeporteDe } from '../sorteos';

const PAPELITOS = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#f2f3f8'];

/** "Bahía Burbuja" o "Torneo de 6 hoyos" */
export function nombreDeLaPartida(): string {
  const { config: cfg, hoyos } = juego.partida;
  return cfg.modo === 'casual' ? canchaDe(cfg.canchas[0]).nombre : `Torneo de ${hoyos.length} hoyos`;
}

/** La entrega de premios en 3D. Cuando termina, dibujarPodio (cuadro/podio.ts) abre la tabla del final */
export function ceremonia() {
  const { partida, escena, demo } = juego;
  if (demo || escena.podio) {
    return;
  }

  dejarDeJugar();
  const posiciones = posicionesFinales(partida);
  const carteles = gala(() => escena.podio?.saltar());
  /** el mejor puesto que ya salió. Con empates, el cartel se pone una sola vez */
  let ultimo = Infinity;
  const alCaer = (puesto: number, donde: V3) => {
    const empatados = posiciones.filter(x => x.puesto === puesto);
    sonar('pique', puesto > 3 ? 0.4 : 1);
    if (puesto > 3) {
      return;
    }

    if (puesto === 1) {
      sonar(empatados.some(x => esDeAca(x.jugador)) ? 'carga' : 'fin');
    } else {
      sonar('bloque');
    }

    if (puesto < ultimo) {
      ultimo = puesto;
      carteles.puesto(puesto, empatados);
    }

    tirarPapelitos(donde, puesto === 1);
  };

  const alPasar = (que: string) => {
    if (que === 'sale') {
      sonar('trampolin', 0.8);
    } else if (que === 'sube') {
      sonar('torre');
    } else if (que === 'salva') {
      sonar('salva');
    } else {
      sonar('redoble');
      if (ultimo > 1) {
        carteles.titulo('¿Quién ganó?', 'Y en el primer puesto…');
      }
    }
  };

  escena.abrirPodio(
    posiciones.map(({ jugador: { i, color }, puesto }) => ({ i, color, puesto, piel: pelotaDeporteDe(i) })),
    alCaer,
    alPasar
  );
  carteles.titulo('Entrega de premios', nombreDeLaPartida());
  pantalla(carteles.n);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    saltarCeremonia();
  }
}
function dejarDeJugar() {
  const { hud, sala, escena, hoyo, alrededor, partida } = juego;
  cancelarLoProgramado();
  soltarMira();
  terminarColocar();
  cerrarModal();
  hud.ver(false);
  if (sala?.anfitrion) {
    sala.enviar({ k: 'fin', cu: partida.jugadores.map(jugador => jugador.cuentas) });
  }

  escena.cam.picado = false;
  hoyo.fijo = null;
  juego.tablaFinal = false;
  alrededor.terminar();
  escena.serio();
}
/** Directo al final: el primer salto termina la entrega y el segundo, el festejo */
export function saltarCeremonia() {
  const { escena } = juego;
  escena.podio?.saltar();
  escena.podio?.saltar();
}
function tirarPapelitos(p: V3, esElPrimero: boolean) {
  juego.escena.chispas.emitir(esElPrimero ? 150 : 36, {
    p: { ...p, y: p.y + 0.4 },
    colores: PAPELITOS,
    velocidad: 3.4,
    sube: esElPrimero ? 9 : 5.5,
    vida: 2.4,
    gravedad: 6,
    tamano: 0.2,
    papel: true
  });
}
