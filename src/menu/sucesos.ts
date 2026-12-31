/* Las cosas que pasan solas en el menú: cuáles hay, cuándo y cuánto duran */

import { entre, mezclar, uno } from '../comun/azar';
import type { IdFenomeno } from '../escena/sorpresas/tipos';
import { aplicarPoder } from '../partida/poderes';
import type { Mandos } from './tipos';

/** Poderes del juego que se sueltan en la partida de fondo */
const DE_PODER = ['tornado', 'viento', 'gigantes', 'chiquitas', 'moco', 'gas'] as const;
type DePoder = (typeof DE_PODER)[number];
type Suceso =
  DePoder | 'noche' | 'tarde' | Exclude<IdFenomeno, 'carpinchos' | 'luciernagas' | 'trineo' | 'grullas'>;

/** Todo lo que puede pasar en el menú */
const SUCESOS: Suceso[] = [
  'globos',
  'pelotas',
  'ovni',
  'avioneta',
  'ballena',
  'fuegos',
  'luna',
  'fugaces',
  'nieve',
  'lluvia',
  'ola',
  'serpentina',
  'confeti',
  'noche',
  'tarde',
  ...DE_PODER
];
/** Los que ocupan todo el cielo no se enciman */
const DEL_CIELO = new Set<string>(['nieve', 'lluvia', 'noche', 'tarde', 'luna', 'fuegos', 'fugaces']);
/** Los que lucen con el cielo oscuro */
const DE_NOCHE = new Set<string>(['fuegos', 'fugaces', 'luna']);
/** Los que cuesta notar de lejos */
const DISCRETOS = new Set<string>([...DE_PODER, 'ola']);
const esDePoder = (s: Suceso): s is DePoder => (DE_PODER as readonly string[]).includes(s);

/** Hace que el menú sea distinto cada vez: elige el clima y reparte las sorpresas sin repetir */
export class Sucesos {
  /** segundos para el próximo */
  prox = 3;
  /** segundos que le quedan al clima de ahora; después vuelve el día */
  private clima = 0;
  /** el primero de cada visita, y el que sigue a un poder, se tienen que notar de lejos */
  private vistoso = true;

  constructor(
    private mandos: Mandos,
    private calmo: boolean,
    private acercar: (jugador: number) => void
  ) {
    mandos.pref.bolsa = mandos.pref.bolsa.filter(s => (SUCESOS as string[]).includes(s));
  }

  /** Se cargó otra cancha. suerte, de 0 a 1: decide con qué clima empieza */
  empezar(suerte: number) {
    this.clima = 0;
    this.vistoso = true;
    if (this.calmo) {
      this.prox = Infinity;
      return;
    }

    this.prox = entre(1.6, 3.2);
    const hora = new Date().getHours();
    const deNoche = hora >= 20 || hora < 6 ? 0.4 : 0.16;
    if (suerte < deNoche) {
      this.anochecer(true, entre(24, 40));
    } else if (suerte < deNoche + 0.16) {
      this.mandos.escena.cielo.clima('tarde', true);
      this.clima = entre(24, 40);
    }
  }

  private anochecer(ya: boolean, dura: number) {
    this.mandos.escena.cielo.clima('noche', ya);
    this.clima = dura;
    this.mandos.escena.sorpresas.lanzar(Math.random() < 0.6 ? 'luciernagas' : 'fugaces');
  }

  /** Oscurece al menos por unos segundos, para que algo luzca */
  asegurarNoche(dura: number) {
    const { cielo } = this.mandos.escena;
    if (cielo.siempreNoche) {
      return;
    }

    if (cielo.climaActual === 'dia' || cielo.climaActual === 'tarde') {
      cielo.clima('noche');
    }

    this.clima = Math.max(this.clima, dura);
  }

  actualizar(dt: number) {
    const { cielo, sorpresas } = this.mandos.escena;
    if (this.clima > 0) {
      this.clima -= dt;
      if (this.clima <= 0) {
        cielo.clima('dia');
      }
    }

    this.prox -= dt;
    if (this.prox <= 0) {
      const cual = sorpresas.activas.length < 2 ? this.sacarDeLaBolsa() : null;
      this.prox = cual ? entre(5, 9) : 2;
      if (cual) {
        this.vistoso = esDePoder(cual);
        this.suceder(cual);
      }
    }
  }

