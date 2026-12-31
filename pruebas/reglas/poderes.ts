/* Reglas sueltas de los poderes: hasta cuándo se pueden usar, a quién alcanzan y cuánto empujan */

import { MEDIDAS } from '../../src/configuracion/medidas';
import { IDS, PODERES, type IdPoder } from '../../src/configuracion/poderes';
import { golpesSinTiempo, VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import type { Mundo } from '../../src/mundo/tipos';
import { motivoNoLugar } from '../../src/partida/lugares';
import { balanceo, tresMiras } from '../../src/partida/mira';
import type { Partida } from '../../src/partida/partida';
import { motivoNoUsar, usarPoder } from '../../src/partida/poderes';
import type { Jugador } from '../../src/partida/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { apoyoEn, puntoAlAzar } from '../comun/lugares';
import { correr, hubo, partidaNueva } from '../comun/partida';
import '../comun/azar';

const enGrados = (radianes: number) => (radianes * 180) / Math.PI;

function sinMaximoDeGolpes() {
  const TIROS = 40;
  const { partida, avisos } = partidaNueva(1);
  const [j] = partida.jugadores;
  j.reloj = 1e6;
  for (let i = 0; i < TIROS; i++) {
    while (!partida.puede(j)) {
      partida.paso();
    }

    partida.disparar(j, i % 2 ? Math.PI : 0, 0.04);
  }

  correr(partida, 3);
  comprobar(
    j.golpes === TIROS && j.fase !== 'listo' && !hubo(avisos, 'limite'),
    `sin máximo de golpes: ${TIROS} tiros seguidos y el hoyo sigue abierto`
  );
}

function conElRelojAgotado() {
  const { partida } = partidaNueva(1);
  const [j] = partida.jugadores;
  j.golpes = 7;
  j.reloj = 0.01;
  correr(partida, 0.1);
  comprobar(
    j.fase === 'listo' && j.golpes === golpesSinTiempo(7, partida.mundo.par) && j.golpes === 9,
    `reloj agotado con 7 golpes: anota ${j.golpes}`
  );
}

/* ---------- después de embocar ---------- */

/** Quien ya embocó usa un poder. Devuelve si pudo, y si se notó en los demás */
function usarDespuesDeEmbocar(id: IdPoder, turnos: boolean) {
  const { partida } = partidaNueva(3, { turnos });
  const [yo, otro, tercero] = partida.jugadores;
  for (const jugador of partida.jugadores) {
    jugador.salio = true;
  }

  Object.assign(yo, { fase: 'listo', embocada: true, golpes: 2, poderes: [id] });
  otro.poderes = ['magnet'];
  if (turnos) {
    partida.turno = otro;
  }

  const lugar = { x: 0, y: 0, z: 0 };
  if (PODERES[id].pide === 'punto') {
    let intentos = 0;
    do {
      Object.assign(lugar, puntoAlAzar(partida.mundo));
    } while (motivoNoLugar(partida, yo, id, lugar.x, lugar.z) && intentos++ < 4000);
  }

  const sePudo = usarPoder(partida, yo, 0, { p: lugar, dir: 1, otro });
  return {
    sePudo,
    motivo: sePudo ? '' : motivoNoUsar(partida, yo, id),
    seNoto: seNota(partida, id, [yo, otro, tercero])
  };
}
/** ¿El poder hizo lo suyo? Los que no están en la lista son los que cambian el próximo tiro de los rivales */
function seNota({ entorno }: Partida, id: IdPoder, [yo, otro, tercero]: Jugador[]): boolean {
  const alcanza = (jugador: Jugador) => !!(jugador.proximoTiro as Partial<Record<IdPoder, boolean>>)[id];
  const propios: Partial<Record<IdPoder, boolean>> = {
    steal: yo.poderes[0] === 'magnet' && !otro.poderes.length,
    unlova: yo.quedaUnlovaball > 0,
    gas: otro.quedaGas > 0 && tercero.quedaGas > 0,
    bumper: entorno.puestos.length === 1,
    negro: entorno.puestos.length === 1,
    tornado: entorno.tornados.length === 1,
    wind: entorno.rafagas.length === 1,
    walls: entorno.moco,
    ice: entorno.hielo
  };
  return propios[id] ?? (alcanza(otro) && alcanza(tercero) && !alcanza(yo));
}

/** Los que molestan a los demás se siguen usando; los que ayudan a la pelota propia quedan para el próximo hoyo */
function despuesDeEmbocar(turnos: boolean) {
  const problemas: string[] = [];
  const seUsan: string[] = [];
  const seGuardan: string[] = [];
  for (const id of IDS) {
    const { sePudo, motivo, seNoto } = usarDespuesDeEmbocar(id, turnos);
    const necesitaMiPelota = PODERES[id].clase === 'personal' || id === 'swap';
    if (sePudo === necesitaMiPelota) {
      problemas.push(id + (sePudo ? ' se pudo' : ` no se pudo: ${motivo}`));
    }

    if (sePudo && !seNoto) {
      problemas.push(id + ' sin efecto');
    }

    (sePudo ? seUsan : seGuardan).push(id);
  }

  sinProblemas(
    problemas,
    `después de embocar (${turnos ? 'por turnos' : 'todos a la vez'}) se usan ${seUsan.length}: ${seUsan.join(', ')}. Para el próximo hoyo: ${seGuardan.join(', ')}`
  );
}

/* ---------- cuánto empujan ---------- */

/** Dirección de la salida al hoyo */
function haciaElHoyo({ salida, hoyos: [copa] }: Mundo) {
  const largo = Math.hypot(copa.x - salida.x, copa.z - salida.z);
  return { dx: (copa.x - salida.x) / largo, dz: (copa.z - salida.z) / largo };
}

/** Unlovaball: a qué distancia empuja a una pelota quieta y cuánto la corre */
function alcanceDeUnlovaball() {
  let alcance = 0;
  let laQueMasCorrio = 0;
  for (let distancia = 1; distancia < 6; distancia += 0.1) {
    const { partida } = partidaNueva(2);
    const [yo, otro] = partida.jugadores;
    const { mundo } = partida;
    const { salida } = mundo;
    const { dx, dz } = haciaElHoyo(mundo);
    const lugar = apoyoEn(mundo, salida.x + dx * distancia, salida.z + dz * distancia);
    if (Number.isNaN(lugar.y)) {
      continue;
    }

    yo.salio = otro.salio = true;
    Object.assign(otro.bola.p, { ...lugar, y: lugar.y + MEDIDAS.RADIO_PELOTA });
    yo.poderes = ['unlova'];
    usarPoder(partida, yo, 0);
    correr(partida, 4);
    const corrio = Math.hypot(otro.bola.p.x - salida.x, otro.bola.p.z - salida.z) - distancia;
    if (corrio > 0.2) {
      alcance = distancia;
      laQueMasCorrio = Math.max(laQueMasCorrio, corrio);
    }
  }

  comprobar(
    alcance >= 3 && laQueMasCorrio > 4,
    `Unlovaball: empuja pelotas quietas hasta a ${alcance.toFixed(1)} y las aleja hasta ${laQueMasCorrio.toFixed(1)}`
  );
}

/** Los que cambian la cancha */
const DE_ENTORNO = IDS.filter(id => PODERES[id].clase === 'entorno');

/** Un lugar en el camino de la salida al hoyo, un poco al costado: así el que atrae la desvía, en vez de solo apurarla */
function enElCamino(partida: Partida, jugador: Jugador, id: IdPoder) {
  const { salida } = partida.mundo;
  const { dx, dz } = haciaElHoyo(partida.mundo);
  for (let lejos = 2; lejos < 8; lejos += 0.25) {
    const lugar = apoyoEn(partida.mundo, salida.x + dx * lejos + dz * 0.4, salida.z + dz * lejos - dx * 0.4);
    if (!motivoNoLugar(partida, jugador, id, lugar.x, lugar.z)) {
      return lugar;
    }
  }

  throw new Error(`no hay lugar en el camino para ${id}`);
}

/** Dónde termina la pelota de alguien con un tiro de la salida al hoyo, y con ese poder puesto en el camino */
function terminaEn(quienTira: number, id?: IdPoder) {
  const { partida } = partidaNueva(2);
  const [yo] = partida.jugadores;
  const tira = partida.jugadores[quienTira];
  const { dx, dz } = haciaElHoyo(partida.mundo);
  const haciaDonde = Math.atan2(-dz, dx);
  if (id) {
    yo.poderes = [id];
    usarPoder(partida, yo, 0, {
      p: PODERES[id].pide === 'punto' ? enElCamino(partida, yo, id) : partida.mundo.salida,
      dir: haciaDonde
    });
  }

  partida.disparar(tira, haciaDonde, 0.75);
  correr(partida, 2.5);
  return { ...tira.bola.p };
}

/** Lo que se pone en la cancha vale para todos: también para quien lo puso */
function entornoParaTodos() {
  const [mia, suya] = [terminaEn(0), terminaEn(1)];
  for (const id of DE_ENTORNO) {
    const cuanto = (a: typeof mia, b: typeof mia) => Math.hypot(a.x - b.x, a.z - b.z);
    const aMi = cuanto(terminaEn(0, id), mia);
    const alOtro = cuanto(terminaEn(1, id), suya);
    comprobar(
      aMi > 0.2 && alOtro > 0.2,
      `${PODERES[id].nombre}: le cambia el tiro a quien lo usó (${aMi.toFixed(1)}) y al rival (${alOtro.toFixed(1)})`
    );
  }
}

/** Un tornado también levanta a la pelota quieta de quien lo puso, y eso no suma golpes */
function miTornadoMeLevanta() {
  const { partida, avisos } = partidaNueva(2);
  const [yo] = partida.jugadores;
  yo.salio = true;
  yo.poderes = ['tornado'];
  usarPoder(partida, yo, 0, { p: { ...yo.bola.p } });
  correr(partida, 3);
  comprobar(
    hubo(avisos, 'empuje') && yo.golpes === 0,
    'Tornado: levanta la pelota quieta de quien lo puso, sin sumarle golpes'
  );
}

/** Un bumper puesto por alguien aguanta tres choques y se rompe */
function vidasDelBumper() {
  const { partida, avisos } = partidaNueva(2);
  const [yo, otro] = partida.jugadores;
  const { salida } = partida.mundo;
  for (const jugador of partida.jugadores) {
    Object.assign(jugador, { salio: true, reloj: 1e6 });
  }

  let lugar: { x: number; y: number; z: number };
  do {
    const distancia = 3 + Math.random() * 3;
    const angulo = Math.random() * 6.3;
    lugar = { x: salida.x + Math.cos(angulo) * distancia, y: 0, z: salida.z + Math.sin(angulo) * distancia };
  } while (motivoNoLugar(partida, yo, 'bumper', lugar.x, lugar.z));

  yo.poderes = ['bumper'];
  usarPoder(partida, yo, 0, { p: lugar });
  const { entorno } = partida;
  const vidas: number[] = [];
  while (entorno.puestos.length && vidas.length < 12) {
    // un tiro derecho al bumper, desde la salida
    Object.assign(otro.bola.p, { x: salida.x, y: salida.y + MEDIDAS.RADIO_PELOTA, z: salida.z });
    otro.fase = 'apunta';
    partida.disparar(otro, Math.atan2(-(lugar.z - salida.z), lugar.x - salida.x), 0.5);
    const { golpes } = entorno.puestos[0];
    for (let i = 0; i < 1200 && entorno.puestos[0]?.golpes === golpes; i++) {
      partida.paso();
    }

    vidas.push(entorno.puestos.length ? VIDAS_DEL_BUMPER - entorno.puestos[0].golpes : 0);
    otro.bola.v = { x: 0, y: 0, z: 0 };
  }

  comprobar(
    vidas.join() === '2,1,0' && hubo(avisos, 'rompe'),
    `bumper puesto: vidas después de cada choque ${vidas.join(', ')}`
  );
}

/* ---------- la mira ---------- */

/** One Too Many: tres miras que no van juntas. Se mide la correlación: 0 = nada que ver, 1 = siempre igual */
function tresMirasDistintas() {
  const momentos = Array.from({ length: 4000 }, (_, i) => tresMiras(i * 0.01));
  const promedio = (de: (miras: number[]) => number) =>
    momentos.reduce((suma, miras) => suma + de(miras), 0) / momentos.length;
  const medias = [0, 1, 2].map(k => promedio(miras => miras[k]));
  const amplitudes = medias.map((media, k) => Math.sqrt(promedio(miras => (miras[k] - media) ** 2)));
  const correlacion = (a: number, b: number) =>
    promedio(miras => (miras[a] - medias[a]) * (miras[b] - medias[b])) / amplitudes[a] / amplitudes[b];
  const entreMiras = [correlacion(0, 1), correlacion(0, 2), correlacion(1, 2)];
  comprobar(
    entreMiras.every(c => Math.abs(c) < 0.3) && amplitudes.every(a => a > 0.08),
    `One Too Many: correlación entre miras ${entreMiras.map(c => c.toFixed(2)).join(', ')}; amplitud ${amplitudes.map(a => enGrados(a).toFixed(0) + '°').join(', ')}`
  );
}

/** La mira va y viene con un solo vaivén parejo, sin temblor */
function vaivenDeLaMira(fuerza: number) {
  const SEGUNDOS = 60;
  const PASO = 0.001;
  const cuantos = SEGUNDOS / PASO;
  let cambiosDeLado = 0;
  let sentidoAntes = 0;
  let maximo = 0;
  let minimo = 0;
  let suma = 0;
  for (let i = 0; i < cuantos; i++) {
    const angulo = balanceo(i * PASO, fuerza);
    const sentido = Math.sign(balanceo((i + 1) * PASO, fuerza) - angulo);
    if (sentidoAntes && sentido !== sentidoAntes) {
      cambiosDeLado++;
    }

    sentidoAntes = sentido;
    maximo = Math.max(maximo, angulo);
    minimo = Math.min(minimo, angulo);
    suma += angulo;
  }

  const parejo = Math.abs(maximo + minimo) < 0.002 && Math.abs(suma / cuantos) < 0.003;
  comprobar(
    cambiosDeLado < SEGUNDOS && parejo,
    `mira con fuerza ${fuerza}: ${(cambiosDeLado / SEGUNDOS).toFixed(2)} cambios de lado por segundo, de ${enGrados(minimo).toFixed(1)}° a ${enGrados(maximo).toFixed(1)}°`
  );
}

sinMaximoDeGolpes();
conElRelojAgotado();
despuesDeEmbocar(false);
despuesDeEmbocar(true);
alcanceDeUnlovaball();
entornoParaTodos();
miTornadoMeLevanta();
vidasDelBumper();
tresMirasDistintas();
[0.1, 0.5, 1].forEach(vaivenDeLaMira);
