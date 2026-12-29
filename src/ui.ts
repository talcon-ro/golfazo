import './estilos.css';
import { TEMAS, COLORES } from './escena/temas';
import { CANCHAS } from './canchas';
import { CLASES, colorDe, PODERES, IDS, type Clase, type IdPoder } from './poderes';
import { PENA, PISO_TIEMPO, type Efecto, type Ficha, type Jugador, type Partida } from './partida';
import { sonar, iniciarAudio } from './audio';

export const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const ico = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/** Iconos de píxeles: cada fila es un renglón de una grilla de 12 */
const pix = (...f: string[]) => `<svg class="ip" viewBox="0 0 12 ${f.length}" aria-hidden="true"><path d="${f.map((r, y) => [...r].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
export const I = {
  camara: pix('..##..##....', '.####.####..', '..##..##....', '#########..#', '#########.##', '####.########', '###..########', '####.########', '####.####.##', '###...###..#').replaceAll('viewBox="0 0 12 10"', 'viewBox="0 0 13 10"'),
  ojo: pix('...######...', '.##......##.', '##...##...##', '#...####...#', '#...####...#', '##...##...##', '.##......##.', '...######...'), ojoNo: pix('#..######...', '.##......##.', '#.#..##...##', '#..#.###...#', '#...#.##...#', '##...#....##', '.##...#..##.', '...####.#...', '.........#..'),
  ajustes: pix('....####....', '.#..####..#.', '###########.', '.##########.', '.####..####.', '####....####', '####....####', '.####..####.', '.##########.', '###########.', '.#..####..#.', '....####....'), centro: pix('.....##.....', '.....##.....', '...######...', '..#......#..', '..#..##..#..', '##...##...##', '##...##...##', '..#..##..#..', '..#......#..', '...######...', '.....##.....', '.....##.....'),
  copa: pix('..########..', '############', '#.########.#', '#.########.#', '##.######.##', '.#.######.#.', '....####....', '.....##.....', '.....##.....', '...######...', '...######...'), sube: pix('............', '.....##.....', '....####....', '...######...', '..########..', '.##########.', '............'),
  x: ico('<path d="M6 6l12 12M18 6L6 18"/>'), solo: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'),
  bots: ico('<path d="M5 9h14v10H5zM12 9V5M9 13.500v1M15 13.500v1M2 13v3M22 13v3"/><circle cx="12" cy="4" r="1"/>'), turnos: ico('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/>'), red: ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'), mas: ico('<path d="M12 5v14M5 12h14"/>')
};
export const txt = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Crea un elemento desde HTML propio; los nombres de jugadores pasan siempre por txt() */
export function el<T extends HTMLElement = HTMLElement>(html: string): T { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as T; }
/** Carita de cada jugador: fondo de su color, ojos y boca según el número */
export function cara(c: number, i = c): string {
  const o = [[9, 14], [10, 13], [8, 15], [9, 14]][i % 4], b = ['M8 16q4 4 8 0z', 'M9 16.500h6', 'M9 15.500q3 5 6 0z', 'M9 17q3-3 6 0'][(i * 3 + 1) % 4], s = ['<path d="M5 8l3-6 4 4 4-4 3 6z"/>', '<path d="M3 9a9 8 0 0 1 18 0z"/><path d="M12 9h12v2H12z"/>', '<circle cx="5" cy="5" r="3.500"/><circle cx="19" cy="5" r="3.500"/>', '<path d="M12 0l4 7H8z"/>'][i % 4];
  return `<svg class="cara" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${COLORES[c][1]}"/><g fill="#1d1538" opacity=".78">${s}</g><g fill="#fff"><circle cx="${o[0]}" cy="11.500" r="2.700"/><circle cx="${o[1] + 1}" cy="11.500" r="2.700"/></g><g fill="#1d1538"><circle cx="${o[0] + .5}" cy="11.800" r="1.200"/><circle cx="${o[1] + .5}" cy="11.800" r="1.200"/></g><path d="${b}" fill="#1d1538" stroke="#1d1538" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
}

export function tema(i: number) { const u = TEMAS[CANCHAS[i].id].ui, s = document.documentElement.style; for (const [k, v] of Object.entries(u)) s.setProperty('--' + k, v); $('meta[name=theme-color]').setAttribute('content', u.barra); }

document.addEventListener('click', e => { if ((e.target as HTMLElement).closest('button')) { iniciarAudio(); sonar('boton'); } }, true);

