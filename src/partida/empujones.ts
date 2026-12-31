/* Lo que mueve a una pelota quieta sin que nadie le pegue: tornados, Unlovaball, aspas, bloques, gas, Wind y los bumpers
   que le ponen encima. Moverse así no cuenta como golpe, y si se cae vuelve al lugar de donde la sacaron */

import { TAU } from '../comun/numeros';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { VIDAS_DEL_BUMPER } from '../configuracion/reglas';
import { empujar } from '../fisica/bola';
import { enChorro, posTornado } from '../fisica/entorno';
import { laEmpujan, lugarLibre } from '../fisica/lugares';
import { laLleva } from '../fisica/simular';
import { suelo } from '../mundo/suelo';
import { lugarOcupado } from './lugares';
import { avisarChoque, mudar, olvidarPlan } from './movimiento';
import type { Partida } from './partida';
import type { Aviso, Jugador } from './tipos';

type PorQue = Extract<Aviso, { a: 'empuje' }>['por'];
interface Empujon {
  por: PorQue;
  velocidad: [x: number, y: number, z: number];
}

/** Segundos quieta que hacen falta para que un aspa que la toca cuente como la primera vez */
const TREGUA = 4.5;
/** Segundos que las aspas la pueden traer a mal traer antes de que se la corra de ahí */
const PACIENCIA = 10;
/** Cuántas veces se la lleva Wind entre un tiro y el siguiente */
const VECES_QUE_LA_LLEVA_WIND = 4;

/** Mira si algo la mueve, y si es así la pone a rodar. Devuelve si pasó algo */
export function moverSiLaEmpujan(partida: Partida, jugador: Jugador, dt: number): boolean {
  const { mundo, entorno } = partida;
  const deOtros = empujonDeTornado(partida, jugador) ?? empujonDeUnlovaball(partida, jugador);
  if (deOtros) {
    ponerARodar(partida, jugador, deOtros);
    return true;
  }

  if (laEmpujan(mundo, jugador.bola, entorno.t)) {
    empujonDeAspa(partida, jugador);
    return true;
  }

  const deGas = patadaDeGas(jugador, dt);
  if (deGas) {
    ponerARodar(partida, jugador, deGas);
    return true;
  }

  jugador.tranquila += dt;
  return false;
}

/** Empieza a rodar por un empujón: donde estaba queda anotado, para volver ahí si se cae */
export function ponerARodar(partida: Partida, jugador: Jugador, { por, velocidad }: Empujon) {
  const { bola } = jugador;
  const { p, r, portal } = bola;
  jugador.previa = { p: { ...p, y: p.y - r + MEDIDAS.RADIO_PELOTA }, portal };
  jugador.fase = 'rueda';
  jugador.empujado = true;
  jugador.esRoce = por === 'pelota';
  olvidarPlan(jugador);
  empujar(bola, ...velocidad);
  // un tornado la tira para arriba: por un rato no la vuelve a agarrar
  bola.espera = por === 'tornado' ? 0.7 : 0;
  partida.avisar({ a: 'empuje', j: jugador, por });
}

/** Un tornado la tira para arriba, para afuera y un poco de costado, como si girara con él. A todas, también a la de quien
    lo puso */
function empujonDeTornado({ entorno }: Partida, jugador: Jugador): Empujon | undefined {
  const { p } = jugador.bola;
  for (const tornado of entorno.tornados) {
    const centro = posTornado(tornado, entorno.t);
    const dx = p.x - centro.x;
    const dz = p.z - centro.z;
    const distancia = Math.hypot(dx, dz) || 1;
    if (distancia < 1.6 && Math.abs(p.y - centro.y) < 1) {
      const haciaAfueraX = dx / distancia;
      const haciaAfueraZ = dz / distancia;
      return {
        por: 'tornado',
        velocidad: [haciaAfueraX * 6 - haciaAfueraZ * 4, 5, haciaAfueraZ * 6 + haciaAfueraX * 4]
      };
    }
  }
}

/** La pelota de otro con Unlovaball la rechaza, más fuerte cuanto más cerca */
function empujonDeUnlovaball({ entorno }: Partida, jugador: Jugador): Empujon | undefined {
  const { p } = jugador.bola;
  for (const rival of entorno.repelen) {
    if (rival.de === jugador.i) {
      continue;
    }

    const dx = p.x - rival.p.x;
    const dz = p.z - rival.p.z;
    const distancia = Math.hypot(dx, dz) || 1;
    if (distancia < FISICA.RADIO_RECHAZO * 0.8 && Math.abs(p.y - rival.p.y) < 1.2) {
      const fuerza = 5 + 8 * (1 - distancia / FISICA.RADIO_RECHAZO);
      return { por: 'repele', velocidad: [(dx / distancia) * fuerza, 0, (dz / distancia) * fuerza] };
    }
  }
}

/** Le llegó un aspa o un bloque. Si hace rato que la llevan y la traen sin dejarla tirar, se la suelta al lado,
    donde no llegan */
function empujonDeAspa(partida: Partida, jugador: Jugador) {
  const { p, r } = jugador.bola;
  const ahora = partida.entorno.t;
  if (jugador.tranquila > TREGUA) {
    jugador.empujadaDesde = ahora;
  }

  jugador.tranquila = 0;
  if (ahora - jugador.empujadaDesde < PACIENCIA) {
    // sin velocidad: el golpe se lo da la física, con la del brazo
    ponerARodar(partida, jugador, { por: 'aspa', velocidad: [0, 0, 0] });
    return;
  }

  mudar(partida, jugador, { p: lugarLibre(partida.mundo, p.x, p.z, p.y - r), portal: -1 });
  jugador.empujadaDesde = ahora;
  jugador.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j: jugador });
}

