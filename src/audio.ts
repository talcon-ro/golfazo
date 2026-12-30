/* Todos los sonidos se sintetizan con Web Audio: no hay archivos de audio. */
export type Sfx = 'golpe' | 'rebote' | 'bumper' | 'trampolin' | 'bloque' | 'poder' | 'malo' | 'caida' | 'hoyo' | 'uno' | 'aspa' | 'portal' | 'pegote' | 'traba' | 'achica' | 'impulso' | 'tornado' | 'viento' | 'hielo' | 'gas' | 'empuje' | 'rompe' | 'quita' | 'pique' | 'labio' | 'boton' | 'turno' | 'fin' | 'voto' | 'tictac' | 'tension' | 'elige' | 'suelta' | 'cambio' | 'redoble' | 'salva' | 'torre' | 'carga';
let ac: AudioContext | null = null, sal: GainNode, fx: GainNode, ui: GainNode, mus: GainNode, sale: GainNode, ruido: AudioBuffer;
/** Tres volúmenes separados: interfaz, mundo y música */
const G = { vInt: .8, vMun: .8, vMus: .4 }, UI = new Set<Sfx>(['boton', 'voto', 'turno', 'tictac', 'fin', 'carga', 'elige', 'suelta']);

export function iniciarAudio() {
  if (ac) { if (ac.state === 'suspended') void ac.resume(); return; }
  const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!A) return;
  ac = new A(); sal = ac.createGain(); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; sal.connect(c).connect(ac.destination); fx = ac.createGain(); fx.connect(sal); ui = ac.createGain(); ui.connect(sal); mus = ac.createGain(); mus.connect(sal); sale = fx;
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ajustarAudio(G);
}
export function ajustarAudio(q: Partial<typeof G>) { for (const k of ['vInt', 'vMun', 'vMus'] as const) if (q[k] !== undefined) G[k] = q[k]!; if (!ac) return; const t = ac.currentTime; ui.gain.setTargetAtTime(G.vInt * G.vInt * 1.2, t, .02); fx.gain.setTargetAtTime(G.vMun * G.vMun * 1.2, t, .02); mus.gain.setTargetAtTime(G.vMus * G.vMus * 1.6, t, .1); }
export const nivelSalida = () => ac ? { estado: ac.state, ui: ui.gain.value, mundo: fx.gain.value, musica: mus.gain.value } : null;

