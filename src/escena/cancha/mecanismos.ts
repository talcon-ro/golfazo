/* Lo que se mueve en la cancha: bumpers, saltadores, molinetes, bloques móviles y ventiladores */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { MEDIDAS } from '../../configuracion/medidas';
import { posMovil } from '../../mundo/mecanismos';
import type { Aspa, Movil, Trampolin, Ventilador } from '../../mundo/tipos';
import { geoAdorno } from '../adornos/adornos';
import { ASPECTOS } from '../adornos/aspectos';
import { matBarra } from '../bahia/barra';
import { matGel } from '../bahia/materiales';
import { alturaMastil, gAroViento, gBumperGel, gHelice, gSaltadorGel } from '../bahia/mecanismos';
import { matColor } from '../comun/colores';
import { Corrientes } from '../efectos/corrientes';
import { rayado } from './materiales';
import { gBarra, gBumper, gEje, gGuarda, gPalas, gSaltador } from './modelos';
import type { Lugar } from './repartir';
import { deTodos, Serie } from './repetidos';

/** Altura del centro de un ventilador */
const ALTO_VENTILADOR = 1.15;
/** Hacia dónde mira algo que empuja en esa dirección */
const giroHacia = (d: { dx: number; dz: number }) => Math.atan2(-d.dz, d.dx);

/** Un bloque móvil con la forma de un objeto */
interface Disfrazado {
  serie: Serie<Movil>;
  medida: [number, number, number];
  /** es un pez: mira para donde va y mueve la cola */
  nada: boolean;
}

export class Mecanismos {
  private bumpers: Serie<V3>;
  private saltadores: Serie<Trampolin>;
  private barras: Serie<{ aspa: Aspa; brazo: number }>;
  private ejes: Serie<Aspa>;
  private moviles: Serie<Movil>;
  private disfrazados: Disfrazado[];
  private helices: Serie<Ventilador>;
  private color = new THREE.Color();

