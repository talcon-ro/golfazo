export interface Tema {
  piso: string;
  pared: string;
  /** obstáculos macizos y bandera */
  obst: string;
  bandera: string;
  /** mecanismos: trampolines, bumpers y bloques móviles */
  mec: [string, string];
  /** arriba y abajo del vacío: las torres se funden con el segundo */
  cielo: [string, string];
  /** bloques gigantes de fondo */
  mono: [string, string, string];
  /** cuerpo de la Serpentina, la criatura que vuela */
  bicho: [string, string, string];
  sol: string;
  fuerzaSol: number;
  ambiente: number;
  reflejo: number;
  /** cielo con estrellas, y cuánto se aclara la luz que viene de arriba */
  estrellas?: boolean;
  difuso?: number;
  /** piso oscuro: las estelas brillan más */
  oscuro?: boolean;
  /** dibujito: luz plana y contorno de este color en todo lo que se ve */
  tinta?: string;
  /** mundo de vidrio, agua y cielo (Bahía Burbuja): cambia los materiales, el cielo, el mar y los mecanismos */
  aero?: boolean;
  /** colores, brillos y texturas a pleno: así es el fondo del menú. Jugando va todo más tranquilo, para no cansar la vista */
  pleno?: boolean;
  /** adornos que aparecen al azar sobre las torres del fondo */
  fondo?: string[];
  ui: { barra: string; barra2: string; acento: string; borde: string };
}

