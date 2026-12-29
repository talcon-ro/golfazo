/** Los 23 poderes, con el nombre y el efecto que da la wiki de referencia (puttparty.fandom.com/wiki/Power-Up). */
export type Clase = 'personal' | 'dirigido' | 'grupal' | 'entorno';
/** Qué pide antes de activarse: nada, un punto de la cancha, una dirección, o un rival */
export type Pide = '' | 'punto' | 'viento' | 'rival';
export type IdPoder = 'ghost' | 'magnet' | 'rewind' | 'teleport' | 'steady' | 'unlova' | 'chip' | 'steal' | 'gas' | 'zany' | 'guess' | 'sticky' | 'super' | 'fun' | 'twisted' | 'toomany' | 'reversi' | 'bumper' | 'negro' | 'tornado' | 'wind' | 'walls' | 'ice';
export interface Poder { nombre: string; clase: Clase; pide: Pide; desc: string; icono: string; /** sirve jugando solo */ solo?: boolean }

export const CLASES: Record<Clase, { nombre: string; color: string; desc: string }> = {
  personal: { nombre: 'Personales', color: '#2fb457', desc: 'Te ayudan solo a vos.' },
  dirigido: { nombre: 'Dirigido', color: '#e5405e', desc: 'Apunta a un rival.' },
  grupal: { nombre: 'Grupales', color: '#e89a07', desc: 'Complican a todos los rivales.' },
  entorno: { nombre: 'De entorno', color: '#4b62ee', desc: 'Cambian la cancha para todos. Con los grupales y el dirigido, también se usan después de embocar.' }
};
const i = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const P = (nombre: string, clase: Clase, pide: Pide, desc: string, icono: string, solo = false): Poder => ({ nombre, clase, pide, desc, icono: i(icono), solo });

