/* La votación de la próxima cancha */

import { CANCHAS } from '../../canchas/indice';
import type { DatosCancha } from '../../canchas/tipos';
import { barajar } from '../../comun/azar';
import { cara } from '../../interfaz/cara';
import { el, todos } from '../../interfaz/dom';
import { botonCancha } from '../../interfaz/tarjetaCancha';
import { pantalla } from '../../interfaz/ventanas';
import { canchaDe } from '../../mapas/cancha';
import type { Sala } from '../../red/sala';
import { sonar } from '../../sonido/sonar';
import { comenzar } from '../comenzar';
import { empezarEnLinea } from '../enLinea/empezar';
import { cancelarLoProgramado, programar } from '../espera';
import { esDeAca, juego } from '../estado';
import { ir } from '../ir';
import { elegirCancha } from '../sorteos';
import { saltarCeremonia } from './ceremonia';

/** Cuántas canchas nuevas se ofrecen, además de repetir la última */
const NUEVAS = 3;
/** En línea se cierra sola a los tantos segundos, aunque falte votar alguien */
const TIEMPO_EN_LINEA = 26;
/** Un número de cancha que quiere decir "el mapa propio que se acaba de jugar" */
const MAPA_PROPIO = -1;

/** La que está abierta */
let votacion: Votacion | null = null;

/** Votación de la próxima cancha, que se juega en modo casual.
 * ops: qué canchas se ofrecen; en línea las manda el anfitrión. alVolver: para volver a la tabla del final */
export function votar({ ops = sortearOpciones(), alVolver }: { ops?: number[]; alVolver?: () => void }) {
  const { sala } = juego;
  juego.tablaFinal = true;
  saltarCeremonia();
  if (sala?.anfitrion) {
    sala.enviar({ k: 'votar', ops });
  }

  votacion = new Votacion(ops, () => {
    cancelarLoProgramado();
    votacion = null;
    alVolver?.();
  });
}
const ultimaCancha = () => {
  const { canchas } = juego.partida.config;
  return canchas[canchas.length - 1];
};
const numeroDeLaUltima = () => {
  const { i, m: mapa } = ultimaCancha();
  return mapa ? MAPA_PROPIO : i;
};
function sortearOpciones(): number[] {
  const ultima = numeroDeLaUltima();
  const otras = CANCHAS.map((_, i) => i).filter(i => i !== ultima);
  return [...barajar(otras).slice(0, NUEVAS), ultima];
}
const canchaVotada = (numero: number): DatosCancha =>
  numero === MAPA_PROPIO ? canchaDe(ultimaCancha()) : CANCHAS[numero];

/* ---- lo que llega por la red ---- */

/** Al anfitrión: alguien votó */
export function recibirVoto(quien: string, opcion: number) {
  votacion?.recibir(quien, opcion);
}
/** A los invitados: cómo van los votos y cuál ganó */
export function recibirVotos(votos: [quien: string, opcion: number][]) {
  votacion?.recibirTodos(votos);
}
/** Llegó por la red qué cancha ganó */
export function recibirGanadora(opcion: number) {
  votacion?.anunciar(opcion, () => {});
}

/** Las tarjetas en una franja, cada una con las caras de quienes la votaron */
class Votacion {
  /** qué opción votó cada uno. En línea, por su identificador en la sala; si no, por su número de jugador */
  private votos = new Map<string, number>();
  private cerrada = false;
  /** en este equipo se vota de a uno: a quién le toca */
  private turno = 0;
  private votantes = juego.sala ? [] : juego.partida.jugadores.filter(esDeAca);
  private n = el(`<section class="voto">
    <h2>¡Votá!</h2>
    <p class="dice"></p>
    <div class="franja"><div class="canchas"></div></div>
    <div class="fila">
      <button class="b s" data-t>Volver al podio</button>
      <button class="b s" data-i>Volver al menú</button>
    </div>
  </section>`);
  private titulo = this.n.querySelector<HTMLElement>('.dice')!;
  private tarjetas: HTMLElement[];

  constructor(
    private ops: number[],
    alVolver: () => void
  ) {
    this.tarjetas = ops.map((numero, opcion) => this.armarTarjeta(numero, opcion));
    this.n.querySelector('.canchas')!.append(...this.tarjetas);
    this.n.querySelector<HTMLElement>('[data-i]')!.onclick = ir.alInicio;
    const volver = this.n.querySelector<HTMLElement>('[data-t]')!;
    volver.hidden = !!juego.sala;
    volver.onclick = alVolver;
    if (juego.sala?.anfitrion) {
      programar(TIEMPO_EN_LINEA, () => this.cerrar());
    }

    this.pintar();
    pantalla(this.n, true);
  }

  private armarTarjeta(numero: number, opcion: number) {
    const tarjeta = botonCancha(canchaVotada(numero), () => this.elegir(opcion));
    tarjeta.append(el('<span class="votos"></span>'));
    if (numero === numeroDeLaUltima()) {
      tarjeta.querySelector('.no')!.firstChild!.textContent += ' otra vez';
    }

    return tarjeta;
  }

