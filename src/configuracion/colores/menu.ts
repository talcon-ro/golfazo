/* Los colores de las canchas cuando se ven de fondo en el menú */

import type { Tema } from './tema';

/** El fondo del menú lleva los colores a pleno: ahí se mira un rato, no se juega */
const PLENO: Record<string, Partial<Tema>> = {
  plaza: {
    piso: '#16c4de',
    pared: '#a02fe8',
    obst: '#ff5a4a',
    cielo: ['#e6e8ef', '#d2d5de'],
    mono: ['#ff6a55', '#d4d7e1', '#8f27d6']
  },
  rebote: {
    piso: '#d9512c',
    pared: '#ffb81c',
    obst: '#1fa7a0',
    cielo: ['#f7ebc6', '#f0d48c'],
    mono: ['#1fb3a6', '#e2d6bb', '#ff8a2a']
  },
  salto: {
    piso: '#0fc3cc',
    pared: '#ff9fd0',
    obst: '#6b4be0',
    cielo: ['#e3e9ee', '#ccd7df'],
    mono: ['#38cdb8', '#d7dce4', '#ff8cc6']
  },
  ventolera: {
    piso: '#2fa84f',
    pared: '#1a8df0',
    obst: '#ff8a1f',
    cielo: ['#05030c', '#2b1052'],
    mono: ['#b4dc92', '#cfd1da', '#6a35d0']
  },
  neon: {
    piso: '#17151f',
    pared: '#5a3cc4',
    obst: '#ff5530',
    cielo: ['#14e0b0', '#02b48c'],
    mono: ['#ff5a40', '#d2d4de', '#4a2fb0']
  },
  puertas: {
    piso: '#f2c78a',
    pared: '#0f9c94',
    obst: '#ff6a3d',
    cielo: ['#d9c8ff', '#a98cf0'],
    mono: ['#ff7a45', '#e2d5ba', '#0d847d']
  },
  jardin: {
    piso: '#b39cf0',
    pared: '#25a862',
    obst: '#ff8a4a',
    cielo: ['#e6f3e6', '#c2e0cc'],
    mono: ['#4fbf74', '#ddd6ee', '#ff8fb0']
  },
  cascada: {
    piso: '#ffd23a',
    pared: '#14b8b4',
    obst: '#ff4f7a',
    cielo: ['#8a6be8', '#5a35b8'],
    mono: ['#9a78f0', '#1fb3ae', '#ffdf7a']
  },
  islas: {
    piso: '#1f3f7a',
    pared: '#f4ecff',
    obst: '#ff7d50',
    cielo: ['#ffc9a8', '#9a7ff0'],
    mono: ['#6f8cf0', '#ffc2a6', '#b98af5']
  }
};
/** El mismo aspecto con los colores del menú. Las canchas que no están arriba quedan igual que jugando */
export const temaMenu = (id: string, t: Tema): Tema => (PLENO[id] ? { ...t, ...PLENO[id], pleno: true } : t);
