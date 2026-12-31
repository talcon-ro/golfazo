/* Guardar, deshacer y avisar que algo cambió */

import { aviso } from '../interfaz/avisos';
import { canchaDe, semillaDe } from '../mapas/cancha';
import { guardarMapa } from '../mapas/guardado';
import { despejar } from '../mapas/tapar';
import { compilar } from '../mundo/compilar';
import { sonar } from '../sonido/sonar';
import { armarHoyo } from './armar';
import type { Editor } from './editor';
import { ponerAlDia } from './paneles';

/** Guarda el mapa un ratito después del último cambio, o ya mismo si se lo piden */
export function guardarDespues(ed: Editor, ya = false) {
  clearTimeout(ed.esperaGuardar);
  const f = () => {
    if (guardarMapa(ed.mapa)) {
      ed.sinLugar = false;
    } else if (!ed.sinLugar) {
      ed.sinLugar = true;
      aviso('El navegador no tiene más lugar. Descargá el mapa para no perderlo.');
    }
  };

  if (ya) {
    f();
  } else {
    ed.esperaGuardar = window.setTimeout(f, 450);
  }
}
/** Saca la foto de la tarjeta: la cancha entera, como las del juego */
export function retratarMapa(ed: Editor) {
  const { escena: esc } = ed.casa;
  try {
    const cancha = canchaDe({ i: 0, m: ed.mapa });
    esc.cargar({
      mundos: cancha.hoyos.map(datos => compilar(datos, true)),
      hoyo: 0,
      cancha,
      clave: 'foto' + ++ed.vecesArmado,
      semilla: semillaDe({ i: 0, m: ed.mapa })
    });
    ed.piso.visible = false;
    const C = esc.campo;
    const o = C.origenDe(0);
    const R = Math.max(9, C.radio);
    esc.cam.libre = {
      x: C.centro.x - o.x,
      y: -o.y,
      z: C.centro.z - o.z,
      yaw: 1.2,
      pitch: 0.82,
      dist: R * 1.95 + 4,
      fov: 52
    };
    ed.mapa.foto = esc.foto(520, 360, 0.74);
    esc.cam.libre = null;
  } catch (error) {
    console.warn(error);
  }

  guardarDespues(ed, true);
}
/* ---------------- cambios, deshacer y rehacer ---------------- */
/** El mapa escrito como texto, para poder volver atrás. Sin la foto, que ocupa mucho y no se edita */
export function copiaDelHoyo(ed: Editor) {
  const { foto: _, ...m } = ed.mapa;
  return JSON.stringify(m);
}
/** Nada se queda tapando un hoyo, y nada se corre solo a otro lado: lo que taparía vuelve a como estaba */
export function despejarHoyos(ed: Editor, antes: Map<number, string>) {
  if (despejar(ed.hoyo, antes)) {
    marcarQueNoTapa(ed);
  }
}
/** Avisa que ahí taparía el hoyo, sin repetirlo a cada rato */
export function marcarQueNoTapa(ed: Editor) {
  if (performance.now() - ed.ultimoAviso > 1500) {
    ed.ultimoAviso = performance.now();
    aviso('Ahí taparía el hoyo: probá un poquito más lejos.');
  }
}
/** Algo cambió: nueva versión del mapa, a guardar, a dibujar y a revisar */
export function avisarCambio(ed: Editor) {
  ed.mapa.rev = Math.max(ed.mapa.rev + 1, Date.now());
  for (const i of ed.seleccion) {
    if (!ed.pieza(i)) {
      ed.seleccion.delete(i);
    }
  }

  if (ed.vivo) {
    armarHoyo(ed);
    ponerAlDia(ed);
  }

  guardarDespues(ed);
}
/** Deshacer y rehacer: saca el último mapa de una pila, y pone el de ahora en la otra */
export function irAlCambio(ed: Editor, de: string[], a: string[]) {
  const q = de.pop();
  if (!q) {
    return;
  }

  a.push(copiaDelHoyo(ed));
  const foto = ed.mapa.foto;
  const rev = ed.mapa.rev;
  ed.mapa = { ...JSON.parse(q), rev, ...(foto ? { foto } : {}) };
  ed.iHoyo = Math.min(ed.iHoyo, ed.mapa.hoyos.length - 1);
  ed.ultimaClave = '';
  ed.puntoElegido = -1;
  avisarCambio(ed);
  sonar('voto');
}
