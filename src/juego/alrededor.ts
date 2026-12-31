/* El paso del día y las sorpresas del cielo durante una partida */

import type { Ambientacion, Momento } from '../canchas/tipos';
import { entre, otroNumero, uno } from '../comun/azar';
import type { Escena } from '../escena/escena';
import type { IdFenomeno } from '../escena/sorpresas/tipos';
import { actualizarFondo, sonidoDeFondo } from '../sonido/ambiente/ambiente';

/** El día, en orden. Cada hoyo que pasa avanza uno */
const DIA: Momento[] = ['amanecer', 'dia', 'tarde', 'noche'];
/** Si el hoyo se hace largo, a los tantos segundos el día sigue avanzando */
const HOYO_LARGO = 55;
/** Con qué momento puede empezar una partida, contado desde el natural de la cancha */
const COMIENZOS = [0, 0, 1, 2, 3];
/** Lo que dura la Serpentina de colores cuando festeja */
const SEGUNDOS_DE_COLORES = 6;
/** El anime es un capítulo que pasa en un día: arranca a la mañana y termina de noche, abajo del gran cerezo */
const CAPITULO: Momento[] = ['amanecer', 'dia', 'dia', 'tarde', 'tarde', 'noche'];
/** El lugar de la noche en el día */
const NOCHE = DIA.indexOf('noche');
/** Las sorpresas que pueden cruzar. Las que caen sobre la cancha (nieve, lluvia, pelotas, confeti) quedan solo en el menú */
const DE_DIA: IdFenomeno[] = ['globos', 'avioneta', 'ovni', 'ballena'];
const DE_NOCHE: IdFenomeno[] = ['luna', 'fugaces', 'fuegos', 'luciernagas'];
/** En Nochebuena pasa el trineo, y los fuegos de la medianoche */
const DE_NOCHEBUENA: IdFenomeno[] = ['trineo', 'fugaces', 'fuegos', 'luna'];
/** En el anime, de día, una bandada de grullas de papel */
const DE_ANIME: IdFenomeno[] = ['grullas', 'grullas', 'globos', 'ballena'];

/** Lo que hace falta saber para empezar un hoyo */
interface Comienzo {
  /** la misma en todos los equipos, para que en línea sea la misma hora para todos */
  semilla: number;
  hoyo: number;
  /** los hoyos de una cancha van seguidos y el día avanza; en un torneo, cada uno es de otra */
  seguido: boolean;
  clima?: Ambientacion;
}

/** Lo que pasa alrededor mientras se juega: el día avanza de hoyo en hoyo y cada tanto cruza una sorpresa del
 * menú, siempre lejos de la cancha. No cambia nada de la partida. En Bahía Burbuja no pasa nada de esto, y un
 * mapa del creador usa la hora y las sorpresas que eligió su autor */
