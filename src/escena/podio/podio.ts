/* El hoyo 19: la ceremonia del final. Es una cancha más, con su pared, su borde y su piso de baldosas, y un hoyo gigante adelante. Las pelotas salen disparadas de ese hoyo y caen cada una en su torre, del último puesto al primero. Quien gana recibe la corona y levanta la copa. El público mira hacia -z y la cámara está en +z */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import type { AspectoDeEstilo } from '../../configuracion/estilos';
import { soltar } from '../comun/soltar';
import { Publico } from '../personajes/publico';
import { Serpentina } from '../personajes/serpentina';
import { Luces, ponerArco, Reflectores } from './arco';
import { CamaraDelPodio, type Tapado } from './camara';
import { Canones } from './canones';
import { ordenar, VUELO } from './orden';
import { Fabrica, moverPelota, type Pelota } from './pelotas';
import { ALTO_TORRE, HOYO, nuevoTaller } from './piezas';
import { ponerPlataforma, ponerTorresDelPublico } from './plataforma';
import type { Puesto3D, Salvas, SonidoDePodio } from './tipos';
import { Torres } from './torres';

/** En el medio, el papel picado sale de abajo del cartel, para no taparlo */
const alturaDeLluvia = (x: number) => (Math.abs(x) < 3.6 ? 5.2 : 8.6);

export class Podio3D {
  readonly raiz = new THREE.Group();
  /** segundos desde que empezó */
  t = 0;
  /** cuándo cae quien ganó, y cuándo entra la tabla */
  readonly gran: number;
  readonly fin: number;
  private pelotas: Pelota[];
  private torres: Torres;
  private luces: Luces;
  private reflectores: Reflectores;
  private canones: Canones;
  private publico: Publico;
  private serpentina: Serpentina;
  private toma = new CamaraDelPodio();
  private redoblo = false;
  /** segundos hasta la próxima lluvia de papelitos, el próximo cañonazo y el próximo cohete */
  private falta = { lluvia: 0, canon: 0, cohete: 0 };

  constructor(
    jugadores: Puesto3D[],
    tema: Tema,
    semilla: number,
    private alCaer: (puesto: number, punto: V3) => void,
    private suena: (q: SonidoDePodio) => void
  ) {
    const { raiz } = this;
    const taller = nuevoTaller(tema, semilla);
    ponerPlataforma(raiz, taller);
    ponerArco(raiz, taller);
    this.luces = new Luces(raiz, tema.mecanismos);
    this.reflectores = new Reflectores(raiz, taller);
    this.canones = new Canones(raiz, taller);

    this.publico = new Publico(ponerTorresDelPublico(raiz, taller), [], semilla, tema);
    this.publico.reaccionar('festejo', 1e6);
    this.serpentina = new Serpentina({ c: { x: 0, y: -1, z: -31 }, rx: 24, rz: 6 }, tema.bicho);
    raiz.add(this.publico.raiz, this.serpentina.raiz);

    const { turnos, gana, fin } = ordenar(jugadores);
    this.gran = gana;
    this.fin = fin;
    this.torres = new Torres(raiz, taller);
    const fabrica = new Fabrica(taller);
    this.pelotas = turnos.map(turno => {
      this.torres.poner(turno);
      return fabrica.hacer(raiz, turno);
    });
  }

  get listo() {
    return this.t >= this.fin;
  }

  private get hayGanador() {
    return this.t > this.gran;
  }

  /** Punto arriba de la cabeza de cada jugador, para su cartel. Vacío mientras no apareció */
  cabezas(): { i: number; p: V3; abajo: boolean }[] {
    return this.pelotas
      .filter(pelota => pelota.cayo && this.t > pelota.cae + 0.25)
      .map(({ jugador, puesto, conTorre, x, z, piso, radio }) => ({
        i: jugador,
        abajo: !conTorre,
        p: conTorre
          ? { x, y: piso + radio * (puesto === 1 ? 2.25 : 1.75) + 0.1, z }
          : { x, y: 0, z: z + 0.62 }
      }));
  }

  /** Va derecho al final, con todos en su lugar. La segunda vez, también saltea el festejo */
  saltar() {
    const casiGana = this.gran - 0.05;
    if (this.t < casiGana) {
      this.t = casiGana;
    } else if (this.t < this.fin) {
      this.t = this.fin;
    }

    for (const pelota of this.pelotas) {
      if (pelota.puesto > 1 && this.t > pelota.cae) {
        pelota.salio = true;
      }
    }

    this.redoblo = true;
  }

