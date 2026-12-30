/* Juega partidas enteras de punta a punta, solo con bots, y revisa que terminen bien */

import { planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import { claveDe, hoyoDe } from '../src/mapas/cancha';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import { Partida } from '../src/partida/partida';
import { posicionesFinales } from '../src/partida/resultados';
import type { Aviso } from '../src/partida/tipos';
import { hoyosTorneo } from '../src/partida/torneo';
import './comun/azar';

const caso = process.argv[2] || 'todos';
const cuenta: Record<string, number> = {};
/** Los poderes y los choques se cuentan por separado; el resto, por el nombre del aviso */
function claseDe(aviso: Aviso): string {
  if (aviso.a === 'poder') {
    return 'poder:' + aviso.id;
  }

  return aviso.a === 'fisica' ? 'f:' + aviso.e.tipo : aviso.a;
}

async function jugar(
  nombre: string,
  n: number,
  turnos: boolean,
  modo: 'casual' | 'torneo',
  canchas: { i: number; espejo: boolean; hoyo?: number }[],
  total = 6
) {
  const ms = new Map<string, ReturnType<typeof compilar>>();
  let fin = false;
  let errores = 0;
  let pasos = 0;
  const partida = new Partida(
    {
      modo,
      canchas,
      turnos,
      jugadores: Array.from({ length: n }, (_, i) => ({
        nombre: `B${i + 1}`,
        color: i,
        tipo: 'bot' as const
      }))
    },
    (aviso: Aviso) => {
      const clase = claseDe(aviso);
      cuenta[clase] = (cuenta[clase] || 0) + 1;
      if (aviso.a === 'finHoyo') {
        if (partida.ultimoHoyo) {
          fin = true;
        } else {
          setImmediate(() => {
            partida.siguienteHoyo();
            partida.empezar();
          });
        }
      }
    },
    async q => {
      const k = `${claveDe(q.cancha)}/${q.hoyo}/${q.cancha.espejo}`;
      if (!ms.has(k)) {
        const datos = hoyoDe(q.cancha, q.hoyo);
        ms.set(k, compilar(q.cancha.espejo ? espejar(datos) : datos, !!q.cancha.m));
      }

      return planear(ms.get(k)!, q.bola, q.mods, q.entorno, q.error, q.visto);
    }
  );
  partida.iniciarHoyo();
  partida.empezar();
  while (!fin && pasos < 6e6) {
    for (let k = 0; k < 120 && !fin; k++) {
      partida.paso();
      pasos++;
    }

    for (const j of partida.jugadores) {
      if (j.golpes > 400 || j.poderes.length > 3 || !Number.isFinite(j.bola.p.x + j.bola.p.y + j.bola.v.z)) {
        errores++;
      }
    }

    if (turnos && partida.jugadores.filter(j => j.fase === 'rueda' && !j.empujado).length > 1) {
      errores++;
    }

    await new Promise(r => setImmediate(r));
  }

  const pos = posicionesFinales(partida);
  const par = partida.pares.reduce((a, b) => a + b, 0);
  console.log(
    `${fin && !errores ? '✓' : '✗'} ${nombre}: ${partida.pares.length} hoyos, par ${par}, ${(pasos / 240 / 60).toFixed(1)} min de juego, errores ${errores} | ${pos.map(x => `${x.puesto}.º ${x.jugador.nombre} ${x.total}`).join(', ')}`
  );
  if (
    !fin ||
    errores ||
    partida.pares.length !== total ||
    partida.jugadores.some(j => j.tarjeta.length !== total)
  ) {
    console.log(`✗ ${nombre}: tenían que ser ${total} hoyos`);
    process.exitCode = 1;
  }
}
const C = (...l: number[]) => l.map(i => ({ i, espejo: false }));
if (caso === 'casual' || caso === 'todos') {
  await jugar('casual simultánea, 4', 4, false, 'casual', C(1));
}
if (caso === 'turnos' || caso === 'todos') {
  await jugar('casual por turnos, 3', 3, true, 'casual', C(4));
}
if (caso === 'solo' || caso === 'todos') {
  await jugar('solitario', 1, false, 'casual', C(2));
}
if (caso === 'torneo' || caso === 'todos') {
  // 3, 6 o 9 es la cantidad de hoyos: cada uno de una cancha distinta, y nunca más fácil que el anterior
  const mal: string[] = [];
  for (const n of [3, 6, 9]) {
    for (let v = 0; v < 400; v++) {
      const l = hoyosTorneo(n);
      if (
        l.length !== n ||
        new Set(l.map(q => q.i)).size !== n ||
        l.some(
          (q, k) =>
            !CANCHAS[q.i].hoyos[q.hoyo] ||
            (k > 0 &&
              CANCHAS[q.i].hoyos.length === CANCHAS[l[k - 1].i].hoyos.length &&
              q.hoyo < l[k - 1].hoyo)
        )
      ) {
        mal.push(JSON.stringify(l));
      }
    }
  }

  console.log(
    `${mal.length ? '✗' : '✓'} sorteo del torneo: 1200 sorteos de 3, 6 y 9 hoyos${mal.length ? ': ' + mal[0] : ''}`
  );
  if (mal.length) {
    process.exitCode = 1;
  }

  for (const n of [3, 9]) {
    await jugar(
      `torneo de ${n} hoyos, 3 jugadores`,
      3,
      false,
      'torneo',
      hoyosTorneo(n).map(q => ({ ...q, espejo: false })),
      n
    );
  }
}
console.log(JSON.stringify(cuenta));
void 0;
