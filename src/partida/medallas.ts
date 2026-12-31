/* Las medallas del podio: a cada jugador, la que mejor cuenta cómo jugó esa partida, y por qué se la ganó.
   Para agregar una: sumarla a la lista MEDALLAS, y ponerle ícono y color en src/interfaz/medallas.ts */

import type { Cuentas } from './cuentas';
import type { Partida } from './partida';
import { posicionesFinales } from './resultados';
import type { Jugador } from './tipos';

export type IdMedalla =
  | 'exito'
  | 'pelito'
  | 'paseo'
  | 'tumbos'
  | 'copa'
  | 'empate'
  | 'uno'
  | 'gracia'
  | 'talones'
  | 'remonta'
  | 'volando'
  | 'reloj'
  | 'maldito'
  | 'vacio'
  | 'mago'
  | 'cajas'
  | 'flipper'
  | 'iman'
  | 'bestia'
  | 'seda'
  | 'canguro'
  | 'pasaporte'
  | 'calma'
  | 'pulmon'
  | 'firme'
  | 'parejo'
  | 'cierre'
  | 'entrada'
  | 'plata'
  | 'bronce'
  | 'deporte';
export interface Medalla {
  id: IdMedalla;
  nombre: string;
  porque: string;
}

/** Cómo le fue a alguien, visto de todas las maneras que hacen falta para elegirle una medalla */
interface Repaso {
  jugador: Jugador;
  cuentas: Cuentas;
  hoyos: number;
  total: number;
  /** cuánto se fue del par: en total, y en cada hoyo */
  delPar: number;
  porHoyo: number[];
  puesto: number;
  /** con quiénes comparte el puesto */
  empatados: Jugador[];
  /** golpes que le lleva al que sigue, si va primero, o que le faltaron para alcanzar al primero */
  distancia: number;
  /** golpes que mejoró en la segunda mitad de la partida. Negativo: empeoró */
  mejora: number;
  hayRivales: boolean;
  esElUltimo: boolean;
}
interface MedallaPosible {
  id: IdMedalla;
  nombre: string;
  /** Cuánto lo describe: 0, nada; 1, bastante; más de 1, mucho */
  nota: (repaso: Repaso) => number;
  porque: (repaso: Repaso) => string;
  /** La pueden tener varios a la vez */
  seRepite?: boolean;
}

/** "1 golpe", "3 golpes" */
const cuantos = (n: number, uno: string, muchos = uno + 's') => `${n} ${n === 1 ? uno : muchos}`;
const sumar = (numeros: number[]) => numeros.reduce((suma, n) => suma + n, 0);
const enUno = ({ jugador }: Repaso) => jugador.tarjeta.filter(golpes => golpes === 1).length;
const enParOMenos = ({ porHoyo }: Repaso) => porHoyo.filter(diferencia => diferencia <= 0).length;
/** ¿Va primero, sin compartir el puesto? Jugando solo no se le gana a nadie */
const gano = ({ puesto, empatados, hayRivales }: Repaso) => hayRivales && puesto === 1 && !empatados.length;

function contraElPar(diferencia: number): string {
  if (diferencia === 0) {
    return 'en el par justo';
  }

  return `${Math.abs(diferencia)} ${diferencia < 0 ? 'bajo' : 'sobre'} el par`;
}

/** Las que se ganan por hacer mucho de algo. porHoyo: cuántas veces en cada hoyo ya es bastante */
function porCuenta(
  id: IdMedalla,
  nombre: string,
  cuenta: keyof Cuentas,
  porHoyo: number,
  porque: (veces: number) => string
): MedallaPosible {
  return {
    id,
    nombre,
    nota: ({ cuentas, hoyos }) => (cuentas[cuenta] < 2 ? 0 : cuentas[cuenta] / (porHoyo * hoyos)),
    porque: ({ cuentas }) => porque(cuentas[cuenta])
  };
}

