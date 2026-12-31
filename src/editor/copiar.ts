/* Copiar, pegar, duplicar y agrupar piezas */

import { aviso } from '../interfaz/avisos';
import { libreId } from '../mapas/arreglar';
import { caras } from '../mapas/caras';
import { esCamino } from '../mapas/piezas';
import { pegar, puntasLibres } from '../mapas/puntas';
import type { Pieza } from '../mapas/tipos';
import { sonar } from '../sonido/sonar';
import { altoDePieza } from './armar';
import { colorDeParLibre, parejaDe } from './acomodar';
import { mirarLugar, puntoDelHoyo } from './camara';
import { huellaDe } from './dibujos/huella';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';
import { hechas, r2 } from './tipos';

let copiadas: Pieza[] = [];

/** Copia lo elegido. Sigue ahí aunque se cambie de hoyo o de mapa */
export function copiarElegidas(ed: Editor) {
  if (!ed.seleccion.size) {
    return;
  }

  copiadas = ed.elegidas.map(hechas);
  aviso(`${copiadas.length} ${copiadas.length > 1 ? 'piezas copiadas' : 'pieza copiada'}`);
  ponerAlDia(ed);
}
/** Donde está el mouse, o en el medio de la pantalla. Si ahí tapan un hoyo, no se pegan */
export function pegarCopiadas(ed: Editor) {
  if (!copiadas.length) {
    return;
  }

  const piezas = copiadas.map(hechas);
  renumerar(ed, piezas);
  const { x, y } = ed.cursor ?? { x: innerWidth / 2, y: innerHeight / 2 };
  const lugar = puntoDelHoyo(ed, x, y, 0);
  const dx = lugar ? r2(lugar[0] - piezas.reduce((s, pieza) => s + pieza.x, 0) / piezas.length) : 0;
  const dv = lugar ? r2(lugar[1] - piezas.reduce((s, pieza) => s + pieza.v, 0) / piezas.length) : 0;
  poner(ed, piezas, dx, dv, true);
}
/** Al lado de lo elegido. Un camino suelto se engancha a la punta libre del original */
export function duplicarElegidas(ed: Editor) {
  const { una: original } = ed;
  const piezas = ed.elegidas.map(hechas);
  if (!piezas.length) {
    return;
  }

  renumerar(ed, piezas);
  const libres = original && esCamino(original) ? puntasLibres(original, ed.hoyo.piezas) : [];
  if (original && libres.length) {
    pegar(piezas[0], 0, original, libres[libres.length - 1]);
    poner(ed, piezas, 0, 0, false);
  } else {
    poner(ed, piezas, r2(anchoDe(piezas) + 0.4), 0, false);
  }
}
/** Lo que ocupan de izquierda a derecha */
function anchoDe(piezas: Pieza[]): number {
  const bordes = piezas.flatMap(pieza =>
    esCamino(pieza)
      ? caras(pieza).flatMap(cara => cara.puntos.map(([x]) => x))
      : [pieza.x - huellaDe(pieza)[0], pieza.x + huellaDe(pieza)[0]]
  );
  return Math.max(...bordes) - Math.min(...bordes);
}

/** Las copias llevan números nuevos, y los portales y los grupos se arman entre ellas y no con los originales */
function renumerar(ed: Editor, piezas: Pieza[]) {
  let numero = libreId(ed.hoyo);
  const parejas = numerosNuevos(colorDeParLibre(ed));
  const grupos = numerosNuevos(numeroDeGrupo(ed));
  for (const pieza of piezas) {
    pieza.i = numero++;
    if (pieza.t === 'portal') {
      pieza.par = parejas(pieza.par ?? 0);
    }

    if (pieza.gru) {
      pieza.gru = grupos(pieza.gru);
    }

    delete pieza.fija;
  }
}
function numerosNuevos(primero: number) {
  const nuevos = new Map<number, number>();
  return (viejo: number): number => {
    const nuevo = nuevos.get(viejo) ?? primero + nuevos.size;
    nuevos.set(viejo, nuevo);
    return nuevo;
  };
}

/** elegido: el lugar lo eligió la persona, así que si tapa un hoyo no se corre solo a otro lado */
function poner(ed: Editor, nuevas: Pieza[], dx: number, dv: number, elegido: boolean) {
  const numeros = nuevas.map(pieza => pieza.i);
  const cabe = ed.hacer(
    () => {
      for (const pieza of nuevas) {
        pieza.x = r2(pieza.x + dx);
        pieza.v = r2(pieza.v + dv);
      }

      // salida hay una sola: queda la nueva
      const salida = nuevas.filter(pieza => pieza.t === 'salida').at(-1);
      const seQueda = (pieza: Pieza) => !salida || pieza.t !== 'salida' || pieza === salida;
      ed.hoyo.piezas = [...ed.hoyo.piezas, ...nuevas].filter(seQueda);
      ed.seleccion = new Set(numeros);
      const [primera, segunda] = nuevas;
      if (primera.t === 'portal' && !segunda) {
        parejaDe(ed, primera);
      }
    },
    '',
    elegido ? new Set(numeros) : undefined
  );
  if (!cabe) {
    return;
  }

  const [primera] = nuevas;
  ed.ultimaElegida = primera.i;
  sonar('bloque', 0.7);
  mirarLugar(ed, primera.x, primera.v, altoDePieza(ed, primera));
}

/* ---------------- grupos ---------------- */
/** Un número de grupo que no se usó */
export function numeroDeGrupo(ed: Editor) {
  return ed.hoyo.piezas.reduce((mayor, pieza) => Math.max(mayor, pieza.gru ?? 0), 0) + 1;
}
/** Junta lo elegido en un grupo, o lo separa si ya era uno */
export function agruparElegidas(ed: Editor) {
  const piezas = ed.elegidas;
  if (piezas.length < 2 && !piezas[0]?.gru) {
    return;
  }

  const junto = piezas.length > 1 && piezas.every(pieza => pieza.gru && pieza.gru === piezas[0].gru);
  ed.hacer(() => {
    const grupo = numeroDeGrupo(ed);
    for (const pieza of piezas) {
      if (junto || piezas.length < 2) {
        delete pieza.gru;
      } else {
        pieza.gru = grupo;
      }
    }
  });
  aviso(junto ? 'Grupo separado' : 'Ahora se mueven juntas');
}