  /** Los del cielo no se enciman; los que lucen de noche aprovechan si ya es de noche */
  private puede(s: Suceso): boolean {
    const { cielo, sorpresas } = this.mandos.escena;
    if (!DEL_CIELO.has(s)) {
      return esDePoder(s) || (!sorpresas.activa(s as IdFenomeno) && sorpresas.vaConElEstilo(s));
    }

    if (s !== 'noche' && s !== 'tarde' && !sorpresas.vaConElEstilo(s)) {
      return false;
    }

    const hayLugar = this.clima <= 0 || (DE_NOCHE.has(s) && cielo.climaActual === 'noche');
    return !cielo.horaFija && hayLugar && !sorpresas.activas.some(a => DEL_CIELO.has(a.id));
  }

  /** Una bolsa mezclada: no se repite ninguno hasta que salieron todos, aunque se cierre el juego.
   * Si el de arriba no va con el clima, espera su turno */
  private sacarDeLaBolsa(): Suceso | null {
    const { pref } = this.mandos;
    for (let intento = 0; intento < 2; intento++) {
      for (let i = pref.bolsa.length - 1; i >= 0; i--) {
        const cual = pref.bolsa[i] as Suceso;
        if (this.puede(cual) && !(this.vistoso && DISCRETOS.has(cual))) {
          pref.bolsa.splice(i, 1);
          this.mandos.guardar();
          return cual;
        }
      }

      if (pref.bolsa.length > 8) {
        return null;
      }

      pref.bolsa = [...mezclar(enLasFiestas() ? [...SUCESOS, 'fuegos'] : SUCESOS), ...pref.bolsa];
    }

    return null;
  }

  private suceder(cual: Suceso) {
    const { sorpresas, cielo } = this.mandos.escena;
    const partida = this.mandos.partida();
    const quien = uno(partida.jugadores);
    const jugando = partida.jugadores.find(jugador => jugador.fase !== 'listo') ?? quien;
    if (esDePoder(cual)) {
      this.acercar(jugando.i);
    }

    switch (cual) {
      case 'noche':
        this.anochecer(false, entre(20, 32));
        break;
      case 'tarde':
        cielo.clima('tarde');
        this.clima = entre(18, 28);
        break;
      case 'fuegos':
      case 'fugaces':
        this.asegurarNoche(13);
        sorpresas.lanzar(cual);
        break;
      case 'luna':
        if (cielo.climaActual === 'dia' && Math.random() < 0.6) {
          cielo.clima('noche');
          this.clima = 20;
        }

        sorpresas.lanzar(cual);
        break;
      case 'nieve':
        aplicarPoder(partida, quien, 'ice');
        sorpresas.lanzar(cual);
        break;
      case 'tornado':
        for (let i = 0; i < 2; i++) {
          const { x, y, z } = jugando.bola.p;
          aplicarPoder(partida, quien, 'tornado', { p: { x: x + entre(-5, 5), y, z: z + entre(-5, 5) } });
        }

        break;
      case 'viento':
        aplicarPoder(partida, quien, 'wind', { dir: Math.random() * 6.283 });
        break;
      case 'gigantes':
        for (const jugador of partida.jugadores) {
          jugador.proximoTiro.super = true;
        }

        aplicarPoder(partida, quien, 'super');
        break;
      case 'chiquitas':
        aplicarPoder(partida, quien, 'fun');
        break;
      case 'moco':
        aplicarPoder(partida, quien, 'walls');
        break;
      case 'gas':
        aplicarPoder(partida, quien, 'gas');
        break;
      default:
        sorpresas.lanzar(cual);
    }
  }
}

/** Entre Navidad y Año Nuevo hay más fuegos artificiales */
function enLasFiestas(): boolean {
  const hoy = new Date();
  const fecha = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  return fecha >= 1224 || fecha <= 101;
}
