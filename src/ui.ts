import './estilos.css';
import './aero.css';
import { iniciarAudio, sonar } from './audio';
import { CANCHAS } from './canchas/indice';
import { CLASES, colorDe, IDS, PODERES, type Clase, type IdPoder } from './configuracion/poderes';
import { PENA, PISO_TIEMPO, SIN_RELOJ } from './configuracion/reglas';
import { COLORES, type Tema } from './escena/temas';
import { I, IP } from './iconos';
import { canchaDe, temaDe } from './mapas/cancha';
import { misMapas } from './mapas/guardado';
import type { Mapa } from './mapas/tipos';
import type { Partida } from './partida/partida';
import { motivoNoUsar } from './partida/poderes';
import { posicionesFinales, premiosDeLaPartida } from './partida/resultados';
import type { Efecto, Ficha, Jugador } from './partida/tipos';
import type { DatosCancha } from './tipos';

export const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
export const txt = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Crea un elemento desde HTML propio; los nombres de jugadores pasan siempre por txt() */
export function el<T extends HTMLElement = HTMLElement>(html: string): T {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as T;
}
/** Carita de cada jugador: fondo de su color, ojos y boca según el número */
export function cara(c: number, i = c): string {
  const o = [
    [9, 14],
    [10, 13],
    [8, 15],
    [9, 14]
  ][i % 4];
  const b = ['M8 16q4 4 8 0z', 'M9 16.500h6', 'M9 15.500q3 5 6 0z', 'M9 17q3-3 6 0'][(i * 3 + 1) % 4];
  const s = [
    '<path d="M5 8l3-6 4 4 4-4 3 6z"/>',
    '<path d="M3 9a9 8 0 0 1 18 0z"/><path d="M12 9h12v2H12z"/>',
    '<circle cx="5" cy="5" r="3.500"/><circle cx="19" cy="5" r="3.500"/>',
    '<path d="M12 0l4 7H8z"/>'
  ][i % 4];
  return `<svg class="cara" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${COLORES[c][1]}"/><g fill="#1d1538" opacity=".78">${s}</g><g fill="#fff"><circle cx="${o[0]}" cy="11.500" r="2.700"/><circle cx="${o[1] + 1}" cy="11.500" r="2.700"/></g><g fill="#1d1538"><circle cx="${o[0] + 0.5}" cy="11.800" r="1.200"/><circle cx="${o[1] + 0.5}" cy="11.800" r="1.200"/></g><path d="${b}" fill="#1d1538" stroke="#1d1538" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
}
/** Los colores de la cancha pasan a la interfaz: las ventanas, los botones y las torres del HUD se arman con ellos */
/** jugando: la bahía cambia toda la interfaz, pero solo en la partida; el menú queda como siempre */
export function tema(t: Tema, jugando = true) {
  const u = t.ui;
  const s = document.documentElement.style;
  for (const [k, v] of Object.entries({
    ...u,
    pared: t.pared,
    piso: t.piso,
    bandera: t.bandera,
    mec1: t.mec[0],
    mec2: t.mec[1]
  })) {
    s.setProperty('--' + k, v);
  }

  document.documentElement.classList.toggle('tinta', !!t.tinta);
  document.documentElement.classList.toggle('aero', !!t.aero && jugando);
  $('meta[name=theme-color]').setAttribute('content', u.barra);
}
document.addEventListener(
  'click',
  e => {
    const b = (e.target as HTMLElement).closest('button');
    if (b) {
      iniciarAudio();
      if (!b.matches('.ran,[data-id]')) {
        sonar('boton');
      }
    }
  },
  true
);
/** Las barras de desplazamiento no se muestran nunca: si queda algo más abajo, lo avisa una flechita (.hay-mas en estilos.css) */
const vigiladas = new WeakSet<HTMLElement>();
function avisarMas(caja: HTMLElement) {
  const ver = () =>
    caja.classList.toggle('hay-mas', caja.scrollHeight - caja.clientHeight - caja.scrollTop > 24);
  requestAnimationFrame(ver);
  if (vigiladas.has(caja)) {
    return;
  }

  vigiladas.add(caja);
  caja.addEventListener('scroll', ver, { passive: true });
  addEventListener('resize', ver);
  new MutationObserver(() => requestAnimationFrame(ver)).observe(caja, { childList: true, subtree: true });
}
export function pantalla(n: HTMLElement | null, velo = false) {
  const p = $('#pantalla');
  p.replaceChildren(...(n ? [n] : []));
  p.classList.toggle('velo', velo);
  p.scrollTop = 0;
  avisarMas(p);
  if (n) {
    n.tabIndex = -1;
    n.focus({ preventScroll: true });
  }
}
export const hayPantalla = () => !!$('#pantalla').firstChild;
let alCerrar: (() => void) | null = null;
let antes: Element | null = null;
export function modal(n: HTMLElement, cerrar?: () => void) {
  if (!hayModal()) {
    antes = document.activeElement;
  }

  n.setAttribute('role', 'dialog');
  n.setAttribute('aria-modal', 'true');
  $('#modal').replaceChildren(n);
  avisarMas($('#modal'));
  alCerrar = cerrar || null;
  n.tabIndex = -1;
  n.focus({ preventScroll: true });
}
export function cerrarModal() {
  if (!hayModal()) {
    return;
  }

  $('#modal').replaceChildren();
  const f = alCerrar;
  alCerrar = null;
  (antes as HTMLElement | null)?.focus?.({ preventScroll: true });
  f?.();
}
export const hayModal = () => !!$('#modal').firstChild;
$('#modal').addEventListener('pointerdown', e => {
  if (e.target === $('#modal')) {
    cerrarModal();
  }
});
/** Ventana con barra de título */
export function ventana(
  titulo: string,
  ancho: number,
  cerrar?: () => void
): { n: HTMLElement; cuerpo: HTMLElement } {
  const n = el(
    `<section class="vent" style="--an:${ancho}px" aria-label="${titulo}"><header><h2>${titulo}</h2>${cerrar ? `<button class="cierra" aria-label="Cerrar">${I.x}</button>` : ''}</header><div class="cuerpo"></div></section>`
  );
  if (cerrar) {
    n.querySelector<HTMLElement>('.cierra')!.onclick = cerrar;
  }

  return { n, cuerpo: n.querySelector<HTMLElement>('.cuerpo')! };
}
/** El cubo "?" de la cancha convertido en poder: marco claro, tapa a la vista y el frente del color de su clase */
export const cubo = (id: IdPoder): string =>
  `<span class="cubo" style="--c:${colorDe(id)}">${CUBO}${PODERES[id].icono}</span>`;
const CUBO =
  '<svg class="cb" viewBox="0 0 64 70" aria-hidden="true"><path class="ta" d="M12 1h40c1.500 0 2.500.7 3.200 1.900L62 14H2L8.800 2.900C9.500 1.700 10.500 1 12 1z"/><path class="ma" d="M2 13h60v48a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z"/><path class="ab" d="M2 58.500h60V61a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7z"/><path class="fr" d="M9 18.500h46v36a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z"/><path class="so" d="M9 47h46v7.500a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z"/><path class="br" d="M9 18.500h46v3.500H9z"/></svg>';
/** Mensaje breve abajo, para lo que solo le importa a quien juega */
export function aviso(t: string) {
  const f = $('#avisos');
  const d = el('<div></div>');
  d.textContent = t;
  f.replaceChildren(d);
  setTimeout(() => d.remove(), 3200);
}
export function anuncio(t: string, sub = '', color = '#fff') {
  const d = el('<div></div>');
  d.textContent = t;
  d.style.setProperty('--k', color);
  if (sub) {
    const s = document.createElement('small');
    s.textContent = sub;
    d.append(s);
  }

  $('#anuncio').replaceChildren(d);
  setTimeout(() => d.remove(), 3400);
}
/** Ficha grande con el poder recién activado y la cara de quién lo usó */
export function insignia(id: IdPoder, j: Jugador, contra: boolean) {
  const c = $('#insignias');
  const d = el(
    `<div class="insi${contra ? ' contra' : ''}" style="--c:${colorDe(id)}">${cubo(id)}${cara(j.color, j.i)}<b>${PODERES[id].nombre}</b></div>`
  );
  c.append(d);
  while (c.children.length > 3) {
    c.firstChild!.remove();
  }

  setTimeout(() => d.remove(), 2600);
}
/* ---- tarjeta de una cancha ---- */
const foto = (id: string) => `${import.meta.env.BASE_URL}canchas/${id}.jpg`;
export function botonCancha(c: DatosCancha, al: () => void): HTMLButtonElement {
  const t = temaDe(c);
  const src = c.foto ?? foto(c.id);
  const b = el<HTMLButtonElement>(
    `<button class="cancha" aria-pressed="false" style="--pared:${t.pared};--barra:${t.ui.barra};--barra2:${t.ui.barra2}">${src ? `<img src="${src}" alt="" width="520" height="360">` : `<i class="sinfoto" style="--piso:${t.piso}">${I.bandera}</i>`}<span class="no">${txt(c.nombre)}<small>${txt(c.lema)}</small></span></button>`
  );
  b.onclick = al;
  return b;
}
/* ---- armar partida ---- */
/** Nicks de los bots: inventados, como de jugador, nunca nombres de persona. Hasta 9 letras: más largos se cortan en el celular */
const NOMBRES = [
  'xBochazo',
  'RobaHoyos',
  'NoScope18',
  'PixelRata',
  'Birdie404',
  'LagMaster',
  'GGolfito',
  'Turbito',
  'Rebotin_',
  'Lagarto77',
  'Zorrino64',
  'CapiVeloz',
  'ChoriXL',
  'YerbaMala',
  'Empanadix',
  'TeclaRota',
  'Nube9',
  'Tanquito',
  'TopoLoco',
  'BichoRaro',
  'DrRebote',
  'SrTrampa',
  'HoyoEn99',
  'ParONada',
  'CriptoGol',
  'NeonRana',
  'Vortex_7',
  'Chispazo',
  'Tornillo',
  'MedusaZ',
  'AFK_Total',
  'ModoAvion',
  'Cascote3D',
  'PatoLaser',
  'MoscaTsé',
  'Bunkerito',
  'RayoPum',
  'Glitchón',
  'Polenta_X',
  'Wasabina',
  'CactusPro',
  'Fantasmix'
];
export interface Armado {
  jugadores: Ficha[];
  modo: 'casual' | 'torneo';
  cancha: number;
  cuantas: number;
  /** un mapa propio, en lugar de una cancha del juego */ mapa?: Mapa;
}
export const libre = (l: { color: number }[]) => COLORES.findIndex((_, i) => !l.some(j => j.color === i));
export const nombreBot = (l: { nombre: string }[]) => {
  const q = NOMBRES.filter(n => !l.some(j => j.nombre === n));
  return q[(Math.random() * q.length) | 0] || 'Bot';
};
/** propios: también se pueden elegir los mapas hechos en este navegador */
export function selector(
  st: Pick<Armado, 'modo' | 'cancha' | 'cuantas' | 'mapa'>,
  propios = false
): HTMLElement {
  const mios = propios ? misMapas() : [];
  const n = el(
    `<div style="display:grid;gap:12px"><div class="seg"><button data-m="casual">Casual</button><button data-m="torneo">Torneo</button></div><p class="nota"></p><div></div></div>`
  );
  const caja = n.lastElementChild as HTMLElement;
  const ver = () => {
    n.querySelectorAll<HTMLElement>('[data-m]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.m === st.modo))
    );
    n.querySelector('.nota')!.textContent =
      st.modo === 'casual'
        ? `Una cancha de ${(st.mapa ?? CANCHAS[st.cancha]).hoyos.length} hoyo${(st.mapa ?? CANCHAS[st.cancha]).hoyos.length > 1 ? 's' : ''}. Al terminar se vota la próxima y el puntaje arranca de cero.`
        : 'Cada hoyo es de una cancha distinta, al azar, y van de más fácil a más difícil. El puntaje se suma y los poderes se conservan.';
    if (st.modo === 'casual') {
      caja.replaceChildren(
        ...(mios.length
          ? [
              el(`<h3 class="grupo">${I.lapiz}Mis mapas</h3>`),
              (() => {
                const g = el('<div class="canchas mios"></div>');
                for (const m of mios) {
                  const c = canchaDe({ i: 0, m });
                  const b = botonCancha(c, () => {
                    st.mapa = m;
                    tema(temaDe(c));
                    ver();
                  });
                  b.setAttribute('aria-pressed', String(st.mapa?.id === m.id));
                  g.append(b);
                }

                return g;
              })()
            ]
          : []),
        ...[false, true].flatMap(esp => {
          const g = el('<div class="canchas"></div>');
          CANCHAS.forEach((c, i) => {
            if (!!c.especial !== esp) {
              return;
            }

            const b = botonCancha(c, () => {
              st.cancha = i;
              st.mapa = undefined;
              tema(temaDe(c));
              ver();
            });
            b.setAttribute('aria-pressed', String(!st.mapa && i === st.cancha));
            g.append(b);
          });
          return [
            el(
              `<h3 class="grupo">${esp ? I.estrella + 'Canchas especiales' : I.bandera + 'Canchas clásicas'}</h3>`
            ),
            g
          ];
        })
      );
    } else {
      const g = el('<div class="seg"></div>');
      for (const k of [3, 6, 9]) {
        const b = el(`<button aria-pressed="${k === st.cuantas}">${k} hoyos</button>`);
        b.onclick = () => {
          st.cuantas = k;
          ver();
        };

        g.append(b);
      }

      caja.replaceChildren(g);
    }
  };

  n.querySelectorAll<HTMLElement>('[data-m]').forEach(
    b =>
      (b.onclick = () => {
        st.modo = b.dataset.m as 'casual';
        ver();
      })
  );
  ver();
  return n;
}
export function armar(
  titulo: string,
  st: Armado,
  op: { min: number; soloUno?: boolean },
  jugar: () => void,
  volver: () => void
) {
  const h = el(
    `<section class="vent" style="--an:780px"><header><h2></h2></header><div class="cuerpo"><div class="jugs"></div><div class="fila"><button class="b s" data-a="humano">${I.mas}Persona</button><button class="b s" data-a="bot">${I.mas}Bot</button><span class="nota"></span></div><div data-s></div><div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div></div></section>`
  );
  const l = h.querySelector<HTMLElement>('.jugs')!;
  h.querySelector('h2')!.textContent = titulo;
  if (op.soloUno) {
    (h.querySelector('[data-a]')!.parentElement as HTMLElement).hidden = true;
  }

  const ver = () => {
    l.replaceChildren(
      ...st.jugadores.map((j, i) => {
        const f = el(
          `<div class="jug"><button class="cbol" aria-label="Cambiar color (${COLORES[j.color][0]})" title="Cambiar color">${cara(j.color, i)}</button><input maxlength="12" aria-label="Nombre" autocomplete="off" spellcheck="false"><button class="tip">${j.tipo === 'bot' ? 'Bot' : 'Persona'}</button><button class="x" aria-label="Quitar">${I.x}</button></div>`
        );
        const n = f.querySelector('input')!;
        const [c, t, x] = f.querySelectorAll('button');
        n.value = j.nombre;
        n.oninput = () => {
          j.nombre = n.value;
        };

        n.onblur = () => {
          if (!n.value.trim()) {
            n.value = j.nombre = j.tipo === 'bot' ? nombreBot(st.jugadores) : `Jugador ${i + 1}`;
          }
        };

        c.onclick = () => {
          for (let k = 1; k <= COLORES.length; k++) {
            const q = (j.color + k) % COLORES.length;
            if (!st.jugadores.some(o => o !== j && o.color === q)) {
              j.color = q;
              break;
            }
          }

          ver();
        };

        t.onclick = () => {
          j.tipo = j.tipo === 'bot' ? 'humano' : 'bot';
          ver();
        };

        x.onclick = () => {
          st.jugadores.splice(i, 1);
          ver();
        };

        if (op.soloUno) {
          t.hidden = x.hidden = true;
        }

        x.style.visibility = st.jugadores.length > 1 ? '' : 'hidden';
        return f;
      })
    );
    const hum = st.jugadores.filter(j => j.tipo === 'humano').length;
    const no = !hum || st.jugadores.length < op.min;
    h.querySelector<HTMLButtonElement>('[data-j]')!.disabled = no;
    h.querySelectorAll<HTMLButtonElement>('[data-a]').forEach(b => (b.disabled = st.jugadores.length >= 8));
    h.querySelector('.fila .nota')!.textContent = !hum
      ? 'Hace falta al menos una persona.'
      : st.jugadores.length < op.min
        ? `Faltan jugadores: mínimo ${op.min}.`
        : hum > 1
          ? 'Con dos o más personas se juega por turnos, pasando el equipo.'
          : st.jugadores.length > 1
            ? 'Todos tiran a la vez, cada uno a su ritmo.'
            : '';
  };

  h.querySelectorAll<HTMLElement>('[data-a]').forEach(
    b =>
      (b.onclick = () => {
        const bot = b.dataset.a === 'bot';
        st.jugadores.push({
          nombre: bot ? nombreBot(st.jugadores) : `Jugador ${st.jugadores.length + 1}`,
          color: libre(st.jugadores),
          tipo: bot ? 'bot' : 'humano'
        });
        ver();
      })
  );
  h.querySelector('[data-s]')!.append(selector(st, true));
  h.querySelector<HTMLElement>('[data-j]')!.onclick = jugar;
  h.querySelector<HTMLElement>('[data-v]')!.onclick = volver;
  ver();
  pantalla(h, true);
}
/* ---- tabla ---- */
export function tablaPuntos(p: Partida, enCurso: boolean): HTMLElement {
  const filas = posicionesFinales(p);
  const hoyos = p.hoyos;
  const act = enCurso ? p.iT : -1;
  const total = (t: number[]) => t.reduce((a, b) => a + b, 0);
  const cel = (g: number | undefined, par: number, k: number) =>
    `<td class="${g === undefined ? '' : g < par ? 'bien' : g > par ? 'mal' : ''}${k === act ? ' act' : ''}">${g ?? '·'}</td>`;
  return el(`<div class="tabla-c"><table class="tabla"><thead><tr><th>${p.cfg.modo === 'torneo' ? 'Torneo' : txt(p.cancha.nombre)}</th>${hoyos.map((_, k) => `<th class="${k === act ? 'act' : ''}">${k + 1}</th>`).join('')}<th>Total</th></tr></thead><tbody>
  <tr><td>Par</td>${hoyos.map((h, k) => `<td class="${k === act ? 'act' : ''}">${h.par}</td>`).join('')}<td>${total(p.pares)}</td></tr>
  ${filas.map(({ j, total: t }) => `<tr><td><span class="n">${cara(j.color, j.i)}${txt(j.nombre)}</span></td>${hoyos.map((h, k) => cel(j.tarjeta[k] ?? (k === act && j.golpes ? j.golpes : undefined), h.par, k)).join('')}<td>${t}</td></tr>`).join('')}</tbody></table></div>`);
}
/** Tabla del podio, hoyo por hoyo */
export function tablaFinal(p: Partida): HTMLElement {
  const par = p.pares.reduce((a, b) => a + b, 0);
  const dif = (n: number) => {
    if (n === 0) {
      return 'E';
    }

    if (n > 0) {
      return `+${n}`;
    }

    return `−${-n}`;
  };

  // como en una tarjeta de golf de verdad: redondel bajo el par, cuadrado sobre el par, doble si son dos o más
  const marca = (g: number, q: number) => {
    if (g === 1) {
      return 'uno';
    }

    if (g < q) {
      return 'bien' + (q - g > 1 ? ' doble' : '');
    }

    if (g > q) {
      return 'mal' + (g - q > 1 ? ' doble' : '');
    }

    return '';
  };

  return el(
    `<div class="tabla-c"><table class="tabla fin${p.jug.length > 6 ? ' muchos' : ''}${p.pares.length > 6 ? ' largos' : ''}"><thead><tr><th></th><th>Hoyo</th>${p.pares.map((_, k) => `<th>${k + 1}</th>`).join('')}<th>Total</th><th>Par</th></tr></thead><tbody>${posicionesFinales(
      p
    )
      .map(
        ({ j, total, puesto }) =>
          `<tr class="q${puesto}"><td><b class="pz p${Math.min(4, puesto)}">${puesto}</b></td><td><span class="n">${cara(j.color, j.i)}<span>${txt(j.nombre)}</span></span></td>${j.tarjeta.map((g, k) => `<td><i class="gp ${marca(g, p.pares[k])}">${g}</i></td>`).join('')}<td class="tot">${total}</td><td><span class="dif ${total < par ? 'bien' : total > par ? 'mal' : ''}">${dif(total - par)}</span></td></tr>`
      )
      .join('')}</tbody></table></div>`
  );
}
const DIBUJO = { uno: I.bandera, reloj: I.reloj, mago: IP.steal, vacio: I.cae, hoyo: I.tirar };
const TONO = { uno: '#f0a010', reloj: '#1c9ad6', mago: '#a23be0', vacio: '#e5405e', hoyo: '#1fa85a' };
/** Los premios de la partida, uno por renglón */
export function tiraPremios(p: Partida): HTMLElement | null {
  const l = p.jug.length > 1 ? premiosDeLaPartida(p) : [];
  return l.length
    ? el(
        `<ul class="premios">${l.map(q => `<li style="--c:${TONO[q.id]}"><span class="ch">${DIBUJO[q.id]}</span><span class="quien">${cara(q.j.color, q.j.i)}<span>${txt(q.j.nombre)}</span></span><b>${q.nombre}</b><small>${q.dato}</small></li>`).join('')}</ul>`
      )
    : null;
}
/** Lo que se lee abajo mientras dura la ceremonia: una placa por puesto, y el botón para saltarla */
export function gala(alSaltar: () => void) {
  const n = el(
    '<section class="gala"><div class="placa" role="status"></div><button class="b s saltar">Saltar</button></section>'
  );
  const q = n.querySelector<HTMLElement>('.placa')!;
  n.querySelector('button')!.onclick = alSaltar;
  const poner = (h: string, c = '') => {
    q.className = 'placa ' + c;
    q.innerHTML = h;
    q.style.animation = 'none';
    void q.offsetWidth;
    q.style.animation = '';
  };

  return {
    n,
    titulo: (t: string, s: string) =>
      poner(`<span class="tx"><small>${s}</small><strong>${txt(t)}</strong></span>`, 'aper'),
    puesto: (k: number, l: { j: Jugador; total: number }[]) =>
      poner(
        `<b class="pz p${k}">${k}</b><span class="cs">${l.map(x => cara(x.j.color, x.j.i)).join('')}</span><span class="tx"><small>${k === 1 ? (l.length > 1 ? 'Empate en la punta' : 'Ganó la partida') : k === 2 ? 'Segundo puesto' : 'Tercer puesto'}</small><strong>${l.map(x => txt(x.j.nombre)).join(' y ')}</strong></span><span class="gs"><b>${l[0].total}</b>${l[0].total === 1 ? 'golpe' : 'golpes'}</span>`,
        'q' + k
      )
  };
}
const carteles = new Map<number, HTMLElement>();
/** Nombre y total arriba de cada pelota en la ceremonia */
export function rotulosPodio(
  l: { j: Jugador; total: number; puesto: number; x: number; y: number; abajo: boolean }[]
) {
  if (!l.length && !carteles.size) {
    return;
  }

  const vistos = new Set<number>();
  for (const q of l) {
    vistos.add(q.j.i);
    let n = carteles.get(q.j.i);
    if (!n) {
      n = el(
        `<div class="rot cartel${q.abajo ? ' abajo' : ''}"><b>${txt(q.j.nombre)}</b>${q.abajo ? '' : `<small>${q.total} ${q.total === 1 ? 'golpe' : 'golpes'}</small>`}</div>`
      );
      carteles.set(q.j.i, n);
      $('#rotulos').append(n);
    }

    n.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,${q.abajo ? 0 : -100}%)`;
  }

  for (const [i, n] of carteles) {
    if (!vistos.has(i)) {
      n.remove();
      carteles.delete(i);
    }
  }
}
/* ---- HUD ----
   Está armado con piezas de la cancha: el marcador es un tramo de torre que flota, los números van en
   cubos como los de los "?", el hoyo en su bandera, y las esquinas de abajo son torres que suben del vacío. */
