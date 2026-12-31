/* Los poderes que se ponen en la cancha, de punta a punta: se activa el poder, se lleva el mouse o el dedo a un lugar, se
   suelta, y el poder queda ahí. Es el mismo código que corre en el navegador: acá solo se inventan el lienzo y la cámara */

import '../comun/pagina';
import type { V3 } from '../../src/comun/tipos';
import type { IdPoder } from '../../src/configuracion/poderes';
import { escucharPunteros } from '../../src/juego/entrada/punteros';
import { juego } from '../../src/juego/estado';
import { moverPrevia } from '../../src/juego/colocar/colocar';
import { tocarPoder } from '../../src/juego/colocar/tocarPoder';
import { motivoNoLugar } from '../../src/partida/lugares';
import type { Partida } from '../../src/partida/partida';
import { CANCHAS } from '../../src/canchas/indice';
import { sinProblemas } from '../comun/comprobar';
import { lugarAlAzar } from '../comun/lugares';
import { partidaNueva } from '../comun/partida';
import '../comun/azar';

const PODERES: IdPoder[] = ['teleport', 'bumper', 'tornado', 'negro', 'wind'];
const DEDOS = ['mouse', 'touch'];

/* ---- el lienzo y la cámara de mentira ---- */
const lienzo = Object.assign(new EventTarget(), { setPointerCapture: () => {} });
/** En esta pantalla inventada, cada píxel es un milímetro de cancha vista desde arriba */
const alPiso = (x: number, z: number, y: number): V3 => ({ x: x / 1000, y, z: z / 1000 });
const camara = { modo: 1, pitch: 0.5, dist: 8, yaw: 0, enIntro: false, cambiar: () => {} };
Object.assign(juego, {
  demo: false,
  lienzo,
  escena: { cam: camara, alPiso, previa: { mostrar: () => {}, ocultar: () => {} } }
});
escucharPunteros();

function mandar(clase: string, { x, z }: V3, pointerType: string) {
  const evento = new Event('pointer' + clase);
  lienzo.dispatchEvent(
    Object.assign(evento, { pointerId: 1, pointerType, button: 0, clientX: x * 1000, clientY: z * 1000 })
  );
  moverPrevia(); // en el juego, una vez por cuadro
}

/** Un lugar del hoyo donde ese poder se puede poner */
const dondeEntra = (partida: Partida, id: IdPoder) =>
  lugarAlAzar(
    partida.mundo,
    ({ x, z }) => id === 'wind' || !motivoNoLugar(partida, partida.jugadores[0], id, x, z)
  );

/** Pone el poder como lo haría una persona. Devuelve qué salió mal, si algo salió mal */
function ponerlo(iCancha: number, iHoyo: number, id: IdPoder, dedo: string): string | null {
  const { partida, avisos } = partidaNueva(1, { iCancha, iHoyo });
  const [jugador] = partida.jugadores;
  juego.partida = partida;
  jugador.poderes = [id];
  const lugar = dondeEntra(partida, id);
  tocarPoder(0);
  if (dedo === 'mouse') {
    mandar('move', lugar, dedo);
  }

  mandar('down', lugar, dedo);
  if (id === 'wind') {
    // el viento además se arrastra hacia donde va a soplar
    mandar('move', { ...lugar, x: lugar.x + 2 }, dedo);
    mandar('up', { ...lugar, x: lugar.x + 2 }, dedo);
  } else {
    mandar('up', lugar, dedo);
  }

  const usado = avisos.find(aviso => aviso.a === 'poder');
  if (!usado?.p) {
    return 'no se usó';
  }

  const corrido = Math.hypot(usado.p.x - lugar.x, usado.p.z - lugar.z);
  // Teleport adentro de la copa va justo al centro
  return corrido > (id === 'teleport' ? 0.5 : 0.01)
    ? `quedó a ${corrido.toFixed(2)} m de donde se tocó`
    : null;
}

const problemas: string[] = [];
let puestos = 0;
CANCHAS.forEach(({ id: cancha, hoyos }, iCancha) => {
  hoyos.forEach((_, iHoyo) => {
    for (const id of PODERES) {
      for (const dedo of DEDOS) {
        const mal = ponerlo(iCancha, iHoyo, id, dedo);
        puestos++;
        if (mal) {
          problemas.push(`${id} con ${dedo} en ${cancha} ${iHoyo + 1}: ${mal}`);
        }
      }
    }
  });
});

sinProblemas(
  problemas,
  `poner un poder en la cancha: ${puestos} veces, con mouse y con el dedo, en todos los hoyos`
);
