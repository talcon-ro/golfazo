import { colorDe, IDS, PODERES, type IdPoder } from './poderes';
import { I } from './iconos';
import { cerrarModal, cubo, el, modal, txt, ventana } from './ui';

/** Cómo se prueba un mapa propio: cuántos bots juegan con vos y qué dan las cajas. Es solo para la prueba: el mapa no cambia */
export interface Prueba { bots: number; /** vacío: lo que diga el mapa */ cajas: IdPoder[] }
export const MAX_BOTS = 7;
/** Lo guardado puede venir de otra versión: se queda solo con lo que sirve */
export const pruebaSana = (q: Partial<Prueba> | undefined): Prueba => ({ bots: Math.max(0, Math.min(MAX_BOTS, Math.round(Number(q?.bots) || 0))), cajas: Array.isArray(q?.cajas) ? IDS.filter(k => q.cajas!.includes(k)) : [] });

/** Ventana para elegir bots y poderes. listo: se eligió y hay que empezar (o empezar de nuevo) */
export function opcionesPrueba(q: Prueba, op: { corriendo: boolean; hayCajas: boolean }, listo: (q: Prueba) => void) {
  const { n, cuerpo } = ventana('Bots y poderes', 640, cerrarModal), e = structuredClone(q); n.classList.add('v-prueba');
  const f = el(`<div class="fila"><b>Bots que juegan con vos</b><span class="mm"><button class="b s i" data-b="-1" aria-label="Menos bots">−</button><output class="num"></output><button class="b s i" data-b="1" aria-label="Más bots">+</button></span></div>`), L = el('<div class="ed-pods"></div>'), nota = el('<p class="nota" role="status"></p>'), map = el(`<button class="b s">${I.turnos}<span>Lo que diga el mapa</span></button>`);
  for (const id of IDS) { const b = el(`<button data-p="${id}" style="--c:${colorDe(id)}" title="${txt(PODERES[id].desc)}">${cubo(id)}<span>${PODERES[id].nombre}</span></button>`); b.onclick = () => { e.cajas = e.cajas.includes(id) ? e.cajas.filter(k => k !== id) : [...e.cajas, id]; ver(); }; L.append(b); }
  const ver = () => {
    f.querySelector('output')!.textContent = String(e.bots); f.querySelectorAll<HTMLButtonElement>('[data-b]').forEach(b => { b.disabled = e.bots + +b.dataset.b! < 0 || e.bots + +b.dataset.b! > MAX_BOTS; }); map.setAttribute('aria-pressed', String(!e.cajas.length)); L.querySelectorAll<HTMLElement>('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(e.cajas.includes(b.dataset.p as IdPoder))));
    const r = e.cajas.filter(k => !PODERES[k].solo); nota.textContent = !op.hayCajas ? 'Este hoyo no tiene cajas “?”: agregale una en el creador para probar poderes.' : !e.cajas.length ? 'Las cajas dan lo que elegiste en el mapa.' : r.length && !e.bots ? `${r.map(k => PODERES[k].nombre).join(', ')}: ${r.length > 1 ? 'necesitan' : 'necesita'} un rival. Sumá al menos un bot.` : `Las cajas dan solo ${e.cajas.length > 1 ? `estos ${e.cajas.length}` : 'este'}.`; nota.classList.toggle('ojo', !op.hayCajas || r.length > 0 && !e.bots);
  };
  f.querySelectorAll<HTMLElement>('[data-b]').forEach(b => b.onclick = () => { e.bots += +b.dataset.b!; ver(); }); map.onclick = () => { e.cajas = []; ver(); };
  const c = el('<div class="fila entre"><h3 class="grupo">Qué dan las cajas</h3></div>'); c.append(map); const pie = el(`<div class="fila fin pegada"><button class="b p g">${op.corriendo ? I.turnos : I.solo}<span>${op.corriendo ? 'Empezar de nuevo así' : 'Probar así'}</span></button></div>`); pie.querySelector('button')!.onclick = () => { cerrarModal(); listo(e); }; cuerpo.append(f, c, L, nota, pie); ver(); modal(n);
}