  actualizar(dt: number, reloj: number, salva: Salvas) {
    this.t += dt;
    const { t, hayGanador } = this;
    this.torres.actualizar(t, salva, this.suena);
    if (!this.redoblo && this.pelotas.length > 1 && t > this.gran - VUELO - 0.9) {
      this.redoblo = true;
      this.suena('redoble');
    }

    for (const pelota of this.pelotas) {
      this.actualizarPelota(pelota, dt, salva);
    }

    if (hayGanador) {
      this.festejar(dt, salva);
    }

    this.canones.actualizar(dt);
    this.luces.actualizar(t, hayGanador);
    this.apuntarReflectores(dt);
    this.publico.actualizar(dt, reloj, { x: 0, y: 1.5, z: 0 });
    this.serpentina.actualizar(dt, reloj);
  }

  private actualizarPelota(pelota: Pelota, dt: number, salva: Salvas) {
    const { t } = this;
    pelota.grupo.visible = t >= pelota.sale;
    if (!pelota.grupo.visible) {
      return;
    }

    if (!pelota.salio) {
      pelota.salio = true;
      this.suena('sale');
      salva({ x: 0, y: 0.1, z: HOYO.z }, 16, 'polvo');
    }

    if (!pelota.cayo && t >= pelota.cae) {
      pelota.cayo = true;
      this.alCaer(pelota.puesto, { x: pelota.x, y: pelota.piso - pelota.radio, z: pelota.z });
      if (pelota.puesto === 1) {
        this.canones.tirarTodos(60, salva);
        this.suena('salva');
        this.falta.canon = 2.6;
        this.falta.cohete = 0.5;
      }
    }

    moverPelota(pelota, this.pelotas, dt, t, this.hayGanador);
  }

  /** Papelitos, cañonazos y cohetes. Los cohetes paran a los 14 segundos */
  private festejar(dt: number, salva: Salvas) {
    const { falta } = this;
    falta.lluvia -= dt;
    if (falta.lluvia <= 0) {
      falta.lluvia = 0.1;
      const x = (Math.random() - 0.5) * 15;
      salva({ x, y: alturaDeLluvia(x) + Math.random(), z: -2 + Math.random() * 5.5 }, 2, 'lluvia');
    }

    falta.canon -= dt;
    if (falta.canon <= 0) {
      falta.canon = 3 + Math.random() * 1.8;
      this.canones.tirarUno(34, salva);
    }

    falta.cohete -= dt;
    if (falta.cohete <= 0 && this.t < this.gran + 14) {
      falta.cohete = 0.75 + Math.random() * 0.9;
      const x = (Math.random() - 0.5) * 20;
      salva({ x, y: 8 + Math.random() * 4.5, z: -10 - Math.random() * 5 }, 56, 'cohete');
    }
  }

  /** Siguen a quien va a caer y, al final, a quien ganó. En el redoble se vuelven locos */
  private apuntarReflectores(dt: number) {
    const { t, hayGanador } = this;
    const ganadores = this.pelotas.filter(pelota => pelota.puesto === 1);
    const [sigue] = this.pelotas
      .filter(pelota => pelota.conTorre && t > pelota.sale - 1 && t < pelota.cae + 0.9)
      .sort((pelota, b) => pelota.puesto - b.puesto);
    const redoble = t < this.gran - 0.2 && sigue?.puesto === 1 && t < sigue.sale;
    let brillo = hayGanador ? 0.5 : 0.85;
    if (t < 0.4) {
      brillo = 0;
    }

    this.reflectores.actualizar(dt, t, brillo, x => {
      if (hayGanador) {
        // con empate, un par de reflectores para cada quien
        const ganador = x < 0 ? ganadores[0] : ganadores.at(-1)!;
        return { x: ganador.x, y: ALTO_TORRE[0], z: ganador.z + 0.1 };
      }

      return sigue && !redoble ? { x: sigue.x, y: 1.2, z: sigue.z + 0.1 } : null;
    });
  }

  /** tapa: qué parte de la pantalla tapa la tabla */
  camara(camara: THREE.PerspectiveCamera, ancho: number, alto: number, tapa: Tapado, dt: number) {
    const { t, pelotas, listo: termino } = this;
    this.toma.actualizar(camara, { ancho, alto }, tapa, { t, dt, pelotas, termino });
  }

  ponerEstilo({ personajes, fiesta }: AspectoDeEstilo) {
    this.publico.raiz.visible = personajes;
    this.serpentina.raiz.visible = personajes;
    this.pelotas.forEach(pelota => pelota.caritas.forEach(parte => (parte.visible = personajes)));
    this.canones.cargados = fiesta;
  }

  soltar() {
    this.publico.soltar();
    this.serpentina.soltar();
    soltar(this.raiz);
  }
}
