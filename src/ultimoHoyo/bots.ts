/* Cómo juega un bot: en cada tiro prueba unos cuantos con la física de verdad, le pone nota a lo que consigue cada uno y
   tira el mejor, con un poco de error en la mano. Juegan solos cientos de partidas para medir el equilibrio, así que todos
   piensan igual: lo único que cambia de uno a otro es el personaje */

import { ERROR, normal } from '../bots/planear';
import { fuerzaPara } from '../bots/fuerza';
import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { IDS_OBJETOS, OBJETOS, type IdObjeto } from '../configuracion/objetos';
import { ALCANCE_DESTELLO } from '../configuracion/personajes';
import { BOCHITAS, GUARDIAN, MAX_OBJETOS, PELEA, TIEMPOS } from '../configuracion/ultimoHoyo';
import { copiaBola, golpear } from '../fisica/bola';
import { paso } from '../fisica/paso';
import { avanzar, radioDeBochita } from './bochitas';
import { enElCirculo, guardianEnPie } from './guardianes';
import { porQueNoAhi, usarHabilidad } from './habilidades';
import { corazonesMaximos, enLaCancha, enSuBase, estaCon, fuerzaMaxima, rapidezDe } from './luchador';
import { comprar, porQueNoCompra, tiendaAbierta } from './tienda';
import type { Bochita, Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

interface Tiro {
  angulo: number;
  fuerza: number;
}
interface Punto {
  x: number;
  z: number;
}
/** Lo que se supo de un tiro al probarlo: por dónde pasa y cómo termina */
interface Prueba {
  camino: { t: number; x: number; z: number; rapidez: number }[];
  fin: V3;
  hoyo: boolean;
  /** a qué guardián le pega, y con cuánta velocidad */
  guardian: { de: number; fuerza: number } | null;
}

/** Segundos que se toma entre un tiro y otro: lo que tardaría una persona en apuntar */
const PIENSA = [0.45, 1.05];
/** Hasta cuántos segundos para adelante prueba un tiro, y cada cuántos pasos anota por dónde va */
const HASTA = 4;
/** Más despacio que esto ya no llega a ningún lado: deja de probar */
const CASI_QUIETA = 0.5;
const ANOTA_CADA = 10;
/** Cuánto vale cada cosa que consigue un tiro */
const VALE = {
  embocar: 260,
  moneda: 1.1,
  rival: 16,
  rematar: 26,
  /** por cada punto de vida que le saca a un guardián */
  guardian: 7,
  voltearlo: 30,
  /** quedarse adentro de un círculo enemigo, según si el guardián ya está ocupado con otro */
  meterse: -26,
  meterseTapado: -5,
  /** cada metro que le falta para llegar a donde quiere ir */
  metro: -1.5,
  suHoyo: -30
};

const sortear = ([desde, hasta]: number[]) => desde + Math.random() * (hasta - desde);
const lejania = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.z - b.z);
const anguloHacia = (desde: Punto, hasta: Punto) => Math.atan2(-(hasta.z - desde.z), hasta.x - desde.x);

export function pensarBot(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  const { jugador } = luchador;
  if (tiendaAbierta(luchador)) {
    comprarAlgo(partida, luchador);
  }

  if (!enLaCancha(luchador)) {
    ideas.delete(luchador);
    jugador.bot.pausa = sortear(PIENSA) * partida.calma;
    return;
  }

  reaccionar(partida, luchador, dt);
  if (!partida.puede(jugador)) {
    ideas.delete(luchador); // lo movieron: tiene que pensar de nuevo
    return;
  }

  jugador.bot.pausa -= dt;
  if (jugador.bot.pausa > 0 || convieneCurarse(partida, luchador)) {
    return;
  }

  // un tiro por paso: probarlos todos juntos trabaría la imagen en un celular
  const idea = ideas.get(luchador) ?? empezarAPensar(partida, luchador);
  const { value: tiro } = idea.tiros.next();
  if (tiro) {
    ideas.set(luchador, idea);
    comparar(partida, luchador, idea, tiro);
    return;
  }

  ideas.delete(luchador);
  jugador.bot.pausa = sortear(PIENSA) * partida.calma;
  tirar(partida, luchador, idea.mejor);
}

