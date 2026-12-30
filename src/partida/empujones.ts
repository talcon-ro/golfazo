/* Lo que mueve a una pelota quieta sin que nadie le pegue: tornados, Unlovaball, aspas, bloques, gas, Wind y los bumpers
   que le ponen encima. Moverse así no cuenta como golpe, y si se cae vuelve al lugar de donde la sacaron */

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
export function moverSiLaEmpujan(partida: Partida, j: Jugador, dt: number): boolean {
  const { mundo, entorno } = partida;
  const deOtros = empujonDeTornado(partida, j) ?? empujonDeUnlovaball(partida, j);
  if (deOtros) {
    ponerARodar(partida, j, deOtros);
    return true;
  }

  if (laEmpujan(mundo, j.bola, entorno.t)) {
    empujonDeAspa(partida, j);
    return true;
  }

  const deGas = patadaDeGas(j, dt);
  if (deGas) {
    ponerARodar(partida, j, deGas);
    return true;
  }

  j.tranquila += dt;
  return false;
}

/** Empieza a rodar por un empujón: donde estaba queda anotado, para volver ahí si se cae */
function ponerARodar(partida: Partida, j: Jugador, { por, velocidad }: Empujon) {
  const { bola } = j;
  const { p, r, portal } = bola;
  j.previa = { p: { ...p, y: p.y - r + MEDIDAS.RADIO_PELOTA }, portal };
  j.fase = 'rueda';
  j.empujado = true;
  olvidarPlan(j);
  empujar(bola, ...velocidad);
  // un tornado la tira para arriba: por un rato no la vuelve a agarrar
  bola.espera = por === 'tornado' ? 0.7 : 0;
  partida.avisar({ a: 'empuje', j, por });
}

/** Un tornado la tira para arriba, para afuera y un poco de costado, como si girara con él */
function empujonDeTornado({ entorno }: Partida, j: Jugador): Empujon | undefined {
  const { p } = j.bola;
  for (const tornado of entorno.tornados) {
    if (tornado.de === j.i) {
      continue;
    }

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
function empujonDeUnlovaball({ entorno }: Partida, j: Jugador): Empujon | undefined {
  const { p } = j.bola;
  for (const rival of entorno.repelen) {
    if (rival.de === j.i) {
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
function empujonDeAspa(partida: Partida, j: Jugador) {
  const { p, r } = j.bola;
  const ahora = partida.entorno.t;
  if (j.tranquila > TREGUA) {
    j.empujadaDesde = ahora;
  }

  j.tranquila = 0;
  if (ahora - j.empujadaDesde < PACIENCIA) {
    // sin velocidad: el golpe se lo da la física, con la del brazo
    ponerARodar(partida, j, { por: 'aspa', velocidad: [0, 0, 0] });
    return;
  }

  mudar(partida, j, { p: lugarLibre(partida.mundo, p.x, p.z, p.y - r), portal: -1 });
  j.empujadaDesde = ahora;
  j.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j });
}

/** Gas Giant: cada tanto, una patadita para cualquier lado */
function patadaDeGas(j: Jugador, dt: number): Empujon | undefined {
  if (j.quedaGas <= 0) {
    return;
  }

  j.proximoGas -= dt;
  if (j.proximoGas > 0) {
    return;
  }

  j.proximoGas = 1.8 + Math.random() * 3;
  const angulo = Math.random() * 6.283;
  const fuerza = 1.8 + Math.random() * 2.2;
  return { por: 'gas', velocidad: [Math.cos(angulo) * fuerza, 0, Math.sin(angulo) * fuerza] };
}

/** Wind también se lleva a las quietas que están en su camino, hasta que algo las ataje. A una que estuvo rebotando
    en el lugar, que ya movió varias veces o que se cayó por su culpa, la deja en paz hasta el próximo tiro */
export function moverSiSoplaWind(partida: Partida, j: Jugador) {
  const { entorno, mundo } = partida;
  const { bola } = j;
  if (!entorno.rafagas.length || entorno.t < j.revisarViento) {
    return;
  }

  j.revisarViento = entorno.t + 1;
  if (!entorno.rafagas.some(rafaga => enChorro(rafaga, bola.p))) {
    return;
  }

  const desdeLaUltimaVez = Math.hypot(bola.p.x - j.previa.p.x, bola.p.z - j.previa.p.z);
  const seQuedoRebotando = j.vecesQueLaLlevo > 0 && desdeLaUltimaVez < bola.t * 0.8;
  if (j.vecesQueLaLlevo >= VECES_QUE_LA_LLEVA_WIND || seQuedoRebotando || !laLleva(mundo, bola, entorno)) {
    return;
  }

  j.vecesQueLaLlevo++;
  j.vecesCorrida = 0;
  j.salio = true;
  ponerARodar(partida, j, { por: 'viento', velocidad: [0, 0, 0] });
}

/** Le pusieron un bumper encima a una pelota quieta: sale rodando hacia el lado libre más cercano, y si se cae vuelve
    a la orilla del bumper y no adentro. Si no hay adónde correrla, se rompe el bumper */
export function sacarDeAbajoDelBumper(partida: Partida, j: Jugador): boolean {
  const { bola } = j;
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

  const salida = salidaDelBumper(partida, j, bumper.p);
  if (salida) {
    const { x, y, z, haciaX, haciaZ } = salida;
    Object.assign(p, { x, y: y + r, z });
    bola.portal = -1;
    j.vecesCorrida = 0;
    j.salio = true;
    ponerARodar(partida, j, { por: 'bumper', velocidad: [haciaX * 3.2, 0, haciaZ * 3.2] });
    return true;
  }

  if (bumper.fijo) {
    return false;
  }

  for (let golpes = bumper.golpes; golpes < VIDAS_DEL_BUMPER; golpes++) {
    avisarChoque(partida, j, { tipo: 'puesto', p: { ...bumper.p }, id: bumper.id });
  }

  return true;
}

/** Prueba lugares alrededor del bumper, de a 15°, empezando por donde la pelota ya estaba corrida */
function salidaDelBumper(partida: Partida, j: Jugador, centro: { x: number; y: number; z: number }) {
  const { p, r } = j.bola;
  const apoyo = p.y - r;
  const distancia = MEDIDAS.RADIO_BUMPER + r + 0.02;
  const enElMedio = Math.hypot(p.x - centro.x, p.z - centro.z) <= 0.05;
  const inicial = enElMedio ? j.i * 2.4 : Math.atan2(p.z - centro.z, p.x - centro.x);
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