function tono(f: number, f2: number, dur: number, vol: number, tipo: OscillatorType = 'sine', cuando = 0, dst: AudioNode = sale, ataque = .004) {
  const t = ac!.currentTime + cuando, o = ac!.createOscillator(), g = ac!.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(dst); o.start(t); o.stop(t + dur + .03);
}
function soplo(f: number, f2: number, dur: number, vol: number, q = 1, cuando = 0, tipo: BiquadFilterType = 'bandpass') {
  const t = ac!.currentTime + cuando, s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), g = ac!.createGain(); s.buffer = ruido; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(sale); s.start(t, Math.random() * .5, dur + .05);
}
const ult: Partial<Record<Sfx, number>> = {};
export function sonar(s: Sfx, k = 1) {
  if (!ac || k < .03) return; sale = UI.has(s) ? ui : fx; const t = ac.currentTime; if (t - (ult[s] ?? -1) < .035) return; ult[s] = t; if (agua && sonarAero(s, k)) return;
  switch (s) {
    case 'golpe': tono(520 + k * 260, 170, .09, .5 * (.4 + k * .6), 'triangle'); soplo(2600, 700, .05, .4 * k + .1, .8); break;
    case 'rebote': tono(300 + k * 90, 190, .08, .3 * k, 'triangle'); soplo(1300, 500, .04, .2 * k); break;
    case 'pique': tono(150, 80, .12, .4 * k, 'sine'); break;
    case 'bumper': tono(720, 1250, .1, .26 * k, 'square'); tono(1440, 900, .22, .2 * k, 'sine', .02); break;
    case 'trampolin': tono(170, 760, .34, .4 * k, 'triangle'); tono(180, 800, .34, .13 * k, 'sawtooth', .03); break;
    case 'aspa': tono(210, 120, .12, .4 * k, 'square'); soplo(700, 250, .1, .35 * k); break;
    case 'portal': tono(280, 1400, .28, .22 * k, 'sine'); tono(420, 2100, .28, .14 * k, 'sine', .05); soplo(600, 4200, .32, .2 * k, 3); break;
    case 'pegote': tono(190, 70, .18, .35 * k, 'sine'); soplo(500, 180, .16, .35 * k, 4); break;
    case 'impulso': tono(180, 900, .3, .22 * k, 'sawtooth'); soplo(500, 3400, .35, .3 * k, 1.5); break;
    case 'tornado': soplo(260, 1500, .8, .5 * k, 3); soplo(700, 240, .9, .35 * k, 2, .15); tono(160, 420, .7, .16 * k, 'triangle'); break;
    case 'viento': soplo(400, 1700, .5, .4 * k, 2); soplo(1500, 500, .7, .3 * k, 2, .3); break;
    case 'hielo': [1760, 2217, 2637, 3520].forEach((f, i) => tono(f, f, .5, .13 * k, 'sine', i * .07)); soplo(5200, 2600, .6, .16 * k, 2); break;
    case 'gas': tono(110, 74, .3, .3 * k, 'sawtooth'); soplo(320, 130, .32, .4 * k, 3); break;
    case 'empuje': tono(240, 520, .14, .28 * k, 'square'); soplo(900, 300, .12, .25 * k); break;
    case 'rompe': soplo(3200, 500, .3, .5 * k, .8); [880, 660, 440].forEach((f, i) => tono(f, f * .7, .12, .2 * k, 'square', i * .05)); break;
    case 'quita': [880, 698, 523].forEach((f, i) => tono(f, f * 1.1, .12, .24 * k, 'square', i * .07)); break;
    case 'labio': tono(900, 700, .06, .2 * k, 'triangle'); break;
    case 'bloque': [659, 880, 1319].forEach((f, i) => tono(f, f, .16, .24 * k, 'square', i * .06)); break;
    case 'poder': [440, 660, 990].forEach((f, i) => tono(f, f * 1.05, .2, .26 * k, 'triangle', i * .05)); soplo(900, 3800, .25, .16 * k, 2); break;
    case 'malo': [392, 330, 262].forEach((f, i) => tono(f, f * .94, .18, .24 * k, 'sawtooth', i * .09)); break;
    case 'caida': tono(900, 110, .75, .3 * k, 'sine'); soplo(1600, 200, .7, .13 * k, 2); break;
    case 'hoyo': soplo(400, 160, .12, .5 * k); [523, 659, 784, 1047].forEach((f, i) => tono(f, f, .28, .3 * k, 'triangle', .07 + i * .085)); break;
    case 'uno': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tono(f, f, .42, .28, 'triangle', i * .09); tono(f * 2, f * 2, .3, .09, 'square', i * .09); }); for (let i = 0; i < 7; i++) soplo(3000, 6000, .08, .16, 1, .6 + i * .09); break;
    case 'tension': tono(330 * Math.pow(2, k * 1.25), 330 * Math.pow(2, k * 1.25) * 1.03, .045, .1 + k * .07, 'triangle'); soplo(3200, 1800, .02, .05 + k * .05, .9); break;
    case 'boton': tono(620, 760, .06, .2, 'triangle'); break;
    case 'elige': [523, 784, 1175].forEach((f, i) => tono(f, f * 1.04, .11, .22, 'triangle', i * .045)); soplo(700, 2600, .16, .1, 2); break;
    case 'suelta': tono(620, 380, .1, .16, 'triangle'); break;
    case 'traba': [0, .13, .24].forEach((d, i) => tono(150 + i * 26, 96, .16, (.4 - i * .1) * k, 'triangle', d)); soplo(420, 180, .1, .3 * k, 2); break;
    case 'achica': tono(240, 1250, .16, .3 * k, 'triangle'); tono(1250, 1900, .07, .16 * k, 'sine', .14); soplo(900, 3600, .12, .22 * k, 2, .02); break;
    case 'cambio': tono(300, 1300, .5, .2 * k, 'triangle'); tono(1300, 300, .5, .2 * k, 'triangle'); soplo(500, 3000, .5, .22 * k, 3); tono(880, 880, .22, .22 * k, 'square', .56); tono(660, 660, .22, .18 * k, 'square', .62); break;
    case 'voto': tono(700, 1050, .12, .24, 'triangle'); break;
    case 'turno': tono(587, 587, .14, .24, 'triangle'); tono(880, 880, .22, .24, 'triangle', .11); break;
    case 'tictac': tono(1100, 1000, .05, .2, 'square'); break;
    case 'torre': tono(70, 150, .5, .4 * k, 'triangle'); soplo(240, 700, .5, .4 * k, 2); tono(330, 440, .1, .2 * k, 'square', .5); break;
    case 'redoble': for (let i = 0; i < 42; i++) soplo(1500 + (i % 2) * 500, 700, .05, (.06 + i / 42 * .2) * k, 1.2, i * .052); tono(110, 165, 2.1, .1 * k, 'triangle'); break;
    case 'salva': tono(120, 40, .3, .6 * k, 'sine'); soplo(2200, 300, .35, .6 * k, .7); soplo(5000, 7000, .5, .14 * k, 1, .12); break;
    case 'fin': [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tono(f, f, .34, .28, 'triangle', i * .13); tono(f / 2, f / 2, .34, .15, 'sine', i * .13); }); break;
    case 'carga': carga(); break;
  }
}

