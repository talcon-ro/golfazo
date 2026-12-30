/* Caerse no suma golpes: cuenta el tiro y nada más, y la pelota vuelve a donde estaba */

import { FISICA } from '../../src/configuracion/fisica';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { rodarHastaElFinal } from '../comun/pelotas';
import { hubo, partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Tira desde la salida para cualquier lado hasta que un tiro se caiga. null: ninguno se cayó */
function tirarHastaCaerse(iCancha: number, iHoyo: number): string[] | null {
  const { partida, avisos } = partidaNueva(1, { iCancha, iHoyo });
  const [j] = partida.jugadores;
  const salida = { ...j.bola.p };
  for (let intento = 0; intento < 40; intento++) {
    partida.iniciarHoyo(0, iHoyo);
    partida.empezar();
    avisos.length = 0;
    partida.disparar(j, Math.random() * 6.283, 0.5 + Math.random() * 0.5);
    const termino = () => hubo(avisos, 'vuelve') || hubo(avisos, 'quieta') || hubo(avisos, 'embocada');
    for (let t = 0; t < 30 && !termino(); t += FISICA.PASO) {
      partida.paso();
    }

    if (hubo(avisos, 'vuelve')) {
      const problemas: string[] = [];
      if (j.golpes !== 1) {
        problemas.push(`quedó en ${j.golpes}`);
      }

      if (Math.hypot(j.bola.p.x - salida.x, j.bola.p.z - salida.z) > 0.5) {
        problemas.push('volvió a otro lado');
      }

      return problemas;
    }
  }

  return null;
}

function volverDelVacio() {
  const problemas: string[] = [];
  let hoyosConCaida = 0;
  for (const { iCancha, iHoyo, nombre, mundo } of HOYOS) {
    const abierto = mundo.costados.some(costado => !costado.pared);
    const resultado = abierto ? tirarHastaCaerse(iCancha, iHoyo) : null;
    if (resultado) {
      hoyosConCaida++;
      problemas.push(...resultado.map(q => `${nombre}: ${q}`));
    }
  }

  sinProblemas(
    problemas,
    `caídas: en ${hoyosConCaida} hoyos la pelota se fue al vacío, volvió a donde estaba y quedó con 1 golpe, el del tiro`,
    hoyosConCaida > 12
  );
}

/** Embocar vale aunque la pelota venga rebotando hace rato */
function embocarTarde() {
  const { mundo } = HOYOS[0];
  const [copa] = mundo.hoyos;
  const SEGUNDOS = [1, 15, 17, 31, 33, 47];
  const embocan = SEGUNDOS.filter(t => {
    const bola = nuevaBola({ x: copa.x, y: copa.y, z: copa.z + 0.9 });
    golpear(bola, 0, -1, 0.25, {});
    bola.t = t;
    return rodarHastaElFinal(mundo, bola, nuevoEntorno(0), { segundos: 10 }).estado === 'hoyo';
  }).length;
  comprobar(
    embocan === SEGUNDOS.length,
    `caídas: la copa cuenta a cualquier altura del tiro (${embocan} de ${SEGUNDOS.length} tiros de 1 a 47 s)`
  );
}

volverDelVacio();
embocarTarde();
