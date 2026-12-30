/* La ventana de ajustes: video, sonido y ayuda */

import type { Calidad } from '../../escena/imagen/imagen';
import { aviso } from '../../interfaz/avisos';
import { comoSeJuega, manualPoderes } from '../../interfaz/ayuda';
import { $, el, marcar, todos } from '../../interfaz/dom';
import { ICONO } from '../../interfaz/iconos';
import { cerrarModal, modal } from '../../interfaz/ventanas';
import type { Sonido } from '../../sonido/efectos';
import { ajustarAudio } from '../../sonido/mesa';
import { sonar } from '../../sonido/sonar';
import { juego } from '../estado';
import { ir } from '../ir';
import { guardarPreferencias, preferencias } from '../preferencias';

const PESTANAS = {
  audio: { titulo: 'Audio', armar: audio },
  video: { titulo: 'Video', armar: video },
  ayuda: { titulo: 'Cómo jugar', armar: comoSeJuega },
  poderes: { titulo: 'Poderes', armar: manualPoderes }
};
type Pestana = keyof typeof PESTANAS;

/** La ventana de ajustes, abierta en una de sus pestañas */
export function ajustes(empieza: Pestana = 'audio') {
  const botones = Object.entries(PESTANAS)
    .map(([id, { titulo }]) => `<button role="tab" data-t="${id}">${titulo}</button>`)
    .join('');
  const n = el(`<section class="vent ajus" style="--an:800px" aria-label="Ajustes">
    <header>
      <div class="pest" role="tablist">${botones}</div>
      <button class="cierra" aria-label="Cerrar">${ICONO.x}</button>
    </header>
    <div class="cuerpo" role="tabpanel"></div>
  </section>`);
  n.querySelector<HTMLElement>('.cierra')!.onclick = cerrarModal;
  const cuerpo = n.querySelector<HTMLElement>('.cuerpo')!;
  const pestanas = todos('[data-t]', n);
  const ver = (cual: Pestana) => {
    for (const boton of pestanas) {
      boton.setAttribute('aria-selected', String(boton.dataset.t === cual));
    }

    cuerpo.replaceChildren(PESTANAS[cual].armar());
    if (!juego.demo && (cual === 'audio' || cual === 'video')) {
      cuerpo.append(botonDeSalir());
    }

    $('#modal').scrollTop = 0;
  };

  for (const boton of pestanas) {
    boton.onclick = () => ver(boton.dataset.t as Pestana);
  }

  modal(n);
  ver(empieza);
}

/* ---- audio ---- */

/** Cada volumen y con qué suena al soltarlo. La música ya se está escuchando */
const VOLUMENES: { cual: 'vInt' | 'vMun' | 'vMus'; titulo: string; muestra?: Sonido }[] = [
  { cual: 'vInt', titulo: 'Interfaz', muestra: 'voto' },
  { cual: 'vMun', titulo: 'Mundo', muestra: 'hoyo' },
  { cual: 'vMus', titulo: 'Música' }
];
function audio() {
  const n = el('<div class="ops"></div>');
  n.append(...VOLUMENES.map(volumen));
  return n;
}
function volumen({ cual, titulo, muestra }: (typeof VOLUMENES)[number]) {
  const n = el(`<label class="op vol">${titulo}
    <output></output>
    <input type="range" min="0" max="100" step="5" value="${Math.round(preferencias[cual] * 100)}">
    <i class="banderin"></i>
  </label>`);
  const barra = n.querySelector('input')!;
  const mostrar = () => {
    n.querySelector('output')!.textContent = `${barra.value} %`;
    barra.style.setProperty('--v', `${barra.value}%`);
  };

  mostrar();
  barra.oninput = () => {
    preferencias[cual] = Number(barra.value) / 100;
    mostrar();
    ajustarAudio(preferencias);
    guardarPreferencias();
  };

  barra.onchange = () => {
    if (muestra) {
      sonar(muestra);
    }
  };

  return n;
}

/* ---- video ---- */

const CALIDADES: Record<Calidad, string> = {
  auto: 'Automático',
  maxima: 'Máximos',
  alta: 'Altos',
  baja: 'Bajos'
};
const SOL = { no: 'Apagado', si: 'Prendido' };
function video() {
  const n = el('<div class="ops"></div>');
  n.append(
    eleccion('Gráficos', CALIDADES, preferencias.calidad, calidad => {
      preferencias.calidad = calidad;
      juego.escena.imagen.ponerCalidad(calidad);
    }),
    el(
      '<p class="nota">En automático, si el juego se traba baja de a poco la resolución y el resplandor. <b>Máximos</b> suma pisos que reflejan, sombras donde las cosas se tocan y más nitidez: se nota al jugar y pide una buena placa de video.</p>'
    ),
    eleccion('Sol', SOL, preferencias.sol ? 'si' : 'no', prendido => {
      preferencias.sol = prendido === 'si';
      juego.escena.imagen.ponerSol(preferencias.sol);
    }),
    el('<p class="nota">Prendido, las cosas hacen una sombra suave. Apagado, el juego corre más liviano.</p>')
  );

  // en los iPhone no existe
  if ('requestFullscreen' in document.documentElement) {
    n.append(botonPantallaCompleta());
  }

  return n;
}
/** Un renglón con varios botones, de los que se elige uno. Lo elegido se guarda */
function eleccion<Id extends string>(
  titulo: string,
  opciones: Record<Id, string>,
  elegida: Id,
  alElegir: (id: Id) => void
) {
  const n = el(`<div class="op"><span>${titulo}</span><div class="seg"></div></div>`);
  const botones = Object.keys(opciones).map(id => {
    const boton = el<HTMLButtonElement>(`<button>${opciones[id as Id]}</button>`);
    marcar(boton, id === elegida);
    boton.onclick = () => {
      alElegir(id as Id);
      guardarPreferencias();
      botones.forEach(b => marcar(b, b === boton));
    };
    return boton;
  });
  n.querySelector('.seg')!.append(...botones);
  return n;
}
function botonPantallaCompleta() {
  const n = el('<div><button class="b s">Pantalla completa</button></div>');
  n.querySelector('button')!.addEventListener('click', () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement
        .requestFullscreen()
        .catch(() => aviso('Este navegador no permite pantalla completa.'));
    }
  });
  return n;
}

/* ---- salir ---- */

/** Para abandonar una partida hay que tocar dos veces. Para dejar de probar un mapa, una */
function botonDeSalir() {
  const { prueba } = juego.partida.config;
  const n = el(`<div class="fila fin">
    <button class="b s err">${prueba ? 'Seguir editando' : 'Abandonar partida'}</button>
  </div>`);
  const boton = n.querySelector('button')!;
  boton.onclick = () => {
    if (prueba || boton.dataset.ok) {
      cerrarModal();
      ir.alInicio();
      return;
    }

    boton.dataset.ok = '1';
    boton.textContent = 'Tocá de nuevo para abandonar';
  };

  return n;
}