/* ---------- comprar ---------- */

/** Va por lo que quiere en un orden sorteado al empezar: así se prueban todos los objetos */
function comprarAlgo(partida: UltimoHoyo, luchador: Luchador) {
  const quiere = loQueQuiere(luchador);
  if (quiere && !porQueNoCompra(partida, luchador, quiere)) {
    comprar(partida, luchador, quiere);
  }
}
const listas = new WeakMap<Luchador, IdObjeto[]>();
export function loQueQuiere(luchador: Luchador): IdObjeto | undefined {
  let lista = listas.get(luchador);
  if (!lista) {
    lista = IDS_OBJETOS.map(id => [Math.random(), id] as const)
      .sort(([a], [b]) => a - b)
      .slice(0, MAX_OBJETOS)
      .map(([, id]) => id);
    listas.set(luchador, lista);
  }

  return lista.find(id => !luchador.objetos.includes(id));
}

/* ---------- usar las habilidades ---------- */

const REACCIONA_CADA = 0.2;
const relojes = new WeakMap<Luchador, number>();
/** Cada tanto mira cómo está la cosa y decide si conviene usar alguna */
function reaccionar(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  const falta = (relojes.get(luchador) ?? 0) - dt;
  relojes.set(luchador, falta > 0 ? falta : REACCIONA_CADA);
  if (falta > 0) {
    return;
  }

  luchador.personaje.habilidades.forEach(({ id }, casillero) => {
    if (luchador.esperas[casillero] <= 0 && CONVIENE[id](partida, luchador)) {
      usarHabilidad(
        partida,
        luchador,
        casillero,
        id === 'destello' ? aDondeSaltar(partida, luchador) : undefined
      );
    }
  });
}
const rivalesDe = (partida: UltimoHoyo, luchador: Luchador) =>
  partida.vivos.filter(otro => otro !== luchador);
/** Algún rival le viene encima con fuerza */
function leVienenEncima(partida: UltimoHoyo, luchador: Luchador): boolean {
  const { p } = luchador.jugador.bola;
  return rivalesDe(partida, luchador).some(otro => {
    const { p: suya, v } = otro.jugador.bola;
    const distancia = lejania(suya, p);
    const vaHaciaEl = ((p.x - suya.x) * v.x + (p.z - suya.z) * v.z) / (distancia || 1);
    return (
      enLaCancha(otro) &&
      distancia < 3 &&
      vaHaciaEl > PELEA.GOLPE_FUERTE &&
      vaHaciaEl > rapidezDe(otro) * 0.95
    );
  });
}
const loApuntan = (partida: UltimoHoyo, luchador: Luchador) =>
  rivalesDe(partida, luchador).some(({ guardian: { blanco, recarga } }) => {
    const aEl = blanco && 'jugador' in blanco && blanco.jugador === luchador.jugador.i;
    return aEl && recarga < 0.35;
  });
/** El guardián rival al que tiene cerca, si está en pie */
const guardianCerca = (partida: UltimoHoyo, luchador: Luchador, metros: number) =>
  rivalesDe(partida, luchador).find(
    otro => guardianEnPie(otro) && lejania(otro.base.guardian, luchador.jugador.bola.p) < metros
  );

const CONVIENE = {
  embestida: (partida: UltimoHoyo, luchador: Luchador) =>
    !luchador.armada &&
    luchador.jugador.fase === 'apunta' &&
    (!!guardianCerca(partida, luchador, 7) || hayRivalA(partida, luchador, 7)),
  plantarse: (partida: UltimoHoyo, luchador: Luchador) =>
    leVienenEncima(partida, luchador) || loApuntan(partida, luchador),
  gigante: (partida: UltimoHoyo, luchador: Luchador) =>
    luchador.jugador.fase === 'apunta' &&
    (!!guardianCerca(partida, luchador, 7) || hayRivalA(partida, luchador, 4)),
  doblete: (partida: UltimoHoyo, luchador: Luchador) =>
    luchador.jugador.fase === 'rueda' &&
    luchador.desdeElTiro > 0.5 &&
    rapidezDe(luchador) > 3 &&
    !!guardianCerca(partida, luchador, 9),
  esquive: (partida: UltimoHoyo, luchador: Luchador) =>
    leVienenEncima(partida, luchador) || loApuntan(partida, luchador),
  destello: (partida: UltimoHoyo, luchador: Luchador) => !!aDondeSaltar(partida, luchador)
};
const hayRivalA = (partida: UltimoHoyo, luchador: Luchador, metros: number) =>
  rivalesDe(partida, luchador).some(
    otro => enLaCancha(otro) && lejania(otro.jugador.bola.p, luchador.jugador.bola.p) < metros
  );
