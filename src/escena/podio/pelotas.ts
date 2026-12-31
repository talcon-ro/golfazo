/* Las pelotas con cara de la ceremonia: salen disparadas del hoyo gigante, caen en su lugar, rebotan, miran, pestañean y mueven las manos */
import * as THREE from 'three';
import { clamp, mezcla, TAU } from '../../comun/numeros';
import { COLORES } from '../../configuracion/colores/jugadores';
import { matColor } from '../comun/colores';
import { cierreDeOjos, contarPestaneo } from '../comun/pestaneo';
import { matDePelota } from '../pelotas/material';
import { VUELO } from './orden';
import { conRebote, HOYO, suave, type Taller } from './piezas';
import { ALTO_AL_CERRARSE, cabezaDe, gOjos, gOjosCerrados, gPupilas, rostro } from './rostro';
import type { Turno } from './tipos';
import { gCopa, gCorona, gGuante } from './trofeos';

const { sin, abs, floor, max, PI } = Math;
const GRAVEDAD = 16;

/** Una de las pelotas de la ceremonia */
export interface Pelota {
  jugador: number;
  puesto: number;
  conTorre: boolean;
  grupo: THREE.Group;
  /** la cara, el sombrero y las manos: en los estilos menos cuquis no están */
  caritas: THREE.Object3D[];
  /** los ojos con sus pupilas: al pestañear se achatan juntos */
  ojos: THREE.Group;
  pupilas: THREE.Mesh;
  /** dos rayitas: lo que se ve con los ojos cerrados */
  cerrados: THREE.Mesh;
  manos: THREE.Group[];
  /** solo para quien ganó */
  trofeos: { corona: THREE.Mesh; copa: THREE.Mesh } | null;
  radio: number;
  /** dónde cae. piso: la altura de su centro cuando está apoyada */
  x: number;
  z: number;
  piso: number;
  /** segundos en que sale y en que cae, y si eso ya pasó */
  sale: number;
  cae: number;
  salio: boolean;
  cayo: boolean;
  /** corrimiento propio: así no se mueven todas a la vez */
  fase: number;
  faltaGuino: number;
}

const conSombra = (geometria: THREE.BufferGeometry, material: THREE.Material) => {
  const malla = new THREE.Mesh(geometria, material);
  malla.castShadow = true;
  return malla;
};

/** Hace las pelotas. Lo que es igual para todas se arma una sola vez */
export class Fabrica {
  private esfera = new THREE.SphereGeometry(1, 48, 32);
  private guante = gGuante();
  private blancos = gOjos();
  private pupilas = gPupilas();
  private cerrados = gOjosCerrados();
  private mate = matColor({ roughness: 0.35 });
  private dorado = matColor({ roughness: 0.22, metalness: 0.38 });

  constructor(private taller: Taller) {}

  hacer(raiz: THREE.Object3D, { jugador, conTorre, x, z, alto, radio, sale }: Turno): Pelota {
    const { puesto } = jugador;
    const color = COLORES[jugador.color][1];
    const grupo = new THREE.Group();
    const pupilas = new THREE.Mesh(this.pupilas, this.mate);
    const ojos = new THREE.Group();
    ojos.add(new THREE.Mesh(this.blancos, this.mate), pupilas);
    const cerrados = new THREE.Mesh(this.cerrados, this.mate);
    const rasgos = new THREE.Group();
    rasgos.add(conSombra(rostro(jugador.i, color, puesto), this.mate), ojos, cerrados);
    grupo.add(conSombra(this.esfera, matDePelota(new THREE.Color(color), { piel: jugador.piel })), rasgos);
    const guantes: THREE.Object3D[] = [];
    const manos = [-1, 1].map(lado => {
      const mano = new THREE.Group();
      const guante = conSombra(this.guante, this.mate);
      guante.scale.x = -lado;
      guantes.push(guante);
      mano.add(guante);
      grupo.add(mano);
      return mano;
    });
    const fase = this.taller.azar() * 9;
    const faltaGuino = 1 + this.taller.azar() * 3;
    const trofeos = puesto === 1 ? this.trofeos(grupo, manos[1]) : null;
    grupo.scale.setScalar(radio);
    grupo.visible = false;
    raiz.add(grupo);
    return {
      jugador: jugador.i,
      puesto,
      conTorre,
      grupo,
      caritas: [rasgos, ...guantes],
      ojos,
      pupilas,
      cerrados,
      manos,
      trofeos,
      radio,
      x,
      z,
      piso: alto + (conTorre ? 0.02 : 0) + radio,
      sale,
      cae: sale + VUELO,
      salio: false,
      cayo: false,
      fase,
      faltaGuino
    };
  }