/* --- La fanfarria de estadio para cuando ganás: órgano y trompetas que cargan, y la tribuna que contesta --- */
/** Nota de órgano de estadio: varios tubos a la vez, que duran parejo y laten apenas */
function organo(f: number, dur: number, vol: number, cuando: number, dst: AudioNode) {
  const t = ac!.currentTime + cuando, g = ac!.createGain(), l = ac!.createOscillator(), lg = ac!.createGain(); l.frequency.value = 6.4; lg.gain.value = vol * .13; l.connect(lg).connect(g.gain); l.start(t); l.stop(t + dur + .1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + dur - .02); g.gain.linearRampToValueAtTime(0, t + dur + .05); g.connect(dst);
  for (const [k, v] of [[.5, .5], [1, 1], [1.5, .3], [2, .62], [3, .3], [4, .24], [6, .08]]) { const o = ac!.createOscillator(), q = ac!.createGain(); o.frequency.value = f * k; q.gain.value = v * .34; o.connect(q).connect(g); o.start(t); o.stop(t + dur + .1); }
}
/** Trompeta: dos sierras apenas desafinadas que se abren al soplar */
function trompeta(f: number, dur: number, vol: number, cuando: number, dst: AudioNode) {
  const t = ac!.currentTime + cuando, g = ac!.createGain(), b = ac!.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = .9; b.frequency.setValueAtTime(f * 1.4, t); b.frequency.linearRampToValueAtTime(f * 5, t + .05); b.frequency.setTargetAtTime(f * 3.2, t + .06, .12);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .025); g.gain.setTargetAtTime(vol * .78, t + .04, .08); g.gain.setTargetAtTime(0, t + dur, .03); b.connect(g).connect(dst);
  for (const d of [-5, 6]) { const o = ac!.createOscillator(); o.type = 'sawtooth'; o.detune.setValueAtTime(d - 60, t); o.detune.linearRampToValueAtTime(d, t + .03); o.frequency.value = f; o.connect(b); o.start(t); o.stop(t + dur + .25); }
}
/** La tribuna grita todos juntos: muchas voces distintas, pasadas por la forma de una boca que dice "¡eeeh!" */
function grito(cuando: number, dur: number, vol: number, dst: AudioNode) {
  const t = ac!.currentTime + cuando, junta = ac!.createGain(), g = ac!.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .07); g.gain.setValueAtTime(vol, t + dur * .45); g.gain.exponentialRampToValueAtTime(.0008, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .02); g.connect(dst);
  for (const [f, q, v] of [[560, 5, 1], [1750, 8, .6], [2550, 9, .32]]) { const b = ac!.createBiquadFilter(), k = ac!.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; k.gain.value = v * 2.2; junta.connect(b).connect(k).connect(g); }
  for (let i = 0; i < 16; i++) { const o = ac!.createOscillator(), v = ac!.createGain(), f = (i % 2 ? 128 : 215) * (.86 + Math.random() * .34), a = t + Math.random() * .07; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .86, a); o.frequency.linearRampToValueAtTime(f * 1.1, a + .16); o.frequency.linearRampToValueAtTime(f * .84, t + dur); v.gain.value = .085; o.connect(v).connect(junta); o.start(a); o.stop(t + dur + .05); }
  const s = ac!.createBufferSource(), v = ac!.createGain(); s.buffer = ruido; s.loop = true; v.gain.value = .5; s.connect(v).connect(junta); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