/** Con un guardián caído, al lado de ese hoyo */
function aDondeSaltar(partida: UltimoHoyo, luchador: Luchador): V3 | undefined {
  const { p } = luchador.jugador.bola;
  for (const rival of rivalesDe(partida, luchador)) {
    const { hoyo } = rival.base;
    const distancia = lejania(hoyo, p);
    const vale = !guardianEnPie(rival) && distancia > 5;
    if (vale && distancia < ALCANCE_DESTELLO + 2.5) {
      const parte = Math.min(ALCANCE_DESTELLO - 0.2, distancia - 2.4) / distancia;
      const lugar = { x: p.x + (hoyo.x - p.x) * parte, y: hoyo.y, z: p.z + (hoyo.z - p.z) * parte };
      if (!porQueNoAhi(partida, luchador, lugar)) {
        return lugar;
      }
    }
  }
}

/* ---------- elegir el tiro ---------- */

/** Herido y en su base, espera a curarse, salvo que se le vengan encima o sea el momento de atacar */
function convieneCurarse(partida: UltimoHoyo, luchador: Luchador): boolean {
  const leFalta = corazonesMaximos(luchador) - luchador.corazones;
  const hayHueco = rivalesDe(partida, luchador).some(otro => !guardianEnPie(otro));
  return leFalta >= 2 && enSuBase(luchador) && !hayHueco && !hayRivalA(partida, luchador, 5);
}

/** Lo que está pensando un bot: qué tiros le faltan probar y cuál va ganando */
interface Idea {
  tiros: Generator<Tiro>;
  mejor: Tiro;
  nota: number;
  meta: Punto;
  bochitas: Bochita[];
}
const ideas = new WeakMap<Luchador, Idea>();
function empezarAPensar(partida: UltimoHoyo, luchador: Luchador): Idea {
  const { jugador } = luchador;
  const bochitas = partida.bochitas.filter(q => q.de !== jugador.i);
  const meta = aDondeIr(partida, luchador);
  const mejor = { angulo: anguloHacia(jugador.bola.p, meta), fuerza: 0.3 };
  return { tiros: tirosPosibles(partida, luchador, meta, bochitas), mejor, nota: -Infinity, meta, bochitas };
}
function comparar(partida: UltimoHoyo, luchador: Luchador, idea: Idea, tiro: Tiro) {
  const { meta, bochitas } = idea;
  let suNota = calificar(partida, luchador, tiro, { meta, bochitas });
  if (suNota > VALE.embocar / 2) {
    // si por errarle un poquito, o por tirar un instante después, no entra, no vale tanto
    const temblados = [0.12, 0.28].map((demora, i) => {
      const tiro2 = {
        angulo: tiro.angulo + ERROR.angulo * (i - 0.5),
        fuerza: tiro.fuerza * (0.97 + i * 0.06)
      };
      return calificar(partida, luchador, tiro2, { meta, bochitas, demora });
    });
    suNota = (suNota + temblados[0] + temblados[1]) / 3;
  }

  if (suNota > idea.nota) {
    idea.nota = suNota;
    idea.mejor = tiro;
  }
}
function tirar(partida: UltimoHoyo, { jugador }: Luchador, { angulo, fuerza }: Tiro) {
  partida.disparar(
    jugador,
    angulo + normal() * ERROR.angulo * PULSO,
    Math.min(1, fuerza * (1 + normal() * ERROR.fuerza * PULSO))
  );
}
/** Le erran un poco menos que los del golf: acá hay que apurarse, y con más error no se juega a nada */
const PULSO = 0.7;

