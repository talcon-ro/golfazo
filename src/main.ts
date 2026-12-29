import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/rubik/latin-900.css';
import { CANCHAS } from './canchas';
import { compilar, espejar, alturaPiso, type Mundo } from './mundo';
import { F } from './fisica';
import { planear, type Plan } from './bot';
import { Partida, nombreGolpe, type Aviso, type AvisoRed, type CanchaElegida, type Config, type Ficha, type Foto, type Jugador, type PedidoPlan } from './partida';
import { PODERES } from './poderes';
import { Escena, type Calidad, type VistaBola } from './escena/escena';
import { COLORES } from './escena/temas';
import { ajustarAudio, iniciarAudio, musica, nivelSalida, sonar, temaMusical } from './audio';
import { $, anuncio, armar, aviso, ayuda, botonCancha, cerrarModal, el, hayModal, hayPantalla, Hud, I, libre, modal, nombreBot, pantalla, podio, selector, tablaPuntos, tema, txt, type Armado } from './ui';
import { Red, type Mensaje, type Persona } from './red';
import type { V3 } from './tipos';

/* ---------- preferencias ---------- */
const params = new URLSearchParams(location.search);
const pref = { nombre: '', color: 0, vol: .7, mudo: false, musica: true, calidad: 'auto' as Calidad, visto: false };
try { Object.assign(pref, JSON.parse(localStorage.getItem('golpe-maestro-3d') || '{}')); } catch { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem('golpe-maestro-3d', JSON.stringify(pref)); } catch { /* sin almacenamiento */ } };

const lienzo = $<HTMLCanvasElement>('#lienzo');
let esc: Escena;
try { esc = new Escena(lienzo); } catch (e) { pantalla(el('<section class="hoja"><h2>No se pudo iniciar el 3D</h2><p>Este navegador no tiene WebGL disponible. Probá con una versión actual de Chrome, Firefox, Edge o Safari, con la aceleración por hardware activada.</p></section>'), true); throw e; }
esc.ponerCalidad((params.get('calidad') as Calidad) || pref.calidad); ajustarAudio(pref);

/* ---------- bots: piensan en un Worker para no frenar la imagen ---------- */
let trabajador: Worker | null = null, nPlan = 0; const espera = new Map<number, (p: Plan) => void>();
try { trabajador = new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' }); trabajador.onmessage = e => { espera.get(e.data.n)?.(e.data.plan); espera.delete(e.data.n); }; trabajador.onerror = () => { trabajador = null; }; } catch { trabajador = null; }
const pedirPlan = (q: PedidoPlan) => new Promise<Plan>(ok => {
  if (trabajador) { const n = ++nPlan; espera.set(n, ok); trabajador.postMessage({ ...q, n }); return; }
  setTimeout(() => { const d = CANCHAS[q.cancha].hoyos[q.hoyo]; ok(planear(compilar(q.espejo ? espejar(d) : d), q.bola, q.mods, q.entorno, q.error, q.turbo)); });
});

/* ---------- estado ---------- */
let p: Partida, demo = true, acum = 0, girado = false, seguido: Jugador | null = null, fijo: { p: V3; t: number } | null = null, gt = 0, ultTic = 0, red: Red | null = null, tPos = 0, luego: (() => void) | null = null, tLuego = 0, anterior: Config | null = null;
const previos = new Map<number, V3>(), vistas = new Map<number, V3>(), remoto = new Map<number, { p: V3; v: V3; t: number }>();
let apunte: { id: number; x0: number; y0: number; ang: number; f: number } | null = null, tecla: { ang: number; f: number; sube: number; carga: boolean; t: number } | null = null, coloca: { k: number; p: V3 | null; mal: string } | null = null;
const color = (j: Jugador) => COLORES[j.color][1];
/** El jugador que se controla ahora en este equipo */
const yo = (): Jugador | null => demo ? null : p.cfg.turnos ? (p.turno?.tipo === 'humano' ? p.turno : null) : p.jug.find(j => j.tipo === 'humano') ?? null;
const espectador = () => !demo && !p.jug.some(j => j.tipo === 'humano');
const programar = (s: number, f: () => void) => { luego = f; tLuego = s; };

const hud = new Hud({
  camara: () => { esc.cam.cambiar(); }, centrar: () => { const j = yo(); esc.cam.cambiar(1); if (j) esc.cam.encarar(j.bola.p); }, tabla: verTabla, ajustes,
  poder: k => { const j = yo(); if (j && j.poderes[k]) hud.abrirPoder(k, j.poderes[k], p.motivoNo(j, j.poderes[k])); }, usar: usarPoder,
  seguir: () => { const l = p.jug.filter(j => j.fase !== 'listo'); if (l.length) seguido = l[(l.indexOf(seguido!) + 1) % l.length]; }, cancelar: () => terminarColocar()
});

/* ---------- partida ---------- */
function comenzar(cfg: Config, foto?: Foto) {
  demo = !!cfg.demo; luego = null; apunte = tecla = null; terminarColocar(); p = new Partida(cfg, alAviso, pedirPlan); p.anfitrion = !!red?.anfitrion; if (!demo) { anterior = cfg; pantalla(null); cerrarModal(); }
  if (foto) p.desdeFoto(foto); else p.iniciarHoyo();
}
const mezclar = <T>(l: T[]) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [q[i], q[k]] = [q[k], q[i]]; } return q; };
/** Casual: la cancha elegida. Torneo: al azar sin repetir; con 9, las tres últimas van en espejo. */
function sortear(modo: 'casual' | 'torneo', cancha: number, cuantas: number): CanchaElegida[] {
  if (modo === 'casual') return [{ i: cancha, espejo: false }]; const t = CANCHAS.map((_, i) => i), a = mezclar(t).slice(0, Math.min(6, cuantas)).map(i => ({ i, espejo: false })); return cuantas > 6 ? [...a, ...mezclar(t.filter(i => i !== a[5].i)).slice(0, cuantas - 6).map(i => ({ i, espejo: true }))] : a;
}
function menuDemo() { const c = Math.random() * CANCHAS.length | 0; comenzar({ demo: true, modo: 'casual', canchas: [{ i: c, espejo: false }], turnos: false, jugadores: [0, 1, 2, 3].map(k => ({ nombre: '', color: k, tipo: 'bot' as const })) }); }

const vol = (q: V3, j?: Jugador) => { if (demo) return 0; if (j && j === yo()) return 1; const f = focoActual; return Math.max(.12, 1 - Math.hypot(q.x - f.x, q.z - f.z) / 22) * .8; };
let focoActual: V3 = { x: 0, y: 0, z: 0 };