export function pantalla(n: HTMLElement | null, velo = false) { const p = $('#pantalla'); p.replaceChildren(...(n ? [n] : [])); p.classList.toggle('velo', velo); p.scrollTop = 0; if (n) { n.tabIndex = -1; n.focus({ preventScroll: true }); } }
export const hayPantalla = () => !!$('#pantalla').firstChild;
let alCerrar: (() => void) | null = null, antes: Element | null = null;
export function modal(n: HTMLElement, cerrar?: () => void) { if (!hayModal()) antes = document.activeElement; n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'true'); $('#modal').replaceChildren(n); alCerrar = cerrar || null; n.tabIndex = -1; n.focus({ preventScroll: true }); }
export function cerrarModal() { if (!hayModal()) return; $('#modal').replaceChildren(); const f = alCerrar; alCerrar = null; (antes as HTMLElement | null)?.focus?.({ preventScroll: true }); f?.(); }
export const hayModal = () => !!$('#modal').firstChild;
$('#modal').addEventListener('pointerdown', e => { if (e.target === $('#modal')) cerrarModal(); });
/** Ventana con barra de título */
export function ventana(titulo: string, ancho: number, cerrar?: () => void): { n: HTMLElement; cuerpo: HTMLElement } { const n = el(`<section class="vent" style="--an:${ancho}px" aria-label="${titulo}"><header><h2>${titulo}</h2>${cerrar ? `<button class="cierra" aria-label="Cerrar">${I.x}</button>` : ''}</header><div class="cuerpo"></div></section>`); if (cerrar) n.querySelector<HTMLElement>('.cierra')!.onclick = cerrar; return { n, cuerpo: n.querySelector<HTMLElement>('.cuerpo')! }; }

/** Mensaje breve abajo, para lo que solo le importa a quien juega */
export function aviso(t: string) { const f = $('#avisos'), d = el('<div></div>'); d.textContent = t; f.replaceChildren(d); setTimeout(() => d.remove(), 3200); }
export function anuncio(t: string, sub = '', color = '#fff') { const d = el('<div></div>'); d.textContent = t; d.style.setProperty('--k', color); if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s); } $('#anuncio').replaceChildren(d); setTimeout(() => d.remove(), 2100); }
/** Ficha grande con el poder recién activado y la cara de quién lo usó */
export function insignia(id: IdPoder, j: Jugador, contra: boolean) { const c = $('#insignias'), d = el(`<div class="insi${contra ? ' contra' : ''}" style="--c:${colorDe(id)}"><span class="loza">${PODERES[id].icono}</span>${cara(j.color, j.i)}<b>${PODERES[id].nombre}</b></div>`); c.append(d); while (c.children.length > 3) c.firstChild!.remove(); setTimeout(() => d.remove(), 2600); }

/* ---- tarjeta de una cancha ---- */
const foto = (id: string) => `${import.meta.env.BASE_URL}canchas/${id}.jpg`;
export function botonCancha(i: number, al: () => void): HTMLButtonElement { const c = CANCHAS[i], b = el<HTMLButtonElement>(`<button class="cancha" aria-pressed="false"><img src="${foto(c.id)}" alt="" width="520" height="360"><span>${c.nombre}<small>${c.lema}</small></span></button>`); b.onclick = al; return b; }

/* ---- armar partida ---- */
const NOMBRES = ['Mora', 'Tincho', 'Luli', 'Beto', 'Cata', 'Nacho', 'Pili', 'Rama', 'Sofi', 'Dante', 'Juana', 'Fede'];
export interface Armado { jugadores: Ficha[]; modo: 'casual' | 'torneo'; cancha: number; cuantas: number }
export const libre = (l: { color: number }[]) => COLORES.findIndex((_, i) => !l.some(j => j.color === i));
export const nombreBot = (l: { nombre: string }[]) => { const q = NOMBRES.filter(n => !l.some(j => j.nombre === n)); return q[Math.random() * q.length | 0] || 'Bot'; };

