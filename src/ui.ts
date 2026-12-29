import './estilos.css';
import { TEMAS, COLORES } from './escena/temas';
import { CANCHAS } from './canchas';
import { PODERES, IDS, type IdPoder } from './poderes';
import type { Ficha, Jugador, Partida } from './partida';
import { sonar, iniciarAudio } from './audio';

export const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!;
const ico = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const I = {
  camara: ico('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>'), centro: ico('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'), tabla: ico('<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>'),
  ajustes: ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), x: ico('<path d="M6 6l12 12M18 6L6 18"/>'), solo: ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'),
  bots: ico('<path d="M5 9h14v10H5zM12 9V5M9 13.500v1M15 13.500v1M2 13v3M22 13v3"/><circle cx="12" cy="4" r="1"/>'), turnos: ico('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/>'), red: ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'), mas: ico('<path d="M12 5v14M5 12h14"/>')
};
export const txt = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Crea un elemento desde HTML propio; los nombres de jugadores pasan siempre por txt() */
export function el<T extends HTMLElement = HTMLElement>(html: string): T { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as T; }
const punto = (c: number, m = true) => `<i class="bol${m ? ' m' : ''}" style="--c:${COLORES[c][1]}"></i>`;

export function tema(i: number) { const u = TEMAS[CANCHAS[i].id].ui, s = document.documentElement.style; s.setProperty('--fondo', u.fondo); s.setProperty('--acento', u.acento); s.setProperty('--lado', u.lado); s.setProperty('--tinta', u.tinta); $('meta[name=theme-color]').setAttribute('content', u.fondo); }

document.addEventListener('click', e => { if ((e.target as HTMLElement).closest('button')) { iniciarAudio(); sonar('boton'); } }, true);

export function pantalla(n: HTMLElement | null, velo = false) { const p = $('#pantalla'); p.replaceChildren(...(n ? [n] : [])); p.classList.toggle('velo', velo); p.scrollTop = 0; if (n) { n.tabIndex = -1; n.focus({ preventScroll: true }); } }
export const hayPantalla = () => !!$('#pantalla').firstChild;
let alCerrar: (() => void) | null = null, antes: Element | null = null;
export function modal(n: HTMLElement, cerrar?: () => void) { if (!hayModal()) antes = document.activeElement; n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'true'); $('#modal').replaceChildren(n); alCerrar = cerrar || null; n.tabIndex = -1; n.focus({ preventScroll: true }); }
export function cerrarModal() { if (!hayModal()) return; $('#modal').replaceChildren(); const f = alCerrar; alCerrar = null; (antes as HTMLElement | null)?.focus?.({ preventScroll: true }); f?.(); }
export const hayModal = () => !!$('#modal').firstChild;
$('#modal').addEventListener('pointerdown', e => { if (e.target === $('#modal')) cerrarModal(); });

export function aviso(t: string, p?: IdPoder) { const f = $('#feed'), d = el(`<div style="--c:${p ? PODERES[p].color : '#fff'}">${p ? PODERES[p].icono : ''}<span></span></div>`); d.querySelector('span')!.textContent = t; f.append(d); while (f.children.length > 4) f.firstChild!.remove(); setTimeout(() => d.remove(), 4600); }
export function anuncio(t: string, sub = '', color = '#fff') { const d = el('<div></div>'); d.textContent = t; d.style.setProperty('--k', color); if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s); } $('#anuncio').replaceChildren(d); setTimeout(() => d.remove(), 2100); }

