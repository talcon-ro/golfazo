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

  const l = copiadas.map(hechas);
  renumerar(ed, l);
  const { x, y } = ed.cursor ?? { x: innerWidth / 2, y: innerHeight / 2 };
  const lugar = puntoDelHoyo(ed, x, y, 0);
  const dx = lugar ? r2(lugar[0] - l.reduce((s, p) => s + p.x, 0) / l.length) : 0;
  const dv = lugar ? r2(lugar[1] - l.reduce((s, p) => s + p.v, 0) / l.length) : 0;
  poner(ed, l, dx, dv, true);
}
/** Al lado de lo elegido. Un camino suelto se engancha a la punta libre del original */
export function duplicarElegidas(ed: Editor) {
  const { una: original } = ed;
  const l = ed.elegidas.map(hechas);
  if (!l.length) {
    return;
  }

  renumerar(ed, l);
  const libres = original && esCamino(original) ? puntasLibres(original, ed.hoyo.piezas) : [];
  if (original && libres.length) {
    pegar(l[0], 0, original, libres[libres.length - 1]);
    poner(ed, l, 0, 0, false);
  } else {
    poner(ed, l, r2(anchoDe(l) + 0.4), 0, false);
  }
}
/** Lo que ocupan de izquierda a derecha */
function anchoDe(l: Pieza[]): number {
  const bordes = l.flatMap(p =>
    esCamino(p)
      ? caras(p).flatMap(cara => cara.puntos.map(q => q[0]))
      : [p.x - huellaDe(p)[0], p.x + huellaDe(p)[0]]
  );
  return Math.max(...bordes) - Math.min(...bordes);
}

/** Las copias llevan números nuevos, y los portales y los grupos se arman entre ellas y no con los originales */
function renumerar(ed: Editor, l: Pieza[]) {
  let numero = libreId(ed.hoyo);
  const parejas = numerosNuevos(colorDeParLibre(ed));
  const grupos = numerosNuevos(numeroDeGrupo(ed));
  for (const p of l) {
    p.i = numero++;
    if (p.t === 'portal') {
      p.par = parejas(p.par ?? 0);
    }

    if (p.gru) {
      p.gru = grupos(p.gru);
    }

    delete p.fija;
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
function poner(ed: Editor, l: Pieza[], dx: number, dv: number, elegido: boolean) {
  const { piezas } = ed.hoyo;
  const numeros = l.map(p => p.i);
  const cabe = ed.hacer(
    () => {
      for (const p of l) {
        p.x = r2(p.x + dx);
        p.v = r2(p.v + dv);
      }

      piezas.push(...l);
      for (const p of l) {
        if (p.t === 'salida') {
          ed.hoyo.piezas = ed.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
        }
      }

      ed.seleccion = new Set(numeros);
      if (l.length === 1 && l[0].t === 'portal') {
        parejaDe(ed, l[0]);
      }
    },
    '',
    elegido ? new Set(numeros) : undefined
  );
  if (!cabe) {
    return;
  }

  const [primera] = l;
  ed.ultimaElegida = primera.i;
  sonar('bloque', 0.7);
  mirarLugar(ed, primera.x, primera.v, altoDePieza(ed, primera));
}

/* ---------------- grupos ---------------- */
/** Un número de grupo que no se usó */
export function numeroDeGrupo(ed: Editor) {
  return ed.hoyo.piezas.reduce((a, p) => Math.max(a, p.gru ?? 0), 0) + 1;
}
/** Junta lo elegido en un grupo, o lo separa si ya era uno */
export function agruparElegidas(ed: Editor) {
  const l = ed.elegidas;
  if (l.length < 2 && !l[0]?.gru) {
    return;
  }

  const junto = l.length > 1 && l.every(p => p.gru && p.gru === l[0].gru);
  ed.hacer(() => {
    const g = numeroDeGrupo(ed);
    for (const p of l) {
      if (junto || l.length < 2) {
        delete p.gru;
      } else {
        p.gru = g;
      }
    }
  });
  aviso(junto ? 'Grupo separado' : 'Ahora se mueven juntas');
}