function alAviso(a: Aviso) {
  if (red && !demo && 'j' in a && p && (p.propio(a.j) || (red.anfitrion && a.a === 'limite')) && (a.a !== 'fisica' || ['bumper', 'trampolin', 'portal'].includes(a.e.tipo))) red.enviar({ k: 'av', r: p.empacar(a) });
  const m = p?.m, mio = 'j' in a && a.j.tipo === 'humano';
  switch (a.a) {
    case 'hoyo': {
      const c = p.cfg.canchas[p.iC].i; tema(c); esc.cargar(m, CANCHAS[c].id, c * 6 + p.iH + 1); esc.cam.nuevoHoyo(m, m.salida, !demo); esc.cam.correr(demo && innerWidth > 820 ? .2 : 0); temaMusical(c); previos.clear(); vistas.clear(); remoto.clear(); fijo = null; seguido = null; girado = false; gt = 0; hud.cerrarPoder(); terminarColocar(); acum = 0;
      if (demo) { p.empezar(); esc.cam.pitch = .42; esc.cam.dist = Math.max(15, (m.caja.z1 - m.caja.z0) * .72); esc.cam.yaw = 1.1; } else anuncio(p.datos.nombre, `Hoyo ${p.iH + 1} de 6 · Par ${m.par}`); break;
    }
    case 'juego': if (!demo && !p.cfg.turnos) sonar('turno', .7); break;
    case 'turno': girado = false; esc.cam.modo = 1; esc.cam.encarar(a.j.bola.p); fijo = null; if (!demo) { anuncio(`Turno de ${a.j.nombre}`, '', color(a.j)); sonar('turno'); } break;
    case 'golpe': sonar('golpe', a.fuerza * vol(a.j.bola.p, a.j) + (mio ? .1 : 0)); esc.part.emitir(6 + a.fuerza * 10 | 0, { p: { ...a.j.bola.p, y: a.j.bola.p.y - .12 }, col: ['#ffffff', esc.tema.piso], vel: 1.8, sube: 1.6, vida: .4, tam: .09 }); if (mio) { pref.visto = true; guardar(); girado = false; } break;
    case 'fisica': {
      const e = a.e; if (e.tipo === 'portal') { const x = m.portales[e.de], y = m.portales[e.a]; esc.isla.pulsoPortal(e.de); esc.isla.pulsoPortal(e.a); for (const q of [x, y]) esc.part.emitir(14, { p: { x: q.x, y: q.y + .7, z: q.z }, col: ['#ffffff', '#ff9ad5', '#8fe8ff'], vel: 2.6, sube: 2, vida: .5, g: 0, tam: .1 }); sonar('portal', vol(y, a.j)); previos.delete(a.j.i); vistas.delete(a.j.i); break; }
      const k = vol(e.p, a.j); if (e.tipo === 'rebote') { sonar('rebote', Math.min(1, e.fuerza / 9) * k); if (e.fuerza > 3) esc.part.emitir(4, { p: e.p, col: ['#ffffff'], vel: 1.8, sube: 1.4, vida: .3, tam: .07 }); }
      else if (e.tipo === 'bumper') { esc.isla.golpeBumper(e.i); sonar('bumper', k); if (mio) esc.cam.golpe(.5); esc.part.emitir(9, { p: e.p, col: ['#ffe14d', '#ffffff', '#ff5f7a'], vel: 3.6, sube: 2.4, vida: .4, tam: .1 }); }
      else if (e.tipo === 'trampolin') { esc.isla.golpeTrampolin(e.i); sonar('trampolin', k); esc.part.emitir(14, { p: e.p, col: ['#ffffff', '#ff7fae'], vel: 3, sube: 3.5, vida: .5, tam: .11 }); if (mio) esc.pub.reaccionar('emocion', 1.6, .5); }
      else if (e.tipo === 'aspa') { sonar('aspa', Math.min(1, e.fuerza / 8) * k); if (mio) esc.cam.golpe(.35); } else if (e.tipo === 'pique') { sonar('pique', Math.min(1, e.fuerza / 9) * k); if (e.fuerza > 3) esc.part.emitir(8, { p: e.p, col: ['#ffffff', esc.tema.piso], vel: 2.2, sube: 1.3, vida: .4, tam: .09 }); }
      else if (e.tipo === 'moco') { sonar('moco', k); esc.part.emitir(9, { p: e.p, col: a.j.tiro.chicle ? ['#ff6fb8', '#ffb3da'] : ['#5fc41f', '#b4ee52'], vel: 1.6, sube: 2, vida: .5, tam: .12 }); } else sonar('labio', k); break;
    }
    case 'quieta': if (mio && !girado && !p.cfg.turnos) esc.cam.encarar(a.j.bola.p); if (a.bueno) esc.pub.reaccionar('emocion', 1.8); else if (mio && a.j.golpes > m.par) esc.pub.reaccionar('lamento', 1.7, .6); break;
    case 'embocada': {
      const g = a.j.golpes, h = m.hoyos.reduce((x, y) => Math.hypot(x.x - a.j.bola.p.x, x.z - a.j.bola.p.z) < Math.hypot(y.x - a.j.bola.p.x, y.z - a.j.bola.p.z) ? x : y); esc.confeti(h, g === 1 ? 170 : g <= m.par ? 90 : 45); esc.pub.reaccionar('festejo', g <= m.par ? 4.5 : 2.6); if (demo) break; sonar(g === 1 ? 'uno' : 'hoyo', Math.max(.35, vol(h, a.j)));
      if (mio) { anuncio(nombreGolpe(g, m.par), `${p.cfg.turnos ? a.j.nombre + ' · ' : ''}${g} ${g === 1 ? 'golpe' : 'golpes'}, par ${m.par}`, g <= m.par ? 'var(--acento)' : '#fff'); fijo = { p: h, t: 1.7 }; esc.cam.golpe(.4); } else aviso(`${a.j.nombre}: ${nombreGolpe(g, m.par).toLowerCase().replace(/[¡!]/g, '')} (${g})`); break;
    }
    case 'caida': sonar('caida', vol(a.p, a.j)); esc.pub.reaccionar('lamento', 2, mio ? 1 : .4); if (mio && !demo) aviso('Caíste al vacío: +1 golpe'); break;
    case 'vuelve': esc.part.emitir(16, { p: a.j.bola.p, col: ['#ffffff', color(a.j)], vel: 1.8, sube: 2.6, vida: .5, tam: .1 }); previos.delete(a.j.i); vistas.delete(a.j.i); break;
    case 'limite': if (demo) break; if (mio) { anuncio(a.tiempo ? 'Se acabó el tiempo' : 'Límite de golpes', p.cfg.turnos ? `${a.j.nombre} anota ${a.j.golpes}` : `Anotás ${a.j.golpes}`); sonar('malo'); } else aviso(`${a.j.nombre} llegó al límite`); esc.pub.reaccionar('lamento', 2); break;
    case 'bloque': { const b = m.bloques[a.i]; esc.part.emitir(18, { p: { x: b.x, y: b.y + .6, z: b.z }, col: ['#ffb20f', '#ffe27a', '#ffffff'], vel: 2.8, sube: 3.4, vida: .6, tam: .13 }); if (demo) break; sonar('bloque', vol(b, a.j)); if (mio) aviso(a.poder ? `Conseguiste ${PODERES[a.poder].nombre}` : 'Ya tenés 3 poderes: se perdió', a.poder ?? undefined); break; }
    case 'poder': {
      const P = PODERES[a.id], v = yo(); if (a.id === 'rebotin' && a.p) { const q = p.en.extra[p.en.extra.length - 1]; esc.isla.ponerBumper(q, color(a.j)); esc.part.emitir(16, { p: q, col: [color(a.j), '#ffffff'], vel: 3, sube: 3, vida: .5, tam: .12 }); } if (demo) break;
      const dano = !P.propio && a.id !== 'rebotin' && !mio && !!v && v.fase !== 'listo' && (a.id !== 'manotazo' || a.otro === v); sonar(dano ? 'malo' : 'poder', mio || dano ? 1 : .5);
      const uno = !p.cfg.turnos, R = a.robado ? PODERES[a.robado].nombre : 'un poder'; if (a.id === 'manotazo') aviso(uno && mio ? `Le sacaste ${R} a ${a.otro?.nombre}` : uno && a.otro === v ? `${a.j.nombre} te sacó ${R}` : `${a.j.nombre} le sacó ${R} a ${a.otro?.nombre}`, a.id); else aviso(uno && mio ? `Usaste ${P.nombre}` : `${a.j.nombre} usó ${P.nombre}`, a.id); if (dano && !p.cfg.turnos) { esc.cam.golpe(.6); } break;
    }
    case 'finHoyo': apunte = tecla = null; terminarColocar(); if (demo) programar(2.5, () => { menuDemo(); }); else programar(1.7, resultados); break;
  }
}