/** Los colores para jugar. Pisos, paredes y cielos van apagados, que son lo que más se ve y lo que cansa; lo vivo queda para la pelota, las cajas y los mecanismos */
export const TEMAS: Record<string, Tema> = {
  plaza: {
    piso: '#49bccd',
    pared: '#8c55c6',
    obst: '#ee7263',
    bandera: '#ff4b45',
    mec: ['#ff3d3d', '#ffc21f'],
    cielo: ['#d3d7e3', '#b9bfd0'],
    mono: ['#dd7f6f', '#c0c5d3', '#8053b8'],
    bicho: ['#17c3a0', '#ffd23f', '#ff5fa2'],
    sol: '#fff6ea',
    fuerzaSol: 2.42,
    ambiente: 0.71,
    reflejo: 0.31,
    ui: { barra: '#6a1fb0', barra2: '#4b1482', acento: '#3fe0f5', borde: '#3fe0f5' }
  },
  rebote: {
    piso: '#c0745a',
    pared: '#dcc08a',
    obst: '#489790',
    bandera: '#1fa7a0',
    mec: ['#2f49d8', '#e4e7f0'],
    cielo: ['#d4dccf', '#b6c4b5'],
    mono: ['#62a59c', '#c5bea9', '#cc9d74'],
    bicho: ['#3d5bf0', '#ff5470', '#ffffff'],
    sol: '#fff6e6',
    fuerzaSol: 2.2,
    ambiente: 0.68,
    reflejo: 0.28,
    ui: { barra: '#b8401f', barra2: '#8a2c14', acento: '#ffd34d', borde: '#ffd34d' }
  },
  salto: {
    piso: '#4dbcc1',
    pared: '#eeb0cf',
    obst: '#7560cc',
    bandera: '#2f7cf0',
    mec: ['#5b3fe0', '#e4e7f0'],
    cielo: ['#d0dbe3', '#b4c4cf'],
    mono: ['#5db8aa', '#c3cad5', '#dd96ba'],
    bicho: ['#ff8a3d', '#ffe066', '#7a5cff'],
    sol: '#fff8f0',
    fuerzaSol: 2.34,
    ambiente: 0.74,
    reflejo: 0.31,
    ui: { barra: '#b8387f', barra2: '#862459', acento: '#5ff0ee', borde: '#5ff0ee' }
  },
  ventolera: {
    estrellas: true,
    difuso: 0.75,
    piso: '#4c9d5e',
    pared: '#4585c4',
    obst: '#ec9447',
    bandera: '#ffe23a',
    mec: ['#ff4b3a', '#ffe23a'],
    cielo: ['#0c0a1c', '#2b2048'],
    mono: ['#a3bd8f', '#a9aebd', '#6b4cb0'],
    bicho: ['#ff6f91', '#ffe23a', '#5fe0ff'],
    sol: '#f4f2ff',
    fuerzaSol: 2.26,
    ambiente: 0.65,
    reflejo: 0.25,
    ui: { barra: '#0b5fae', barra2: '#083f78', acento: '#8dff5a', borde: '#8dff5a' }
  },
  neon: {
    difuso: 0.75,
    piso: '#25232f',
    pared: '#5f50a8',
    obst: '#ec6a4c',
    bandera: '#ffdf5a',
    mec: ['#ff4a35', '#e4e7f0'],
    cielo: ['#5fb3a3', '#3b8f84'],
    mono: ['#dd735d', '#b4b9c8', '#54459c'],
    bicho: ['#ff7a3d', '#ffffff', '#7a4dff'],
    sol: '#f1ecff',
    fuerzaSol: 2.34,
    ambiente: 0.68,
    reflejo: 0.34,
    oscuro: true,
    ui: { barra: '#33207f', barra2: '#231459', acento: '#ff7a5c', borde: '#ff7a5c' }
  },
  puertas: {
    piso: '#e8c99c',
    pared: '#36908a',
    obst: '#ec7f5a',
    bandera: '#ff5a3c',
    mec: ['#ff5a3c', '#e8e4da'],
    cielo: ['#cbc0e4', '#a698cb'],
    mono: ['#dd8963', '#cdc1a8', '#33837d'],
    bicho: ['#ffcf3f', '#ff5a7a', '#2f49d8'],
    sol: '#fff4e4',
    fuerzaSol: 2.26,
    ambiente: 0.68,
    reflejo: 0.31,
    ui: { barra: '#0c6f6a', barra2: '#084d4a', acento: '#ffc766', borde: '#ffc766' }
  },
  jardin: {
    piso: '#a99fcb',
    pared: '#4b9a6c',
    obst: '#e58f5c',
    bandera: '#ff5a78',
    mec: ['#ff5a78', '#fff0c2'],
    cielo: ['#d9e4dc', '#b3c9bd'],
    mono: ['#6fae7f', '#cfc8de', '#d98aa0'],
    bicho: ['#ff8fb0', '#ffe27a', '#3fae7c'],
    sol: '#fffaf0',
    fuerzaSol: 2.3,
    ambiente: 0.72,
    reflejo: 0.28,
    fondo: ['arbol', 'pino', 'ligustro', 'flores'],
    ui: { barra: '#2c7a55', barra2: '#1d573c', acento: '#ffd76b', borde: '#ffd76b' }
  },
  cascada: {
    piso: '#cdb968',
    pared: '#4fb0ad',
    obst: '#d9647f',
    bandera: '#2f9e62',
    mec: ['#d24a43', '#fff3d0'],
    cielo: ['#a096c6', '#776ca6'],
    mono: ['#8f7fc6', '#4c9f9c', '#d6c58a'],
    bicho: ['#ffd65a', '#ff8fb0', '#63d6d0'],
    sol: '#fff7ec',
    fuerzaSol: 2.24,
    ambiente: 0.7,
    reflejo: 0.28,
    ui: { barra: '#5a3fae', barra2: '#402b80', acento: '#ffd65a', borde: '#ffd65a' }
  },
  islas: {
    piso: '#2c3f5e',
    pared: '#e7e1f2',
    obst: '#ef8f6e',
    bandera: '#ff6f7d',
    mec: ['#ff7a5c', '#f3ecff'],
    cielo: ['#f0cbb6', '#a493cc'],
    mono: ['#7f8fc4', '#efc7b4', '#b79fd6'],
    bicho: ['#ffb35c', '#7fe0d0', '#ff8fb8'],
    sol: '#fff1e4',
    fuerzaSol: 2.24,
    ambiente: 0.72,
    reflejo: 0.3,
    ui: { barra: '#3a4f8f', barra2: '#273768', acento: '#ffb98a', borde: '#ffb98a' }
  },
  rosquilla: {
    piso: '#8d93b8',
    pared: '#ffd21f',
    obst: '#ff7fb6',
    bandera: '#ff4f9a',
    mec: ['#ff4f9a', '#ffffff'],
    cielo: ['#5fb8f5', '#bfe6ff'],
    mono: ['#8fd04e', '#ff9cc8', '#a884e0'],
    bicho: ['#ff7fb6', '#ffffff', '#8a5be0'],
    sol: '#ffffff',
    fuerzaSol: 2.5,
    ambiente: 0.62,
    reflejo: 0.2,
    tinta: '#1a1226',
    fondo: ['casa', 'casa', 'arbol', 'pino'],
    ui: { barra: '#3f78d8', barra2: '#28529e', acento: '#ffd21f', borde: '#ffd21f' }
  },
  bahia: {
    piso: '#5fcf3a',
    pared: '#8fdcf5',
    obst: '#ff9f2a',
    bandera: '#1b9be6',
    mec: ['#ff8a1f', '#ffffff'],
    cielo: ['#1b7fe0', '#a9e2ff'],
    mono: ['#8fdcf8', '#ffffff', '#7ddf2c'],
    bicho: ['#ff9f2a', '#ffffff', '#27b9f0'],
    sol: '#fff8e6',
    fuerzaSol: 2.5,
    ambiente: 0.75,
    reflejo: 0.5,
    aero: true,
    ui: { barra: '#1583cf', barra2: '#0b5c9c', acento: '#8be32a', borde: '#8be32a' }
  }
};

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
export const temaMenu = (id: string, t: Tema): Tema => (PLENO[id] ? { ...t, ...PLENO[id], pleno: true } : t);
export const COLOR_PORTAL = ['#ff3fa0', '#ffb300', '#35e06a', '#38a6ff'];
export const COLORES: [string, string][] = [
  ['Rojo', '#ff2e2a'],
  ['Azul', '#2468ff'],
  ['Amarillo', '#ffcc0a'],
  ['Verde', '#14c23f'],
  ['Violeta', '#a02fff'],
  ['Naranja', '#ff7a0a'],
  ['Rosa', '#ff62c4'],
  ['Blanco', '#e6e8ef']
];
/** Colores vivos para la estela y las partículas de cada jugador */
export const VIVO = ['#ff3a30', '#2f8cff', '#ffd21f', '#2bff5e', '#b14dff', '#ff8a1f', '#ff6fd0', '#e8f4ff'];