/** A qué lugar le conviene ir acercándose */
function aDondeIr(partida: UltimoHoyo, luchador: Luchador): Punto {
  const { p } = luchador.jugador.bola;
  const { base, corazones, monedas } = luchador;
  const quiere = loQueQuiere(luchador);
  const alcanza = quiere && monedas >= OBJETOS[quiere].precio;
  const abiertos = rivalesDe(partida, luchador).filter(otro => !guardianEnPie(otro));
  if (abiertos.length) {
    return masCerca(abiertos, p).base.hoyo;
  }

  if (corazones <= 1 || (alcanza && lejania(base.salida, p) < 14)) {
    return base.salida;
  }

  // con sus bochitas al lado de un guardián es el momento de pegarle
  const objetivo = masCerca(rivalesDe(partida, luchador), p);
  const hoyo = objetivo.base.guardian;
  const suyas = partida.bochitas.some(q => q.de === luchador.jugador.i && enElCirculo(objetivo, q.p));
  const espera = suyas ? 1.5 : GUARDIAN.ALCANCE + 0.8;
  const distancia = lejania(hoyo, { x: 0, z: 0 });
  // un punto entre el centro y el guardián, afuera de su círculo
  const parte = Math.max(0, distancia - espera) / distancia;
  return { x: hoyo.x * parte, z: hoyo.z * parte };
}
const masCerca = (luchadores: Luchador[], p: Punto) =>
  [...luchadores].sort((a, b) => lejania(a.base.hoyo, p) - lejania(b.base.hoyo, p))[0];

function* tirosPosibles(
  partida: UltimoHoyo,
  luchador: Luchador,
  meta: Punto,
  bochitas: Bochita[]
): Generator<Tiro> {
  const { p } = luchador.jugador.bola;
  const maxima = fuerzaMaxima(luchador);
  const hacia = (punto: Punto, llegada: number, desvio = 0): Tiro => ({
    angulo: anguloHacia(p, punto) + desvio,
    fuerza: Math.min(1, fuerzaPara(lejania(p, punto), llegada) / maxima)
  });
  yield hacia(meta, 0.4);
  yield hacia(meta, 0.4, 0.25);
  yield hacia(meta, 0.4, -0.25);
  for (const rival of rivalesDe(partida, luchador)) {
    if (!guardianEnPie(rival) || partida.entorno.t > TIEMPOS.RECTA_FINAL) {
      yield hacia(rival.base.hoyo, 3);
      yield hacia(rival.base.hoyo, 5.5, 0.015);
    }

    if (guardianEnPie(rival) && lejania(rival.base.guardian, p) < 13) {
      yield hacia(rival.base.guardian, 6);
      yield hacia(rival.base.guardian, 9);
    }

    if (enLaCancha(rival) && lejania(rival.jugador.bola.p, p) < 12) {
      yield hacia(rival.jugador.bola.p, 7);
    }
  }

  const cercanas = [...bochitas]
    .filter(q => lejania(q.p, p) < 12)
    .sort((a, b) => lejania(a.p, p) - lejania(b.p, p));
  for (const q of [cercanas[0], cercanas[2]]) {
    if (q) {
      const luego = dondeVaAEstar(q, 0.6);
      yield hacia(luego, 3);
      yield hacia(luego, 6);
    }
  }

  const giro = Math.random() * 6.28;
  for (let i = 0; i < 6; i++) {
    yield { angulo: giro + (i * Math.PI) / 3, fuerza: 0.25 + (i % 3) * 0.2 };
  }
}
function dondeVaAEstar(bochita: Bochita, segundos: number): Punto {
  if (bochita.pelea > 0 || bochita.pega !== null) {
    return bochita.p;
  }

  const copia = { p: { ...bochita.p }, camino: bochita.camino, tramo: bochita.tramo };
  avanzar(copia, BOCHITAS.RAPIDEZ * segundos);
  return copia.p;
}

