/* Un bumper encima de una pelota quieta la corre, sin golpes de más y sin trabarla */

import { MEDIDAS } from '../../src/configuracion/medidas';
import type { IdPoder } from '../../src/configuracion/poderes';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar } from '../../src/fisica/lugares';
import { apuntarLugar } from '../../src/partida/lugares';
import type { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import type { Jugador } from '../../src/partida/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { apoyoEn, puntoAlAzar } from '../comun/lugares';
import { correr, hubo, partidaNueva } from '../comun/partida';
import '../comun/azar';

const problemas: string[] = [];
let puestos = 0;
let corridas = 0;
let rotos = 0;

/** Deja a la rival quieta en un lugar donde entraría un bumper. Devuelve si encontró dónde */
function dejarQuieta(partida: Partida, rival: Jugador): boolean {
  const { mundo } = partida;
  const apuntado = apuntarLugar(partida, rival, 'bumper', { ...puntoAlAzar(mundo), y: 0 });
  if (apuntado.motivo) {
    return false;
  }

  rival.salio = true;
  const angulo = Math.random() * 6.3;
  const distancia = Math.random() * 0.5;
  const apoyo = apoyoEn(
    mundo,
    apuntado.lugar.x + Math.cos(angulo) * distancia,
    apuntado.lugar.z + Math.sin(angulo) * distancia
  );
  const bola = nuevaBola(apoyo, rival.i);
  if (Number.isNaN(apoyo.y) || acomodar(mundo, bola)) {
    return false;
  }

  rival.bola = bola;
  return true;
}

/** Pone un bumper arriba de una pelota quieta y revisa cómo terminan todas. Devuelve si se pudo hacer la prueba */
function ponerEncima(iCancha: number, iHoyo: number, caso: number, nombre: string): boolean {
  // en los dos primeros casos la pelota está en la salida, con otras tres
  const enLaSalida = caso < 2;
  const { partida, avisos } = partidaNueva(enLaSalida ? 4 : 2, { iCancha, iHoyo });
  const [yo, rival] = partida.jugadores;
  for (const jugador of partida.jugadores) {
    jugador.reloj = 1e6;
  }

  if (!enLaSalida && !dejarQuieta(partida, rival)) {
    return false;
  }

  const id: IdPoder = caso % 2 ? 'negro' : 'bumper';
  const apuntado = apuntarLugar(partida, yo, id, { ...rival.bola.p });
  if (apuntado.motivo) {
    return false;
  }

  puestos++;
  yo.poderes = [id];
  if (!usarPoder(partida, yo, 0, { p: apuntado.lugar })) {
    problemas.push(`${nombre} no se pudo`);
    return true;
  }

  correr(partida, 0.1);
  corridas += Number(avisos.some(aviso => aviso.a === 'empuje' && aviso.por === 'bumper'));
  rotos += Number(hubo(avisos, 'rompe'));
  correr(partida, 25);
  // un aspa la puede estar corriendo justo ahora: se espera a que terminen
  for (
    let i = 0;
    i < 25 && partida.jugadores.some(jugador => jugador.fase === 'rueda' || jugador.fase === 'cae');
    i++
  ) {
    correr(partida, 1);
  }

  for (const jugador of partida.jugadores) {
    const problema = comoQuedo(partida, jugador);
    if (problema) {
      problemas.push(`${nombre} ${problema}`);
    }
  }

  return true;
}
function comoQuedo({ entorno }: Partida, { fase, golpes, embocada, bola }: Jugador): string | null {
  if (fase !== 'apunta' && fase !== 'listo') {
    return `sigue ${fase}`;
  }

  if (golpes > 0 && !embocada) {
    return `sumó ${golpes}`;
  }

  const metida = entorno.puestos.some(
    ({ p }) =>
      Math.hypot(p.x - bola.p.x, p.z - bola.p.z) < MEDIDAS.RADIO_BUMPER + bola.r - 0.05 &&
      Math.abs(p.y - bola.p.y + bola.r) < 0.3
  );
  return fase === 'apunta' && metida ? 'quedó adentro' : null;
}

for (const { iCancha, iHoyo, nombre } of HOYOS) {
  for (let caso = 0; caso < 6; caso++) {
    let hecho = false;
    // si ahí no se podía, se busca otro lugar
    while (!hecho) {
      hecho = ponerEncima(iCancha, iHoyo, caso, nombre);
    }
  }
}

sinProblemas(
  problemas,
  `encima: ${puestos} bumpers sobre pelotas quietas, ${corridas} las corrieron y ${rotos} se rompieron por falta de lugar`
);