export function selector(st: Pick<Armado, 'modo' | 'cancha' | 'cuantas'>): HTMLElement {
  const n = el(`<div style="display:grid;gap:12px"><div class="seg"><button data-m="casual">Casual</button><button data-m="torneo">Torneo</button></div><p class="nota"></p><div></div></div>`), caja = n.lastElementChild as HTMLElement;
  const ver = () => {
    n.querySelectorAll<HTMLElement>('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === st.modo)));
    n.querySelector('.nota')!.textContent = st.modo === 'casual' ? 'Una cancha de 6 hoyos. Al terminar se vota la próxima y el puntaje arranca de cero.' : 'Varias canchas al azar, 6 hoyos cada una. El puntaje se suma y los poderes se conservan de una a otra.';
    if (st.modo === 'casual') { const g = el('<div class="canchas"></div>'); CANCHAS.forEach((_, i) => { const b = botonCancha(i, () => { st.cancha = i; tema(i); ver(); }); b.setAttribute('aria-pressed', String(i === st.cancha)); g.append(b); }); caja.replaceChildren(g); }
    else { const g = el('<div class="seg"></div>'); for (const k of [3, 6, 9]) { const b = el(`<button aria-pressed="${k === st.cuantas}">${k} canchas</button>`); b.onclick = () => { st.cuantas = k; ver(); }; g.append(b); } caja.replaceChildren(g, el(`<p class="nota" style="margin-top:10px">${st.cuantas * 6} hoyos en total.${st.cuantas === 9 ? ' Las últimas tres canchas vienen en espejo.' : ''}</p>`)); }
  };
  n.querySelectorAll<HTMLElement>('[data-m]').forEach(b => b.onclick = () => { st.modo = b.dataset.m as 'casual'; ver(); }); ver(); return n;
}
export function armar(titulo: string, st: Armado, op: { min: number; soloUno?: boolean }, jugar: () => void, volver: () => void) {
  const h = el(`<section class="vent" style="--an:780px"><header><h2></h2></header><div class="cuerpo"><div class="jugs"></div><div class="fila"><button class="b s" data-a="humano">${I.mas}Persona</button><button class="b s" data-a="bot">${I.mas}Bot</button><span class="nota"></span></div><div data-s></div><div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div></div></section>`), l = h.querySelector<HTMLElement>('.jugs')!;
  h.querySelector('h2')!.textContent = titulo; if (op.soloUno) (h.querySelector('[data-a]')!.parentElement as HTMLElement).hidden = true;
  const ver = () => {
    l.replaceChildren(...st.jugadores.map((j, i) => {
      const f = el(`<div class="jug"><button class="cbol" aria-label="Cambiar color (${COLORES[j.color][0]})" title="Cambiar color">${cara(j.color, i)}</button><input maxlength="12" aria-label="Nombre" autocomplete="off" spellcheck="false"><button class="tip">${j.tipo === 'bot' ? 'Bot' : 'Persona'}</button><button class="x" aria-label="Quitar">${I.x}</button></div>`), n = f.querySelector('input')!, [c, t, x] = f.querySelectorAll('button');
      n.value = j.nombre; n.oninput = () => { j.nombre = n.value; }; n.onblur = () => { if (!n.value.trim()) n.value = j.nombre = j.tipo === 'bot' ? nombreBot(st.jugadores) : `Jugador ${i + 1}`; };
      c.onclick = () => { for (let k = 1; k <= COLORES.length; k++) { const q = (j.color + k) % COLORES.length; if (!st.jugadores.some(o => o !== j && o.color === q)) { j.color = q; break; } } ver(); };
      t.onclick = () => { j.tipo = j.tipo === 'bot' ? 'humano' : 'bot'; ver(); }; x.onclick = () => { st.jugadores.splice(i, 1); ver(); }; if (op.soloUno) t.hidden = x.hidden = true; x.style.visibility = st.jugadores.length > 1 ? '' : 'hidden'; return f;
    }));
    const hum = st.jugadores.filter(j => j.tipo === 'humano').length, no = !hum || st.jugadores.length < op.min; h.querySelector<HTMLButtonElement>('[data-j]')!.disabled = no;
    h.querySelectorAll<HTMLButtonElement>('[data-a]').forEach(b => b.disabled = st.jugadores.length >= 8);
    h.querySelector('.fila .nota')!.textContent = !hum ? 'Hace falta al menos una persona.' : st.jugadores.length < op.min ? `Faltan jugadores: mínimo ${op.min}.` : hum > 1 ? 'Con dos o más personas se juega por turnos, pasando el equipo.' : st.jugadores.length > 1 ? 'Todos tiran a la vez, cada uno a su ritmo.' : '';
  };
  h.querySelectorAll<HTMLElement>('[data-a]').forEach(b => b.onclick = () => { const bot = b.dataset.a === 'bot'; st.jugadores.push({ nombre: bot ? nombreBot(st.jugadores) : `Jugador ${st.jugadores.length + 1}`, color: libre(st.jugadores), tipo: bot ? 'bot' : 'humano' }); ver(); });
  h.querySelector('[data-s]')!.append(selector(st)); h.querySelector<HTMLElement>('[data-j]')!.onclick = jugar; h.querySelector<HTMLElement>('[data-v]')!.onclick = volver; ver(); pantalla(h, true);
}

/* ---- tabla ---- */
export function tablaPuntos(p: Partida, enCurso: boolean): HTMLElement {
  const n0 = p.iC * 6, filas = p.posiciones(), hoyos = p.cancha.hoyos, act = enCurso ? p.iH : -1, varias = p.cfg.canchas.length > 1;
  const total = (t: number[]) => t.reduce((a, b) => a + b, 0), cel = (g: number | undefined, par: number, k: number) => `<td class="${g === undefined ? '' : g < par ? 'bien' : g > par ? 'mal' : ''}${k === act ? ' act' : ''}">${g ?? '·'}</td>`;
  return el(`<div class="tabla-c"><table class="tabla"><thead><tr><th>${CANCHAS[p.cfg.canchas[p.iC].i].nombre}</th>${hoyos.map((_, k) => `<th class="${k === act ? 'act' : ''}">${k + 1}</th>`).join('')}${varias ? '<th>Cancha</th>' : ''}<th>Total</th></tr></thead><tbody>
  <tr><td>Par</td>${hoyos.map((h, k) => `<td class="${k === act ? 'act' : ''}">${h.par}</td>`).join('')}${varias ? `<td>${hoyos.reduce((a, h) => a + h.par, 0)}</td>` : ''}<td>${total(p.pares)}</td></tr>
  ${filas.map(({ j, total: t }) => `<tr><td><span class="n">${cara(j.color, j.i)}${txt(j.nombre)}</span></td>${hoyos.map((h, k) => cel(j.tarjeta[n0 + k] ?? (k === act && j.golpes ? j.golpes : undefined), h.par, k)).join('')}${varias ? `<td>${total(j.tarjeta.slice(n0, n0 + 6))}</td>` : ''}<td>${t}</td></tr>`).join('')}</tbody></table></div>`);
}
/** Tabla del podio: en Casual, hoyo por hoyo; en Torneo, cancha por cancha */
export function tablaFinal(p: Partida): HTMLElement {
  const varias = p.cfg.canchas.length > 1, par = p.pares.reduce((a, b) => a + b, 0), tr = (t: number[]) => varias ? p.cfg.canchas.map((_, k) => t.slice(k * 6, k * 6 + 6).reduce((a, b) => a + b, 0)) : t, pares = tr(p.pares), dif = (n: number) => n === 0 ? 'E' : n > 0 ? `+${n}` : `−${-n}`;
  return el(`<div class="tabla-c"><table class="tabla fin${p.jug.length > 6 ? ' muchos' : ''}"><thead><tr><th></th><th>${varias ? 'Cancha' : 'Hoyo'}</th>${pares.map((_, k) => `<th>${k + 1}</th>`).join('')}<th>Total</th><th>Par</th></tr></thead><tbody>${p.posiciones().map(({ j, total, puesto }) => `<tr class="q${puesto}"><td>${puesto}.º</td><td><span class="n">${cara(j.color, j.i)}${txt(j.nombre)}</span></td>${tr(j.tarjeta).map((g, k) => `<td class="${g < pares[k] ? 'bien' : g > pares[k] ? 'mal' : ''}">${g}</td>`).join('')}<td class="tot">${total}</td><td>${dif(total - par)}</td></tr>`).join('')}</tbody></table></div>`);
}
const carteles = new Map<number, HTMLElement>();
/** Nombre y total arriba de cada pelota en la ceremonia */
export function rotulosPodio(l: { j: Jugador; total: number; puesto: number; x: number; y: number; abajo: boolean }[]) {
  if (!l.length && !carteles.size) return; const vistos = new Set<number>();
  for (const q of l) { vistos.add(q.j.i); let n = carteles.get(q.j.i); if (!n) { n = el(`<div class="rot cartel${q.abajo ? ' abajo' : ''}">${cara(q.j.color, q.j.i)}<b>${txt(q.j.nombre)}</b>${q.abajo ? '' : `<small>${q.total} ${q.total === 1 ? 'golpe' : 'golpes'}</small>`}</div>`); carteles.set(q.j.i, n); $('#rotulos').append(n); } n.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,${q.abajo ? 0 : -100}%)`; }
  for (const [i, n] of carteles) if (!vistos.has(i)) { n.remove(); carteles.delete(i); }
}

/* ---- HUD ---- */
export interface AccionesHud { camara(): void; centrar(): void; ojo(): void; tabla(): void; ajustes(): void; usar(k: number, de?: number): void; seguir(): void; apurar(): void; cancelar(): void; jugadores(si: boolean): void }
export interface Rotulo { i: number; j: Jugador; x: number; y: number; fx: Efecto[]; blanco: boolean }
/** Contorno de un casillero en cruz, con las esquinas mordidas */
const CRUZ = '<svg class="cruz" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 3h44v7h7v44h-7v7H10v-7H3V10h7z"/></svg>';
const FX: Efecto[] = ['super', 'fun', 'ghost', 'magnet', 'steady', 'chip', 'zany', 'guess', 'sticky', 'twisted', 'toomany', 'reversi'];
export class Hud {
  private n = $('#hud'); private q = new Map<string, HTMLElement>(); private cache = new Map<string, string>(); private rot = new Map<number, HTMLElement>(); private toque = { k: '', t: 0 }; private globo = 0; private log: string[] = []; private abierta = false; limpia = false;
  constructor(private ac: AccionesHud, private alBlanco: (i: number) => void) {
    this.n.innerHTML = `<div class="barra" role="status"><span>HOLE <b data-q="hoyo"></b></span><span>PAR <b data-q="par"></b></span><span>STROKE <b data-q="golpes"></b></span><span>TIMER <b data-q="reloj" role="timer"></b></span></div>
    <div class="esq iz"><button class="cu" data-h="camara" aria-label="Cambiar de cámara" title="Cambiar cámara (C)">${I.camara}<sub data-q="cam">1</sub></button><button class="cu" data-h="ojo" data-q="ojo" aria-label="Ocultar o mostrar la interfaz" title="Vista limpia (H)">${I.ojo}</button></div>
    <div class="esq de"><button class="cu" data-h="centrar" aria-label="Centrar la cámara detrás de la pelota" title="Centrar cámara (F)">${I.centro}</button><button class="cu" data-h="ajustes" aria-label="Ajustes y ayuda" title="Ajustes y ayuda (Esc)">${I.ajustes}</button></div>
    <div class="males" data-q="males"></div>
    <div class="ficha"><div class="feed" data-q="feed" aria-live="polite" hidden></div><div class="mini" data-q="mini" hidden></div>
    <div class="tit"><button data-a="abre" aria-expanded="false" aria-label="Desplegar la tarjeta">SCORECARD</button><button class="mc" data-h="tabla" aria-label="Ver la tabla completa" title="Tabla completa (T)">${I.copa}</button><button class="mc flecha" data-a="abre" tabindex="-1" aria-hidden="true">${I.sube}</button></div>
    <div class="ver" data-q="ver"><span id="et-ver">Show Players</span><div role="group" aria-labelledby="et-ver"><button data-v="0">OFF</button><button data-v="1">ON</button></div></div></div>
    <div class="pista" data-q="pista" hidden></div><div class="ranuras" data-q="ranuras">${[0, 1, 2].map(k => `<button class="ran" data-k="${k}">${CRUZ}<span></span></button>`).join('')}</div><div class="reserva" data-q="reserva" hidden></div><div class="globo" data-q="globo" role="tooltip" hidden></div>`;
    this.n.querySelectorAll<HTMLElement>('[data-q]').forEach(e => this.q.set(e.dataset.q!, e)); this.n.querySelectorAll<HTMLElement>('[data-h]').forEach(b => b.onclick = () => (ac[b.dataset.h as 'tabla'])());
    this.n.querySelectorAll<HTMLElement>('[data-a=abre]').forEach(b => b.onclick = () => { this.abierta = !this.abierta; this.n.classList.toggle('abierta', this.abierta); this.q.get('mini')!.hidden = !this.abierta; b.setAttribute('aria-expanded', String(this.abierta)); });
    const v = this.q.get('ver')!, pin = (si: boolean) => v.querySelectorAll<HTMLElement>('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '1') === si))); pin(true); v.querySelectorAll<HTMLElement>('button').forEach(b => b.onclick = () => { const si = b.dataset.v === '1'; pin(si); ac.jugadores(si); });
    // un toque muestra qué hace; dos toques seguidos lo usan
    this.q.get('ranuras')!.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('.ran'); if (!b?.classList.contains('hay')) return; const k = +b.dataset.k!; if (this.doble(e as PointerEvent, String(k))) ac.usar(k); else this.abrirGlobo(this.mano[k], `Doble clic o tecla ${k + 1} para usarlo`); });
    this.q.get('reserva')!.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-j]'); if (!b) return; if (this.doble(e as PointerEvent, b.dataset.j + '-' + b.dataset.k)) ac.usar(+b.dataset.k!, +b.dataset.j!); else this.abrirGlobo(b.dataset.id as IdPoder, 'Doble clic para usarlo'); });
    this.q.get('ranuras')!.addEventListener('pointerover', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('.ran.hay'); if (b && e.pointerType === 'mouse') this.abrirGlobo(this.mano[+b.dataset.k!], `Doble clic o tecla ${+b.dataset.k! + 1} para usarlo`); }); this.q.get('ranuras')!.addEventListener('pointerout', e => { if (e.pointerType === 'mouse') this.cerrarGlobo(); });
    $('#rotulos').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('.rot.blanco'); if (b) this.alBlanco(+b.dataset.i!); });
  }
  private mano: IdPoder[] = [];
  /** ¿Es el segundo toque seguido sobre lo mismo? */
  private doble(e: PointerEvent, k: string) { const t = e.timeStamp, si = this.toque.k === k && t - this.toque.t < (e.pointerType === 'touch' ? 700 : 500); this.toque = si ? { k: '', t: 0 } : { k, t }; if (si) this.cerrarGlobo(); return si; }
  private abrirGlobo(id: IdPoder | undefined, como: string) { const g = this.q.get('globo')!; if (!id) return; const P = PODERES[id]; g.style.setProperty('--c', colorDe(id)); g.innerHTML = `<b>${P.nombre}</b><p>${P.desc}</p><small>${como}</small>`; g.hidden = false; clearTimeout(this.globo); this.globo = window.setTimeout(() => this.cerrarGlobo(), 4200); }
  cerrarGlobo() { this.q.get('globo')!.hidden = true; }
  ver(si: boolean) { this.n.hidden = !si; if (!si) { this.rotulos([]); this.cerrarGlobo(); this.log = []; this.html('feed', ''); this.q.get('feed')!.hidden = true; $('#insignias').replaceChildren(); } }
  alternarLimpia() { this.limpia = !this.limpia; this.n.classList.toggle('limpia', this.limpia); this.q.get('ojo')!.innerHTML = this.limpia ? I.ojoNo : I.ojo; }
  private html(k: string, h: string) { if (this.cache.get(k) === h) return false; this.cache.set(k, h); this.q.get(k)!.innerHTML = h; return true; }
  /** Línea del registro. {a}, {b}: jugadores; {p}: poder */
  linea(hoyo: number, t: string, a?: Jugador, b?: Jugador, p?: IdPoder) { const n = (j?: Jugador) => j ? `<b style="--c:${COLORES[j.color][1]}">${txt(j.nombre)}</b>` : ''; this.log.push(`<p><i>[Hoyo ${hoyo}]</i> ${txt(t).replace('{a}', n(a)).replace('{b}', n(b)).replace('{p}', p ? `<b class="po" style="--c:${colorDe(p)}">${PODERES[p].nombre}</b>` : '')}</p>`); if (this.log.length > 5) this.log.shift(); this.html('feed', this.log.join('')); this.q.get('feed')!.hidden = false; }
  actualizar(p: Partida, yo: Jugador | null, camara: number) {
    const q = p.turno || yo, s = q ? Math.max(0, Math.ceil(q.reloj)) : 0; this.html('hoyo', String(p.iH + 1)); this.html('par', String(p.m.par)); this.html('golpes', q ? String(q.golpes) : '–'); this.html('reloj', q ? `<span class="${s <= 10 && q.fase !== 'listo' ? 'apuro' : ''}">${s / 60 | 0}:${String(s % 60).padStart(2, '0')}</span>` : '–'); this.html('cam', String(camara));
    const n0 = p.iC * 6; this.html('mini', `<div class="r cab"><span></span>${[1, 2, 3, 4, 5, 6].map(k => `<em class="${k === p.iH + 1 ? 'act' : ''}">${k}</em>`).join('')}<strong>Σ</strong></div>` + [...p.jug].sort((a, b) => suma(a) - suma(b) || a.i - b.i).map(j => `<div class="r${j === q ? ' yo' : ''}"><span>${cara(j.color, j.i)}<u>${txt(j.nombre)}</u></span>${[0, 1, 2, 3, 4, 5].map(k => { const g = j.tarjeta[n0 + k] ?? (k === p.iH && j.golpes ? j.golpes : undefined); return `<em class="${k === p.iH ? 'act' : ''}">${g ?? '·'}</em>`; }).join('')}<strong>${suma(j)}</strong></div>`).join(''));
    const fx = q && q.tipo === 'humano' ? FX.filter(k => (q.fase === 'rueda' && !q.empujado ? q.tiro : q.prox)[k]) : [], chip = (k: IdPoder, t = '') => `<span style="--c:${colorDe(k)}">${PODERES[k].icono}${PODERES[k].nombre}${t}</span>`; this.html('males', fx.map(k => chip(k)).join('') + (q && q.repele > 0 ? chip('unlova', ` ${Math.ceil(q.repele)} s`) : '') + (q && q.gas > 0 ? chip('gas', ` ${Math.ceil(q.gas)} s`) : '') + (p.en.moco ? chip('walls') : '') + (p.en.hielo ? chip('ice') : '') + p.en.rafagas.map(r => chip('wind', ` ${Math.max(0, Math.ceil(r.fin - p.en.t))} s`)).join(''));
    // por turnos: los poderes de quienes ya embocaron quedan a mano para usarlos contra el resto
    const res = p.cfg.turnos ? p.jug.filter(j => j.tipo === 'humano' && p.esperando(j)).map(j => ({ j, l: j.poderes.map((id, k) => ({ id, k })).filter(x => !p.motivoNo(j, x.id)) })).filter(x => x.l.length) : []; this.q.get('reserva')!.hidden = !res.length;
    this.html('reserva', res.map(({ j, l }) => `<div>${cara(j.color, j.i)}${l.map(({ id, k }) => `<button data-j="${j.i}" data-k="${k}" data-id="${id}" style="--c:${colorDe(id)}" aria-label="${txt(j.nombre)}: ${PODERES[id].nombre}. Doble clic para usarlo">${PODERES[id].icono}</button>`).join('')}</div>`).join(''));
    const d = q && q.tipo === 'humano' ? q : null, ra = this.q.get('ranuras')!; ra.hidden = !d; this.mano = d?.poderes ?? [];
    if (d) { const cl = d.poderes.join() + '|' + d.poderes.map(k => p.motivoNo(d, k) ? 0 : 1).join(''); if (this.cache.get('ran') !== cl) { this.cache.set('ran', cl); ra.querySelectorAll<HTMLElement>('.ran').forEach((b, k) => { const x = d.poderes[k]; b.classList.toggle('hay', !!x); b.setAttribute('aria-label', x ? `${PODERES[x].nombre}. Doble clic para usarlo` : `Casillero ${k + 1} vacío`); b.classList.toggle('no', !!x && !!p.motivoNo(d, x)); const c = b.querySelector('span')!; if (b.dataset.id !== (x ?? '')) { b.dataset.id = x ?? ''; c.innerHTML = x ? PODERES[x].icono : ''; b.style.setProperty('--c', x ? colorDe(x) : ''); if (x) { b.classList.remove('entra'); void b.offsetWidth; b.classList.add('entra'); } } }); } }
  }
  pista(h: string, botones: ('seguir' | 'cancelar' | 'apurar')[] = []) { const n = this.q.get('pista')!, T = { seguir: 'Ver otro', cancelar: 'Cancelar<kbd>Esc</kbd>', apurar: 'Adelantar' }; n.hidden = !h; if (this.html('pista', h ? `<span>${h}</span>${botones.map(b => `<button>${T[b]}</button>`).join('')}` : '')) n.querySelectorAll('button').forEach((b, i) => b.onclick = () => this.ac[botones[i]]()); }
  /** Cara, nombre y efectos arriba de cada pelota */
  rotulos(l: Rotulo[]) {
    const vistos = new Set<number>(); for (const r of l) { vistos.add(r.i); let n = this.rot.get(r.i); if (!n) { n = el(`<div class="rot" data-i="${r.i}"><span class="fxs"></span>${cara(r.j.color, r.j.i)}<b>${txt(r.j.nombre)}</b></div>`); this.rot.set(r.i, n); $('#rotulos').append(n); } const k = r.fx.join(); if (n.dataset.fx !== k) { n.dataset.fx = k; n.firstElementChild!.innerHTML = r.fx.map(f => `<i style="--c:${colorDe(f)}">${f === 'super' ? 'XL' : f === 'fun' ? 'XS' : PODERES[f].icono}</i>`).join(''); } n.classList.toggle('blanco', r.blanco); n.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`; }
    for (const [i, n] of this.rot) if (!vistos.has(i)) { n.remove(); this.rot.delete(i); }
  }
}
const suma = (j: Jugador) => j.tarjeta.reduce((a, b) => a + b, 0);