function carga() {
  const p = .125, dst = ac!.createGain(), eco = ac!.createGain(), t = ac!.currentTime; dst.gain.value = .72; dst.connect(ui); eco.gain.value = .3; dst.connect(eco).connect(sala(ui)); setTimeout(() => { dst.disconnect(); eco.disconnect(); }, 7000);
  // la música se corre un momento para que se escuche
  const M = G.vMus * G.vMus * 1.6; mus.gain.setTargetAtTime(M * .12, t, .04); mus.gain.setTargetAtTime(M, t + 3.1, .35);
  for (const [f, en, d] of [[392, 0, 1], [523.25, 1, 1], [659.25, 2, 1], [783.99, 3, 2.7], [659.25, 6, 1], [783.99, 7, 6.6]]) { const dur = d * p - .02; organo(f, dur, .3, en * p, dst); organo(f / 2, dur, .12, en * p, dst); trompeta(f, dur, .1, en * p, dst); if (d > 2) { organo(f * .75, dur, .11, en * p, dst); organo(f * .6674, dur, .11, en * p, dst); } }
  for (const [c, v] of [[3, .5], [7, .8]]) { tono(130, 46, .3, v, 'sine', c * p, dst); soplo(3800, 6800, .5 * v, .2 * v, .6, c * p, 'highpass'); }
  grito(14.4 * p, 1.15, 1.25, dst); tono(130, 44, .32, .8, 'sine', 14.4 * p, dst); soplo(4200, 7200, .8, .16, .6, 14.4 * p, 'highpass');
}