function calificar(
  partida: UltimoHoyo,
  luchador: Luchador,
  tiro: Tiro,
  { meta, bochitas, demora = 0 }: { meta: Punto; bochitas: Bochita[]; demora?: number }
): number {
  const { i } = luchador.jugador;
  const prueba = probar(partida, luchador, tiro, demora);
  if (prueba.hoyo) {
    const enElSuyo = lejania(prueba.fin, luchador.base.hoyo) < 1;
    return enElSuyo ? VALE.suHoyo : VALE.embocar;
  }

  let nota = lejania(prueba.fin, meta) * VALE.metro;
  nota += bochitas.reduce(
    (suma, q) => suma + (laRevienta(prueba, q) ? (q.grande ? 20 : 10) * VALE.moneda : 0),
    0
  );
  for (const rival of rivalesDe(partida, luchador)) {
    nota += porChocarlo(prueba, rival);
    if (guardianEnPie(rival) && enElCirculo(rival, prueba.fin)) {
      const ocupado = partida.bochitas.some(q => q.de === i && enElCirculo(rival, q.p));
      nota += ocupado ? VALE.meterseTapado : VALE.meterse / Math.max(1, luchador.corazones - 1);
    }
  }

  if (prueba.guardian && prueba.guardian.fuerza >= GUARDIAN.LE_DUELE) {
    const { guardian } = partida.luchadores[prueba.guardian.de];
    const conHabilidad = luchador.armada || estaCon(luchador, 'gigante') || estaCon(luchador, 'doblete');
    const saca = conHabilidad ? GUARDIAN.GOLPE_CON_HABILIDAD : GUARDIAN.GOLPE_DE_PELOTA;
    nota += Math.min(saca, guardian.vida) * VALE.guardian + (saca >= guardian.vida ? VALE.voltearlo : 0);
  }

  return nota;
}
/** ¿Pasa por donde va a estar esa bochita, con fuerza para reventarla? */
function laRevienta({ camino }: Prueba, bochita: Bochita): boolean {
  const cerca = 0.3 + radioDeBochita(bochita);
  return camino.some(({ t, x, z, rapidez }) => {
    if (rapidez < BOCHITAS.SE_REVIENTA || lejania({ x, z }, bochita.p) > cerca + BOCHITAS.RAPIDEZ * t) {
      return false;
    }

    return lejania({ x, z }, dondeVaAEstar(bochita, t)) < cerca;
  });
}
function porChocarlo({ camino }: Prueba, rival: Luchador): number {
  if (!enLaCancha(rival) || rival.protegido > 0.5 || estaCon(rival, 'plantarse')) {
    return 0;
  }

  // si viene rodando no se sabe dónde va a estar: cuenta menos
  const { p } = rival.jugador.bola;
  const seguro = rival.jugador.fase === 'apunta' ? 1 : 0.4;
  const pega = camino.some(
    ({ x, z, rapidez }) => rapidez > PELEA.GOLPE_FUERTE * 1.15 && lejania({ x, z }, p) < 0.42
  );
  return pega ? seguro * (rival.corazones <= 1 ? VALE.rematar : VALE.rival) : 0;
}

/** Tira de mentira sobre una copia y anota por dónde pasa. demora: segundos que tardaría en salir ese tiro */
function probar(partida: UltimoHoyo, luchador: Luchador, { angulo, fuerza }: Tiro, demora: number): Prueba {
  const bola = copiaBola(luchador.jugador.bola);
  const entorno = { ...partida.entorno, t: partida.entorno.t + demora };
  const prueba: Prueba = { camino: [], fin: bola.p, hoyo: false, guardian: null };
  const real = Math.max(0.03, Math.min(1, fuerza * fuerzaMaxima(luchador)));
  golpear(bola, Math.cos(angulo), -Math.sin(angulo), real, {});
  for (let n = 0; n * FISICA.PASO < HASTA; n++) {
    const resultado = paso(partida.mundo, bola, entorno, evento => {
      if (evento.tipo === 'guardian' && !prueba.guardian) {
        prueba.guardian = { de: evento.de, fuerza: evento.fuerza };
      }
    });
    entorno.t += FISICA.PASO;
    const { p, v } = bola;
    const rapidez = Math.hypot(v.x, v.z);
    if (n % ANOTA_CADA === 0) {
      prueba.camino.push({ t: n * FISICA.PASO, x: p.x, z: p.z, rapidez });
    }

    if (resultado !== 'rueda' || (rapidez < CASI_QUIETA && bola.enPiso)) {
      prueba.hoyo = resultado === 'hoyo';
      break;
    }
  }

  return prueba;
}