/** Las del primer puesto valen más que cualquier otra: quien gana siempre se lleva una de estas */
const DEL_PRIMERO: MedallaPosible[] = [
  {
    id: 'exito',
    nombre: 'Es el éxito',
    nota: repaso => {
      const hizoTodoBien =
        repaso.delPar <= 0 && !repaso.cuentas.caidas && repaso.porHoyo.every(diferencia => diferencia <= 1);
      return hizoTodoBien && (gano(repaso) || !repaso.hayRivales) ? 100 : 0;
    },
    porque: ({ delPar, hayRivales }) =>
      `${hayRivales ? 'Primero,' : 'Terminó'} ${contraElPar(delPar)} y sin caerse`
  },
  {
    id: 'tumbos',
    nombre: 'A los tumbos',
    nota: repaso => (gano(repaso) && repaso.cuentas.caidas > 1 ? 90 : 0),
    porque: ({ cuentas }) => `Ganó igual, con ${cuentas.caidas} caídas al vacío`
  },
  {
    id: 'pelito',
    nombre: 'Por un pelito',
    nota: repaso => (gano(repaso) && repaso.distancia === 1 ? 80 : 0),
    porque: () => 'Ganó por un solo golpe'
  },
  {
    id: 'paseo',
    nombre: 'Ganó caminando',
    nota: repaso => (gano(repaso) && repaso.distancia >= Math.max(3, repaso.hoyos * 0.7) ? 70 : 0),
    porque: ({ distancia }) => `Le sacó ${distancia} golpes al segundo`
  },
  {
    id: 'copa',
    nombre: 'La copa es suya',
    nota: repaso => (gano(repaso) ? 60 : 0),
    porque: ({ total, distancia }) => `Ganó con ${cuantos(total, 'golpe')} y ${distancia} de ventaja`
  },
  {
    id: 'empate',
    nombre: 'Cabeza a cabeza',
    nota: ({ puesto, empatados }) => (puesto === 1 && empatados.length ? 50 : 0),
    porque: ({ empatados: [otro, ...mas] }) =>
      `Primer puesto a la par de ${mas.length ? `otros ${mas.length + 1}` : otro.nombre}`,
    seRepite: true
  }
];

const DE_LA_TARJETA: MedallaPosible[] = [
  {
    id: 'uno',
    nombre: 'De una',
    nota: repaso => enUno(repaso) && 6 + enUno(repaso),
    porque: repaso => `Embocó ${enUno(repaso) === 1 ? 'un hoyo' : `${enUno(repaso)} hoyos`} de un solo tiro`
  },
  {
    id: 'gracia',
    nombre: 'Golpe de gracia',
    nota: ({ porHoyo }) => Math.max(0, -Math.min(...porHoyo) - 1) * 4,
    porque: ({ jugador, porHoyo }) => {
      const mejor = Math.min(...porHoyo);
      const hoyo = porHoyo.indexOf(mejor);
      const golpes = jugador.tarjeta[hoyo];
      const como = golpes === 1 ? 'de un tiro' : `en ${golpes} golpes`;
      return `Hoyo ${hoyo + 1} ${como}, ${contraElPar(mejor)}`;
    }
  },
  {
    id: 'talones',
    nombre: 'Pisando los talones',
    nota: ({ puesto, distancia }) => (puesto > 1 && distancia === 1 ? 3 : 0),
    porque: () => 'Quedó a un golpe del primer puesto'
  },
  {
    id: 'remonta',
    nombre: 'De menor a mayor',
    nota: ({ mejora }) => (mejora >= 3 ? mejora / 2.5 : 0),
    porque: ({ mejora }) => `Terminó ${mejora} golpes mejor que al empezar`
  },
  {
    id: 'volando',
    nombre: 'Arrancó volando',
    nota: ({ mejora }) => (mejora <= -3 ? -mejora / 3 : 0),
    porque: ({ mejora }) => `Empezó ${-mejora} golpes mejor que al final`
  },
  {
    id: 'reloj',
    nombre: 'Relojito',
    nota: repaso => {
      const parte = enParOMenos(repaso) / repaso.hoyos;
      return enParOMenos(repaso) >= 2 && parte >= 0.6 ? 1.7 * parte : 0;
    },
    porque: repaso => `${enParOMenos(repaso)} de ${repaso.hoyos} hoyos en par o menos`
  },
  {
    id: 'cierre',
    nombre: 'Final de película',
    nota: ({ porHoyo }) => (porHoyo.length > 1 && porHoyo.at(-1)! < 0 ? 1.2 : 0),
    porque: ({ porHoyo }) => `Último hoyo, ${contraElPar(porHoyo.at(-1)!)}`
  },
  {
    id: 'parejo',
    nombre: 'Siempre parejo',
    nota: ({ porHoyo }) =>
      porHoyo.length > 2 && porHoyo.every(diferencia => Math.abs(diferencia) <= 1) ? 1 : 0,
    porque: () => 'Nunca a más de un golpe del par'
  },
  {
    id: 'maldito',
    nombre: 'Hoyo maldito',
    nota: ({ porHoyo }) => (Math.max(...porHoyo) >= 4 ? Math.max(...porHoyo) / 5 : 0),
    porque: ({ jugador }) => {
      const peor = Math.max(...jugador.tarjeta);
      return `El hoyo ${jugador.tarjeta.indexOf(peor) + 1} le costó ${peor} golpes`;
    }
  }
];