/* ---- tarjeta de una cancha ---- */
const foto = (id: string) => `${import.meta.env.BASE_URL}canchas/${id}.jpg`;
export function botonCancha(i: number, al: () => void): HTMLButtonElement { const c = CANCHAS[i], b = el<HTMLButtonElement>(`<button class="cancha" aria-pressed="false"><img src="${foto(c.id)}" alt="" width="520" height="320"><span>${c.nombre}<small>${c.lema}</small></span></button>`); b.onclick = al; return b; }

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
  const h = el(`<section class="hoja" style="--an:760px"><h2></h2><div class="jugs"></div><div class="fila"><button class="b s" data-a="humano">${I.mas}Persona</button><button class="b s" data-a="bot">${I.mas}Bot</button><span class="nota"></span></div><div data-s></div><div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div></section>`), l = h.querySelector<HTMLElement>('.jugs')!;
  h.querySelector('h2')!.textContent = titulo; if (op.soloUno) (h.querySelector('[data-a]')!.parentElement as HTMLElement).hidden = true;
  const ver = () => {
    l.replaceChildren(...st.jugadores.map((j, i) => {
      const f = el(`<div class="jug"><button class="bol" style="--c:${COLORES[j.color][1]}" aria-label="Cambiar color (${COLORES[j.color][0]})"></button><input maxlength="12" aria-label="Nombre" autocomplete="off" spellcheck="false"><button class="tip">${j.tipo === 'bot' ? 'Bot' : 'Persona'}</button><button class="x" aria-label="Quitar">${I.x}</button></div>`), n = f.querySelector('input')!, [c, t, x] = f.querySelectorAll('button');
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
  ${filas.map(({ j, total: t }) => `<tr><td><span class="n">${punto(j.color)}${txt(j.nombre)}</span></td>${hoyos.map((h, k) => cel(j.tarjeta[n0 + k] ?? (k === act && j.golpes ? j.golpes : undefined), h.par, k)).join('')}${varias ? `<td>${total(j.tarjeta.slice(n0, n0 + 6))}</td>` : ''}<td>${t}</td></tr>`).join('')}</tbody></table></div>`);
}
export function podio(p: Partida): HTMLElement {
  const l = p.posiciones().slice(0, 3), orden = [l[1], l[0], l[2]].filter(Boolean);
  return el(`<div class="podio">${orden.map(x => `<div class="p${x.puesto}"><span class="fila" style="gap:6px;flex-wrap:nowrap;max-width:100%">${punto(x.j.color)}<span>${txt(x.j.nombre)}</span></span><span>${x.total} golpes</span><b style="--h:${[0, 128, 92, 62][x.puesto]}px">${x.puesto}.º</b></div>`).join('')}</div>`);
}

/* ---- HUD ---- */
export interface AccionesHud { camara(): void; centrar(): void; tabla(): void; ajustes(): void; poder(k: number): void; usar(k: number): void; seguir(): void; cancelar(): void }
export class Hud {
  private n = $('#hud'); private q = new Map<string, HTMLElement>(); private cache = new Map<string, string>(); private abierta = -1; private rot = new Map<number, HTMLElement>();
  constructor(private ac: AccionesHud) {
    this.n.innerHTML = `<div class="cartel"><div class="num" data-q="num"></div><div><strong data-q="nom"></strong><span data-q="par"></span></div></div><ul class="lista" data-q="lista"></ul>
    <div class="reloj" data-q="caja"><span data-q="golpes"></span><span data-q="reloj" role="timer"></span></div><div class="males" data-q="males"></div>
    <div class="herr"><button class="b i" data-h="tabla" aria-label="Tabla de puntajes" title="Tabla (T)">${I.tabla}</button><button class="b i" data-h="centrar" aria-label="Centrar la cámara detrás de la pelota" title="Centrar cámara (F)">${I.centro}</button><button class="b i" data-h="camara" aria-label="Cambiar de cámara" title="Cambiar cámara (C)">${I.camara}</button><button class="b i" data-h="ajustes" aria-label="Ajustes" title="Ajustes (Esc)">${I.ajustes}</button></div>
    <div class="fuerza" data-q="fuerza" hidden><b></b><i></i></div><div class="pista" data-q="pista" hidden></div><div class="poderes" data-q="poderes"></div><div data-q="pasa"></div>`;
    this.n.querySelectorAll<HTMLElement>('[data-q]').forEach(e => this.q.set(e.dataset.q!, e)); this.n.querySelectorAll<HTMLElement>('[data-h]').forEach(b => b.onclick = () => (ac[b.dataset.h as 'tabla'])());
  }
  ver(si: boolean) { this.n.hidden = !si; if (!si) { this.rotulos([]); this.cerrarPoder(); } }
  private html(k: string, h: string) { if (this.cache.get(k) === h) return false; this.cache.set(k, h); this.q.get(k)!.innerHTML = h; return true; }
  actualizar(p: Partida, yo: Jugador | null, espectador: boolean) {
    this.html('num', String(p.iH + 1)); this.html('nom', p.datos.nombre); this.html('par', `Par ${p.m.par} · Hoyo ${p.iH + 1} de 6${p.cfg.canchas.length > 1 ? ` · Cancha ${p.iC + 1} de ${p.cfg.canchas.length}` : ''}`);
    const q = p.turno || yo, c = this.q.get('caja')!; c.hidden = !q || espectador; if (q) { const s = Math.max(0, Math.ceil(q.reloj)); this.html('golpes', `${q.golpes} <small>${q.golpes === 1 ? 'golpe' : 'golpes'}</small>`); this.html('reloj', `<span class="${s <= 10 && q.fase !== 'listo' ? 'apuro' : ''}">${s / 60 | 0}:${String(s % 60).padStart(2, '0')}</span>`); }
    this.html('lista', p.jug.length < 2 ? '' : p.jug.map(j => `<li class="${j === (p.turno || yo) ? 'yo' : ''}${j.fase === 'listo' ? ' fuera' : ''}">${punto(j.color)}<span>${txt(j.nombre)}</span><b>${j.golpes}</b>${j.fase === 'listo' ? `<em>${j.embocada ? 'embocó' : 'límite'}</em>` : ''}</li>`).join(''));
    const mal = q && q.fase === 'apunta' && q.tipo === 'humano' ? (Object.entries(q.prox).filter(([, v]) => v).map(([k]) => k) as IdPoder[]) : []; this.html('males', mal.map(k => `<span style="--c:${PODERES[k].color}">${PODERES[k].icono}${PODERES[k].nombre}</span>`).join('') + (p.en.moco ? `<span style="--c:${PODERES.moco.color}">${PODERES.moco.icono}Moco en las paredes</span>` : ''));
    const d = q && q.tipo === 'humano' ? q : null, po = this.q.get('poderes')!; po.hidden = !d;
    if (d) { const cam = this.html('poderes', [0, 1, 2].map(k => { const id = d.poderes[k]; return id ? `<button class="pod hay" data-k="${k}" style="--c:${PODERES[id].color}" aria-disabled="${!!p.motivoNo(d, id)}" aria-label="${PODERES[id].nombre}" title="${PODERES[id].nombre}"><kbd>${k + 1}</kbd>${PODERES[id].icono}</button>` : '<div class="pod" aria-hidden="true"></div>'; }).join('')); if (cam) { po.querySelectorAll<HTMLElement>('[data-k]').forEach(b => b.onclick = () => this.ac.poder(+b.dataset.k!)); } }
  }
  abrirPoder(k: number, id: IdPoder, motivo: string) {
    if (this.abierta === k) { this.cerrarPoder(); return; } this.abierta = k; const P = PODERES[id], n = el(`<div class="pasa" style="--c:${P.color}"><h3><i>${P.icono}</i>${P.nombre}</h3><p>${P.desc}</p>${motivo ? `<p class="nota"><b>${motivo}</b></p>` : ''}<div class="fila"><button class="b s" data-c>Cerrar</button><button class="b p cre" data-u ${motivo ? 'disabled' : ''}>Usar</button></div></div>`);
    n.querySelector<HTMLElement>('[data-c]')!.onclick = () => this.cerrarPoder(); n.querySelector<HTMLElement>('[data-u]')!.onclick = () => { this.cerrarPoder(); this.ac.usar(k); }; this.q.get('pasa')!.replaceChildren(n);
  }
  cerrarPoder() { this.abierta = -1; this.q.get('pasa')!.replaceChildren(); }
  get poderAbierto() { return this.abierta >= 0; }
  fuerza(f: number | null, oculta = false) { const n = this.q.get('fuerza')!; n.hidden = f === null; if (f === null) return; n.style.setProperty('--f', String(oculta ? 0 : f)); n.querySelector('b')!.textContent = oculta ? '¿Cuánta fuerza?' : f < .03 ? 'Soltá para cancelar' : `${Math.round(f * 100)} %`; }
  pista(h: string, boton?: 'seguir' | 'cancelar') { const n = this.q.get('pista')!; n.hidden = !h || this.abierta >= 0; if (this.html('pista', h ? `<span>${h}</span>${boton === 'seguir' ? '<button class="b">Ver otro</button>' : boton === 'cancelar' ? '<button class="b">Cancelar</button>' : ''}` : '')) { const b = n.querySelector('button'); if (b && boton) b.onclick = () => this.ac[boton](); } }
  rotulos(l: { i: number; nombre: string; x: number; y: number }[]) {
    const vistos = new Set<number>(); for (const r of l) { vistos.add(r.i); let n = this.rot.get(r.i); if (!n) { n = document.createElement('span'); this.rot.set(r.i, n); $('#rotulos').append(n); } if (n.textContent !== r.nombre) n.textContent = r.nombre; n.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-100%)`; }
    for (const [i, n] of this.rot) if (!vistos.has(i)) { n.remove(); this.rot.delete(i); }
  }
}

/* ---- cómo se juega ---- */
export function ayuda() {
  const h = el(`<section class="hoja" style="--an:820px" aria-label="Cómo se juega"><div class="fila entre"><h2>Cómo se juega</h2><button class="b s i" data-c aria-label="Cerrar">${I.x}</button></div>
  <ol class="pasos"><li>Arrastrá <b>hacia atrás</b> desde tu pelota: la flecha marca la dirección y la barra, la fuerza. Soltá para tirar; si volvés al punto inicial, se cancela.</li><li>Arrastrá en cualquier otro lado para girar la cámara. Rueda o pellizco para acercar. El botón de cámara alterna entre seguir la pelota y ver todo el hoyo.</li><li>Gana quien suma menos golpes. Si caés al vacío, sumás 1 y volvés a donde estabas. El máximo es 10 por hoyo y hay un reloj por jugador.</li><li>Los cubos <b>?</b> dan un poder al azar. Podés llevar 3; con las manos llenas, el poder se pierde.</li></ol>
  <h3>Poderes</h3><div class="manual">${IDS.map(k => `<div style="--c:${PODERES[k].color}"><i>${PODERES[k].icono}</i><p><b>${PODERES[k].nombre}.</b> ${PODERES[k].desc}</p></div>`).join('')}</div>
  <h3>Teclado</h3><p class="nota">Flechas izquierda y derecha: apuntar. Espacio: mantené para cargar y soltá para tirar. 1, 2, 3: poderes. C: cámara. F: centrar. T: tabla. Esc: ajustes.</p></section>`);
  h.querySelector<HTMLElement>('[data-c]')!.onclick = cerrarModal; modal(h);
}