/* --- Bahía Burbuja: gotas, burbujas y cristal. Nada raspa ni golpea --- */
let agua = false, cola: AudioBuffer | null = null; const ecos = new Map<AudioNode, GainNode>();
/** Cambia todos los sonidos y la música por los de la bahía */
export function sonidoAero(si: boolean) { agua = si; }
/** Eco largo y suave, hecho con ruido que se apaga. Uno por volumen, para que cada control calle también a su eco */
function sala(dst: AudioNode): GainNode {
  let e = ecos.get(dst); if (e) return e; if (!cola) { const n = ac!.sampleRate * 2.6 | 0; cola = ac!.createBuffer(2, n, ac!.sampleRate); for (let c = 0; c < 2; c++) { const d = cola.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; d[i] = l * Math.pow(1 - i / n, 2.6); } } }
  const v = ac!.createConvolver(); v.buffer = cola; e = ac!.createGain(); e.gain.value = .5; e.connect(v).connect(dst); ecos.set(dst, e); return e;
}
/** Burbuja: tono redondo que sube rápido. f es la nota a la que llega */
function gota(f: number, vol: number, cuando = 0, dst: AudioNode = sale) { tono(f * .45, f, .055, vol, 'sine', cuando, dst, .003); tono(f, f * 1.12, .09, vol * .5, 'sine', cuando + .04, dst, .006); }
/** Campanita de vidrio: parciales que no son múltiplos exactos, como en una copa */
function vidrio(f: number, vol: number, dur = 1.1, cuando = 0, dst: AudioNode = sale) { if (dst !== mus) vol *= .72; [[1, 1, 1], [2.76, .34, .55], [5.4, .13, .3]].forEach(([k, v, d]) => tono(f * k, f * k, dur * d, vol * v, 'sine', cuando, dst, .003)); tono(f, f, dur * .8, vol * .3, 'sine', cuando, sala(dst), .003); }
function sonarAero(s: Sfx, k: number): boolean {
  switch (s) {
    case 'golpe': gota(520 + k * 260, .5 * (.4 + k * .6)); tono(190, 120, .12, .3 * k, 'sine'); soplo(1500, 500, .09, .1 * k, 1.2); break;
    case 'rebote': tono(420 + k * 120, 360, .1, .24 * k, 'sine'); vidrio(1180 + Math.random() * 240, .07 * k, .5); break;
    case 'pique': gota(300, .3 * k); break;
    case 'bumper': gota(660, .3 * k); vidrio(1318, .13 * k, .7, .04); break;
    case 'trampolin': tono(220, 900, .36, .28 * k, 'sine'); gota(1200, .14 * k, .22); break;
    case 'aspa': tono(260, 180, .14, .3 * k, 'sine'); vidrio(880, .07 * k, .4); break;
    case 'portal': for (let i = 0; i < 6; i++) gota(420 * Math.pow(1.23, i), .2 * k, i * .045); soplo(500, 2200, .4, .12 * k, 2); break;
    case 'pegote': gota(240, .3 * k); gota(190, .24 * k, .08); break;
    case 'impulso': [523, 784, 1047, 1568].forEach((f, i) => gota(f, .18 * k, i * .035)); soplo(700, 3000, .4, .13 * k, 1.4); break;
    case 'hielo': [1760, 2217, 2637, 3520].forEach((f, i) => vidrio(f, .1 * k, .9, i * .07)); break;
    case 'empuje': gota(480, .28 * k); break;
    case 'rompe': [2093, 1568, 1319, 1047].forEach((f, i) => vidrio(f, .13 * k, .6, i * .035)); break;
    case 'quita': [880, 698, 523].forEach((f, i) => gota(f, .24 * k, i * .07)); break;
    case 'labio': vidrio(1400, .12 * k, .4); break;
    case 'bloque': [784, 988, 1319, 1568].forEach((f, i) => vidrio(f, .15 * k, .9, i * .06)); break;
    case 'poder': [587, 880, 1175, 1760].forEach((f, i) => vidrio(f, .16 * k, 1.1, i * .055)); soplo(900, 3200, .4, .07 * k, 1.6); break;
    case 'malo': [440, 370, 294].forEach((f, i) => tono(f, f * .96, .32, .22 * k, 'sine', i * .11)); break;
    case 'caida': tono(620, 130, .5, .24 * k, 'sine'); soplo(700, 260, .5, .3 * k, 1.1, .32); for (let i = 0; i < 8; i++) gota(300 + Math.random() * 700, .12 * k, .45 + i * .07 + Math.random() * .04); break;
    case 'hoyo': gota(392, .35 * k); [659, 784, 988, 1319].forEach((f, i) => vidrio(f, .2 * k, 1.5, .09 + i * .1)); break;
    case 'uno': gota(392, .35); [523, 659, 784, 988, 1175, 1568, 1976].forEach((f, i) => vidrio(f, .2, 1.9, .08 + i * .09)); for (let i = 0; i < 14; i++) gota(700 + Math.random() * 1300, .08, .8 + i * .06); break;
    case 'tension': tono(330 * Math.pow(2, k * 1.1), 330 * Math.pow(2, k * 1.1) * 1.02, .07, .08 + k * .05, 'sine'); break;
    case 'boton': gota(880, .2); vidrio(1760, .05, .35, .03); break;
    case 'elige': [659, 988, 1319].forEach((f, i) => vidrio(f, .13, .6, i * .05)); break;
    case 'suelta': gota(420, .16); break;
    case 'voto': gota(740, .24); break;
    case 'turno': vidrio(784, .18, .9); vidrio(1175, .18, 1.1, .13); break;
    case 'tictac': gota(1200, .16); break;
    case 'fin': [523, 659, 784, 988, 1175, 1319, 1568].forEach((f, i) => { vidrio(f, .17, 1.6, i * .14); tono(f / 2, f / 2, .6, .1, 'sine', i * .14); }); break;
    case 'viento': soplo(500, 1500, .8, .3 * k, 1.4); soplo(1300, 600, .8, .2 * k, 1.4, .35); break;
    default: return false;
  } return true;
}

