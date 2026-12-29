export type IdPoder = 'rebotin' | 'chicle' | 'moco' | 'trompo' | 'triple' | 'ciegas' | 'manotazo' | 'fantasma' | 'turbo' | 'iman';
export interface Poder { nombre: string; propio: boolean; color: string; desc: string; icono: string }

const i = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const PODERES: Record<IdPoder, Poder> = {
  rebotin: { nombre: 'Rebotín', propio: false, color: '#ff7a2f', desc: 'Colocás un bumper en la cancha. Queda hasta que termina el hoyo.', icono: i('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/>') },
  chicle: { nombre: 'Chicle', propio: false, color: '#e2509a', desc: 'En su próximo tiro, las pelotas rivales se pegan a lo primero que tocan.', icono: i('<circle cx="12" cy="9" r="5.500"/><path d="M7 14c0 3-1 4-2 6M12 15v6M17 14c0 3 1 4 2 6"/>') },
  moco: { nombre: 'Paredes de moco', propio: false, color: '#4fa81e', desc: 'Cubre todas las paredes de moco verde: frenan a cualquiera hasta que termina el hoyo.', icono: i('<path d="M3 4h18M6 4v7a2 2 0 0 0 4 0V8a2 2 0 0 1 4 0v9a2 2 0 0 0 4 0V4"/>') },
  trompo: { nombre: 'Trompo', propio: false, color: '#7a5cff', desc: 'La flecha de tus rivales gira sin parar en su próximo tiro.', icono: i('<path d="M20 12a8 8 0 1 1-3-6.200M20 3v5h-5"/>') },
  triple: { nombre: 'Triple duda', propio: false, color: '#d99a00', desc: 'Tus rivales ven tres flechas temblando y la pelota sale por una al azar.', icono: i('<path d="M12 21V5M8 9l4-4 4 4M12 21L4 9M4 14V9h5M12 21l8-12M20 14V9h-5"/>') },
  ciegas: { nombre: 'A ciegas', propio: false, color: '#46506b', desc: 'Les esconde la flecha y la fuerza a tus rivales en su próximo tiro.', icono: i('<path d="M3 12c3-5 15-5 18 0-1 1.700-3 3-5 3.700M3 12c1 1.700 3 3 5 3.700M4 20L20 4"/>') },
  manotazo: { nombre: 'Manotazo', propio: false, color: '#3a3148', desc: 'Elegís un rival, esté donde esté, y le sacás un poder.', icono: i('<path d="M7 13V7a1.500 1.500 0 0 1 3 0v4V5a1.500 1.500 0 0 1 3 0v6V6a1.500 1.500 0 0 1 3 0v6-3a1.500 1.500 0 0 1 3 0v6a6 6 0 0 1-6 6h-1c-3 0-4-1-6-4l-2.500-3.500a1.500 1.500 0 0 1 2.500-1.500z"/>') },
  fantasma: { nombre: 'Fantasma', propio: true, color: '#5d86a8', desc: 'Tu próximo tiro atraviesa obstáculos, bumpers y aspas. Los bordes siguen firmes.', icono: i('<path d="M5 20V11a7 7 0 0 1 14 0v9l-3.500-2.500L12 20l-3.500-2.500zM9.500 11v.5M14.500 11v.5"/>') },
  turbo: { nombre: 'Turbo', propio: true, color: '#e23c3c', desc: 'Tu próximo tiro sale con mucha más potencia.', icono: i('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>') },
  iman: { nombre: 'Imán', propio: true, color: '#1d8f5a', desc: 'En tu próximo tiro, el hoyo atrae tu pelota si pasa cerca.', icono: i('<path d="M5 4v8a7 7 0 0 0 14 0V4M5 8h4M15 8h4M9 4v8a3 3 0 0 0 6 0V4M5 4h4M15 4h4"/>') }
};
export const IDS = Object.keys(PODERES) as IdPoder[];
export const MAX_PODERES = 3;