export const PODERES: Record<IdPoder, Poder> = {
  ghost: P('Ghost Ball', 'personal', '', 'Tu próximo tiro atraviesa paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae.', '<path d="M5 20v-9a7 7 0 0 1 14 0v9l-3.500-2.500L12 20l-3.500-2.500zM9.500 11v.6M14.500 11v.6"/>', true),
  magnet: P('Hole Magnet', 'personal', '', 'En tu próximo tiro, el hoyo atrae la pelota si pasa cerca.', '<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>', true),
  rewind: P('Rewind', 'personal', '', 'Volvés a donde estabas antes del último tiro y se descuenta ese golpe.', '<path d="M4 12a8 8 0 1 0 3-6.200M4 3v5h5M12 8v4.500l3 2"/>', true),
  teleport: P('Teleport', 'personal', 'punto', 'Elegís un punto dentro del círculo y tu pelota aparece ahí. No cuenta como golpe.', '<circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="6.500" r="3.500"/><path d="M9 14.500l1-1M12 11.500l1-1M17.500 1.500v1M22 6.500h.5"/>', true),
  steady: P('Steady Aim', 'personal', '', 'Tu próxima flecha se queda quieta, sin balanceo.', '<circle cx="12" cy="12" r="7.500"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', true),
  unlova: P('Unlovaball', 'personal', '', 'Por 20 segundos tu pelota larga corazones y espanta con mucha fuerza a las rivales que se acercan.', '<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20zM12 7l-2 4 4 2-2 4"/>'),
  chip: P('Chip Shot', 'personal', '', 'Tu próximo tiro sale por el aire, en globo. La mira se curva y te muestra dónde cae.', '<path d="M3 20C5 8 13 4 18 9"/><circle cx="19" cy="12.500" r="2.500"/><path d="M2 21h7"/>', true),
  steal: P('Steal Power Up', 'dirigido', 'rival', 'Elegís un rival, esté donde esté, y le sacás un poder al azar.', '<path d="M4 7l4-3 4 2 4-2 4 3v5c0 5-4 8-8 9-4-1-8-4-8-9zM8 11.500h2.500M13.500 11.500H16M9 16h6"/>'),
  gas: P('Gas Giant', 'grupal', '', 'Por 25 segundos, un gas empuja cada tanto las pelotas rivales que están quietas.', '<path d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9.600-1.500A4.800 4.800 0 0 1 17 17zM8 20.500h2M14 20.500h3"/>'),
  zany: P('Zanyball', 'grupal', '', 'El próximo tiro de los rivales sale más rápido y rebota como loco.', '<path d="M3 5l4 13 4-10 3 8 3-11 4 9"/><circle cx="21" cy="17.500" r="1.500"/>'),
  guess: P('Guess Work', 'grupal', '', 'Les borra a los rivales la flecha y el tirador en su próximo tiro.', '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .6-1.500 1.200-1.500 2.800M12 18.500v.5M3 3l3 3M21 3l-3 3"/>'),
  sticky: P('Sticky Ball', 'grupal', '', 'En su próximo tiro, las pelotas rivales se pegan a lo primero que tocan.', '<circle cx="12" cy="9" r="5.500"/><path d="M7 13c0 3-1 4-2 7M12 14.500V21M17 13c0 3 1 4 2 7"/>'),
  super: P('Super Size', 'grupal', '', 'Agranda las pelotas rivales en su próximo tiro. Les cuesta entrar en el hoyo.', '<circle cx="12" cy="12" r="9.500"/><path d="M7 9l4 6M11 9l-4 6M13.500 9v6H17"/>'),
  fun: P('Fun Size', 'grupal', '', 'Achica las pelotas rivales en su próximo tiro. Frenan antes y el viento las lleva.', '<circle cx="12" cy="12" r="3"/><path d="M3 3l5 5M8 4v4H4M21 21l-5-5M16 20v-4h4"/>'),
  twisted: P('Twisted Aim', 'grupal', '', 'La flecha de los rivales gira sin parar en su próximo tiro.', '<path d="M19.500 12a7.500 7.500 0 1 1-3-6M20 2.500V7h-4.500M12 12l4-2"/>'),
  toomany: P('One Too Many', 'grupal', '', 'Los rivales ven tres miras que se balancean cada una por su lado, y la pelota sale por una al azar.', '<path d="M12 21V4M9 7l3-3 3 3M11 21L4 8M4 12V8h4M13 21l7-13M16 8h4v4"/>'),
  reversi: P('Reversiball', 'grupal', '', 'La flecha de los rivales apunta para el otro lado en su próximo tiro.', '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>'),
  bumper: P('Bumper Spawn', 'entorno', 'punto', 'Ponés un bumper donde quieras. Tiene tres vidas a la vista: pierde una con cada choque.', '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/><path d="M12 1v1.500M12 21.500V23M1 12h1.500M21.500 12H23"/>', true),
  negro: P('Black Hole Bumper', 'entorno', 'punto', 'Un bumper que atrae a las pelotas cercanas. Tiene tres vidas a la vista.', '<circle cx="12" cy="12" r="3.500" fill="currentColor"/><path d="M12 5c5 0 9 3 9 7M12 19c-5 0-9-3-9-7M5 12c0-5 3-9 7-9M19 12c0 5-3 9-7 9"/>'),
  tornado: P('Tornado', 'entorno', 'punto', 'Un tornado que por 30 segundos revolea a los rivales que se acercan.', '<path d="M3 4h18M5 8h14M8 12h9M10 16h5M12 20h2"/>'),
  wind: P('Wind', 'entorno', 'viento', 'Por 30 segundos sopla en toda la cancha, para donde elijas. Desvía las pelotas en movimiento; a las quietas no las toca.', '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>', true),
  walls: P('Sticky Walls', 'entorno', '', 'Las paredes quedan pegajosas para todos hasta que termina el hoyo.', '<path d="M3 4h18M6 4v7a2 2 0 0 0 4 0V8a2 2 0 0 1 4 0v9a2 2 0 0 0 4 0V4"/>', true),
  ice: P('Ice Rink', 'entorno', '', 'El piso se congela hasta que termina el hoyo: las pelotas patinan y tardan más en frenar.', '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500"/>', true)
};
export const IDS = Object.keys(PODERES) as IdPoder[];
export const colorDe = (id: IdPoder) => CLASES[PODERES[id].clase].color;
export const MAX_PODERES = 3;