  private trofeos(cabeza: THREE.Group, mano: THREE.Group) {
    const corona = conSombra(gCorona(), this.dorado);
    const copa = conSombra(gCopa(this.taller.tema.bandera), this.dorado);
    copa.scale.setScalar(0.001);
    copa.position.set(0, 0.12, 0.04);
    mano.add(copa);
    cabeza.add(corona);
    return { corona, copa };
  }
}

interface Postura {
  x: number;
  /** cuánto por encima de su lugar */
  sube: number;
  z: number;
  vuelta: number;
  giro: number;
  /** más de 1 se estira, menos se aplasta */
  estira: number;
}

/** Sale del hoyo gigante y cae en su lugar dando vueltas. t: segundos desde que salió */
function enElAire(pelota: Pelota, t: number): Postura {
  const desde = -1.3;
  const impulso = (pelota.piso - desde + 0.5 * GRAVEDAD * VUELO * VUELO) / VUELO;
  const avance = clamp((t - 0.16) / (VUELO - 0.16), 0, 1);
  return {
    x: pelota.x * avance,
    sube: desde + impulso * t - 0.5 * GRAVEDAD * t * t - pelota.piso,
    z: mezcla(HOYO.z, pelota.z, avance),
    vuelta: -TAU * (1 - suave(t / VUELO)),
    giro: 0,
    estira: 1 + 0.16 * clamp(1 - t * 3, 0, 1)
  };
}

/** Cada cuánto rebota y cuánto sube: quien ganó, más que nadie */
function rebote({ puesto, conTorre }: Pelota) {
  if (puesto === 1) {
    return { cada: 0.7, alto: 0.62 };
  }

  return conTorre ? { cada: 0.8 + puesto * 0.04, alto: 0.4 } : { cada: 1.05, alto: 0.2 };
}

/** Se aplasta al tocar el piso y al despegar. parte: por dónde va el rebote, de 0 a 1 */
function aplaste(parte: number) {
  if (parte < 0.14) {
    return -(0.14 - parte) * 1.3;
  }

  return parte > 0.9 ? -(parte - 0.9) : 0.04;
}

/** Ya en su lugar, festeja a los saltos. t: segundos desde que cayó */
function festejando(pelota: Pelota, t: number): Postura {
  const { cada, alto } = rebote(pelota);
  const saltos = t / cada;
  const parte = saltos % 1;
  const gana = pelota.puesto === 1;
  const fuerza = alto * clamp(t * 1.1 + 0.15, 0, 1) * (gana && t < 1.3 ? 0.35 : 1);
  const daUnaVuelta = pelota.conTorre && !gana && floor(saltos) % 5 === 4;
  return {
    x: pelota.x,
    sube: 4 * parte * (1 - parte) * fuerza,
    z: pelota.z,
    vuelta: 0,
    giro: daUnaVuelta ? suave(parte) * TAU : 0,
    estira: 1 + aplaste(parte) - max(0, 0.2 - t) * 0.8
  };
}

/** Mueve a una que ya salió. todas: para mirar a quien va cayendo */
export function moverPelota(pelota: Pelota, todas: Pelota[], dt: number, t: number, hayGanador: boolean) {
  const { grupo, radio, fase } = pelota;
  const desdeQueCayo = t - pelota.cae;
  const { x, sube, z, vuelta, giro, estira } =
    desdeQueCayo < 0 ? enElAire(pelota, t - pelota.sale) : festejando(pelota, desdeQueCayo);
  grupo.position.set(x, pelota.piso + sube - (1 - estira) * radio, z);
  grupo.rotation.set(vuelta, giro + sin(t * 1.5 + fase) * 0.2, sin(t * 2.9 + fase) * 0.07);
  grupo.scale.set(radio * (2 - estira), radio * estira, radio * (2 - estira));
  mirar(pelota, x, todas, t, hayGanador);
  pestanear(pelota, dt);
  moverManos(pelota, desdeQueCayo, t);
}