  /* ---- votar ---- */

  private elegir(opcion: number) {
    if (this.cerrada) {
      return;
    }

    if (juego.sala) {
      this.votarEnLinea(juego.sala, opcion);
    } else if (this.turno < this.votantes.length) {
      this.votarAca(opcion);
    }

    sonar('voto');
  }

  private votarEnLinea(sala: Sala, opcion: number) {
    if (sala.anfitrion) {
      this.recibir(sala.yo, opcion);
      return;
    }

    sala.enviar({ k: 'voto', o: opcion });
    this.votos.set(sala.yo, opcion);
    this.pintar();
  }

  /** Cuando votaron todas las personas, votan los bots: cualquiera */
  private votarAca(opcion: number) {
    this.votos.set(String(this.votantes[this.turno].i), opcion);
    this.turno++;
    if (this.turno === this.votantes.length) {
      const bots = juego.partida.jugadores.filter(jugador => jugador.tipo === 'bot');
      bots.forEach(({ i }) => this.votos.set(String(i), (Math.random() * this.ops.length) | 0));
    }

    this.contar();
  }

  recibir(quien: string, opcion: number) {
    this.votos.set(quien, opcion);
    this.contar();
  }

  recibirTodos(votos: [quien: string, opcion: number][]) {
    this.votos = new Map(votos);
    this.pintar();
  }

  /** Muestra los votos y, si ya están todos, cierra */
  private contar() {
    const { sala } = juego;
    this.pintar();
    if (this.cerrada) {
      return;
    }

    sala?.enviar({ k: 'votos', v: [...this.votos] });
    const estanTodos = sala
      ? sala.gente.every(persona => this.votos.has(persona.id))
      : this.turno >= this.votantes.length;
    if (estanTodos) {
      this.cerrar();
    }
  }

  /* ---- cerrar ---- */

  /** Gana la más votada. Si empatan, se sortea */
  private cerrar() {
    if (this.cerrada) {
      return;
    }

    const votos = [...this.votos.values()];
    const cuantos = this.ops.map((_, opcion) => votos.filter(v => v === opcion).length);
    const maximo = Math.max(...cuantos);
    const empatadas = cuantos.flatMap((n, opcion) => (n === maximo ? [opcion] : []));
    const [ganadora] = barajar(empatadas);
    juego.sala?.enviar({ k: 'gana', o: ganadora });
    this.anunciar(ganadora, () => jugar(this.ops[ganadora]));
  }

  anunciar(ganadora: number, despues: () => void) {
    this.cerrada = true;
    this.tarjetas.forEach((tarjeta, i) => tarjeta.classList.add(i === ganadora ? 'gana' : 'pierde'));
    this.titulo.textContent = `Sigue ${canchaVotada(this.ops[ganadora]).nombre}`;
    sonar('bloque');
    programar(this.juegaUnoSolo() ? 0.6 : 1.8, despues);
  }

  /* ---- mostrar ---- */

  private juegaUnoSolo = () => juego.partida.jugadores.length === 1;

  private pintar() {
    todos('.votos', this.n).forEach((lugar, opcion) => {
      const suyos = [...this.votos].filter(([, votada]) => votada === opcion);
      lugar.innerHTML = suyos.map(([quien]) => caraDelVotante(quien)).join('');
    });
    if (!this.cerrada) {
      this.titulo.textContent = this.pregunta();
    }
  }

  private pregunta(): string {
    const { sala, partida } = juego;
    const entreTodos = 'Elegí la próxima cancha: gana la más votada';
    if (sala) {
      return entreTodos;
    }

    const { turno, votantes } = this;
    if (votantes.length > 1 && turno < votantes.length) {
      return `Vota ${votantes[turno].nombre}: ¿cuál sigue?`;
    }

    const aclara = partida.config.modo === 'torneo' ? ' (modo casual)' : '';
    return (this.juegaUnoSolo() ? '¿Cuál jugás ahora?' : entreTodos) + aclara;
  }
}

function caraDelVotante(quien: string): string {
  const { sala, partida } = juego;
  if (!sala) {
    const jugador = partida.jugadores[Number(quien)];
    return jugador ? cara(jugador.color, jugador.i) : '';
  }

  // puede haberse ido después de votar
  const i = sala.gente.findIndex(persona => persona.id === quien);
  return i < 0 ? '' : cara(sala.gente[i].color, i);
}

function jugar(numero: number) {
  const { sala, anterior } = juego;
  const mapa = numero === MAPA_PROPIO ? ultimaCancha().m : undefined;
  const cancha = Math.max(0, numero);
  if (sala) {
    empezarEnLinea({ modo: 'casual', cancha, cuantas: 3, mapa });
  } else {
    comenzar({ ...anterior!, modo: 'casual', canchas: [elegirCancha(cancha, { mapa })] });
  }
}