/* ---------- poderes que piden algo más ---------- */
function usarPoder(k: number) {
  const j = yo(); if (!j) return; const id = j.poderes[k]; if (!id) return; const no = p.motivoNo(j, id); if (no) { aviso(no); return; }
  if (id === 'rebotin') { coloca = { k, p: null, mal: '' }; esc.cam.cambiar(2); return; }
  if (id === 'manotazo') {
    const n = el('<section class="hoja" style="--an:420px" aria-label="Manotazo"><h2>¿A quién se lo sacás?</h2><div style="display:grid;gap:10px"></div><button class="b s">Cancelar</button></section>'), l = n.querySelector('div')!;
    for (const q of p.jug) if (q !== j && q.poderes.length) { const b = el(`<button class="b" style="justify-content:flex-start"><i class="bol m" style="--c:${color(q)}"></i>${txt(q.nombre)}<span class="nota" style="margin-left:auto">${q.poderes.length} ${q.poderes.length === 1 ? 'poder' : 'poderes'}</span></button>`); b.onclick = () => { cerrarModal(); if (!p.usar(j, j.poderes.indexOf('manotazo'), { otro: q })) aviso('Ya no se puede usar.'); }; l.append(b); }
    n.querySelector<HTMLElement>('.s')!.onclick = cerrarModal; modal(n); return;
  }
  p.usar(j, k);
}
function terminarColocar() { if (!coloca) return; coloca = null; esc.fantasmaBumper.visible = false; esc.cam.cambiar(1); }
function moverFantasma(x: number, y: number) { if (!coloca) return; const q = esc.alPiso(x, y); if (!q) return; const h = alturaPiso(p.m.piso, q.x, q.z); coloca.p = { x: q.x, y: h === h ? h : q.y, z: q.z }; coloca.mal = p.motivoNoBumper(q.x, q.z); const f = esc.fantasmaBumper; f.visible = true; f.position.set(coloca.p.x, coloca.p.y + .4, coloca.p.z); (f.material as unknown as { color: { set(c: string): void } }).color.set(coloca.mal ? '#ff3b4e' : '#35e07a'); }

/* ---------- entrada ---------- */
const punteros = new Map<number, { x: number; y: number }>(); let movido = 0, pellizco = 0;
const alcance = () => Math.min(innerWidth, innerHeight) * .33;
function tirar(ang: number, f: number) { const j = yo(); if (!j || !p.puede(j)) return; if (j.prox.trompo) ang += gt; if (j.prox.triple) ang += [-.35, 0, .35][Math.random() * 3 | 0]; hud.cerrarPoder(); p.disparar(j, ang, f); }
lienzo.addEventListener('pointerdown', e => {
  iniciarAudio(); if (demo) return; if (esc.cam.enIntro) { esc.cam.saltarIntro(); return; } lienzo.setPointerCapture(e.pointerId); punteros.set(e.pointerId, { x: e.clientX, y: e.clientY }); movido = 0;
  if (apunte || e.button === 2) { apunte = null; if (e.button === 2) punteros.delete(e.pointerId); return; }
  const j = yo(); if (hud.poderAbierto) hud.cerrarPoder(); if (coloca) { moverFantasma(e.clientX, e.clientY); return; }
  if (punteros.size === 1 && j && p.puede(j)) { const q = esc.aPantalla(j.bola.p); if (q.z < 1 && Math.hypot(q.x - e.clientX, q.y - e.clientY) < (e.pointerType === 'mouse' ? 58 : 74)) { apunte = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ang: esc.cam.yawActual, f: 0 }; tecla = null; } }
});
lienzo.addEventListener('pointermove', e => {
  const a = punteros.get(e.pointerId); if (!a) { if (coloca && e.pointerType === 'mouse') moverFantasma(e.clientX, e.clientY); return; } const dx = e.clientX - a.x, dy = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; movido += Math.hypot(dx, dy);
  if (apunte?.id === e.pointerId) { const x = e.clientX - apunte.x0, y = e.clientY - apunte.y0, d = Math.hypot(x, y); apunte.f = Math.min(1, Math.max(0, (d - 12) / alcance())); if (d > 4) apunte.ang = esc.cam.yawActual - Math.atan2(-x, y); return; }
  if (punteros.size === 2) { const [q, r] = [...punteros.values()], d = Math.hypot(q.x - r.x, q.y - r.y); if (pellizco) esc.cam.acercar(pellizco / d); pellizco = d; return; }
  if (punteros.size === 1 && (!coloca || movido > 10)) { esc.cam.girar(dx, dy); girado = true; }
});
const suelta = (e: PointerEvent, vale: boolean) => {
  if (!punteros.delete(e.pointerId)) return; pellizco = 0;
  if (apunte?.id === e.pointerId) { const a = apunte; apunte = null; if (vale && a.f >= .03) tirar(a.ang, a.f); return; }
  if (coloca && vale && movido < 12) { moverFantasma(e.clientX, e.clientY); const j = yo(); if (j && coloca.p && !coloca.mal) { const { k, p: q } = coloca; terminarColocar(); if (!p.usar(j, k, { p: q })) aviso('Ya no se puede usar.'); } else if (coloca.mal) aviso(coloca.mal); }
};
lienzo.addEventListener('pointerup', e => suelta(e, true)); lienzo.addEventListener('pointercancel', e => suelta(e, false)); lienzo.addEventListener('contextmenu', e => e.preventDefault());
lienzo.addEventListener('wheel', e => { e.preventDefault(); if (!demo) esc.cam.acercar(Math.exp(e.deltaY * .0011)); }, { passive: false });
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (hayModal()) cerrarModal(); else if (coloca) terminarColocar(); else if (apunte || tecla) apunte = tecla = null; else if (hud.poderAbierto) hud.cerrarPoder(); else if (!demo) ajustes(); return; }
  if (demo || hayModal() || hayPantalla() || (e.target as HTMLElement).tagName === 'INPUT') return; const j = yo(), k = e.key.toLowerCase();
  if (k === 'c') esc.cam.cambiar(); else if (k === 'f') { esc.cam.cambiar(1); if (j) esc.cam.encarar(j.bola.p); } else if (k === 't') verTabla(); else if (/^[123]$/.test(k)) usarPoder(+k - 1);
  else if (j && p.puede(j) && ['arrowleft', 'arrowright', ' '].includes(k)) { if (k === ' ' && document.activeElement?.tagName === 'BUTTON' && !tecla) return; e.preventDefault(); tecla ??= { ang: esc.cam.yawActual, f: .45, sube: 1, carga: false, t: 0 }; if (k === ' ') { if (!tecla.carga) { tecla.carga = true; tecla.f = 0; tecla.sube = 1; } } else tecla.ang += (k === 'arrowleft' ? 1 : -1) * (e.shiftKey ? .012 : .045); }
});
window.addEventListener('keyup', e => { if (e.key === ' ' && tecla?.carga) { e.preventDefault(); const t = tecla; tecla = null; if (t.f > .03) tirar(t.ang, t.f); } });
addEventListener('resize', () => esc.tamano()); addEventListener('blur', () => { apunte = null; punteros.clear(); });

