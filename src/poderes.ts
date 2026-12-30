import { IP } from './iconos';

/** Los 24 poderes. 23 llevan el nombre y el efecto que da la wiki de referencia (puttparty.fandom.com/wiki/Power-Up); Swap Places es propio de Golfazo. */
export type Clase = 'personal' | 'dirigido' | 'grupal' | 'entorno';
/** Qué pide antes de activarse: nada, un punto de la cancha, una dirección, o un rival */
export type Pide = '' | 'punto' | 'viento' | 'rival';
export type IdPoder =
  | 'ghost'
  | 'magnet'
  | 'rewind'
  | 'teleport'
  | 'steady'
  | 'unlova'
  | 'chip'
  | 'steal'
  | 'swap'
  | 'gas'
  | 'zany'
  | 'guess'
  | 'sticky'
  | 'super'
  | 'fun'
  | 'twisted'
  | 'toomany'
  | 'reversi'
  | 'bumper'
  | 'negro'
  | 'tornado'
  | 'wind'
  | 'walls'
  | 'ice';
export interface Poder {
  nombre: string;
  clase: Clase;
  pide: Pide;
  desc: string;
  icono: string;
  /** sirve jugando solo */ solo?: boolean;
}

export const CLASES: Record<Clase, { nombre: string; color: string; desc: string }> = {
  personal: { nombre: 'Personales', color: '#2fb457', desc: 'Te ayudan solo a vos.' },
  dirigido: { nombre: 'Dirigidos', color: '#e5405e', desc: 'Apuntan a un rival que elegís.' },
  grupal: { nombre: 'Grupales', color: '#e89a07', desc: 'Complican a todos los rivales.' },
  entorno: {
    nombre: 'De entorno',
    color: '#4b62ee',
    desc: 'Cambian la cancha para todos. Con los grupales y Steal Power Up, también se usan después de embocar.'
  }
};

const P = (nombre: string, clase: Clase, pide: Pide, desc: string, icono: string, solo = false): Poder => ({
  nombre,
  clase,
  pide,
  desc,
  icono,
  solo
});

export const PODERES: Record<IdPoder, Poder> = {
  ghost: P(
    'Ghost Ball',
    'personal',
    '',
    'Tu próximo tiro atraviesa paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae.',
    IP.ghost,
    true
  ),
  magnet: P(
    'Hole Magnet',
    'personal',
    '',
    'En tu próximo tiro, el hoyo atrae la pelota si pasa cerca.',
    IP.magnet,
    true
  ),
  rewind: P(
    'Rewind',
    'personal',
    '',
    'Volvés a donde estabas antes del último tiro y se descuenta ese golpe.',
    IP.rewind,
    true
  ),
  teleport: P(
    'Teleport',
    'personal',
    'punto',
    'Elegís un punto dentro del círculo y tu pelota aparece ahí. Vale adentro del hoyo. No cuenta como golpe.',
    IP.teleport,
    true
  ),
  steady: P(
    'Steady Aim',
    'personal',
    '',
    'Tu próxima flecha se queda quieta, sin balanceo.',
    IP.steady,
    true
  ),
  unlova: P(
    'Unlovaball',
    'personal',
    '',
    'Por 20 segundos tu pelota larga corazones y espanta con mucha fuerza a las rivales que se acercan.',
    IP.unlova
  ),
  chip: P(
    'Chip Shot',
    'personal',
    '',
    'Tu próximo tiro sale por el aire, en globo. La mira se curva y te muestra dónde cae.',
    IP.chip,
    true
  ),
  steal: P(
    'Steal Power Up',
    'dirigido',
    'rival',
    'Elegís un rival, esté donde esté, y le sacás un poder al azar.',
    IP.steal
  ),
  swap: P(
    'Swap Places',
    'dirigido',
    'rival',
    'Elegís un rival con la pelota quieta y cambian de lugar: la tuya va adonde está la suya, y la suya adonde estaba la tuya. No cuenta como golpe.',
    IP.swap
  ),
  gas: P(
    'Gas Giant',
    'grupal',
    '',
    'Por 25 segundos, un gas empuja cada tanto las pelotas rivales que están quietas.',
    IP.gas
  ),
  zany: P(
    'Zanyball',
    'grupal',
    '',
    'El próximo tiro de los rivales sale más rápido y rebota como loco.',
    IP.zany
  ),
  guess: P(
    'Guess Work',
    'grupal',
    '',
    'Les borra a los rivales la flecha y el tirador en su próximo tiro.',
    IP.guess
  ),
  sticky: P(
    'Sticky Ball',
    'grupal',
    '',
    'En su próximo tiro, las pelotas rivales se pegan a lo primero que tocan.',
    IP.sticky
  ),
  super: P(
    'Super Size',
    'grupal',
    '',
    'Agranda las pelotas rivales en su próximo tiro. No entran en el hoyo: quedan trabadas en la boca hasta que se les va el efecto.',
    IP.super
  ),
  fun: P(
    'Fun Size',
    'grupal',
    '',
    'Achica las pelotas rivales en su próximo tiro. Frenan antes y el viento las lleva.',
    IP.fun
  ),
  twisted: P(
    'Twisted Aim',
    'grupal',
    '',
    'La flecha de los rivales gira sin parar en su próximo tiro.',
    IP.twisted
  ),
  toomany: P(
    'One Too Many',
    'grupal',
    '',
    'Los rivales ven tres miras que se balancean cada una por su lado, y la pelota sale por una al azar.',
    IP.toomany
  ),
  reversi: P(
    'Reversiball',
    'grupal',
    '',
    'La flecha de los rivales apunta para el otro lado en su próximo tiro.',
    IP.reversi
  ),
  bumper: P(
    'Bumper Spawn',
    'entorno',
    'punto',
    'Ponés un bumper donde quieras. Tiene tres vidas a la vista: pierde una con cada choque.',
    IP.bumper,
    true
  ),
  negro: P(
    'Black Hole Bumper',
    'entorno',
    'punto',
    'Un bumper que atrae a las pelotas cercanas. Tiene tres vidas a la vista.',
    IP.negro
  ),
  tornado: P(
    'Tornado',
    'entorno',
    'punto',
    'Un tornado que por 30 segundos revolea a los rivales que se acercan.',
    IP.tornado
  ),
  wind: P(
    'Wind',
    'entorno',
    'viento',
    'Por 30 segundos sopla una ráfaga fina desde donde elijas hasta el final del mapa. Se lleva las pelotas que toca, también las quietas, hasta que algo las frene.',
    IP.wind,
    true
  ),
  walls: P(
    'Sticky Walls',
    'entorno',
    '',
    'Las paredes quedan pegajosas para todos hasta que termina el hoyo.',
    IP.walls,
    true
  ),
  ice: P(
    'Ice Rink',
    'entorno',
    '',
    'El piso se congela hasta que termina el hoyo: las pelotas patinan y tardan más en frenar.',
    IP.ice,
    true
  )
};
export const IDS = Object.keys(PODERES) as IdPoder[];
export const colorDe = (id: IdPoder) => CLASES[PODERES[id].clase].color;
export const MAX_PODERES = 3;
