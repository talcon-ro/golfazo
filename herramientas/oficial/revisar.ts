/* Revisa un mapa del creador antes de sumarlo al juego: que esté bien armado y que los bots puedan terminarlo */

import { ERROR, normal, planear } from '../../src/bots/planear';
import type { DatosCancha, DatosHoyo } from '../../src/canchas/tipos';
import { nuevaBola } from '../../src/fisica/bola';
import { entornoDe } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import { avisos } from '../../src/mapas/avisos';
import type { HoyoMapa, Mapa } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { espejar } from '../../src/mundo/espejar';
import { distNav } from '../../src/mundo/navegar';
import type { Mundo } from '../../src/mundo/tipos';

/** Cuántas veces se juega cada hoyo, y cuántas veces más dado vuelta como en un espejo */
const PARTIDAS = 6;
const PARTIDAS_EN_ESPEJO = 2;
/** Golpes después de los que el bot abandona */
const MAS_GOLPES = 16;
/** Si termina menos que esta parte de los bots, se avisa que el hoyo les cuesta */
const PARTE_QUE_TERMINA = 0.7;
/** Cuántos golpes puede haber entre el par y lo que tardan los bots */
const DIFERENCIA_CON_EL_PAR = 2.5;

export interface Revision {
  /** Lo que hay que corregir antes de sumar el mapa */
  graves: string[];
  /** Lo que conviene mirar, pero no impide jugarlo */
  leves: string[];
}

/** Lo revisa como si lo jugara alguien: cada hoyo, derecho y en espejo */
export function revisarMapa(mapa: Mapa, cancha: DatosCancha): Revision {
  const revision: Revision = { graves: [], leves: [] };
  cancha.hoyos.forEach((datos, i) => {
    const nombre = `Hoyo ${i + 1} (${datos.nombre})`;
    const { graves, leves, golpes } = revisarHoyo(mapa.hoyos[i], datos);
    revision.graves.push(...graves.map(texto => `${nombre}: ${texto}`));
    revision.leves.push(...leves.map(texto => `${nombre}: ${texto}`));
    if (golpes !== undefined) {
      console.log(`  ${nombre}: par ${datos.par}, los bots tardan ${golpes.toFixed(1)} golpes`);
    }
  });
  return revision;
}

/** golpes: lo que tardan los bots en promedio. Sin definir: no lo terminaron, o ni se probó */
function revisarHoyo(hoyo: HoyoMapa, datos: DatosHoyo): Revision & { golpes?: number } {
  const encontrados = avisos(hoyo);
  const graves = encontrados.filter(aviso => aviso.grave).map(aviso => aviso.texto);
  const leves = encontrados.filter(aviso => !aviso.grave).map(aviso => aviso.texto);
  // con algo grave no se puede jugar: primero hay que corregirlo
  if (graves.length) {
    return { graves, leves };
  }

  const derecho = jugarHoyo(datos, PARTIDAS, '');
  const enEspejo = jugarHoyo(espejar(datos), PARTIDAS_EN_ESPEJO, ' en espejo');
  graves.push(...derecho.graves, ...enEspejo.graves);
  leves.push(...derecho.leves, ...enEspejo.leves);
  const { golpes } = derecho;
  if (golpes !== undefined && Math.abs(golpes - datos.par) > DIFERENCIA_CON_EL_PAR) {
    leves.push(`el par es ${datos.par} y los bots tardan ${golpes.toFixed(1)}`);
  }

  return { graves, leves, golpes };
}

/** Lo juegan varios bots. como: "" o " en espejo", para completar lo que se avisa */
function jugarHoyo(datos: DatosHoyo, partidas: number, como: string): Revision & { golpes?: number } {
  let mundo: Mundo;
  try {
    mundo = compilar(datos);
  } catch (error) {
    return { graves: [`no se puede armar${como}: ${(error as Error).message}`], leves: [] };
  }

  const hayCamino = distNav(mundo.nav, mundo.salida.x, mundo.salida.z) < Infinity;
  if (!hayCamino) {
    return { graves: [`no hay camino de la salida al hoyo${como}`], leves: [] };
  }

  const terminadas = Array.from({ length: partidas }, () => golpesDeUnBot(mundo)).filter(
    golpes => golpes !== null
  );
  if (!terminadas.length) {
    return { graves: [`ningún bot pudo terminarlo${como}`], leves: [] };
  }

  const cuesta = terminadas.length < partidas * PARTE_QUE_TERMINA;
  return {
    graves: [],
    leves: cuesta ? [`a los bots les cuesta${como}, terminaron ${terminadas.length} de ${partidas}`] : [],
    golpes: terminadas.reduce((suma, golpes) => suma + golpes, 0) / terminadas.length
  };
}

/** Los golpes de un bot de la salida al hoyo. null: no lo terminó */
function golpesDeUnBot(mundo: Mundo): number | null {
  let bola = nuevaBola(mundo.salida);
  for (let golpes = 1; golpes <= MAS_GOLPES; golpes++) {
    const entorno = entornoDe(mundo, Math.random() * MAS_GOLPES);
    const plan = planear(mundo, bola, {}, entorno);
    // le erra un poco, como en el juego
    const angulo = plan.angulo + normal() * ERROR.angulo;
    const fuerza = Math.min(1, Math.max(0.04, plan.fuerza * (1 + normal() * ERROR.fuerza)));
    const { fin, b } = simular(mundo, bola, Math.cos(angulo), -Math.sin(angulo), fuerza, {}, entorno);
    if (fin === 'hoyo') {
      return golpes;
    }

    // si se cayó, vuelve a tirar desde el mismo lugar
    if (fin !== 'caida') {
      bola = b;
    }
  }

  return null;
}