/* ---- ayuda: textos que usa la ventana de ajustes ---- */
export function comoSeJuega(): HTMLElement {
  return el(`<div class="como"><div class="tres"><div>${ico('<circle cx="17" cy="6" r="3.500"/><path d="M14.500 8.500L8 15"/><circle cx="6" cy="17" r="3"/>')}<b>Tirar</b><p>Con el botón izquierdo o un dedo, arrastrá hacia atrás desde cualquier parte de la pantalla y soltá. El tirador se estira y pasa de amarillo a rojo con la fuerza. Clic derecho o Esc cancelan.</p></div><div>${ico('<path d="M4 9h10v8H4zM14 12l5-3v8l-5-3M2 5l2-2M2 5h4M22 5l-2-2M22 5h-4"/>')}<b>Cámara</b><p>Arrastrá con el botón derecho, o con dos dedos. La tecla C alterna entre seguir la pelota y ver todo el hoyo.</p></div><div>${ico('<path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/><circle cx="12" cy="12" r="2.500"/>')}<b>Zoom</b><p>Con la rueda del mouse, o pellizcando la pantalla. F vuelve a centrar la cámara detrás de la pelota.</p></div></div>
  <ul class="pasos"><li>Las puntas blancas muestran para dónde sale y se balancean solas: soltá en el momento justo.</li><li>Gana quien suma menos golpes en los 6 hoyos. No hay límite de tiros. Si caés al vacío, sumás 1 y volvés a donde estabas.</li><li>Si se te acaba el reloj sin embocar, anotás los golpes que llevabas más ${PENA}, con un mínimo de ${PISO_TIEMPO} sobre el par.</li><li>En las rampas la pelota siempre se va para abajo, y los saltadores la levantan hacia donde venía rodando.</li><li>Los cubos <b>?</b> dan un poder al azar. Podés llevar 3; con las manos llenas, el nuevo se pierde.</li></ul>
  <h3>Teclado</h3><p class="teclas"><kbd>←</kbd><kbd>→</kbd> apuntar <kbd>Espacio</kbd> mantené para cargar, soltá para tirar <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> usar un poder <kbd>Q</kbd><kbd>E</kbd> girar la cámara <kbd>C</kbd> cambiarla <kbd>F</kbd> centrarla <kbd>H</kbd> ocultar interfaz <kbd>T</kbd> tabla <kbd>Esc</kbd> cancelar o abrir ajustes</p></div>`);
}
export function manualPoderes(): HTMLElement {
  return el(`<div class="como"><p>Se usan con la pelota quieta: <b>doble clic</b> sobre el casillero, o las teclas <b>1</b>, <b>2</b> y <b>3</b>. Después de embocar también podés activar los grupales, el dirigido y los de entorno, mientras el resto sigue jugando. Si el poder pide un lugar o un rival, lo elegís en la cancha; con <b>Esc</b> o clic derecho cancelás sin gastarlo.</p>${(Object.keys(CLASES) as Clase[]).map(c => `<h3 style="--c:${CLASES[c].color}"><i></i>${CLASES[c].nombre}<small>${CLASES[c].desc}</small></h3><div class="manual">${IDS.filter(k => PODERES[k].clase === c).map(k => `<div style="--c:${colorDe(k)}"><i>${PODERES[k].icono}</i><p><b>${PODERES[k].nombre}.</b> ${PODERES[k].desc}</p></div>`).join('')}</div>`).join('')}</div>`);
}
