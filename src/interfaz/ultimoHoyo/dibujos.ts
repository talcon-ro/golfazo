/* Los dibujos de Último Hoyo: habilidades, objetos y las caras de los personajes. Los íconos van en la misma grilla que los
   demás (interfaz/iconos.ts) */

import { COLORES } from '../../configuracion/colores/jugadores';
import type { IdObjeto } from '../../configuracion/objetos';
import type { IdHabilidad, IdPersonaje } from '../../configuracion/personajes';
import { cuboCon } from '../cubo';
import { ICONO, icono } from '../iconos';

const CORAZON =
  '<path d="M12 21.500C5 16.500 1.500 12.500 1.500 8.200 1.500 4.900 4 2.500 7 2.500c2 0 3.900 1 5 2.800 1.100-1.800 3-2.800 5-2.800 3 0 5.500 2.400 5.500 5.700 0 4.300-3.500 8.300-10.500 13.300z"/>';

export const DIBUJO = {
  corazon: icono(CORAZON),
  moneda: icono(
    '<circle cx="12" cy="12" r="10.500"/><circle class="d" cx="12" cy="12" r="7"/><path class="d" d="M12 8.500v7"/>'
  ),
  tienda: icono(
    '<path d="M3.500 2.500h17l2.500 6.500a3 3 0 0 1-5.500 1.200 3.200 3.200 0 0 1-5.500 0 3.200 3.200 0 0 1-5.500 0A3 3 0 0 1 1 9z"/><path class="s" d="M3.500 13.500h17V21a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path class="c" d="M9.500 15.500h5V22h-5z"/>'
  )
};

const HABILIDADES: Record<IdHabilidad, string> = {
  embestida:
    '<circle cx="13" cy="12" r="6.500"/><path class="l" d="M1.800 7.500h3.400M1.500 12h2.500M1.800 16.500h3.400"/><path d="M20.500 6l3 6-3 6z"/>',
  plantarse:
    '<circle class="l" cx="12" cy="4.200" r="2.400"/><path class="l" d="M12 7v13.500M7.500 10.500h9M3.500 13.500c.5 4.500 4 7.200 8.500 7.200s8-2.700 8.500-7.200"/>',
  gigante:
    '<circle cx="14" cy="10" r="9"/><circle class="s" cx="4" cy="19.500" r="3"/><path class="d" d="M11 13l6-6M13 7h4v4"/>',
  doblete:
    '<circle class="s" cx="7.500" cy="16" r="5"/><circle cx="16" cy="9" r="6"/><path class="l" d="M2 8l4-4M2.500 3.500H6V7"/>',
  esquive:
    '<path class="l" d="M2.500 19C3.500 9.500 10 5.500 18 7"/><path d="M16.500 1.500l6.500 6-7.500 5z"/><circle class="s" cx="14" cy="18" r="4.300"/>',
  destello:
    '<path d="M12 .8c1.100 7 4.200 10.100 11.200 11.200-7 1.100-10.100 4.200-11.200 11.200C10.900 16.200 7.800 13.100.8 12 7.800 10.900 10.900 7.800 12 .8z"/>'
};
const OBJETOS: Record<IdObjeto, string> = {
  alcancia: icono(
    '<ellipse cx="11.500" cy="13" rx="9" ry="7"/><path d="M4 5l5 2-4 4zM6 17h3.500v5H6zM13.500 17H17v5h-3.500z"/><path class="s" d="M19.500 10h3.500v5h-3.500z"/><path class="d" d="M9.500 8.800h5"/>'
  ),
  clavos: icono(
    '<path d="M2 3.500h7l3 4 8.500 1.500c1 .2 1.500 1 1.500 2v2.500H2z"/><path class="s" d="M3 15h4l-2 6.500zM10 15h4l-2 6.500zM17 15h4l-2 6.500z"/>'
  ),
  corazon: icono(`${CORAZON}<path class="d" d="M12 8v7M8.500 11.500h7"/>`),
  acero: icono(
    '<circle cx="12" cy="12" r="10.500"/><path class="d" d="M5.500 10A7 7 0 0 1 11 5.200"/><circle class="s" cx="12" cy="12" r="4"/>'
  ),
  palo: icono(
    '<path class="l" d="M18.500 2L10 18.500"/><path d="M10.500 16.500l2 4.500H4.500C2.500 21 2 18.500 4 17.800z"/><circle class="s" cx="19" cy="19" r="3"/>'
  ),
  reloj: ICONO.reloj,
  tapa: icono(
    '<path d="M1.500 14.500C2.500 8.500 7 6 12 6s9.500 2.500 10.500 8.500z"/><circle cx="12" cy="4" r="2.600"/><path class="s" d="M1.500 16.500h21v3a1.500 1.500 0 0 1-1.500 1.500H3a1.500 1.500 0 0 1-1.500-1.500z"/>'
  )
};