/* ---------- pantallas ---------- */
function inicio() {
  red?.salir(); red = null; hud.ver(false); if (!demo || !p) menuDemo(); $('#feed').replaceChildren(); $('#anuncio').replaceChildren();
  const n = el(`<section class="portada"><h1>Golpe Maestro<i>3D</i></h1><p>Minigolf entre islas flotantes, con poderes para arruinarles el tiro a tus amigos.</p>
  <div class="menu"><button class="b p g" data-v="bots">${I.bots}<span>Contra bots<small>Todos tiran a la vez</small></span></button><button class="b g" data-v="turnos">${I.turnos}<span>Pasar el turno<small>De 2 a 8 en este equipo</small></span></button><button class="b g" data-v="red">${I.red}<span>En línea<small>Sala con código para compartir</small></span></button><button class="b g" data-v="solo">${I.solo}<span>Solitario<small>Vos contra el par</small></span></button></div>
  <div class="pie"><button class="b" data-v="ayuda">Cómo se juega</button><button class="b" data-v="ajustes">Ajustes</button></div></section>`);
  const f: Record<string, () => void> = { solo: () => preparar('solo'), bots: () => preparar('bots'), turnos: () => preparar('turnos'), red: enLinea, ayuda, ajustes }; n.querySelectorAll<HTMLElement>('[data-v]').forEach(b => b.onclick = f[b.dataset.v!]); pantalla(n);
}
function preparar(t: 'solo' | 'bots' | 'turnos') {
  const l: Ficha[] = [{ nombre: pref.nombre || (t === 'turnos' ? 'Jugador 1' : 'Vos'), color: pref.color, tipo: 'humano' }]; if (t === 'bots') for (let i = 0; i < 3; i++) l.push({ nombre: nombreBot(l), color: libre(l), tipo: 'bot' }); if (t === 'turnos') l.push({ nombre: 'Jugador 2', color: libre(l), tipo: 'humano' });
  const st: Armado = { jugadores: l, modo: 'casual', cancha: p.cfg.canchas[0].i, cuantas: 3 };
  armar({ solo: 'Solitario', bots: 'Contra bots', turnos: 'Pasar el turno' }[t], st, { min: t === 'solo' ? 1 : 2, soloUno: t === 'solo' }, () => {
    const h = st.jugadores.find(j => j.tipo === 'humano')!; pref.nombre = ['Vos', 'Jugador 1'].includes(h.nombre) ? '' : h.nombre; pref.color = h.color; guardar();
    comenzar({ modo: st.modo, canchas: sortear(st.modo, st.cancha, st.cuantas), jugadores: st.jugadores.map(j => ({ ...j })), turnos: st.jugadores.filter(j => j.tipo === 'humano').length > 1 }); hud.ver(true);
  }, inicio);
}
function verTabla() { if (demo) return; const n = el(`<section class="hoja" style="--an:820px" aria-label="Tabla de puntajes"><div class="fila entre"><h2>Puntajes</h2><button class="b s i" aria-label="Cerrar">${I.x}</button></div></section>`); n.append(tablaPuntos(p, p.estado !== 'finHoyo')); n.querySelector('button')!.onclick = cerrarModal; modal(n); }
function ajustes() {
  const n = el(`<section class="hoja" style="--an:480px" aria-label="Ajustes"><div class="fila entre"><h2>Ajustes</h2><button class="b s i" data-c aria-label="Cerrar">${I.x}</button></div><div class="ops">
  <label class="op">Volumen<input type="range" min="0" max="100" value="${pref.vol * 100 | 0}"></label><div class="op"><span>Sonido</span><div class="seg" data-o="mudo"><button data-x="0">Activado</button><button data-x="1">Silenciado</button></div></div><div class="op"><span>Música</span><div class="seg" data-o="musica"><button data-x="1">Sí</button><button data-x="0">No</button></div></div>
  <div class="op"><span>Gráficos</span><div class="seg" data-o="calidad"><button data-x="auto">Auto</button><button data-x="alta">Alta</button><button data-x="baja">Baja</button></div></div></div><div class="fila"><button class="b s" data-h>Cómo se juega</button><button class="b s" data-p>Pantalla completa</button>${demo ? '' : '<button class="b s err" data-s>Abandonar partida</button>'}</div></section>`);
  const pin = () => n.querySelectorAll<HTMLElement>('[data-o]').forEach(s => { const v = pref[s.dataset.o as 'mudo']; s.querySelectorAll<HTMLElement>('button').forEach(b => b.setAttribute('aria-pressed', String(typeof v === 'boolean' ? b.dataset.x === (v ? '1' : '0') : b.dataset.x === v))); });
  n.querySelectorAll<HTMLElement>('[data-o] button').forEach(b => b.onclick = () => { const k = b.parentElement!.dataset.o as 'mudo' | 'musica' | 'calidad'; if (k === 'calidad') { pref.calidad = b.dataset.x as Calidad; esc.ponerCalidad(pref.calidad); } else pref[k] = b.dataset.x === '1'; ajustarAudio(pref); guardar(); pin(); }); pin();
  const r = n.querySelector('input')!; r.oninput = () => { pref.vol = +r.value / 100; if (pref.mudo && pref.vol > 0) { pref.mudo = false; pin(); } ajustarAudio(pref); guardar(); }; r.onchange = () => sonar('hoyo', .7);
  n.querySelector<HTMLElement>('[data-c]')!.onclick = cerrarModal; n.querySelector<HTMLElement>('[data-h]')!.onclick = ayuda; const pc = n.querySelector<HTMLElement>('[data-p]')!; pc.hidden = !document.documentElement.requestFullscreen; pc.onclick = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => aviso('Este navegador no permite pantalla completa.')); };
  const s = n.querySelector<HTMLElement>('[data-s]'); if (s) s.onclick = () => { if (s.dataset.ok) { cerrarModal(); inicio(); } else { s.dataset.ok = '1'; s.textContent = 'Tocá de nuevo para abandonar'; } }; modal(n);
}

