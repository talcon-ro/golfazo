/* Bordes que llevan a otra isla: se sale con el mismo rumbo respecto del borde, la misma velocidad y del
   mismo lado; volviendo sobre los pasos se llega a donde se empezó */

import type { DatosHoyo } from '../../src/canchas/tipos';
import type { V3 } from '../../src/comun/tipos';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { paso } from '../../src/fisica/paso';
import type { Bola } from '../../src/fisica/tipos';
import { compilar } from '../../src/mundo/compilar';
import { cruzar, giroPaso } from '../../src/mundo/pasos';
import { copaCerca } from '../../src/mundo/suelo';
import type { Mundo, Paso } from '../../src/mundo/tipos';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { hayCamino } from '../comun/lugares';
import { pelotaXL, rodarHastaElFinal } from '../comun/pelotas';
import '../comun/azar';

const pelota = (apoyo: V3, esXL: boolean) => (esXL ? pelotaXL(apoyo) : nuevaBola(apoyo));

/* ---------- dos islas de prueba ---------- */

/** Mitad del lado de cada isla, que es cuadrada, y del borde pintado */
const MEDIA_ISLA = 6;
const MEDIO_BORDE = 3;

const isla = (x: number, v: number): NonNullable<DatosHoyo['pisos']>[number] => ({
  p: [
    ...[x - MEDIA_ISLA, v - MEDIA_ISLA, x + MEDIA_ISLA, v - MEDIA_ISLA],
    ...[x + MEDIA_ISLA, v + MEDIA_ISLA, x - MEDIA_ISLA, v + MEDIA_ISLA]
  ],
  h: [0, 0, 0, 0]
});
/** El borde pintado en uno de los cuatro lados de la isla centrada en (x, v): sus dos puntas */
function bordeDe(x: number, v: number, lado: number) {
  const angulo = (lado * Math.PI) / 2;
  const cos = Math.round(Math.cos(angulo));
  const sen = Math.round(Math.sin(angulo));
  const [medioX, medioV] = [x + cos * MEDIA_ISLA, v + sen * MEDIA_ISLA];
  return [
    [medioX - sen * MEDIO_BORDE, medioV + cos * MEDIO_BORDE],
    [medioX + sen * MEDIO_BORDE, medioV - cos * MEDIO_BORDE]
  ];
}

interface Caso {
  /** de qué lado de la primera isla se sale, y por cuál de la segunda se entra: 0 derecha, 1 adelante, 2 izquierda, 3 atrás */
  sale: number;
  entra: number;
  /** el segundo borde escrito de la otra punta */
  alReves: boolean;
  espejo: boolean;
  esXL: boolean;
}
function dosIslas({ sale, entra, alReves, espejo }: Caso): Mundo {
  const primero = bordeDe(0, 6, sale);
  const segundo = bordeDe(30, 6, entra);
  if (alReves) {
    segundo.reverse();
  }

  return compilar(
    {
      nombre: 'dos islas',
      par: 2,
      salida: [0, 6],
      hoyos: [[34, 10]],
      pisos: [isla(0, 6), isla(30, 6)],
      pasos: [[...primero, ...segundo].flat() as never]
    },
    espejo
  );
}
function* todosLosCasos(): Generator<Caso> {
  const SI_Y_NO = [false, true];
  const LADOS = [0, 1, 2, 3];
  for (const espejo of SI_Y_NO) {
    for (const sale of LADOS) {
      for (const entra of LADOS) {
        for (const alReves of SI_Y_NO) {
          for (const esXL of SI_Y_NO) {
            yield { sale, entra, alReves, espejo, esXL };
          }
        }
      }
    }
  }
}

/* ---------- un cruce ---------- */

/** Rueda hasta cruzar. Devuelve por dónde entró, por dónde salió y qué rapidez traía. null: no cruzó */
function rodarHastaCruzar(mundo: Mundo, bola: Bola) {
  const entorno = nuevoEntorno(0);
  let cruce: { entra: V3; sale: V3 } | null = null;
  for (let i = 0; i < 900; i++) {
    const rapidez = Math.hypot(bola.v.x, bola.v.z);
    const estado = paso(mundo, bola, entorno, evento => {
      if (evento.tipo === 'paso') {
        cruce = { entra: evento.p, sale: evento.q };
      }
    });
    const hecho = cruce as { entra: V3; sale: V3 } | null;
    if (hecho) {
      return { ...hecho, rapidez };
    }

    if (estado !== 'rueda') {
      return null;
    }
  }

  return null;
}
/** A cuánto del medio del borde está ese punto */
const alCostado = (borde: Paso, p: { x: number; z: number }) =>
  (p.x - borde.x) * borde.tx + (p.z - borde.z) * borde.tz;