/** Las letras del nombre suenan como un piano */
export function nota(i: number) { if (!ac) return; sale = fx; const f = [392, 440, 523.25, 587.33, 659.25, 783.99, 1046.5][i % 7]; tono(f, f, .42, .3, 'triangle'); tono(f * 2, f * 2, .16, .1, 'sine'); }

/* --- sonidos de cada momento del día, muy bajitos, detrás del juego y con silencios en el medio para que no cansen. Van con el volumen del mundo --- */
export type Momento = 'amanecer' | 'dia' | 'tarde' | 'noche'; type Ambiente = Momento | 'nublado';
let hora: Ambiente | null = null, medioAmb: GainNode | null = null; const turnos = new Map<string, number>();
/** Qué se escucha alrededor. null: nada */
export function sonidoHora(h: Ambiente | null) { if (h !== hora) turnos.clear(); hora = h; }
/** Una ráfaga suave: crece y se apaga sola */
function brisa(f: number, dur: number, vol: number, pan: number, dst: AudioNode) {
  const t = ac!.currentTime, s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), g = ac!.createGain(), p = ac!.createStereoPanner(); s.buffer = ruido; s.loop = true; b.type = 'lowpass'; b.Q.value = .5; b.frequency.setValueAtTime(f * .6, t); b.frequency.linearRampToValueAtTime(f, t + dur * .45); b.frequency.linearRampToValueAtTime(f * .5, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur); p.pan.setValueAtTime(-pan, t); p.pan.linearRampToValueAtTime(pan, t + dur); s.connect(b).connect(g).connect(p).connect(dst); s.start(t, Math.random()); s.stop(t + dur + .05);
}
/** Un lugar en el espacio para un bicho: de un lado y a lo lejos */
function lugar(lejos = 1): AudioNode { const p = ac!.createStereoPanner(), g = ac!.createGain(); p.pan.value = Math.random() * 1.5 - .75; g.gain.value = lejos; g.connect(p).connect(medioAmb!); setTimeout(() => { g.disconnect(); p.disconnect(); }, 9000); return g; }
/** Pajarito: dos a cinco silbidos cortos. Cada llamada inventa su frase */
function pajaro(vol: number) {
  const d = lugar(.6 + Math.random() * .4), f = 2100 + Math.random() * 1300, n = 2 + Math.random() * 4 | 0, sube = Math.random() < .5, paso = .11 + Math.random() * .09; let t = 0;
  for (let i = 0; i < n; i++) { const g = f * (1 + (Math.random() - .5) * .22), a = sube ? .82 : 1.16; tono(g * a, g, .07 + Math.random() * .05, vol, 'sine', t, d, .014); if (Math.random() < .3) tono(g, g * 1.12, .05, vol * .7, 'sine', t + .06, d, .01); t += paso; }
}
/** Grillo: tandas de cric-cric parejos */
function grillo(vol: number) { const d = lugar(.5 + Math.random() * .5), f = 3700 + Math.random() * 500, n = 3 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) tono(f, f * .985, .032, vol, 'sine', i * .52 + k * .046, d, .01); }
function lechuza(vol: number) { const d = lugar(.7), f = 330 + Math.random() * 50; [[0, .2], [.34, .16], [.56, .55]].forEach(([t, l]) => { tono(f * 1.05, f * .93, l + .12, vol, 'sine', t, d, .06); tono(f * 2.1, f * 1.86, l, vol * .12, 'sine', t, d, .06); }); }
function rana(vol: number) { const d = lugar(.8), f = 170 + Math.random() * 60; for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) tono(f * (1 + k * .05), f * (1.06 + k * .05), .035, vol, 'triangle', i * .42 + k * .032, d, .008); }
/** Chicharras del atardecer: un zumbido fino que sube y se va, nunca de corrido */
function chicharras(vol: number) {
  const t = ac!.currentTime, dur = 3.4 + Math.random() * 1.8, s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), v = ac!.createGain(), o = ac!.createOscillator(), h = ac!.createGain(), g = ac!.createGain(); s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.frequency.value = 3300 + Math.random() * 500; b.Q.value = 9; o.frequency.value = 23; h.gain.value = .45; v.gain.value = .55; o.connect(h).connect(v.gain);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .5); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(b).connect(v).connect(g).connect(lugar(.8)); s.start(t, Math.random()); o.start(t); s.stop(t + dur + .05); o.stop(t + dur + .05);
}
const aire = (f: number, vol: number) => () => brisa(f, 4 + Math.random() * 3, vol, Math.random() * 1.2 - .6, medioAmb!);
/** Qué suena en cada momento: cada cuántos segundos (de, a) y cómo */
const AMBIENTE: Record<Ambiente, [string, number, number, () => void][]> = {
  amanecer: [['aire', 9, 15, aire(520, .1)], ['pájaro', 1.6, 4.5, () => pajaro(.11)], ['otro', 4, 9, () => pajaro(.07)]],
  dia: [['aire', 9, 16, aire(620, .11)], ['pájaro', 5, 12, () => pajaro(.09)]],
  tarde: [['aire', 9, 15, aire(460, .11)], ['chicharras', 9, 16, () => chicharras(.12)], ['pájaro', 10, 20, () => pajaro(.06)]],
  noche: [['aire', 12, 20, aire(330, .11)], ['grillo', 3.5, 7, () => grillo(.045)], ['otro', 6, 12, () => grillo(.03)], ['lechuza', 22, 40, () => lechuza(.12)], ['rana', 15, 30, () => rana(.07)]],
  nublado: [['aire', 4, 7, aire(430, .19)], ['otro', 9, 15, aire(760, .09)]]
};
/** Se llama en cada cuadro de la partida */
export function ambiente() {
  if (!ac || ac.state !== 'running' || !hora || G.vMun <= 0) return; if (!medioAmb) { medioAmb = ac.createGain(); medioAmb.gain.value = 1; medioAmb.connect(fx); } const t = ac.currentTime;
  for (const [k, a, b, f] of AMBIENTE[hora]) { const s = turnos.get(k); if (s === undefined) { turnos.set(k, t + .6 + Math.random() * a); continue; } if (t < s) continue; turnos.set(k, t + a + Math.random() * (b - a)); f(); }
}

