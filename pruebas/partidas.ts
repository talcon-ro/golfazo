/* Juega partidas enteras de punta a punta, solo con bots, y revisa que terminen bien.
   Uso: npx tsx pruebas/partidas.ts torneo   (casual, turnos, solo o torneo; sin nada, todas) */

import { planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import { FISICA } from '../src/configuracion/fisica';
import { MAX_PODERES } from '../src/configuracion/poderes';
import { claveDe, hoyoDe } from '../src/mapas/cancha';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import type { Mundo } from '../src/mundo/tipos';
import { Partida } from '../src/partida/partida';
import { posicionesFinales } from '../src/partida/resultados';
import type { Aviso, CanchaElegida, PedidoPlan } from '../src/partida/tipos';
import { hoyosTorneo } from '../src/partida/torneo';
import { comprobar, sinProblemas } from './comun/comprobar';
import { jugadores } from './comun/partida';
import './comun/azar';

const pedida = process.argv[2] ?? 'todas';

/** Deja que corra lo que quedó pendiente, como los planes de los bots */
const respirar = () => new Promise(sigue => setImmediate(sigue));

/* ---------- cuántas veces pasó cada cosa ---------- */

const cuenta: Record<string, number> = {};
/** Los poderes y los choques se cuentan por separado; el resto, por el nombre del aviso */
function claseDe(aviso: Aviso): string {
  if (aviso.a === 'poder') {
    return `poder:${aviso.id}`;
  }

  return aviso.a === 'fisica' ? `choque:${aviso.e.tipo}` : aviso.a;
}

/* ---------- una partida entera ---------- */

/** Lo que hace el trabajador de los bots: piensa con su propia copia del hoyo */
function planificador() {
  const armados = new Map<string, Mundo>();
  return async ({ cancha, hoyo, bola, mods, entorno, error, visto }: PedidoPlan) => {
    const clave = `${claveDe(cancha)}/${hoyo}/${cancha.espejo}`;
    let mundo = armados.get(clave);
    if (!mundo) {
      const datos = hoyoDe(cancha, hoyo);
      mundo = compilar(cancha.espejo ? espejar(datos) : datos, !!cancha.m);
      armados.set(clave, mundo);
    }

    return planear(mundo, bola, mods, entorno, error, visto);
  };
}

/** ¿Hay algo que no puede pasar nunca? */
function hayAlgoImposible(partida: Partida): boolean {
  const jugadorRoto = partida.jugadores.some(
    ({ golpes, poderes, bola: { p, v } }) =>
      golpes > 400 || poderes.length > MAX_PODERES || !Number.isFinite(p.x + p.y + p.z + v.x + v.y + v.z)
  );
  const ruedan = partida.jugadores.filter(jugador => jugador.fase === 'rueda' && !jugador.empujado).length;
  return jugadorRoto || (partida.config.turnos && ruedan > 1);
}

interface Pedido {
  nombre: string;
  cuantos: number;
  canchas: CanchaElegida[];
  /** hoyos que tiene que durar */
  hoyos?: number;
  modo?: 'casual' | 'torneo';
  turnos?: boolean;
}
async function jugar({ nombre, cuantos, canchas, hoyos = 6, modo = 'casual', turnos = false }: Pedido) {
  const PASOS_MAXIMOS = 6e6;
  let termino = false;
  let errores = 0;
  let pasos = 0;
  const partida = new Partida(
    { modo, canchas, turnos, jugadores: jugadores(cuantos, 'bot') },
    aviso => {
      const clase = claseDe(aviso);
      cuenta[clase] = (cuenta[clase] ?? 0) + 1;
      if (aviso.a !== 'finHoyo') {
        return;
      }

      if (partida.ultimoHoyo) {
        termino = true;
      } else {
        setImmediate(() => {
          partida.siguienteHoyo();
          partida.empezar();
        });
      }
    },
    planificador()
  );
  partida.iniciarHoyo();
  partida.empezar();
  while (!termino && pasos < PASOS_MAXIMOS) {
    for (let k = 0; k < 120 && !termino; k++) {
      partida.paso();
      pasos++;
    }

    errores += Number(hayAlgoImposible(partida));
    await respirar();
  }

  const par = partida.pares.reduce((suma, n) => suma + n, 0);
  const minutos = (pasos * FISICA.PASO) / 60;
  const puestos = posicionesFinales(partida).map(
    ({ puesto, jugador, total }) => `${puesto}.º ${jugador.nombre} ${total}`
  );
  const completa =
    partida.pares.length === hoyos && partida.jugadores.every(jugador => jugador.tarjeta.length === hoyos);
  comprobar(
    termino && !errores && completa,
    `${nombre}: ${partida.pares.length} de ${hoyos} hoyos, par ${par}, ${minutos.toFixed(1)} min de juego, errores ${errores} | ${puestos.join(', ')}`
  );
}

/* ---------- el sorteo del torneo ---------- */

/** 3, 6 o 9 hoyos: cada uno de una cancha distinta, y nunca más fácil que el anterior */
function sorteoDelTorneo() {
  const problemas: string[] = [];
  const CANTIDADES = [3, 6, 9];
  const VECES = 400;
  for (const cuantos of CANTIDADES) {
    for (let vez = 0; vez < VECES; vez++) {
      const elegidos = hoyosTorneo(cuantos);
      const cuantosTiene = (k: number) => CANCHAS[elegidos[k].i].hoyos.length;
      const existen = elegidos.every(({ i, hoyo }) => CANCHAS[i].hoyos[hoyo]);
      const distintas = new Set(elegidos.map(({ i }) => i)).size === cuantos;
      const cadaVezMasDificil = elegidos.every(
        // el número de hoyo dice qué tan difícil es, entre canchas con la misma cantidad
        ({ hoyo }, k) => k === 0 || cuantosTiene(k) !== cuantosTiene(k - 1) || hoyo >= elegidos[k - 1].hoyo
      );
      if (elegidos.length !== cuantos || !existen || !distintas || !cadaVezMasDificil) {
        problemas.push(JSON.stringify(elegidos));
      }
    }
  }

  sinProblemas(
    problemas,
    `sorteo del torneo: ${VECES * CANTIDADES.length} sorteos de ${CANTIDADES.join(', ')} hoyos`
  );
}

/* ---------- las pruebas ---------- */

const cancha = (i: number): CanchaElegida[] => [{ i, espejo: false }];
const PRUEBAS: Record<string, () => Promise<void>> = {
  casual: () => jugar({ nombre: 'casual simultánea, 4', cuantos: 4, canchas: cancha(1) }),
  turnos: () => jugar({ nombre: 'casual por turnos, 3', cuantos: 3, canchas: cancha(4), turnos: true }),
  solo: () => jugar({ nombre: 'solitario', cuantos: 1, canchas: cancha(2) }),
  async torneo() {
    sorteoDelTorneo();
    for (const hoyos of [3, 9]) {
      const canchas = hoyosTorneo(hoyos).map(elegido => ({ ...elegido, espejo: false }));
      const nombre = `torneo de ${hoyos} hoyos, 3 jugadores`;
      await jugar({ nombre, cuantos: 3, canchas, hoyos, modo: 'torneo' });
    }
  }
};
for (const [nombre, prueba] of Object.entries(PRUEBAS)) {
  if (pedida === 'todas' || pedida === nombre) {
    await prueba();
  }
}

const loQuePaso = Object.entries(cuenta).sort(([, a], [, b]) => b - a);
console.log('  ' + loQuePaso.map(([clase, veces]) => `${clase} ${veces}`).join(', '));