/** Cruza de una isla a la otra con ese desvío, en radianes, y revisa que salga igual que entró */
function cruzarUnaVez(mundo: Mundo, desvio: number, esXL: boolean): string[] {
  const [ida] = mundo.pasos;
  const vuelta = mundo.pasos[ida.pareja];
  const { nx, nz } = ida;
  const dx = nx * Math.cos(desvio) - nz * Math.sin(desvio);
  const dz = nz * Math.cos(desvio) + nx * Math.sin(desvio);
  const bola = pelota({ x: ida.x - nx * 5, y: 0, z: ida.z - nz * 5 }, esXL);
  golpear(bola, dx, dz, 0.5, {});
  const cruce = rodarHastaCruzar(mundo, bola);
  if (!cruce) {
    return ['no cruzó'];
  }

  const problemas: string[] = [];
  const { v } = bola;
  const rapidez = Math.hypot(v.x, v.z);
  if (Math.abs(rapidez - cruce.rapidez) > 0.2) {
    problemas.push(`${cruce.rapidez.toFixed(1)} → ${rapidez.toFixed(1)}`);
  }

  const rumboAlSalir = Math.atan2(v.x * vuelta.nz - v.z * vuelta.nx, -(v.x * vuelta.nx + v.z * vuelta.nz));
  if (Math.abs(rumboAlSalir - desvio) > 0.02) {
    problemas.push(`sale a ${rumboAlSalir.toFixed(2)}`);
  }

  // mirando de frente a cada borde, izquierda y derecha se dan vuelta: por eso tienen que ser opuestos
  const entraPor = alCostado(ida, cruce.entra);
  const salePor = alCostado(vuelta, cruce.sale);
  if (Math.abs(entraPor + salePor) > 0.02) {
    problemas.push(`entra por ${entraPor.toFixed(2)} y sale por ${salePor.toFixed(2)}`);
  }

  // deshacer el cruce tiene que llevar al mismo punto y al mismo rumbo del principio
  const [cos, sen] = giroPaso(vuelta, ida);
  const deVuelta = cruzar(vuelta, ida, salePor, 0);
  const seCorrio = Math.hypot(deVuelta.x - cruce.entra.x, deVuelta.z - cruce.entra.z);
  const seDesvio = Math.hypot((v.x * cos - v.z * sen) / rapidez - dx, (v.x * sen + v.z * cos) / rapidez - dz);
  if (seCorrio > 0.1 || seDesvio > 0.02) {
    problemas.push('ida y vuelta no coincide');
  }

  return problemas;
}

function enTodasLasDirecciones() {
  const problemas: string[] = [];
  let cruces = 0;
  for (const caso of todosLosCasos()) {
    const mundo = dosIslas(caso);
    const { sale, entra, alReves, espejo, esXL } = caso;
    const nombre = `${sale}→${entra}${alReves ? ' al revés' : ''}${espejo ? ' en espejo' : ''}${esXL ? ' XL' : ''}`;
    for (const desvio of [-0.3, 0, 0.3]) {
      cruces++;
      problemas.push(...cruzarUnaVez(mundo, desvio, esXL).map(q => `${nombre} a ${desvio}: ${q}`));
    }
  }

  sinProblemas(
    problemas,
    `pasos: ${cruces} cruces entre bordes en todas las direcciones, derecho, en espejo y XL, salen con el mismo rumbo, velocidad y lugar`
  );
}

/* ---------- en las canchas de verdad ---------- */

/** ¿Se cayó justo por un borde pintado? Ahí tendría que haber cruzado */
const cayoPorUnBorde = (mundo: Mundo, bola: Bola, ultimo: V3) =>
  bola.p.y < -1 &&
  mundo.pasos.some(
    borde =>
      Math.abs(alCostado(borde, bola.p)) < borde.largo / 2 - 0.3 &&
      Math.abs((ultimo.x - borde.x) * borde.nx + (ultimo.z - borde.z) * borde.nz) < 0.6
  );

/** Tiros al azar encadenados. Nadie se cae por un borde pintado ni queda en un lugar sin salida */
function enLasIslas() {
  const TIROS = 260;
  const problemas: string[] = [];
  const cruces = { comun: 0, xl: 0 };
  let tiros = 0;
  let caidas = 0;
  let elMasLargo = 0;
  for (const { nombre, mundo } of HOYOS.filter(hoyo => hoyo.mundo.pasos.length)) {
    for (const esXL of [false, true]) {
      let bola = pelota(mundo.salida, esXL);
      for (let k = 0; k < TIROS; k++) {
        const entorno = nuevoEntorno(Math.random() * 20);
        const angulo = Math.random() * 6.283;
        golpear(bola, Math.cos(angulo), Math.sin(angulo), 0.15 + Math.random() * 0.85, {});
        let ultimo = bola.p;
        const { estado, segundos } = rodarHastaElFinal(mundo, bola, entorno, {
          segundos: 60,
          alAvisar: evento => {
            cruces[esXL ? 'xl' : 'comun'] += Number(evento.tipo === 'paso');
          },
          enCadaPaso: antes => {
            ultimo = antes;
          }
        });
        tiros++;
        elMasLargo = Math.max(elMasLargo, segundos);
        if (estado === 'rueda') {
          problemas.push(`${nombre} no termina`);
        }

        if (estado === 'caida') {
          caidas++;
          if (cayoPorUnBorde(mundo, bola, ultimo)) {
            problemas.push(`${nombre} se cayó por un borde pintado`);
          }
        }

        const alHoyo = copaCerca(mundo, bola.p);
        if (estado === 'quieta') {
          acomodar(mundo, bola);
          if (!hayCamino(mundo, bola.p)) {
            problemas.push(`${nombre} quedó sin salida en ${bola.p.x.toFixed(1)}, ${bola.p.z.toFixed(1)}`);
          }
        }

        // si quedó en juego sigue desde ahí; si no, vuelve a la salida
        const sigue = estado === 'quieta' && Math.hypot(alHoyo.x - bola.p.x, alHoyo.z - bola.p.z) >= 1;
        if (!sigue) {
          bola = pelota(mundo.salida, esXL);
        }
      }
    }
  }

  sinProblemas(
    problemas,
    `pasos: ${tiros} tiros en las islas, ${cruces.comun} cruces con la pelota común y ${cruces.xl} con la XL, ${caidas} caídas afuera, el tiro más largo ${elMasLargo.toFixed(1)} s`,
    Math.min(cruces.comun, cruces.xl) > tiros * 0.06
  );
}

enTodasLasDirecciones();
enLasIslas();