/* --- música: marimba generativa, distinta en cada cancha --- */
let sig = 0, pasoM = 0, tema = 0, frase: number[] = [];
const ESC = [0, 2, 4, 7, 9, 12, 14, 16], ACO = [[0, 7], [9, 4], [5, 9], [7, 2]];
/** Las canchas que llegaron después tienen su escala, sus bajos, su pulso y su nota de base */
const PROPIA: Record<number, { esc: number[]; aco: number[][]; bpm: number; raiz: number }> = {
  8: { esc: [0, 2, 3, 5, 7, 9, 12, 14], aco: [[0, 7], [5, 9], [3, 7], [-2, 5]], bpm: 100, raiz: 2 },      // el jardín: danza de laberinto, en modo dórico
  9: { esc: [0, 2, 4, 6, 7, 9, 11, 14], aco: [[0, 7], [2, 9], [-3, 4], [-5, 2]], bpm: 116, raiz: 5 },    // la cascada: saltarina y con la cuarta alta, en modo lidio
};
/** El número de la música de la bahía */ export const MUSICA_AERO = 7;
export function temaMusical(n: number) { tema = n; pasoM = 0; frase = []; }
/** Se llama en cada cuadro; agenda las notas un poco antes */
export function musica() {
  if (!ac || ac.state !== 'running' || G.vMus <= 0 || tema < 0) return; const t = ac.currentTime; if (tema === MUSICA_AERO) { musicaAero(t); return; } const M = PROPIA[tema], dur = 60 / (M?.bpm ?? 92 + tema % 7 * 6) / 2; if (sig < t - 1) sig = t + .1;
  while (sig < t + .15) {
    const raiz = 220 * Math.pow(2, (M?.raiz ?? [0, 3, 5, -2, 2, -4][tema % 6]) / 12), esc = M?.esc ?? ESC, c = (M?.aco ?? ACO)[(pasoM >> 3) % 4], q = pasoM % 32, N = (s: number) => raiz * Math.pow(2, s / 12); if (!frase.length || q === 0 && Math.random() < .35) frase = Array.from({ length: 16 }, (_, i) => Math.random() < (i % 2 ? .42 : .72) ? esc[Math.random() * esc.length | 0] : -1);
    const n = frase[pasoM % 16]; if (n >= 0) { tono(N(n + 12), N(n + 12), .3, .34, 'sine', sig - t, mus); tono(N(n + 24), N(n + 24), .08, .13, 'sine', sig - t, mus); }
    if (pasoM % 4 === 0) tono(N(c[0] - 12), N(c[0] - 12), .5, .5, 'triangle', sig - t, mus, .01); if (pasoM % 8 === 6) tono(N(c[1] - 12), N(c[1] - 12), .25, .3, 'triangle', sig - t, mus, .01);
    sig += dur * (pasoM % 2 ? .92 : 1.08); pasoM++;
  }
}