/** Tabla al terminar cada hoyo */
function resultados() {
  const fin = p.ultimoHoyo, ult = fin && p.ultimaCancha, manda = !red || red.anfitrion, sig = p.cfg.canchas[p.iC + 1], una = p.jug.filter(j => j.tipo === 'humano');
  const lema = una.length === 1 ? (una[0].embocada ? nombreGolpe(una[0].golpes, p.m.par) : 'Esta se escapó') : p.jug.length > 1 ? (() => { const g = Math.min(...p.jug.map(j => j.golpes)), l = p.jug.filter(j => j.golpes === g); return l.length === 1 ? `${l[0].nombre} ganó el hoyo` : `Empate en ${g}`; })() : '';
  const n = el(`<section class="hoja" style="--an:820px"><div class="fila entre"><div><h2></h2><p class="lema"></p></div></div><div class="fila entre"><span class="nota"></span><button class="b p g"></button></div></section>`); n.querySelector('h2')!.textContent = lema; n.querySelector('.lema')!.textContent = `${p.datos.nombre} · Hoyo ${p.iH + 1} de 6`;
  n.insertBefore(tablaPuntos(p, false), n.lastElementChild); const b = n.querySelector<HTMLButtonElement>('.b.p')!; b.textContent = ult ? 'Ver el podio' : fin ? 'Próxima cancha' : 'Siguiente hoyo'; const nota = n.querySelector<HTMLElement>('.nota:last-of-type')!;
  if (fin && sig) nota.textContent = `Sigue ${CANCHAS[sig.i].nombre}${sig.espejo ? ' en espejo' : ''}. Conservás tus poderes.`;
  const ir = () => { luego = null; if (ult) { if (red?.anfitrion) red.enviar({ k: 'fin' }); final(); } else avanzarHoyo(); };
  if (!manda) { b.hidden = true; nota.textContent = 'El anfitrión pasa al siguiente hoyo.'; } else { b.onclick = ir; if (red) { nota.textContent = 'Sigue solo en 12 segundos.'; programar(12, ir); } }
  if (ult) sonar('fin'); pantalla(n, true);
}
function avanzarHoyo() { pantalla(null); p.siguienteHoyo(); if (red?.anfitrion) red.enviar({ k: 'hoyo', f: p.foto() }); }

/* ---- final: podio, y votación en Casual ---- */
let urna: { ops: number[]; votos: Map<string, number>; pintar(): void } | null = null;
function final(ops?: number[]) {
  const l = p.posiciones(), casual = p.cfg.modo === 'casual', solo = p.jug.length === 1, manda = !red || red.anfitrion, g = l.filter(x => x.puesto === 1), par = p.pares.reduce((a, b) => a + b, 0);
  const n = el(`<section class="hoja" style="--an:760px"><h2></h2></section>`); n.querySelector('h2')!.textContent = solo ? `${l[0].total} golpes, par ${par}` : g.length > 1 ? `Empate: ${g.map(x => x.j.nombre).join(' y ')}` : g[0].j.tipo === 'humano' && p.jug.filter(j => j.tipo === 'humano').length === 1 ? (casual ? '¡Ganaste!' : '¡Ganaste el torneo!') : `${casual ? 'Gana' : 'El torneo es de'} ${g[0].j.nombre}`; if (!solo) n.append(podio(p));
  const pie = el('<div class="fila entre"><button class="b s" data-i>Salir al inicio</button><button class="b s" data-t>Ver la tabla</button></div>'); pie.querySelector<HTMLElement>('[data-i]')!.onclick = inicio; pie.querySelector<HTMLElement>('[data-t]')!.onclick = verTabla;
  if (!casual) { const b = el('<button class="b p"></button>'); b.textContent = red ? 'Volver a la sala' : 'Jugar otro torneo'; b.onclick = () => { if (red) { red.enviar({ k: 'sala' }); sala(); } else { const c = anterior!; comenzar({ ...c, canchas: sortear('torneo', 0, c.canchas.length) }); } }; if (manda) pie.append(b); else pie.append(el('<span class="nota">El anfitrión vuelve a la sala cuando quiera.</span>')); n.append(pie); pantalla(n, true); if (red?.anfitrion) return; return; }
  const act = p.cfg.canchas[0].i; ops ??= [...mezclar(CANCHAS.map((_, i) => i).filter(i => i !== act)).slice(0, 3), act]; if (red?.anfitrion) red.enviar({ k: 'votar', ops });
  const votan = red ? [] : p.jug.filter(j => j.tipo === 'humano'); let turno = 0, cerrado = false; const tit = el('<p class="lema"></p>'), gr = el('<div class="canchas" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))"></div>'), votos = new Map<string, number>();
  const bot = ops.map((i, k) => { const b = botonCancha(i, () => { if (cerrado) return; if (red) { if (!red.anfitrion) red.enviar({ k: 'voto', o: k }); votos.set(red.yo, k); if (red.anfitrion) contar(); else pintar(); } else if (turno < votan.length) { votos.set(String(votan[turno].i), k); turno++; if (turno === votan.length) for (const j of p.jug) if (j.tipo === 'bot') votos.set(String(j.i), Math.random() * ops!.length | 0); contar(); } sonar('voto'); }); b.append(el('<span class="votos"></span>')); if (i === act) b.querySelector('small')!.textContent = 'Jugarla de nuevo'; gr.append(b); return b; });
  const pintar = () => { bot.forEach((b, k) => { b.querySelector('.votos')!.innerHTML = [...votos].filter(([, v]) => v === k).map(([q]) => { const c = red ? red.gente.find(x => x.id === q)?.color : p.jug[+q]?.color; return c === undefined ? '' : `<i class="bol m" style="--c:${COLORES[c][1]}"></i>`; }).join(''); }); if (!cerrado) tit.textContent = red ? 'Votá la próxima cancha' : votan.length > 1 && turno < votan.length ? `Vota ${votan[turno].nombre}: ¿cuál sigue?` : solo ? '¿Cuál jugás ahora?' : '¿Cuál sigue? Votá una cancha'; };
  const contar = () => { pintar(); if (cerrado) return; if (red) red.enviar({ k: 'votos', v: [...votos] }); if (red ? red.gente.every(q => votos.has(q.id)) : turno >= votan.length) cerrar(); };
  const cerrar = () => { if (cerrado) return; const c = ops!.map((_, k) => [...votos.values()].filter(v => v === k).length), mx = Math.max(...c), w = mezclar(c.map((v, k) => v === mx ? k : -1).filter(k => k >= 0))[0]; if (red) red.enviar({ k: 'gana', o: w }); ganadora(w, () => { if (red) empezarRed({ modo: 'casual', cancha: ops![w], cuantas: 3 }); else comenzar({ ...anterior!, canchas: [{ i: ops![w], espejo: false }] }); }); };
  const ganadora = (w: number, f: () => void) => { cerrado = true; bot.forEach((b, k) => b.classList.add(k === w ? 'gana' : 'pierde')); tit.textContent = `Sigue ${CANCHAS[ops![w]].nombre}`; sonar('bloque'); programar(solo ? .6 : 1.8, f); };
  urna = { ops, votos, pintar }; (urna as unknown as { ganadora: typeof ganadora }).ganadora = ganadora; if (red?.anfitrion) { recibirVoto = (id, o) => { votos.set(id, o); contar(); }; programar(20, cerrar); }
  n.append(tit, gr, pie); pintar(); pantalla(n, true);
}
let recibirVoto: (id: string, o: number) => void = () => { };

