/* Los gráficos automáticos: empiezan con un nivel que ese equipo seguro puede, y se acomodan solos. Si el juego se traba,
   bajan un nivel enseguida. Si sobra, suben uno, pero recién entre hoyo y hoyo para que no se note */

import { ORDEN, type Nivel } from '../configuracion/niveles';

/** Cuadros que se miran antes de decidir */
const CUADROS = 45;
/** Después de un cambio, los primeros cuadros no cuentan: la placa de video se está acomodando */
const DE_GRACIA = 30;
/** Un cuadro es lento desde estos milisegundos (menos de 48 por segundo), y holgado hasta estos (58 por segundo) */
const LENTO = 21;
const HOLGADO = 17.2;
/** Un cuadro más largo que esto no es la placa: se cambió de pestaña o se estaba cargando algo */
const NO_CUENTA = 400;
/** Tandas seguidas sin un tropiezo que hacen falta para subir */
const TANDAS_BUENAS = 8;
/** Lo último que queda por bajar, cuando ya está en el nivel más bajo: menos resolución todavía */
const AIRES = [1, 0.8, 0.65];

/** Cuántos píxeles se dibujan como mucho: una pantalla enorme no significa una placa enorme */
const PIXELES = { compu: 2_600_000, celular: 1_500_000 };

interface Limite {
  pixeles: number;
  aire: number;
}

/** ¿Se toca con el dedo? Los celulares y las tablets tienen menos aguante y se calientan */
const esCelular = () => matchMedia('(pointer: coarse)').matches;
/** Pocos núcleos o poca memoria: es un equipo modesto */
const esModesto = () =>
  (navigator.hardwareConcurrency || 8) <= 4 ||
  ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4;

export class Automatico {
  nivel: Nivel;
  private aire = 0;
  /** hasta dónde puede subir. Si probó un nivel y no pudo, no insiste */
  private techo: number;
  private gracia = DE_GRACIA;
  private cuadros = 0;
  private lentos = 0;
  private holgados = 0;
  private buenas = 0;
  /** milisegundos que sumaron los cuadros de esta tanda, y lo que promedió la última que se trabó */
  private suma = 0;
  private promedioAnterior = 0;
  /** veces seguidas que bajar un nivel no sirvió de nada, y el que había antes de esas */
  private sinMejora = 0;
  private antesDeBajar: Nivel | null = null;
  private quieto = false;

  /** guardado: el nivel al que llegó la última vez */
  constructor(
    guardado: string,
    private aplicar: (nivel: Nivel, limite: Limite) => void
  ) {
    const celular = esCelular();
    this.techo = ORDEN.indexOf(celular ? 'medioAlto' : 'alto');
    const recordado = ORDEN.indexOf(guardado as Nivel);
    this.nivel = recordado >= 0 ? ORDEN[Math.min(recordado, this.techo)] : this.adivinar(celular);
    this.poner();
  }

  /** La primera vez, sin haber medido nada */
  private adivinar(celular: boolean): Nivel {
    if (celular) {
      return esModesto() ? 'bajo' : 'medio';
    }

    return esModesto() ? 'medio' : 'medioAlto';
  }

  private poner() {
    this.gracia = DE_GRACIA;
    this.cuadros = this.lentos = this.holgados = this.buenas = this.suma = 0;
    this.aplicar(this.nivel, {
      pixeles: esCelular() ? PIXELES.celular : PIXELES.compu,
      aire: AIRES[this.aire]
    });
  }

  medir(ms: number) {
    if (this.quieto || document.hidden || ms > NO_CUENTA || this.gracia-- > 0) {
      return;
    }

    this.suma += ms;
    this.lentos += +(ms > LENTO);
    this.holgados += +(ms < HOLGADO);
    if (++this.cuadros < CUADROS) {
      return;
    }

    // se cuentan cuadros en vez de promediar: así un tropiezo suelto no baja los gráficos
    const seTraba = this.lentos > CUADROS / 2;
    this.buenas = this.holgados > CUADROS * 0.9 ? this.buenas + 1 : 0;
    const promedio = this.suma / CUADROS;
    this.cuadros = this.lentos = this.holgados = this.suma = 0;
    if (seTraba) {
      this.aflojar(promedio);
    }
  }

  private aflojar(promedio: number) {
    const sirvio = !this.promedioAnterior || promedio < this.promedioAnterior * 0.93;
    this.promedioAnterior = promedio;
    if (sirvio) {
      this.sinMejora = 0;
      this.antesDeBajar = this.nivel;
    } else if (++this.sinMejora >= 2 && this.antesDeBajar) {
      // la placa no es el problema: el equipo está ahorrando batería y dibuja menos cuadros a propósito
      this.nivel = this.antesDeBajar;
      this.quieto = true;
      this.poner();
      return;
    }

    const actual = ORDEN.indexOf(this.nivel);
    if (actual > 0) {
      this.nivel = ORDEN[actual - 1];
      this.techo = actual - 1;
    } else if (this.aire < AIRES.length - 1) {
      this.aire++;
    } else {
      return; // no queda nada por bajar
    }

    this.poner();
  }

  mejorar() {
    const actual = ORDEN.indexOf(this.nivel);
    if (this.buenas < TANDAS_BUENAS || actual >= this.techo || this.aire) {
      return;
    }

    this.nivel = ORDEN[actual + 1];
    this.poner();
  }
}