/* Música de la bahía: acordes con séptima y novena que respiran, marimba, campanitas de vidrio y agua */
const BAHIA = [[0, 4, 7, 11, 14], [9, 12, 16, 19, 23], [5, 9, 12, 16, 19], [7, 11, 14, 17, 21]], LUZ = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19];
function colchon(l: number[], raiz: number, dur: number, cuando: number) { for (const s of l) for (const d of [-4, 5]) { const t = ac!.currentTime + cuando, o = ac!.createOscillator(), g = ac!.createGain(), f = ac!.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = raiz * Math.pow(2, s / 12); o.detune.value = d; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1300, t + dur * .5); f.frequency.linearRampToValueAtTime(420, t + dur * 1.15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + dur * .35); g.gain.setValueAtTime(.05, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur * 1.2); o.connect(f).connect(g); g.connect(mus); g.connect(sala(mus)); o.start(t); o.stop(t + dur * 1.25); } }
function musicaAero(t: number) {
  const dur = 60 / 84 / 2; if (sig < t - 1) sig = t + .1;
  while (sig < t + .15) {
    const raiz = 146.83, c = BAHIA[(pasoM >> 4) % 4], q = pasoM % 64, w = sig - t, N = (s: number) => raiz * Math.pow(2, s / 12); if (pasoM % 16 === 0) { colchon(c, raiz, dur * 16, w); tono(N(c[0] - 12), N(c[0] - 12), 2.4, .3, 'sine', w, mus, .06); }
    if (!frase.length || q === 0) frase = Array.from({ length: 32 }, (_, i) => Math.random() < (i % 2 ? .26 : .6) ? LUZ[Math.random() * LUZ.length | 0] : -1);
    const n = frase[pasoM % 32]; if (n >= 0) { tono(N(n + 12), N(n + 12), .42, .26, 'sine', w, mus); tono(N(n + 24) * 1.98, N(n + 24) * 1.98, .07, .06, 'sine', w, mus); }
    if (pasoM % 2 === 0) { const a = c[1 + (pasoM >> 1) % 4]; tono(N(a + 12), N(a + 12), .3, .1, 'sine', w, mus); } if (pasoM % 8 === 3 && Math.random() < .7) vidrio(N(c[Math.random() * 5 | 0] + 24), .07, 1.8, w, mus); if (Math.random() < .07) gota(500 + Math.random() * 700, .06, w, mus);
    sig += dur; pasoM++;
  }
}