export interface AccionesHud {
  camara(): void;
  centrar(): void;
  ojo(): void;
  tabla(): void;
  ajustes(): void;
  usar(k: number, de?: number): void;
  seguir(): void;
  apurar(): void;
  cancelar(): void;
  jugadores(si: boolean): void;
}
export interface Rotulo {
  i: number;
  j: Jugador;
  x: number;
  y: number;
  fx: Efecto[];
  /** cuánto se ve el nombre, de 0 a 1 */ nombre: number;
  blanco: boolean;
  mira?: boolean;
}
/** El poder que se está ubicando en la cancha */
export interface EnUso {
  j: number;
  id: IdPoder;
}
const BANDERA =
  '<svg viewBox="0 0 56 48" aria-hidden="true"><path class="as" d="M4 2.500a2.500 2.500 0 0 1 5 0V48H4z"/><path class="pa" d="M8 4h44l-9.500 14.500L52 33H8z"/><circle cx="25" cy="18.500" r="11.500"/></svg>';
const FX: Efecto[] = [
  'super',
  'fun',
  'ghost',
  'magnet',
  'steady',
  'chip',
  'zany',
  'guess',
  'sticky',
  'twisted',
  'toomany',
  'reversi'
];
export class Hud {
  private n = $('#hud');
  private q = new Map<string, HTMLElement>();
  private cache = new Map<string, string>();
  private rot = new Map<number, HTMLElement>();
  private log: string[] = [];
  private abierta = false;
  limpia = false;
  /** Poder preseleccionado: el primer clic lo elige y el segundo lo activa. j: de quién es */
  pre: { j: number; k: number; id: IdPoder } | null = null;
  private encima: { j: number; k: number; id: IdPoder } | null = null;
  private uso: EnUso | null = null;
  private dueno = 0;
  private mano: IdPoder[] = [];