const DE_LO_QUE_HIZO: MedallaPosible[] = [
  porCuenta('vacio', 'Paracaidista', 'caidas', 0.8, veces => `Se cayó ${veces} veces al vacío`),
  porCuenta('mago', 'Truquero', 'usados', 0.8, veces => `Usó ${veces} poderes`),
  porCuenta('cajas', 'Coleccionista', 'cajas', 1, veces => `Abrió ${veces} cajas`),
  porCuenta('flipper', 'Flipper', 'bumpers', 1.6, veces => `Rebotó ${veces} veces en los bumpers`),
  porCuenta('iman', 'Imán de problemas', 'empujones', 1.5, veces => `Le movieron la pelota ${veces} veces`),
  porCuenta('bestia', 'Mano pesada', 'fuertes', 1.1, veces => `Pegó ${veces} tiros con toda la fuerza`),
  porCuenta('seda', 'Mano de seda', 'suaves', 1.1, veces => `Pegó ${veces} tiros bien suavecitos`),
  porCuenta('canguro', 'Canguro', 'saltos', 0.8, veces => `Saltó ${veces} veces en los saltadores`),
  porCuenta('pasaporte', 'Pasaporte al día', 'portales', 1.2, veces => `Cruzó ${veces} portales`),
  {
    id: 'calma',
    nombre: 'Sin apuro',
    nota: ({ cuentas }) => cuentas.sinTiempo * 1.3,
    porque: ({ cuentas }) => `Se le terminó el reloj en ${cuantos(cuentas.sinTiempo, 'hoyo')}`
  },
  {
    id: 'pulmon',
    nombre: 'A pulmón',
    nota: ({ cuentas, hoyos }) => (!cuentas.usados && hoyos > 1 ? 1.1 : 0),
    porque: () => 'No usó ningún poder en la partida'
  },
  {
    id: 'firme',
    nombre: 'Pies de plomo',
    nota: ({ cuentas, hoyos }) => (!cuentas.caidas && hoyos > 1 ? 0.7 : 0),
    porque: ({ hoyos }) => `Ni una caída en ${hoyos} hoyos`
  }
];