/** Las dos comunes y la definitiva se distinguen por el color */
const COLOR = { comun: '#5b7fc0', definitiva: '#c08a3a' };
export const cuboDeHabilidad = (id: IdHabilidad, casillero: number) =>
  cuboCon(casillero === 2 ? COLOR.definitiva : COLOR.comun, icono(HABILIDADES[id]));
export const cuboDeObjeto = (id: IdObjeto) => cuboCon('#5f9a72', OBJETOS[id]);

/* ---- las caras ---- */

const TINTA = '#2a2440';
const PELOTA = (color: string) => `<circle cx="50" cy="58" r="36" fill="${color}"/>
  <path d="M50 94a36 36 0 0 1-33-22c18 9 48 9 66 0a36 36 0 0 1-33 22z" fill="#0d082026"/>
  <ellipse cx="37" cy="40" rx="9" ry="5" fill="#fff8" transform="rotate(-30 37 40)"/>`;
const OJOS = (
  y: number,
  ceja: number
) => `<g fill="#fff"><circle cx="37" cy="${y}" r="8.500"/><circle cx="63" cy="${y}" r="8.500"/></g>
  <g fill="${TINTA}"><circle cx="39" cy="${y + 1}" r="4.200"/><circle cx="61" cy="${y + 1}" r="4.200"/></g>
  <path d="M27 ${y - 11}l18 ${ceja}M73 ${y - 11}l-18 ${ceja}" stroke="${TINTA}" stroke-width="4.500" stroke-linecap="round"/>`;
const CARAS: Record<IdPersonaje, string> = {
  bocha: `${OJOS(54, 1)}
    <path d="M14 34C18 14 40 6 60 9c18 2 30 12 28 22-22 5-50 7-74 3z" fill="#5b4a3c"/>
    <path d="M17 31c22 6 46 5 68-1l1 7c-22 7-48 8-70 2z" fill="#47392e"/><path d="M52 9l2-6" stroke="#47392e" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 66c-6-5-18-4-24 5 5-2 7 0 11 2 5 2 10 0 13-3 3 3 8 5 13 3 4-2 6-4 11-2-6-9-18-10-24-5z" fill="#4a3b30"/>
    <path d="M43 80q7 4 14 0" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>`,
  chispa: `<path d="M57 1L38 27h10l-6 18 24-28H55z" fill="#f0c648"/>
    ${OJOS(56, 5)}
    <path d="M17 43c20-9 46-9 66 0l-2 6c-19-8-43-8-62 0z" fill="#eef0f7"/>
    <path d="M38 73q12 12 24 0z" fill="#fff" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>`
};
/** El retrato de un personaje, con la pelota del color de quien lo juega */
export const retrato = (quien: IdPersonaje, color: number) =>
  `<svg class="retrato" viewBox="0 0 100 100" aria-hidden="true">${PELOTA(COLORES[color][1])}${CARAS[quien]}</svg>`;