/** Gas Giant: cada tanto, una patadita para cualquier lado */
function patadaDeGas(jugador: Jugador, dt: number): Empujon | undefined {
  if (jugador.quedaGas <= 0) {
    return;
  }

  jugador.proximoGas -= dt;
  if (jugador.proximoGas > 0) {
    return;
  }

  jugador.proximoGas = 1.8 + Math.random() * 3;
  const angulo = Math.random() * TAU;
  const fuerza = 1.8 + Math.random() * 2.2;
  return { por: 'gas', velocidad: [Math.cos(angulo) * fuerza, 0, Math.sin(angulo) * fuerza] };
}

/** Wind también se lleva a las quietas que están en su camino, hasta que algo las ataje. A una que estuvo rebotando
    en el lugar, que ya movió varias veces o que se cayó por su culpa, la deja en paz hasta el próximo tiro */
export function moverSiSoplaWind(partida: Partida, jugador: Jugador) {
  const { entorno, mundo } = partida;
  const { bola } = jugador;
  if (!entorno.rafagas.length || entorno.t < jugador.revisarViento) {
    return;
  }

  jugador.revisarViento = entorno.t + 1;
  if (!entorno.rafagas.some(rafaga => enChorro(rafaga, bola.p))) {
    return;
  }

  const desdeLaUltimaVez = Math.hypot(bola.p.x - jugador.previa.p.x, bola.p.z - jugador.previa.p.z);
  const seQuedoRebotando = jugador.vecesQueLaLlevo > 0 && desdeLaUltimaVez < bola.t * 0.8;
  if (
    jugador.vecesQueLaLlevo >= VECES_QUE_LA_LLEVA_WIND ||
    seQuedoRebotando ||
    !laLleva(mundo, bola, entorno)
  ) {
    return;
  }

  jugador.vecesQueLaLlevo++;
  jugador.vecesCorrida = 0;
  jugador.salio = true;
  ponerARodar(partida, jugador, { por: 'viento', velocidad: [0, 0, 0] });
}

/** Le pusieron un bumper encima a una pelota quieta: sale rodando hacia el lado libre más cercano, y si se cae vuelve
    a la orilla del bumper y no adentro. Si no hay adónde correrla, se rompe el bumper */
export function sacarDeAbajoDelBumper(partida: Partida, jugador: Jugador): boolean {
  const { bola } = jugador;
  const { p, r } = bola;
  const apoyo = p.y - r;
  const bumper = partida.entorno.puestos.find(
    ({ p: suyo }) =>
      Math.hypot(p.x - suyo.x, p.z - suyo.z) < MEDIDAS.RADIO_BUMPER + r - 0.03 &&
      Math.abs(apoyo - suyo.y) < MEDIDAS.ALTO_BUMPER
  );
  if (!bumper) {
    return false;
  }

  const salida = salidaDelBumper(partida, jugador, bumper.p);
  if (salida) {
    const { x, y, z, haciaX, haciaZ } = salida;
    Object.assign(p, { x, y: y + r, z });
    bola.portal = -1;
    jugador.vecesCorrida = 0;
    jugador.salio = true;
    ponerARodar(partida, jugador, { por: 'bumper', velocidad: [haciaX * 3.2, 0, haciaZ * 3.2] });
    return true;
  }

  if (bumper.fijo) {
    return false;
  }

  for (let golpes = bumper.golpes; golpes < VIDAS_DEL_BUMPER; golpes++) {
    avisarChoque(partida, jugador, { tipo: 'puesto', p: { ...bumper.p }, id: bumper.id });
  }

  return true;
}

/** Prueba lugares alrededor del bumper, de a 15°, empezando por donde la pelota ya estaba corrida */
function salidaDelBumper(partida: Partida, jugador: Jugador, centro: { x: number; y: number; z: number }) {
  const { p, r } = jugador.bola;
  const apoyo = p.y - r;
  const distancia = MEDIDAS.RADIO_BUMPER + r + 0.02;
  const enElMedio = Math.hypot(p.x - centro.x, p.z - centro.z) <= 0.05;
  const inicial = enElMedio ? jugador.i * 2.4 : Math.atan2(p.z - centro.z, p.x - centro.x);
  for (let intento = 0; intento < 24; intento++) {
    // uno para cada lado, cada vez más lejos: 0, 15, -15, 30, -30…
    const lado = intento % 2 ? 1 : -1;
    const angulo = inicial + (lado * Math.ceil(intento / 2) * Math.PI) / 12;
    const haciaX = Math.cos(angulo);
    const haciaZ = Math.sin(angulo);
    const x = centro.x + haciaX * distancia;
    const z = centro.z + haciaZ * distancia;
    const y = suelo(partida.mundo, x, z, apoyo + 0.4);
    // si no hay piso, y es NaN y la comparación da falso
    const hayPiso = Math.abs(y - apoyo) < 0.4;
    if (hayPiso && !lugarOcupado(partida, x, z, y, r)) {
      return { x, y, z, haciaX, haciaZ };
    }
  }
}