/** Para quien no se destacó en nada más: con estas nadie se queda sin medalla */
const DE_CONSUELO: MedallaPosible[] = [
  {
    id: 'plata',
    nombre: 'Medalla de plata',
    nota: ({ puesto }) => (puesto === 2 ? 0.4 : 0),
    porque: ({ distancia }) => `Segundo puesto, a ${cuantos(distancia, 'golpe')}`
  },
  {
    id: 'bronce',
    nombre: 'Se subió al podio',
    nota: ({ puesto }) => (puesto === 3 ? 0.4 : 0),
    porque: ({ total }) => `Tercer puesto, con ${total} golpes`
  },
  {
    id: 'entrada',
    nombre: 'Aprovechó la entrada',
    nota: ({ esElUltimo }) => (esElUltimo ? 0.7 : 0),
    porque: ({ total }) => `Pegó ${total} golpes: nadie jugó más`
  },
  {
    id: 'deporte',
    nombre: 'Espíritu deportivo',
    nota: () => 0.01,
    porque: ({ hoyos }) => `Jugó ${hoyos === 1 ? 'el hoyo' : `los ${hoyos} hoyos`} sin aflojar`,
    seRepite: true
  }
];
const MEDALLAS = [...DEL_PRIMERO, ...DE_LA_TARJETA, ...DE_LO_QUE_HIZO, ...DE_CONSUELO];

function repasar(partida: Partida): Repaso[] {
  const { pares } = partida;
  const posiciones = posicionesFinales(partida);
  const mejorTotal = posiciones[0].total;
  const peorTotal = posiciones.at(-1)!.total;
  return posiciones.map(({ jugador, total, puesto }) => {
    const porHoyo = jugador.tarjeta.map((golpes, i) => golpes - pares[i]);
    const mitad = Math.floor(porHoyo.length / 2);
    const siguiente = posiciones.find(otro => otro.total > total);
    return {
      jugador,
      cuentas: jugador.cuentas,
      hoyos: porHoyo.length,
      total,
      delPar: sumar(porHoyo),
      porHoyo,
      puesto,
      empatados: posiciones.filter(o => o.total === total && o.jugador !== jugador).map(o => o.jugador),
      distancia: puesto === 1 ? (siguiente?.total ?? total) - total : total - mejorTotal,
      // con una cantidad impar de hoyos, el del medio no cuenta
      mejora: mitad && sumar(porHoyo.slice(0, mitad)) - sumar(porHoyo.slice(-mitad)),
      hayRivales: posiciones.length > 1,
      esElUltimo: total === peorTotal && total > mejorTotal && posiciones.at(-2)!.total < total
    };
  });
}

/** Cuánto vale una medalla para quien no es quien más se la merece */
const SI_OTRO_LA_MERECE_MAS = 0.6;

/** Una medalla para cada jugador, sin repetir. Se reparten empezando por la que mejor describe a alguien.
    En línea cada equipo las calcula por su cuenta: con los mismos datos tienen que dar lo mismo */
export function repartirMedallas(partida: Partida): Map<Jugador, Medalla> {
  const repasos = repasar(partida);
  const opciones = MEDALLAS.flatMap(medalla => {
    const notas = repasos.map(repaso => medalla.nota(repaso));
    const mayor = Math.max(...notas);
    return repasos.map((repaso, i) => ({
      medalla,
      repaso,
      nota: notas[i] * (notas[i] < mayor ? SI_OTRO_LA_MERECE_MAS : 1)
    }));
  }).filter(({ nota }) => nota > 0);
  // si dos notas dan igual, queda primero quien está antes en la lista
  opciones.sort((a, b) => b.nota - a.nota);

  const repartidas = new Map<Jugador, Medalla>();
  const entregadas = new Set<IdMedalla>();
  for (const { medalla, repaso } of opciones) {
    const { id, nombre, porque, seRepite } = medalla;
    if (!repartidas.has(repaso.jugador) && (seRepite || !entregadas.has(id))) {
      repartidas.set(repaso.jugador, { id, nombre, porque: porque(repaso) });
      entregadas.add(id);
    }
  }

  return repartidas;
}