export class Alrededor {
  momento: Momento | null = null;
  private activo = false;
  /** cuántos momentos pasaron. -1: todavía no empezó */
  private avance = -1;
  /** y cuántos llevaba al empezar este hoyo */
  private alEmpezar = 0;
  /** segundos que lleva el hoyo */
  private tiempo = 0;
  /** segundos para la próxima sorpresa */
  private prox = 0;
  private vistas = new Set<IdFenomeno>();
  private ultima: IdFenomeno | null = null;
  /** con qué se festejó la última vez */
  private festejo = -1;
  private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private escena: Escena) {}

  empezarHoyo({ semilla, hoyo, seguido, clima }: Comienzo) {
    const { sorpresas, tema, cielo } = this.escena;
    sorpresas.cortar();
    this.tiempo = 0;
    this.prox = entre(7, 15);
    this.activo = !tema.aero && !clima?.aire;
    sorpresas.enPartida = this.activo;
    if (!this.activo) {
      this.momento = null;
      this.avance = -1;
      sonidoDeFondo(tema.aero ? null : clima!.hora);
      return;
    }

    const natural = DIA.indexOf(cielo.siempreNoche ? 'noche' : 'dia');
    const pasados = seguido ? hoyo : 0;
    let toca = natural + COMIENZOS[Math.abs(semilla) % COMIENZOS.length] + pasados;
    if (tema.navidad) {
      // en Nochebuena el tiempo no pasa: siempre es de noche
      toca = NOCHE;
    } else if (tema.anime) {
      toca = DIA.indexOf(CAPITULO[hoyo % CAPITULO.length]);
    }

    const esNuevo = this.avance < 0 || !pasados;
    if (esNuevo || this.avance < toca) {
      this.avanzar(toca, esNuevo ? 0 : 4);
    }

    this.alEmpezar = this.avance;
  }

  private avanzar(hasta: number, segundos: number) {
    this.avance = hasta;
    this.momento = DIA[hasta % DIA.length];
    this.escena.cielo.momento(this.momento, segundos);
    sonidoDeFondo(this.momento);
  }

  /** Un cuadro de la partida */
  actualizar(dt: number, jugando: boolean) {
    actualizarFondo();
    if (!this.activo || !jugando) {
      return;
    }

    this.tiempo += dt;
    if (!this.escena.tema.navidad && this.tiempo > HOYO_LARGO && this.avance === this.alEmpezar) {
      this.avanzar(this.avance + 1, 22);
    }

    if (!this.calmo) {
      this.prox -= dt;
      if (this.prox <= 0) {
        this.prox = this.sorprender();
      }
    }
  }

  /** Alguien de acá bajó el par: el público hace la ola, la Serpentina se pone de colores o, de noche, hay fuegos.
      Nunca dos veces seguidas lo mismo */
  festejar() {
    const { sorpresas, publico, serpentina } = this.escena;
    if (!this.activo || this.calmo) {
      return;
    }

    const formas = [
      () => publico.ola(),
      () => {
        serpentina.arcoiris = SEGUNDOS_DE_COLORES;
      },
      () => {
        sorpresas.mirar();
        sorpresas.lanzar('fuegos');
      }
    ];
    this.festejo = otroNumero(this.momento === 'noche' ? formas.length : formas.length - 1, this.festejo);
    formas[this.festejo]();
  }

  /** Las sorpresas que pueden pasar en este momento */
  private lasDeAhora(): IdFenomeno[] {
    if (this.escena.tema.navidad) {
      return DE_NOCHEBUENA;
    }

    const deDia = this.escena.tema.anime ? DE_ANIME : DE_DIA;
    return this.momento === 'noche' ? [...DE_NOCHE, ...deDia] : deDia;
  }

  /** Lanza una sorpresa, si hay lugar en el cielo. Devuelve cuántos segundos esperar para la próxima */
  private sorprender(): number {
    const { sorpresas } = this.escena;
    if (sorpresas.activas.length) {
      return 3;
    }

    sorpresas.mirar();
    const entran = this.lasDeAhora().filter(s => sorpresas.cabe(s));
    if (!entran.length) {
      return 5;
    }

    this.ultima = uno(this.sinRepetir(entran));
    this.vistas.add(this.ultima);
    sorpresas.lanzar(this.ultima);
    return entre(24, 42);
  }

  /** No se repite ninguna hasta que pasaron todas las que entran, y nunca la misma dos veces seguidas */
  private sinRepetir(entran: IdFenomeno[]): IdFenomeno[] {
    const nuevas = entran.filter(s => !this.vistas.has(s));
    if (nuevas.length) {
      return nuevas;
    }

    entran.forEach(s => this.vistas.delete(s));
    return entran.length > 1 ? entran.filter(s => s !== this.ultima) : entran;
  }

  /** Se terminó la partida: el menú vuelve a manejar el cielo */
  terminar() {
    this.activo = false;
    this.avance = -1;
    this.momento = null;
    this.escena.sorpresas.enPartida = false;
    sonidoDeFondo(null);
  }
}