/** El párpado baja desde arriba: los ojos se achatan hacia su parte de abajo, y cerrados son una rayita */
function pestanear(pelota: Pelota, dt: number) {
  pelota.faltaGuino = contarPestaneo(pelota.faltaGuino, dt);
  const abiertos = 1 - cierreDeOjos(pelota.faltaGuino);
  pelota.cerrados.visible = abiertos < 0.15;
  pelota.ojos.visible = !pelota.cerrados.visible;
  pelota.ojos.scale.y = abiertos;
  pelota.ojos.position.y = ALTO_AL_CERRARSE * (1 - abiertos);
}

/** Miran a quien va cayendo; después a la cámara y, cada tanto, a quien ganó */
function mirar(pelota: Pelota, x: number, todas: Pelota[], t: number, hayGanador: boolean) {
  const cayendo = todas.find(otra => otra !== pelota && t > otra.sale && t < otra.cae);
  let costado = sin(t * 0.9 + pelota.fase) * 0.025;
  if (cayendo) {
    costado = clamp((cayendo.grupo.position.x - x) * 0.02, -0.07, 0.07);
  } else if (hayGanador && pelota.puesto > 1 && sin(t * 0.7 + pelota.fase) > 0.2) {
    costado = clamp(-x * 0.03, -0.07, 0.07);
  }

  pelota.pupilas.position.set(costado, cayendo ? 0.05 : 0, 0);
}

/** Manos sueltas, como las de la gente del fondo: vuelan abiertas, aplauden, y quien gana levanta la copa */
function moverManos(pelota: Pelota, desdeQueCayo: number, t: number) {
  if (desdeQueCayo < 0) {
    manosAbiertas(pelota);
  } else if (pelota.trofeos) {
    levantarLaCopa(pelota, pelota.trofeos, desdeQueCayo, t);
  } else {
    aplaudir(pelota, t);
  }
}

function manosAbiertas({ manos: [izquierda, derecha], trofeos }: Pelota) {
  izquierda.position.set(-1.25, 0.55, 0);
  derecha.position.set(1.25, 0.55, 0);
  izquierda.rotation.z = 0.7;
  derecha.rotation.z = -0.7;
  if (trofeos) {
    trofeos.corona.visible = false;
    trofeos.copa.visible = false;
  }
}

function aplaudir({ manos: [izquierda, derecha], conTorre, fase }: Pelota, t: number) {
  const abre = abs(sin(t * (conTorre ? 7 : 6) + fase));
  const y = -0.62 + abre * 0.12;
  const z = 1.02 - abre * 0.2;
  izquierda.position.set(-0.2 - abre * 0.72, y, z);
  derecha.position.set(0.2 + abre * 0.72, y, z);
  izquierda.rotation.set(-0.5, 0, -0.9 + abre * 0.5);
  derecha.rotation.set(-0.5, 0, 0.9 - abre * 0.5);
}

/** Saluda con una mano, levanta la copa con la otra y le cae la corona del cielo. desde: segundos desde que cayó */
function levantarLaCopa(
  { manos: [izquierda, derecha], jugador, fase }: Pelota,
  { corona, copa }: NonNullable<Pelota['trofeos']>,
  desde: number,
  t: number
) {
  const sube = suave((desde - 0.75) / 0.5);
  const saludo = sin(t * 7 + fase);
  izquierda.position.set(-1.22 - saludo * 0.06, mezcla(0.1, 0.72, sube) + saludo * 0.1, 0.3);
  izquierda.rotation.set(0, 0, 0.5 + saludo * 0.35);
  derecha.position.set(1.24, mezcla(-0.1, 0.62, sube) + sin(t * 4.5) * 0.05, 0.38);
  derecha.rotation.set(0, 0, -0.12 + sin(t * 2.2) * 0.06);
  copa.visible = desde > 0.7;
  copa.scale.setScalar(max(0.001, conRebote((desde - 0.75) / 0.45) * 1.02));
  copa.rotation.y = t * 1.1;

  const cabeza = cabezaDe(jugador);
  const cae = clamp((desde - 0.1) / 0.5, 0, 1);
  const alto = cabeza === 'bonete' || cabeza === 'gorra' ? 1.12 : 1.02;
  const rebota = desde > 0.6 && desde < 0.95 ? sin(((desde - 0.6) / 0.35) * PI) * 0.16 : 0;
  corona.visible = desde > 0.1;
  corona.position.set(0, alto + 5 * (1 - cae * cae) + rebota, 0);
  corona.rotation.set(0, (1 - cae) * 6 + 0.3, -0.08);
  corona.scale.setScalar(cabeza === 'oso' ? 0.88 : 1);
}