  constructor(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
    const aero = !!tema.aero;
    const [color, detalle] = tema.mecanismos;
    const base = aero ? '#dff1fa' : '#241b38';
    const material = aero ? matGel() : matColor({ roughness: 0.32 });
    this.bumpers = new Serie(
      aero ? gBumperGel(color) : gBumper(color, detalle),
      material,
      deTodos(lugares, m => m.bumpers),
      padre
    );
    this.saltadores = new Serie(
      aero ? gSaltadorGel(tema.bandera) : gSaltador(color, detalle),
      material,
      deTodos(lugares, m => m.trampolines),
      padre
    );
    this.barras = new Serie(
      gBarra(),
      aero ? matBarra(color, detalle, 'aspa') : rayado(color, detalle, 5),
      deTodos(lugares, m =>
        m.aspas.flatMap(aspa => Array.from({ length: aspa.brazos }, (_, brazo) => ({ aspa, brazo })))
      ),
      padre
    );
    this.ejes = new Serie(
      gEje(base, color),
      material,
      deTodos(lugares, m => m.aspas),
      padre
    );
    this.moviles = new Serie(
      new RoundedBoxGeometry(1, 1, 1, aero ? 4 : 2, aero ? 0.1 : 0.06),
      aero ? matBarra('#0e3f66', detalle, 'movil') : rayado(color, detalle, 3),
      deTodos(lugares, m => m.moviles.filter(b => !b.aspecto)),
      padre
    );
    this.disfrazados = this.disfrazar(lugares, padre);
    this.helices = new Serie(
      aero ? gHelice(color) : gPalas(),
      aero ? material : matColor({ roughness: 0.3, emissive: '#7a4a00', emissiveIntensity: 0.25 }),
      deTodos(lugares, m => m.ventiladores),
      padre
    );
    const guardas = new Serie(
      aero ? gAroViento(alturaMastil(2.6)) : gGuarda(base, tema.pared),
      material,
      this.helices.lista,
      padre
    );
    guardas.lista.forEach(({ dato: d, origen: o }, i) =>
      guardas.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y + ALTO_VENTILADOR, d.z + o.z);
        q.rotation.y = giroHacia(d);
      })
    );
    const viento = new Corrientes(Math.max(1, guardas.lista.length), { enteras: aero });
    viento.poner(
      guardas.lista.map(({ dato: d, origen: o }) => ({ ...d, x: d.x + o.x, y: d.y + o.y, z: d.z + o.z }))
    );
    padre.add(viento.malla);
  }

  private disfrazar(lugares: Lugar[], padre: THREE.Group): Disfrazado[] {
    const pieles = new Set(lugares.flatMap(({ mundo }) => mundo.moviles.map(b => b.aspecto)));
    return [...pieles]
      .filter(piel => piel)
      .map(piel => {
        const { adorno, medida } = ASPECTOS[piel];
        return {
          serie: new Serie(
            geoAdorno(adorno, 1),
            matColor({ roughness: 0.5 }),
            deTodos(lugares, m => m.moviles.filter(b => b.aspecto === piel)),
            padre
          ),
          medida,
          nada: adorno === 'pezote'
        };
      });
  }

  golpearBumper(hoyo: number, indice: number) {
    this.bumpers.golpear(hoyo, indice);
  }

  golpearSaltador(hoyo: number, indice: number) {
    this.saltadores.golpear(hoyo, indice);
  }

  /** relojDe: en el hoyo que se juega el tiempo es el de la partida; en los demás, el de la pantalla */
  actualizar(dt: number, reloj: number, relojDe: (hoyo: number) => number) {
    this.bumpers.calmar(dt);
    this.saltadores.calmar(dt, 2.2);
    this.moverBumpers();
    this.moverSaltadores();
    this.moverMolinetes(relojDe);
    this.moverBloques(reloj, relojDe);
    this.helices.lista.forEach(({ dato: d, origen: o }, i) =>
      this.helices.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y + ALTO_VENTILADOR, d.z + o.z);
        q.rotation.set(reloj * -(5 + d.fuerza), giroHacia(d), 0, 'YXZ');
      })
    );
  }

  private moverBumpers() {
    const { bumpers } = this;
    bumpers.lista.forEach(({ dato: d, origen: o }, i) => {
      const golpe = bumpers.pulso[i];
      const tiembla = Math.sin(golpe * 14) * golpe * 0.16;
      bumpers.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.scale.set(1 + golpe * 0.22 + tiembla, 1 - tiembla, 1 + golpe * 0.22 + tiembla);
      });
      bumpers.malla.setColorAt(i, this.color.setScalar(1 + golpe * 3));
    });
    if (bumpers.malla.instanceColor) {
      bumpers.malla.instanceColor.needsUpdate = true;
    }
  }

  private moverSaltadores() {
    const { saltadores } = this;
    saltadores.lista.forEach(({ dato: d, origen: o }, i) => {
      const golpe = saltadores.pulso[i];
      saltadores.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.scale.set(1 + golpe * 0.1, 1 + Math.max(0, Math.sin(golpe * 10)) * golpe * 5, 1 + golpe * 0.1);
      });
    });
  }

  private moverMolinetes(relojDe: (hoyo: number) => number) {
    this.barras.lista.forEach(({ hoyo, dato: { aspa: a, brazo }, origen: o }, i) =>
      this.barras.poner(i, q => {
        q.position.set(a.x + o.x, a.y + o.y + MEDIDAS.ALTO_ASPA, a.z + o.z);
        q.rotation.y = a.fase + a.velocidad * relojDe(hoyo) + (brazo * TAU) / a.brazos;
        q.scale.set(a.largo + MEDIDAS.RADIO_ASPA * 0.5, 1, 1);
      })
    );
    this.ejes.lista.forEach(({ hoyo, dato: d, origen: o }, i) =>
      this.ejes.poner(i, q => {
        q.position.set(d.x + o.x, d.y + o.y, d.z + o.z);
        q.rotation.y = d.velocidad * relojDe(hoyo);
      })
    );
  }

  private moverBloques(reloj: number, relojDe: (hoyo: number) => number) {
    this.moviles.lista.forEach(({ hoyo, dato: d, origen: o }, i) => {
      const p = posMovil(d, relojDe(hoyo));
      this.moviles.poner(i, q => {
        q.position.set(p.x + o.x, d.y + o.y + d.alto / 2 + 0.01, p.z + o.z);
        q.rotation.y = d.giro;
        q.scale.set(d.ancho, d.alto, d.largo);
      });
    });
    for (const { serie, medida, nada } of this.disfrazados) {
      serie.lista.forEach(({ hoyo, dato: d, origen: o }, i) => {
        const p = posMovil(d, relojDe(hoyo));
        serie.poner(i, q => {
          q.position.set(p.x + o.x, d.y + o.y + 0.01, p.z + o.z);
          q.rotation.y = d.giro;
          q.scale.set(d.ancho / medida[0], d.alto / medida[1], d.largo / medida[2]);
          if (nada) {
            q.rotation.y += giroDelPez(d, relojDe(hoyo)) + 0.16 * Math.sin(reloj * 9);
          }
        });
      });
    }
  }
}

/** El pez mira para el lado hacia el que nada, y se da vuelta de a poco */
function giroDelPez(d: Movil, t: number) {
  const antes = posMovil(d, t - 0.02);
  const despues = posMovil(d, t + 0.02);
  const avance = (despues.x - antes.x) * Math.cos(d.giro) - (despues.z - antes.z) * Math.sin(d.giro);
  return Math.PI * (0.5 - Math.min(1, Math.max(-1, avance * 40)) * 0.5);
}