  constructor(
    private ac: AccionesHud,
    private alBlanco: (i: number) => void
  ) {
    this.n.innerHTML = `<div class="barra" role="status"><span class="hoyo"><i>HOLE</i><span class="band">${BANDERA}<b data-q="hoyo"></b></span></span><span><i>PAR</i><b data-q="par"></b></span><span><i>STROKE</i><b data-q="golpes"></b></span><span class="tiempo"><i>TIMER</i><b data-q="reloj" role="timer"></b></span></div>
    <div class="esq iz"><button class="cu" data-h="camara" aria-label="Cambiar de cámara" title="Cambiar cámara (C)">${I.camara}<sub data-q="cam">1</sub></button><button class="cu" data-h="ojo" data-q="ojo" aria-label="Ocultar o mostrar la interfaz" title="Vista limpia (H)">${I.ojo}</button></div>
    <div class="esq de"><button class="cu" data-h="centrar" aria-label="Centrar la cámara detrás de la pelota" title="Centrar cámara (F)">${I.centro}</button><button class="cu" data-h="ajustes" aria-label="Ajustes y ayuda" title="Ajustes y ayuda (Esc)">${I.ajustes}</button></div>
    <div class="males" data-q="males"></div>
    <div class="ficha"><div class="feed" data-q="feed" aria-live="polite" hidden></div><div class="torre">
    <div class="tit"><button data-a="abre" aria-expanded="false" aria-label="Desplegar la tarjeta">SCORECARD</button><button class="mc" data-h="tabla" aria-label="Ver la tabla completa" title="Tabla completa (T)">${I.copa}</button><button class="mc flecha" data-a="abre" tabindex="-1" aria-hidden="true">${I.sube}</button></div>
    <div class="mini" data-q="mini" hidden></div><label class="ver">Show Players<button class="llave" role="switch" aria-checked="true" aria-label="Show Players"><i>OFF</i><i>ON</i></button></label></div></div>
    <div class="pista" data-q="pista" hidden></div><div class="reserva" data-q="reserva" hidden></div><div class="ranuras" data-q="ranuras">${[0, 1, 2].map(k => `<button class="ran" data-k="${k}"><i class="base"></i><span class="alza"></span><kbd>${k + 1}</kbd></button>`).join('')}</div><div class="globo" data-q="globo" role="status" hidden></div>`;
    this.n.querySelectorAll<HTMLElement>('[data-q]').forEach(e => this.q.set(e.dataset.q!, e));
    this.n
      .querySelectorAll<HTMLElement>('[data-h]')
      .forEach(b => (b.onclick = () => ac[b.dataset.h as 'tabla']()));
    this.n.querySelectorAll<HTMLElement>('[data-a=abre]').forEach(
      b =>
        (b.onclick = () => {
          this.abierta = !this.abierta;
          this.n.classList.toggle('abierta', this.abierta);
          this.q.get('mini')!.hidden = !this.abierta;
          b.setAttribute('aria-expanded', String(this.abierta));
        })
    );
    const v = this.n.querySelector<HTMLElement>('.llave')!;
    v.onclick = () => {
      const si = v.getAttribute('aria-checked') !== 'true';
      v.setAttribute('aria-checked', String(si));
      ac.jugadores(si);
    };

    const cual = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('.ran.hay,.reserva [data-id]');
      return b ? { b, k: +b.dataset.k!, de: b.dataset.j === undefined ? undefined : +b.dataset.j } : null;
    };

