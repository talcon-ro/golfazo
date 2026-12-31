/* La pestaña Video de los ajustes: el nivel de gráficos, y cada cosa por separado para quien quiera retocarla */

import type { Estilo } from '../../configuracion/estilos';
import { type Detalle, type Graficos } from '../../configuracion/niveles';
import { aviso } from '../../interfaz/avisos';
import { el, marcar } from '../../interfaz/dom';
import { juego } from '../estado';
import { detalleActual, elegirGraficos, ponerEstilo, retocarGraficos } from '../graficos';
import { guardarPreferencias, preferencias } from '../preferencias';

const LOS_ESTILOS: Record<Estilo, { titulo: string; nota: string }> = {
  normal: { titulo: 'Normal', nota: 'Con los personajes del fondo, las caritas y el confeti.' },
  menosCuqui: {
    titulo: 'Menos cuqui',
    nota: 'Los mismos colores, sin personajes ni caritas, con letra derecha y paneles lisos.'
  },
  nadaCuqui: {
    titulo: 'Nada cuqui',
    nota: 'Además, sin confeti ni sorpresas en el cielo, y con todo más plano. Sigue siendo colorido.'
  }
};
/** Cómo se llama cada nivel y qué se dice de él */
const NIVELES: Record<Graficos, { titulo: string; nota: string }> = {
  auto: { titulo: 'Automático', nota: 'Se acomoda solo a tu equipo, para que se vea bien y no se trabe.' },
  muyBajo: { titulo: 'Muy bajos', nota: 'Lo justo para jugar fluido en equipos viejos.' },
  bajo: { titulo: 'Bajos', nota: 'Para celulares y computadoras modestas.' },
  medio: { titulo: 'Medios', nota: 'Con texturas y toda la gente del fondo.' },
  medioAlto: { titulo: 'Medios altos', nota: 'A toda la resolución de la pantalla, con resplandor.' },
  alto: { titulo: 'Altos', nota: 'Suma sombras suaves donde las cosas se tocan.' },
  muyAlto: {
    titulo: 'Muy altos',
    nota: 'Suma pisos que reflejan, el fondo fuera de foco y mucha más nitidez. Pide una buena placa de video.'
  },
  personalizado: { titulo: 'Personalizados', nota: 'A tu gusto. Elegí un nivel para volver a empezar.' }
};

/** Lo que se retoca de a uno. Cada opción: qué vale y cómo se llama */
type Retoque = { cual: keyof Detalle; titulo: string; opciones: [valor: number | boolean, nombre: string][] };
const NO_SI: Retoque['opciones'] = [
  [false, 'No'],
  [true, 'Sí']
];
const RETOQUES: Retoque[] = [
  {
    cual: 'bordes',
    titulo: 'Bordes suaves',
    opciones: [
      [0, 'No'],
      [2, 'Algo'],
      [4, 'Mucho']
    ]
  },
  { cual: 'texturas', titulo: 'Texturas', opciones: NO_SI },
  {
    cual: 'personajes',
    titulo: 'Gente del fondo',
    opciones: [
      [false, 'Poca'],
      [true, 'Toda']
    ]
  },
  { cual: 'resplandor', titulo: 'Resplandor', opciones: NO_SI },
  { cual: 'contacto', titulo: 'Sombra suave', opciones: NO_SI },
  { cual: 'reflejos', titulo: 'Reflejos', opciones: NO_SI },
  { cual: 'desenfoque', titulo: 'Fondo borroso', opciones: NO_SI }
];

/** Un control: lo que se ve, y cómo se pone al día cuando cambian los gráficos */
interface Control {
  n: HTMLElement;
  mostrar: () => void;
}