/* ---------- en línea ---------- */
const estSala = { modo: 'casual' as 'casual' | 'torneo', cancha: 0, cuantas: 3, bots: 0 };
let enPartida = false;
function enLinea() {
  const cod = (params.get('sala') || '').toUpperCase(), n = el(`<section class="hoja" style="--an:520px"><h2>En línea</h2><p class="nota">Se conectan los navegadores directamente entre sí. Quien crea la sala tiene que dejar el juego abierto.</p><label class="op">Tu nombre<input class="codin" style="letter-spacing:0;text-transform:none;font-size:1.1rem;height:48px" maxlength="12" autocomplete="off"></label><button class="b p g" data-c>Crear una sala</button><div class="fila"><input class="codin cre" style="width:auto;min-width:0" maxlength="5" placeholder="CÓDIGO" aria-label="Código de la sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b g" data-u>Unirse</button></div><p class="err" role="alert"></p><div><button class="b s" data-v>Volver</button></div></section>`);
  const [nom, c] = n.querySelectorAll('input'), err = n.querySelector('.err')!, bs = n.querySelectorAll<HTMLButtonElement>('button'); nom.value = pref.nombre; c.value = cod;
  const probar = async (f: () => Promise<Red>) => { pref.nombre = nom.value.trim(); guardar(); err.textContent = ''; bs.forEach(b => b.disabled = true); try { red = await f(); conectar(red); if (red.anfitrion) sala(); else pantalla(el('<section class="hoja" style="--an:460px"><h2>Conectado</h2><p>Esperando los datos de la sala…</p></section>'), true); } catch (e) { const t = (e as { type?: string }).type; err.textContent = t === 'network' || t === 'server-error' ? 'No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.' : (e as Error).message || 'No se pudo conectar.'; bs.forEach(b => b.disabled = false); } };
  n.querySelector<HTMLElement>('[data-c]')!.onclick = () => probar(() => Red.crear(nom.value || 'Anfitrión', pref.color)); const unir = () => { if (c.value.trim().length < 5) { err.textContent = 'El código tiene 5 letras o números.'; return; } void probar(() => Red.unirse(c.value, nom.value || 'Invitado', pref.color)); };
  n.querySelector<HTMLElement>('[data-u]')!.onclick = unir; c.onkeydown = e => { if (e.key === 'Enter') unir(); }; n.querySelector<HTMLElement>('[data-v]')!.onclick = inicio; pantalla(n, true); if (cod) (nom.value ? n.querySelector<HTMLElement>('[data-u]')! : nom).focus();
}
function conectar(r: Red) {
  r.alCerrar = m => { red = null; inicio(); modal(avisoModal(m)); };
  r.alCambio = () => { r.enviar({ k: 'gente', g: r.gente, s: { ...estSala }, j: enPartida }); if (r.anfitrion && !enPartida) sala(); for (const q of r.gente) if (enPartida && q.id !== r.yo && !p.jug.some(j => j.red === q.id)) { if (!avisados.has(q.id)) { avisados.add(q.id); r.a(q.id, { ...paquete(), f: p.foto() }); aviso(`${q.nombre} entró a mirar`); } } };
  r.alSalir = id => { const j = p.jug.find(q => q.red === id); if (j && enPartida) { aviso(`${j.nombre} se desconectó`); p.retirar(j); } }; r.alMensaje = (m, de) => { try { mensaje(m, de); } catch (e) { console.warn('Mensaje de red descartado', e); } };
}
const avisados = new Set<string>();
const avisoModal = (t: string) => { const n = el('<section class="hoja" style="--an:420px"><h2>Fin de la conexión</h2><p></p><button class="b p">Entendido</button></section>'); n.querySelector('p')!.textContent = t; n.querySelector('button')!.onclick = cerrarModal; return n; };
const paquete = (): Mensaje => ({ k: 'partida', m: p.cfg.modo, c: p.cfg.canchas, j: p.jug.map(j => ({ nombre: j.nombre, color: j.color, bot: j.tipo === 'bot', red: j.red || '' })) });
/** Sala de espera */
function sala() {
  const r = red!; enPartida = false; avisados.clear(); if (!demo) { hud.ver(false); menuDemo(); } const url = `${location.origin}${location.pathname}?sala=${r.codigo}${params.has('broker') ? '&broker=' + params.get('broker') : ''}`;
  const n = el(`<section class="hoja" style="--an:760px"><div class="fila entre"><div><p class="nota">Código de la sala</p><div class="codigo">${r.codigo}</div></div><button class="b" data-l>Copiar enlace</button></div><div class="fila" data-g></div><div data-c></div><div class="fila entre"><button class="b s" data-v>Salir de la sala</button></div></section>`), g = n.querySelector<HTMLElement>('[data-g]')!, l = n.querySelector<HTMLElement>('[data-l]')!;
  g.innerHTML = r.gente.map(q => `<span class="fila" style="gap:4px;font-weight:700"><i class="bol m" style="--c:${COLORES[q.color][1]}"></i>${txt(q.nombre)}${q.id === r.yo ? ' (vos)' : ''}</span>`).join('') + (r.gente.length > 8 ? '<span class="nota">Juegan los primeros 8; el resto mira y entra en la próxima ronda.</span>' : '');
  l.onclick = async () => { try { await navigator.clipboard.writeText(url); l.textContent = 'Enlace copiado'; } catch { const i = el<HTMLInputElement>('<input class="codin" style="font-size:.9rem;letter-spacing:0;text-transform:none" readonly>'); i.value = url; l.replaceWith(i); i.select(); } }; n.querySelector<HTMLElement>('[data-v]')!.onclick = inicio;
  if (r.anfitrion) {
    const mx = 8 - Math.min(8, r.gente.length); estSala.bots = Math.min(estSala.bots, mx); const f = el(`<div class="fila"><b>Bots</b><button class="b s i" aria-label="Menos bots">−</button><span class="shr" style="font-size:1.5rem;min-width:1em;text-align:center"></span><button class="b s i" aria-label="Más bots">+</button></div>`), [me, ma] = f.querySelectorAll('button'), num = f.querySelector('.shr')!, ver = () => { num.textContent = String(estSala.bots); me.disabled = estSala.bots < 1; ma.disabled = estSala.bots >= mx; }; me.onclick = () => { estSala.bots--; ver(); }; ma.onclick = () => { estSala.bots++; ver(); }; ver();
    n.querySelector('[data-c]')!.append(f, selector(estSala)); const b = el('<button class="b p g">Empezar</button>'); b.onclick = () => empezarRed(estSala); n.lastElementChild!.append(b);
  } else n.querySelector('[data-c]')!.append(el('<p class="lema">Esperando a que el anfitrión empiece la partida.</p>')); pantalla(n, true);
}
function empezarRed(s: { modo: 'casual' | 'torneo'; cancha: number; cuantas: number }) {
  const r = red!, l: Ficha[] = r.gente.slice(0, 8).map((q: Persona) => ({ nombre: q.nombre, color: q.color, tipo: q.id === r.yo ? 'humano' : 'remoto', red: q.id })); for (let i = 0; i < estSala.bots && l.length < 8; i++) l.push({ nombre: nombreBot(l), color: libre(l), tipo: 'bot' });
  enPartida = true; avisados.clear(); for (const q of r.gente) avisados.add(q.id); comenzar({ modo: s.modo, canchas: sortear(s.modo, s.cancha, s.cuantas), jugadores: l, turnos: false }); hud.ver(true); r.enviar(paquete());
}
function mensaje(m: Mensaje, de: string) {
  const r = red!; 
  if (r.anfitrion) {
    if (m.k === 'av' && enPartida) { const a = m.r as AvisoRed; if (p.jug[a.j]?.red !== de) return; r.enviar(m, de); p.recibir(a); } else if (m.k === 'pos' && enPartida) { const l = (m.l as number[][]).filter(q => p.jug[q[0]]?.red === de); r.enviar({ k: 'pos', l }, de); posiciones(l); } else if (m.k === 'voto') recibirVoto(de, Number(m.o) | 0); return;
  }
  switch (m.k) {
    case 'gente': r.gente = m.g as Persona[]; Object.assign(estSala, m.s); if (!m.j && !enPartida) sala(); break;
    case 'partida': { enPartida = true; const c: Config = { modo: m.m as 'casual', canchas: m.c as CanchaElegida[], turnos: false, jugadores: (m.j as { nombre: string; color: number; red: string }[]).map(j => ({ nombre: j.nombre, color: j.color, tipo: j.red === r.yo ? 'humano' : 'remoto', red: j.red })) }; comenzar(c, m.f as Foto | undefined); hud.ver(true); if (m.f) { p.empezar(); esc.cam.saltarIntro(); } if (espectador()) aviso('Estás mirando: entrás en la próxima ronda'); break; }
    case 'av': if (enPartida) p.recibir(m.r as AvisoRed); break; case 'pos': posiciones(m.l as number[][]); break;
    case 'hoyo': { const f = m.f as Foto; luego = null; pantalla(null); p.pares = [...f.pares]; p.nHoyo = f.nHoyo; f.j.forEach((q, i) => { p.jug[i].tarjeta = [...q.t]; p.jug[i].poderes = [...q.po]; }); p.iniciarHoyo(f.iC, f.iH); break; }
    case 'fin': luego = null; if (p.cfg.modo === 'torneo') final(); break; case 'votar': luego = null; final(m.ops as number[]); break;
    case 'votos': if (urna) { urna.votos.clear(); for (const [a, b] of m.v as [string, number][]) urna.votos.set(a, b); urna.pintar(); } break; case 'gana': (urna as unknown as { ganadora(w: number, f: () => void): void } | null)?.ganadora(Number(m.o), () => { }); break; case 'sala': sala(); break;
  }
}
function posiciones(l: number[][]) { for (const [i, x, y, z, vx, vy, vz] of l) { const j = p.jug[i]; if (!j || p.propio(j)) continue; const q = { p: { x, y, z }, v: { x: vx, y: vy, z: vz }, t: performance.now() }; remoto.set(i, q); j.bola.p = { ...q.p }; j.bola.v = { ...q.v }; } }
const R2 = (v: number) => Math.round(v * 1000) / 1000;
function mandarPosiciones(dt: number) { if (!red || demo || !enPartida || (tPos += dt) < .06) return; tPos = 0; const l = p.jug.filter(j => p.propio(j) && (j.fase === 'rueda' || j.fase === 'cae')).map(j => [j.i, R2(j.bola.p.x), R2(j.bola.p.y), R2(j.bola.p.z), R2(j.bola.v.x), R2(j.bola.v.y), R2(j.bola.v.z)]); if (l.length) red.enviar({ k: 'pos', l }); }