    for (const z of ['ranuras', 'reserva']) {
      const n = this.q.get(z)!;
      n.addEventListener('click', e => {
        const c = cual(e);
        if (c) {
          this.tocar(c.k, c.de);
        }
      });
      n.addEventListener('pointerover', e => {
        const c = cual(e);
        if (c && e.pointerType === 'mouse') {
          this.encima = { j: c.de ?? this.dueno, k: c.k, id: c.b.dataset.id as IdPoder };
        }
      });
      n.addEventListener('pointerout', e => {
        if (e.pointerType === 'mouse') {
          this.encima = null;
        }
      });
    }

    // tocar afuera lo suelta. Girar la cámara o cambiarla, no
    document.addEventListener(
      'pointerdown',
      e => {
        if (this.pre && e.button === 0 && !(e.target as HTMLElement).closest('.ran,.reserva,.globo,.esq')) {
          this.soltar(true);
        }
      },
      true
    );
    $('#rotulos').addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('.rot.blanco');
      if (b) {
        this.alBlanco(+b.dataset.i!);
      }
    });
  }

  /** Un clic, un toque o una tecla sobre un poder. El primero lo elige y el segundo lo activa, sin importar cuánto tardes */
  tocar(k: number, de?: number) {
    const j = de ?? this.dueno;
    const id = (
      de === undefined
        ? this.mano[k]
        : this.n.querySelector<HTMLElement>(`.reserva [data-j="${j}"][data-k="${k}"]`)?.dataset.id
    ) as IdPoder | undefined;
    if (!id) {
      return;
    }

    if (this.uso) {
      const igual = this.uso.j === j && this.uso.id === id;
      this.ac.cancelar();
      if (igual) {
        return;
      }
    }

    if (this.pre?.j === j && this.pre.k === k) {
      if (!this.n.querySelector('.globo.no')) {
        this.pre = null;
      }

      this.ac.usar(k, de);
      return;
    }

    this.pre = { j, k, id };
    sonar('elige');
    navigator.vibrate?.(10);
  }

  /** Suelta el poder elegido sin gastarlo. Devuelve si había uno */
  soltar(suena = false): boolean {
    if (!this.pre) {
      return false;
    }

    this.pre = this.encima = null;
    if (suena) {
      sonar('suelta');
    }

    return true;
  }

  ver(si: boolean) {
    this.n.hidden = !si;
    if (!si) {
      this.rotulos([]);
      this.soltar();
      this.log = [];
      this.html('feed', '');
      this.q.get('feed')!.hidden = true;
      $('#insignias').replaceChildren();
    }
  }

  alternarLimpia() {
    this.limpia = !this.limpia;
    this.soltar();
    this.n.classList.toggle('limpia', this.limpia);
    this.q.get('ojo')!.innerHTML = this.limpia ? I.ojoNo : I.ojo;
  }

  private html(k: string, h: string) {
    if (this.cache.get(k) === h) {
      return false;
    }

    this.cache.set(k, h);
    this.q.get(k)!.innerHTML = h;
    return true;
  }

  /** Línea del registro. {a}, {b}: jugadores; {p}: poder */
  linea(hoyo: number, t: string, a?: Jugador, b?: Jugador, p?: IdPoder) {
    const n = (j?: Jugador) => (j ? `<b style="--c:${COLORES[j.color][1]}">${txt(j.nombre)}</b>` : '');
    this.log.push(
      `<p style="--c:${a ? COLORES[a.color][1] : '#fff'}"><i>[Hoyo ${hoyo}]</i> ${txt(t)
        .replace('{a}', n(a))
        .replace('{b}', n(b))
        .replace('{p}', p ? `<b class="po" style="--c:${colorDe(p)}">${PODERES[p].nombre}</b>` : '')}</p>`
    );
    if (this.log.length > 5) {
      this.log.shift();
    }

    this.html('feed', this.log.join(''));
    this.q.get('feed')!.hidden = false;
  }

  actualizar(p: Partida, yo: Jugador | null, camara: number, uso: EnUso | null) {
    const q = p.turno || yo;
    const s = q ? Math.max(0, Math.ceil(q.reloj)) : 0;
    this.html('hoyo', String(p.iT + 1));
    this.html('par', String(p.m.par));
    if (this.html('golpes', q ? String(q.golpes) : '–')) {
      this.salta('golpes');
    }

    this.html(
      'reloj',
      q ? (s > SIN_RELOJ ? '∞' : `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`) : '–'
    );
    this.q.get('reloj')!.classList.toggle('apuro', !!q && s <= 10 && q.fase !== 'listo');
    this.html('cam', String(camara));
    // con más de 6 hoyos se ven los 6 de alrededor
    const iT = p.iT;
    const nh = p.hoyos.length;
    const d0 = Math.max(0, Math.min(nh - 6, iT - 3));
    const ver = Array.from({ length: Math.min(6, nh) }, (_, k) => d0 + k);
    this.q.get('mini')!.style.setProperty('--n', String(ver.length));
    this.html(
      'mini',
      `<div class="r cab"><span></span>${ver.map(k => `<em class="${k === iT ? 'act' : ''}">${k + 1}</em>`).join('')}<strong>Σ</strong></div>` +
        [...p.jug]
          .sort((a, b) => suma(a) - suma(b) || a.i - b.i)
          .map(
            j =>
              `<div class="r${j === q ? ' yo' : ''}"><span>${cara(j.color, j.i)}<u>${txt(j.nombre)}</u></span>${ver
                .map(k => {
                  const g = j.tarjeta[k] ?? (k === iT && j.golpes ? j.golpes : undefined);
                  return `<em class="${k === iT ? 'act' : ''}">${g ?? '·'}</em>`;
                })
                .join('')}<strong>${suma(j)}</strong></div>`
          )
          .join('')
    );
    const fx =
      q && q.tipo === 'humano'
        ? FX.filter(k => (q.fase === 'rueda' && !q.empujado ? q.tiro : q.prox)[k])
        : [];
    const chip = (k: IdPoder, t = '') =>
      `<span style="--c:${colorDe(k)}">${PODERES[k].icono}${PODERES[k].nombre}${t}</span>`;
    this.html(
      'males',
      fx.map(k => chip(k)).join('') +
        (q && q.repele > 0 ? chip('unlova', ` ${Math.ceil(q.repele)} s`) : '') +
        (q && q.gas > 0 ? chip('gas', ` ${Math.ceil(q.gas)} s`) : '') +
        (p.en.moco ? chip('walls') : '') +
        (p.en.hielo ? chip('ice') : '') +
        p.en.rafagas
          .map(r => chip('wind', r.fin > 1e8 ? '' : ` ${Math.max(0, Math.ceil(r.fin - p.en.t))} s`))
          .join('')
    );
    const d = q && q.tipo === 'humano' ? q : null;
    this.uso = uso;
    this.dueno = d?.i ?? -1;
    this.mano = d?.poderes ?? [];
    // lo elegido sigue a su poder aunque cambie de casillero; si ya no lo tiene o dejó de ser su turno, se suelta
    const P = this.pre;
    if (P) {
      const l = p.jug[P.j]?.poderes ?? [];
      const k = l[P.k] === P.id ? P.k : l.indexOf(P.id);
      if (k < 0 || p.estado !== 'juego' || (P.j !== this.dueno && !p.esperando(p.jug[P.j]))) {
        this.pre = null;
      } else {
        P.k = k;
      }
    }

    // por turnos: los poderes de quienes ya embocaron quedan a mano para usarlos contra el resto
    const res = p.cfg.turnos
      ? p.jug
          .filter(j => j.tipo === 'humano' && j !== d && p.esperando(j))
          .map(j => ({ j, l: j.poderes.map((id, k) => ({ id, k })).filter(x => !motivoNoUsar(p, j, x.id)) }))
          .filter(x => x.l.length)
      : [];
    const pre = (j: number, k: number) => this.pre?.j === j && this.pre.k === k;
    const usa = (j: number, id: IdPoder) => uso?.j === j && uso.id === id;
    this.q.get('reserva')!.hidden = !res.length;
    this.html(
      'reserva',
      res
        .map(
          ({ j, l }) =>
            `<div>${cara(j.color, j.i)}${l.map(({ id, k }) => `<button class="${pre(j.i, k) ? 'pre' : usa(j.i, id) ? 'uso' : ''}" data-j="${j.i}" data-k="${k}" data-id="${id}" aria-pressed="${pre(j.i, k)}" aria-label="${txt(j.nombre)}: ${PODERES[id].nombre}. El primer toque lo elige y el segundo lo activa">${cubo(id)}</button>`).join('')}</div>`
        )
        .join('')
    );
    const ra = this.q.get('ranuras')!;
    ra.hidden = !d;
    if (d) {
      const cl = d.poderes
        .map((k, i) => `${k}${motivoNoUsar(p, d, k) ? 0 : 1}${pre(d.i, i) ? 'p' : usa(d.i, k) ? 'u' : ''}`)
        .join();
      if (this.cache.get('ran') !== cl) {
        this.cache.set('ran', cl);
        ra.classList.toggle('conpre', this.pre?.j === d.i);
        ra.querySelectorAll<HTMLElement>('.ran').forEach((b, k) => {
          const x = d.poderes[k];
          const e = !!x && pre(d.i, k);
          const u = !!x && usa(d.i, x) && d.poderes.indexOf(x) === k;
          b.classList.toggle('hay', !!x);
          b.classList.toggle('pre', e);
          b.classList.toggle('uso', u);
          b.setAttribute('aria-pressed', String(e || u));
          b.setAttribute(
            'aria-label',
            x
              ? `${PODERES[x].nombre}. ${e ? 'Elegido: tocá otra vez para activarlo' : 'Tocá para elegirlo'}`
              : `Casillero ${k + 1} vacío`
          );
          b.classList.toggle('no', !!x && !!motivoNoUsar(p, d, x));
          if (b.dataset.id !== (x ?? '')) {
            b.dataset.id = x ?? '';
            b.querySelector('.alza')!.innerHTML = x ? cubo(x) : '';
            b.style.setProperty('--c', x ? colorDe(x) : '');
            if (x) {
              b.classList.remove('entra');
              void b.offsetWidth;
              b.classList.add('entra');
            }
          }
        });
      }
    }

    this.ficha(p);
  }

  private salta(k: string) {
    const n = this.q.get(k)!;
    n.classList.remove('salta');
    void n.offsetWidth;
    n.classList.add('salta');
  }

  /** La ficha que sale del cubo elegido: qué hace y cómo se activa. Con el mouse encima, sin elegir, también se ve */
  private ficha(p: Partida) {
    const g = this.q.get('globo')!;
    const x = this.pre ?? (this.uso ? null : this.encima);
    const j = x && p.jug[x.j];
    if (!x || !j || j.poderes[x.k] !== x.id) {
      g.hidden = true;
      this.n.classList.remove('eligiendo');
      return;
    }

    const P = PODERES[x.id];
    const no = motivoNoUsar(p, j, x.id);
    const el = !!this.pre;
    const mouse = matchMedia('(hover:hover)').matches;
    const n = x.j === this.dueno ? x.k + 1 : 0;
    const b = this.n.querySelector<HTMLElement>(
      n ? `.ran[data-k="${x.k}"]` : `.reserva [data-j="${x.j}"][data-k="${x.k}"]`
    );
    this.n.classList.toggle('eligiendo', el);
    g.classList.toggle('no', !!no);
    g.classList.toggle('pre', el);
    g.classList.toggle('alto', !n);
    if (
      this.html(
        'globo',
        `<b>${P.nombre}</b><em>${CLASES[P.clase].nombre}</em><p>${P.desc}</p><small>${no || (el ? `${mouse ? 'Otro clic' : 'Tocalo de nuevo'} para ${P.pide === 'rival' ? 'elegir a quién' : P.pide === 'punto' ? 'elegir dónde' : P.pide === 'viento' ? 'elegir hacia dónde' : 'activarlo'}${mouse && n ? ` <kbd>${n}</kbd>` : ''}` : 'Clic para elegirlo')}</small>`
      )
    ) {
      g.style.setProperty('--c', colorDe(x.id));
    }

    g.hidden = false;
    if (b) {
      const r = b.getBoundingClientRect();
      const w = g.getBoundingClientRect();
      g.style.setProperty(
        '--fx',
        `${Math.max(18, Math.min(w.width - 18, w.right - r.left - r.width / 2)).toFixed(0)}px`
      );
    }
  }

  pista(h: string, botones: ('seguir' | 'cancelar' | 'apurar')[] = []) {
    const n = this.q.get('pista')!;
    const T = { seguir: 'Ver otro', cancelar: 'Cancelar<kbd>Esc</kbd>', apurar: 'Adelantar' };
    n.hidden = !h;
    if (
      this.html('pista', h ? `<span>${h}</span>${botones.map(b => `<button>${T[b]}</button>`).join('')}` : '')
    ) {
      n.querySelectorAll('button').forEach((b, i) => (b.onclick = () => this.ac[botones[i]]()));
    }
  }

  /** Arriba de cada pelota: sus efectos, la cara si se la puede elegir y, al empezar la partida, el nombre por un momento */
  rotulos(l: Rotulo[]) {
    const vistos = new Set<number>();
    for (const r of l) {
      vistos.add(r.i);
      let n = this.rot.get(r.i);
      if (!n) {
        n = el(
          `<div class="rot" data-i="${r.i}"><span class="fxs"></span>${cara(r.j.color, r.j.i)}<b>${txt(r.j.nombre)}</b></div>`
        );
        this.rot.set(r.i, n);
        $('#rotulos').append(n);
      }

      const k = r.fx.join();
      if (n.dataset.fx !== k) {
        n.dataset.fx = k;
        n.firstElementChild!.innerHTML = r.fx
          .map(
            f =>
              `<i style="--c:${colorDe(f)}">${f === 'super' ? 'XL' : f === 'fun' ? 'XS' : PODERES[f].icono}</i>`
          )
          .join('');
      }

      n.classList.toggle('nom', r.nombre > 0);
      n.style.setProperty('--nom', r.nombre.toFixed(2));
      n.classList.toggle('blanco', r.blanco);
      n.classList.toggle('mira', !!r.mira);
      n.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`;
    }

    for (const [i, n] of this.rot) {
      if (!vistos.has(i)) {
        n.remove();
        this.rot.delete(i);
      }
    }
  }
}
const suma = (j: Jugador) => j.tarjeta.reduce((a, b) => a + b, 0);
/* ---- ayuda: textos que usa la ventana de ajustes ---- */
export function comoSeJuega(): HTMLElement {
  return el(`<div class="como"><div class="tres"><div>${I.tirar}<b>Tirar</b><p>Con el botón izquierdo o un dedo, arrastrá hacia atrás desde cualquier parte de la pantalla y soltá. Cada punta blanca es un poco más de fuerza: con una la pelota apenas se mueve y con 10 sale al máximo. Si soltás antes de la primera, no tirás. Clic derecho o Esc cancelan.</p></div><div>${I.camara}<b>Cámara</b><p>Arrastrá con el botón derecho, o con dos dedos. La tecla C alterna entre seguir la pelota y ver todo el hoyo.</p></div><div>${I.zoom}<b>Zoom</b><p>Con la rueda del mouse, o pellizcando la pantalla. F vuelve a centrar la cámara detrás de la pelota.</p></div></div>
  <ul class="pasos"><li>La mira se mueve de lado a lado: el tirador dorado marca el centro y las puntas blancas van y vienen. La pelota sale para donde estén las puntas cuando soltás.</li><li>Gana quien suma menos golpes en los 6 hoyos. No hay límite de tiros. Si caés al vacío, volvés a donde estabas y solo cuenta el tiro que hiciste.</li><li>Si se te acaba el reloj sin embocar, anotás los golpes que llevabas más ${PENA}, con un mínimo de ${PISO_TIEMPO} sobre el par.</li><li>En las rampas la pelota siempre se va para abajo, y los saltadores la levantan hacia donde venía rodando.</li><li>Si hay varias copas con un número pintado, embocar suma esos golpes: la verde (<b>+0</b>) es la buena, la naranja suma 1 y la roja, 2.</li><li>Los cubos <b>?</b> dan un poder al azar. Podés llevar 3; con las manos llenas, el nuevo se pierde.</li></ul>
  <h3>Teclado</h3><p class="teclas"><kbd>←</kbd><kbd>→</kbd> apuntar <kbd>Espacio</kbd> mantené para cargar, soltá para tirar <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> elegir un poder; otra vez, activarlo <kbd>Q</kbd><kbd>E</kbd> girar la cámara <kbd>C</kbd> cambiarla <kbd>F</kbd> centrarla <kbd>H</kbd> ocultar interfaz <kbd>T</kbd> tabla <kbd>Esc</kbd> cancelar o abrir ajustes</p></div>`);
}
export function manualPoderes(): HTMLElement {
  return el(
    `<div class="como"><p>Se usan con la pelota quieta. El <b>primer clic</b> sobre el cubo lo elige: se levanta, crece y muestra qué hace. El <b>segundo clic</b> lo activa. Con las teclas <b>1</b>, <b>2</b> y <b>3</b> es igual. Si te arrepentís, tocá afuera o apretá <b>Esc</b>: no se gasta. Si el poder pide un lugar o un rival, lo elegís en la cancha. Después de embocar también podés usar los grupales, los de entorno y Steal Power Up, mientras el resto sigue jugando.</p>${(
      Object.keys(CLASES) as Clase[]
    )
      .map(
        c =>
          `<h3 style="--c:${CLASES[c].color}"><i></i>${CLASES[c].nombre}<small>${CLASES[c].desc}</small></h3><div class="manual">${IDS.filter(
            k => PODERES[k].clase === c
          )
            .map(
              k =>
                `<div style="--c:${colorDe(k)}">${cubo(k)}<p><b>${PODERES[k].nombre}.</b> ${PODERES[k].desc}</p></div>`
            )
            .join('')}</div>`
      )
      .join('')}</div>`
  );
}