export function video() {
  const controles: Control[] = [];
  const ponerAlDia = () => controles.forEach(control => control.mostrar());
  const nota = el('<p class="nota"></p>');
  const notaDelEstilo = el('<p class="nota"></p>');
  const estilo = botonera({
    titulo: 'Estilo',
    opciones: Object.entries(LOS_ESTILOS).map(([id, { titulo }]) => [id as Estilo, titulo]),
    elegida: () => preferencias.estilo,
    alElegir: elegido => {
      ponerEstilo(elegido);
      ponerAlDia();
    }
  });
  const niveles = botonera({
    titulo: 'Gráficos',
    opciones: Object.entries(NIVELES).map(([id, { titulo }]) => [id as Graficos, titulo]),
    elegida: () => preferencias.graficos,
    alElegir: graficos => {
      elegirGraficos(graficos);
      ponerAlDia();
    }
  });
  niveles.n.classList.add('niveles');
  const retoques = RETOQUES.map(({ cual, titulo, opciones }) => {
    const control = botonera({
      titulo,
      opciones,
      elegida: () => detalleActual()[cual],
      alElegir: valor => {
        retocarGraficos({ [cual]: valor });
        ponerAlDia();
      }
    });
    // para esconder la que no hace nada en los estilos menos cuquis
    control.n.classList.add(cual);
    return control;
  });
  const sol = botonera({
    titulo: 'Sombra del sol',
    opciones: NO_SI,
    elegida: () => preferencias.sol,
    alElegir: prendido => {
      preferencias.sol = !!prendido;
      juego.escena.imagen.ponerSol(preferencias.sol);
      guardarPreferencias();
      ponerAlDia();
    }
  });
  const laNota = { n: nota, mostrar: () => (nota.textContent = NIVELES[preferencias.graficos].nota) };
  const laDelEstilo = {
    n: notaDelEstilo,
    mostrar: () => (notaDelEstilo.textContent = LOS_ESTILOS[preferencias.estilo].nota)
  };
  const laResolucion = resolucion(ponerAlDia);
  const finos = [...retoques, sol];
  controles.push(estilo, laDelEstilo, niveles, laNota, laResolucion, ...finos);

  const losFinos = el('<div class="finos"></div>');
  losFinos.append(...finos.map(control => control.n));
  const nodo = el('<div class="ops"></div>');
  nodo.append(estilo.n, notaDelEstilo, niveles.n, nota, laResolucion.n, losFinos);
  // en los iPhone no existe
  if ('requestFullscreen' in document.documentElement) {
    nodo.append(botonPantallaCompleta());
  }

  ponerAlDia();
  return nodo;
}

/** Un renglón con varios botones, de los que se elige uno */
function botonera<Valor extends string | number | boolean>({
  titulo,
  opciones,
  elegida,
  alElegir
}: {
  titulo: string;
  opciones: [Valor, string][];
  elegida: () => Valor;
  alElegir: (valor: Valor) => void;
}): Control {
  const nodo = el(`<div class="op"><span>${titulo}</span><div class="seg"></div></div>`);
  const botones = opciones.map(([valor, nombre]) => {
    const boton = el<HTMLButtonElement>(`<button>${nombre}</button>`);
    boton.onclick = () => alElegir(valor);
    return { boton, valor };
  });
  nodo.querySelector('.seg')!.append(...botones.map(({ boton }) => boton));
  return {
    n: nodo,
    mostrar: () => {
      const actual = elegida();
      botones.forEach(({ boton, valor }) => marcar(boton, valor === actual));
    }
  };
}

/** La resolución va en una barra, como el volumen. Se aplica al soltarla */
function resolucion(alCambiar: () => void): Control {
  const nodo = el(`<label class="op vol">Resolución
    <output></output>
    <input type="range" min="50" max="200" step="5">
    <i class="banderin"></i>
  </label>`);
  const barra = nodo.querySelector('input')!;
  const escribir = () => {
    nodo.querySelector('output')!.textContent = `${barra.value} %`;
    barra.style.setProperty('--v', `${((Number(barra.value) - 50) / 150) * 100}%`);
  };

  barra.oninput = escribir;
  barra.onchange = () => {
    retocarGraficos({ resolucion: Number(barra.value) / 100 });
    alCambiar();
  };

  return {
    n: nodo,
    mostrar: () => {
      barra.value = String(Math.round(detalleActual().resolucion * 100));
      escribir();
    }
  };
}

function botonPantallaCompleta() {
  const nodo = el('<div><button class="b s">Pantalla completa</button></div>');
  nodo.querySelector('button')!.addEventListener('click', () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement
        .requestFullscreen()
        .catch(() => aviso('Este navegador no permite pantalla completa.'));
    }
  });
  return nodo;
}
