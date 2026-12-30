import { ambiente, sonidoHora } from './audio';
import type { Escena } from './escena/escena';
import type { IdFenomeno } from './escena/sorpresas/tipos';
import type { Ambientacion, Momento } from './tipos';

/* ------------------------------------------------------------------
   Lo que pasa alrededor mientras se juega: el día avanza de hoyo en hoyo
   y cada tanto cruza una sorpresa del menú, siempre lejos de la cancha.
   No cambia nada de la partida. En la Bahía Burbuja no pasa nada de esto,
   y un mapa del creador usa la hora y las sorpresas que eligió su autor.
   ------------------------------------------------------------------ */
export const MOMENTOS: Momento[] = ['amanecer', 'dia', 'tarde', 'noche'];
/** Las que caen sobre la cancha (nieve, lluvia, pelotas, confeti) quedan solo en el menú */
const DE_DIA: IdFenomeno[] = ['globos', 'avioneta', 'ovni', 'ballena'];
const DE_NOCHE: IdFenomeno[] = ['luna', 'fugaces', 'fuegos', 'luciernagas'];
/** si el hoyo se hace largo, a los tantos segundos el día sigue avanzando */ const SIGUE = 55;
const entre = (a: number, b: number) => a + Math.random() * (b - a);
export class Alrededor {
  private cual = -1;
  private paso0 = 0;
  private t = 0;
  private prox = 0;
  private vistas = new Set<IdFenomeno>();
  private ultima: IdFenomeno | null = null;
  private anda = false;
  private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  momento: Momento | null = null;

  constructor(private e: Escena) {}

  /** Empieza un hoyo. semilla: la misma en todos los equipos, para que en línea sea la misma hora para todos */
  hoyo(semilla: number, iH: number, clima?: Ambientacion) {
    const e = this.e;
    e.sorpresas.cortar();
    this.t = 0;
    this.prox = entre(7, 15);
    this.anda = !e.tema.aero && !clima?.aire;
    e.sorpresas.enPartida = this.anda;
    if (!this.anda) {
      this.momento = null;
      this.cual = -1;
      sonidoHora(e.tema.aero ? null : clima!.hora);
      return;
    }

    const natural = MOMENTOS.indexOf(e.cielo.siempreNoche ? 'noche' : 'dia');
    const k = natural + [0, 0, 1, 2, 3][Math.abs(semilla) % 5] + iH;
    const nuevo = this.cual < 0 || !iH;
    this.paso0 = k;
    if (nuevo || this.cual < k) {
      this.ir(k, nuevo ? 0 : 4);
    } else {
      this.paso0 = this.cual;
    }
  }

  private ir(k: number, seg: number) {
    this.cual = k;
    this.momento = MOMENTOS[k % 4];
    this.e.cielo.momento(this.momento, seg);
    sonidoHora(this.momento);
  }

  /** Un cuadro de la partida */
  paso(dt: number, jugando: boolean) {
    ambiente();
    if (!this.anda || !jugando) {
      return;
    }

    this.t += dt;
    if (this.t > SIGUE && this.cual === this.paso0) {
      this.ir(this.cual + 1, 22);
    }

    if (this.calmo || (this.prox -= dt) > 0) {
      return;
    }

    if (this.e.sorpresas.activas.length) {
      this.prox = 3;
      return;
    }

    this.e.sorpresas.mirar();
    const L = (this.momento === 'noche' ? [...DE_NOCHE, ...DE_DIA] : DE_DIA).filter(s =>
      this.e.sorpresas.cabe(s)
    );
    if (!L.length) {
      this.prox = 5;
      return;
    }

    let l = L.filter(s => !this.vistas.has(s));
    if (!l.length) {
      L.forEach(s => this.vistas.delete(s));
      l = L.length > 1 ? L.filter(s => s !== this.ultima) : L;
    } // no se repite ninguna hasta que pasaron todas las que entran

    const s = (this.ultima = l[(Math.random() * l.length) | 0]);
    this.vistas.add(s);
    this.e.sorpresas.lanzar(s);
    this.prox = entre(24, 42);
  }

  /** Se terminó la partida: el menú vuelve a manejar el cielo */
  fin() {
    this.anda = false;
    this.cual = -1;
    this.momento = null;
    this.e.sorpresas.enPartida = false;
    sonidoHora(null);
  }
}
