/* Último Hoyo: cada uno defiende su hoyo y trata de embocar en el de los demás. Al que le embocan queda afuera, y gana el
   último que queda.

   Es una Partida como las otras (misma pelota, mismo tiro, misma física), con otras reglas. Este archivo dice en qué orden
   pasa todo; cada parte está en su archivo de esta carpeta, y los números, en configuracion/ultimoHoyo.ts */

import { arenaPara, basesPara, caminosEntre } from '../canchas/arenas';
import { FISICA } from '../configuracion/fisica';
import type { IdPersonaje } from '../configuracion/personajes';
import { PELEA, TIEMPOS } from '../configuracion/ultimoHoyo';
import { nuevaBola } from '../fisica/bola';
import { Partida } from '../partida/partida';
import { suelo } from '../mundo/suelo';
import type { Aviso, Config, Ficha, Jugador } from '../partida/tipos';
import { moverBochitas } from './bochitas';
import { pensarBot } from './bots';
import { chocarPelotas } from './choques';
import { cuidarHoyos, ponerDefensas } from './guardianes';
import { pasarHabilidades } from './habilidades';
import { enLaCancha, estaCon, fuerzaMaxima, nuevoLuchador, rapidezDe, yaPuedeTirar } from './luchador';
import { pasoDelLuchador, seTermino } from './pelota';
import type { BaseEnLaCancha, Bochita, Luchador, Suceso } from './tipos';

/** Lo que hay que saber para empezar, además de los jugadores */
interface Ajustes {
  /** con quién juega cada uno, en el orden de los jugadores */
  personajes: IdPersonaje[];
  /** cuánto más despacio piensan los bots. 1 = lo más rápido */
  calma?: number;
  /** a quién contarle lo que va pasando y que en el golf no existe */
  contar: (luchador: Luchador, suceso: Suceso) => void;
}

export class UltimoHoyo extends Partida {
  luchadores: Luchador[] = [];
  bochitas: Bochita[] = [];
  /** cuántas tandas salieron, y cuándo sale la próxima */
  tandas = 0;
  proximaTanda = 0;
  /** cuántas bochitas hubo, para darle un número a cada una */
  cuantasBochitas = 0;
  /** los caminos de cada base a cada otra */
  caminos: { x: number; z: number }[][][][] = [];
  private yaEsLaRectaFinal = false;

  constructor(
    jugadores: Ficha[],
    avisar: (aviso: Aviso) => void,
    private ajustes: Ajustes
  ) {
    const config: Config = {
      modo: 'casual',
      canchas: [{ i: arenaPara(jugadores.length), espejo: false }],
      turnos: false,
      jugadores
    };
    // los bots de este modo piensan acá mismo (bots.ts): no le piden el tiro a nadie
    super(config, avisar, () => new Promise(() => {}));
  }

  override iniciarHoyo() {
    const cuantos = this.jugadores.length;
    super.iniciarHoyo(0, 0);
    const lugar = ([x, v]: [number, number]) => ({ x, y: suelo(this.mundo, x, -v), z: -v });
    const bases = basesPara(cuantos);
    this.luchadores = this.jugadores.map((jugador, i) => {
      const { guardian, hoyo, salida } = bases[i];
      const base: BaseEnLaCancha = { guardian: lugar(guardian), hoyo: lugar(hoyo), salida: lugar(salida) };
      jugador.bola = nuevaBola(base.salida, i);
      jugador.salio = true;
      return nuevoLuchador(jugador, this.ajustes.personajes[i], base);
    });
    this.caminos = bases.map(desde =>
      bases.map(hasta =>
        desde === hasta
          ? []
          : caminosEntre(desde, hasta).map(camino => camino.map(([x, v]) => ({ x, z: -v })))
      )
    );
    this.bochitas = [];
    this.tandas = this.cuantasBochitas = 0;
    this.proximaTanda = 0;
    this.yaEsLaRectaFinal = false;
    ponerDefensas(this);
  }

  /** Cuánto más despacio piensan los bots */
  get calma() {
    return this.ajustes.calma ?? 1;
  }

  suceder(luchador: Luchador, suceso: Suceso) {
    this.ajustes.contar(luchador, suceso);
  }

  luchador(jugador: Jugador) {
    return this.luchadores[jugador.i];
  }

  /** Los que siguen en pie */
  get vivos() {
    return this.luchadores.filter(({ eliminado }) => !eliminado);
  }

  /** No hace falta esperar a que frene del todo: alcanza con que vaya despacio, o con tener Doblete */
  override puede(jugador: Jugador): boolean {
    const luchador = this.luchador(jugador);
    if (this.estado !== 'juego' || !luchador || !enLaCancha(luchador)) {
      return false;
    }

    if (jugador.fase === 'apunta') {
      return true;
    }

    const vaDespacio = rapidezDe(luchador) < yaPuedeTirar(luchador) || estaCon(luchador, 'doblete');
    return vaDespacio && jugador.bola.enPiso && luchador.desdeElTiro > PELEA.ENTRE_TIROS;
  }

  override disparar(jugador: Jugador, angulo: number, fuerza: number) {
    if (!this.puede(jugador)) {
      return;
    }

    const luchador = this.luchador(jugador);
    const enMovimiento = jugador.fase === 'rueda';
    super.disparar(jugador, angulo, fuerza * fuerzaMaxima(luchador));
    luchador.desdeElTiro = 0;
    luchador.embiste = luchador.armada;
    luchador.armada = false;
    luchador.remata = enMovimiento && estaCon(luchador, 'doblete');
    if (luchador.remata) {
      luchador.activas[0] = 0; // era para un solo tiro
    }
  }

  override paso() {
    const dt = FISICA.PASO;
    this.entorno.t += dt;
    if (this.estado !== 'juego') {
      return;
    }

    this.avisarRectaFinal();
    pasarHabilidades(this, dt);
    ponerDefensas(this);
    for (const luchador of this.vivos) {
      pasoDelLuchador(this, luchador, dt);
      if (this.estado !== 'juego') {
        return;
      }

      if (luchador.jugador.tipo === 'bot') {
        pensarBot(this, luchador, dt);
      }
    }

    chocarPelotas(this);
    moverBochitas(this, dt);
    cuidarHoyos(this, dt);
    if (this.entorno.t >= TIEMPOS.LIMITE) {
      seTermino(this);
    }
  }

  private avisarRectaFinal() {
    if (!this.yaEsLaRectaFinal && this.entorno.t >= TIEMPOS.RECTA_FINAL) {
      this.yaEsLaRectaFinal = true;
      this.suceder(this.vivos[0], { q: 'rectaFinal' });
    }
  }
}