/* ---------- bucle ---------- */
function avanzar(dt: number) {
  if (tLuego > 0 && luego) { tLuego -= dt; if (tLuego <= 0) { const f = luego; luego = null; f(); } }
  if (hayModal() && !red && !demo) return;
  if (!demo && p.estado === 'intro' && !esc.cam.enIntro) p.empezar();
  const hum = p.jug.filter(j => j.tipo === 'humano' || j.tipo === 'remoto'), vel = demo ? 1 : !p.cfg.turnos && !red && hum.length && hum.every(j => j.fase === 'listo') && !fijo ? 3.5 : 1; acum += dt * vel;
  const j = yo(); if (j?.prox.trompo && p.puede(j)) gt += dt * 3.2; else gt = 0;
  if (tecla?.carga) { tecla.f += tecla.sube * dt * .85; if (tecla.f >= 1) { tecla.f = 1; tecla.sube = -1; } else if (tecla.f <= 0) { tecla.f = 0; tecla.sube = 1; } }
  let n = 0; while (acum >= F.DT && n < 260) { if (acum < F.DT * 2) for (const q of p.jug) previos.set(q.i, { ...q.bola.p }); const e = p.estado; p.paso(); acum -= F.DT; n++; if (p.estado !== e) { acum = 0; break; } }
  if (j && !demo && j.fase === 'apunta' && p.puede(j)) { const s = Math.ceil(j.reloj); if (s <= 10 && s > 0 && s !== ultTic) { ultTic = s; sonar('tictac', .8); } } mandarPosiciones(dt);
}
function vista(j: Jugador, dt: number): V3 {
  const b = j.bola.p; if (!p.propio(j)) { const q = remoto.get(j.i); let o = b; if (q && j.fase === 'rueda') { const e = Math.min(.14, (performance.now() - q.t) / 1000); o = { x: q.p.x + q.v.x * e, y: q.p.y + q.v.y * e, z: q.p.z + q.v.z * e }; } const v = vistas.get(j.i); if (!v || Math.hypot(v.x - o.x, v.z - o.z) > 4) { vistas.set(j.i, { ...o }); return o; } const k = Math.min(1, dt * 16); v.x += (o.x - v.x) * k; v.y += (o.y - v.y) * k; v.z += (o.z - v.z) * k; return v; }
  const a = previos.get(j.i), k = acum / F.DT; if (!a || Math.hypot(a.x - b.x, a.z - b.z) > 1 || k >= 1 || k < 0) return b; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
}
function dibujar(dt: number) {
  const m: Mundo = p.m, j = yo(), act = p.turno || j, vs = new Map(p.jug.map(q => [q.i, vista(q, dt)])), puede = !!j && p.puede(j) && !esc.cam.enIntro;
  if (fijo) { fijo.t -= dt; if (fijo.t <= 0 && !p.cfg.turnos) { fijo = null; if (p.estado === 'juego') seguido = p.jug.find(q => q.fase !== 'listo') ?? null; } }
  if (seguido?.fase === 'listo') seguido = p.jug.find(q => q.fase !== 'listo') ?? seguido; if (espectador() && !seguido) seguido = p.jug.find(q => q.fase !== 'listo') ?? null;
  // foco de la cámara
  const q = act && act.fase !== 'listo' ? act : p.cfg.turnos ? act : seguido; let foco: V3 = demo ? { x: (m.caja.x0 + m.caja.x1) / 2, y: m.caja.y0 + .4, z: (m.caja.z0 + m.caja.z1) / 2 } : fijo ? fijo.p : q ? { ...vs.get(q.i)! } : m.hoyos[0]; if (q && !fijo && !demo) foco.y = Math.max(foco.y, q.previa.p.y - 2.2); if (p.estado === 'finHoyo' && !demo) foco = m.hoyos[0]; focoActual = foco; if (demo) esc.cam.yaw += dt * .07;
  esc.ponerBolas(p.jug.map((b): VistaBola => { const e = b.fase === 'rueda' ? b.tiro : b.prox; return { i: b.i, color: b.color, p: vs.get(b.i)!, v: b.bola.v, visible: b.fase !== 'listo' && (b.salio || b === act || demo), rueda: b.fase === 'rueda', cae: b.fase === 'cae', fantasma: e.fantasma, turbo: e.turbo, chicle: e.chicle, iman: e.iman, mia: puede && b === j && !apunte, burbuja: b.fase === 'apunta' && b.salio && m.aspas.some(a => Math.hypot(a.x - b.bola.p.x, a.z - b.bola.p.z) < a.largo + .4) }; }), dt);
  // flecha
  const ap = puede ? apunte ?? tecla : null, f = ap?.f ?? 0; esc.flecha.ocultar(); lienzo.className = puede && !coloca ? 'apunta' : punteros.size ? 'arrastra' : '';
  if (j && ap && !j.prox.ciegas && (f >= .03 || tecla)) { const base = ap.ang + (j.prox.trompo ? gt : 0), alt = (x: number, z: number) => alturaPiso(m.piso, x, z), t = esc.reloj; (j.prox.triple ? [-.35, .35, 0] : [0]).forEach((o, k) => esc.flecha.poner(k, vs.get(j.i)!, base + o + (j.prox.triple ? Math.sin(t * 21 + k * 2) * .05 : 0), f, alt)); }
  if (puede && j && j.prox.trompo && !ap && !j.prox.ciegas) esc.flecha.poner(0, vs.get(j.i)!, esc.cam.yawActual + gt, .3, (x, z) => alturaPiso(m.piso, x, z));
  const cerca = Math.min(9, ...p.jug.filter(b => b.fase !== 'listo').map(b => Math.min(...m.hoyos.map(h => Math.hypot(h.x - b.bola.p.x, h.z - b.bola.p.z))))), hc = m.hoyos.length > 1 ? m.hoyos.reduce((a, b) => Math.hypot(a.x - foco.x, a.z - foco.z) < Math.hypot(b.x - foco.x, b.z - foco.z) ? a : b) : m.hoyos[0];
  esc.isla.actualizar(dt, esc.reloj, p.en.t + (p.estado === 'juego' ? acum : 0), p.en.moco, p.bloques, cerca); const vb = q ? Math.hypot(q.bola.v.x, q.bola.v.z) : 0; esc.dibujar(dt, foco, vb > 6, hc);
  if (!demo) {
    hud.actualizar(p, j, espectador()); hud.fuerza(ap ? f : null, !!j?.prox.ciegas);
    if (coloca) hud.pista(coloca.p && coloca.mal ? coloca.mal : 'Tocá la cancha donde querés el bumper', 'cancelar'); else if (ap || p.estado !== 'juego') hud.pista(''); else if (puede && !pref.visto) hud.pista(matchMedia('(hover:none)').matches ? 'Arrastrá hacia atrás desde tu pelota y soltá' : 'Arrastrá hacia atrás desde tu pelota y soltá. Desde otro lado, girás la cámara'); else if (!p.cfg.turnos && (!act || act.fase === 'listo') && !fijo && seguido && seguido.fase !== 'listo') hud.pista(`Mirando a ${txt(seguido.nombre)}`, 'seguir'); else hud.pista('');
    hud.rotulos(p.estado === 'finHoyo' ? [] : p.jug.filter(b => b !== act && b.salio && b.fase !== 'listo').map(b => ({ i: b.i, nombre: b.nombre, ...esc.aPantalla({ ...vs.get(b.i)!, y: vs.get(b.i)!.y + .42 }) })).filter(b => b.z < 1));
  }
  musica();
}
let ult = performance.now();
function cuadro(t: number) { requestAnimationFrame(cuadro); const ms = t - ult; ult = t; const dt = Math.min(.1, Math.max(0, ms / 1000)); esc.medir(ms); avanzar(dt); dibujar(dt); }   // medir puede cambiar la resolución y eso borra la imagen: va antes de dibujar
// en línea la partida sigue aunque la pestaña quede oculta
let ultO = 0; setInterval(() => { const t = performance.now(); if (document.hidden && red && !demo) avanzar(Math.min(1.5, (t - ultO) / 1000)); ultO = t; }, 250);

if (params.has('prueba')) Object.assign(window, { gm: { get p() { return p; }, get esc() { return esc; }, get red() { return red; }, yo, tirar, planear, F, nivelSalida, comenzar, hud, get demo() { return demo; }, avanzar } });
inicio(); if (params.has('sala')) enLinea(); requestAnimationFrame(cuadro);
