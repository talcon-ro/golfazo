/* Todas las pelotas de la partida en la escena */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { COLORES, VIVO } from '../../configuracion/colores/jugadores';
import { PELOTA } from '../../configuracion/graficos';
import type { Efectos } from '../../partida/tipos';
import type { Escena } from '../escena';
import { matDePelota } from '../pelotas/material';
import { nuevaBolita, soltarBolita, type Bolita } from './bolita';
import { Corazoncitos } from './corazoncitos';
import { soltarCorazon, soltarGas, soltarRapidez, soltarVuelo } from './particulas';
import { apoyarSombra } from './sombra';

/** Cómo está una pelota en este cuadro */
export interface VistaBola {
  jugador: number;
  color: number;
  /** lugar, velocidad y giro (rad/s) */
  p: V3;
  v: V3;
  w: V3;
  radio: number;
  visible: boolean;
  rueda: boolean;
  cae: boolean;
  efectos: Efectos;
  /** la mueve la física de este equipo: el giro es el de verdad. Si no, se calcula con la velocidad */
  propia: boolean;
  /** con Unlovaball y con Gas */
  repele: boolean;
  gas: boolean;
  /** trabada en la boca del hoyo: de 1 a 0, lo que le queda */
  traba?: number;
  /** pelota de otro deporte: cuál de DEPORTES */
  piel?: number;
}

/** velocidad desde la que saca chispas */
const RAPIDA = 11;

export class Bolas {
  readonly corazoncitos = new Corazoncitos();
  private bolitas = new Map<number, Bolita>();
  private eje = new THREE.Vector3();
  private vuelta = new THREE.Quaternion();

  constructor(private escena: Escena) {}

  limpiar() {
    this.bolitas.forEach(soltarBolita);
    this.bolitas.clear();
  }

  poner(vistas: VistaBola[], dt: number) {
    for (const vista of vistas) {
      const bolita = this.bolitaDe(vista);
      bolita.raiz.visible = vista.visible;
      if (!vista.visible) {
        this.escena.estela.olvidar(vista.jugador);
        continue;
      }

      bolita.raiz.position.set(vista.p.x, vista.p.y, vista.p.z);
      this.rodar(bolita, vista, dt);
      const tamano = this.medir(bolita, vista, dt);
      this.mostrarPoderes(bolita, vista, tamano);
      apoyarSombra(bolita.sombra, vista.p, tamano, this.escena.pintable);
      this.soltarParticulas(bolita, vista, dt);
      if (vista.rueda && !vista.cae) {
        this.dejarRastro(bolita, vista, dt);
      }
    }

    const queRepelen = vistas.filter(v => v.visible && v.repele).map(v => v.p);
    this.corazoncitos.poner(queRepelen, this.escena.alturaALaVista, this.escena.reloj);
  }

  /** Si esta cancha es de dibujito, como Barrio Rosquilla */
  private get dibujito(): boolean {
    return !!this.escena.tema.tinta;
  }

  private bolitaDe({ jugador, color, radio, piel }: VistaBola): Bolita {
    let bolita = this.bolitas.get(jugador);
    if (!bolita) {
      const material = matDePelota(new THREE.Color(COLORES[color][1]), { piel, dibujito: this.dibujito });
      bolita = nuevaBolita(jugador, radio, material);
      this.escena.raiz.add(bolita.raiz);
      this.bolitas.set(jugador, bolita);
    }

    return bolita;
  }

  private rodar({ pelota }: Bolita, { v, w, radio, rueda, propia }: VistaBola, dt: number) {
    const giraDeVerdad = propia && Math.hypot(w.x, w.y, w.z) > 0.01;
    const giro = giraDeVerdad ? w : { x: v.z / radio, y: 0, z: -v.x / radio };
    const rapidez = Math.hypot(giro.x, giro.y, giro.z);
    if (rueda && rapidez > 0.05) {
      this.eje.set(giro.x / rapidez, giro.y / rapidez, giro.z / rapidez);
      pelota.quaternion.premultiply(this.vuelta.setFromAxisAngle(this.eje, rapidez * dt));
    }
  }

  /** El tamaño va cambiando de a poco: por los poderes, y al caer al vacío */
  private medir(bolita: Bolita, { radio, cae }: VistaBola, dt: number): number {
    bolita.radio += (radio - bolita.radio) * Math.min(1, dt * 9);
    bolita.entera += ((cae ? 0.25 : 1) - bolita.entera) * Math.min(1, dt * 3);
    if (!cae && bolita.entera < 0.9) {
      bolita.entera = 1;
    }

    return bolita.radio * bolita.entera;
  }

  /** Cuánto se estira a lo ancho: tiembla trabada en el hoyo, o cargada con Zany */
  private estiramiento({ traba, efectos, rueda, jugador }: VistaBola): number {
    const { reloj } = this.escena;
    if (traba) {
      const apuro = 1 - traba;
      return 1 + Math.sin(reloj * (24 + apuro * 16)) * (0.018 + apuro * 0.05);
    }

    return efectos.zany && !rueda ? 1 + Math.sin(reloj * 26 + jugador) * 0.05 : 1;
  }

  private mostrarPoderes(bolita: Bolita, vista: VistaBola, tamano: number) {
    const { reloj } = this.escena;
    const { pelota, miel, iman, aura } = bolita;
    const { efectos } = vista;
    const ancho = this.estiramiento(vista);
    pelota.scale.set(tamano * ancho, tamano * (2 - ancho), tamano * ancho);
    this.pintar(pelota, efectos);

    miel.visible = !!efectos.sticky;
    if (miel.visible) {
      const late = Math.sin(reloj * 5) * 0.05;
      miel.scale.set(tamano * (1.22 + late), tamano * (1.16 - late), tamano * (1.22 + late));
    }

    iman.visible = !!efectos.magnet;
    if (iman.visible) {
      iman.scale.setScalar(tamano * (1 + Math.sin(reloj * 6) * 0.1));
      iman.rotation.set(Math.PI / 2 + Math.sin(reloj * 2) * 0.3, reloj * 3, 0);
    }

    aura.visible = vista.repele;
    if (aura.visible) {
      aura.scale.setScalar(1.7);
      aura.position.y = 0.05 - vista.radio;
    }
  }

  /** Con Ghost se ve transparente, y con Zany late */
  private pintar(pelota: Bolita['pelota'], { ghost, zany }: Efectos) {
    const { reloj } = this.escena;
    const { material } = pelota;
    const fantasma = !!ghost;
    if (material.transparent !== fantasma) {
      material.transparent = fantasma;
      material.depthWrite = !fantasma;
      material.needsUpdate = true;
    }

    pelota.castShadow = !fantasma;
    material.opacity = fantasma ? 0.38 + Math.sin(reloj * 5) * 0.08 : 1;
    if (fantasma) {
      material.emissiveIntensity = 0.9;
    } else {
      material.emissiveIntensity = zany ? 0.35 + 0.25 * Math.sin(reloj * 20) : PELOTA.luz;
    }
  }

  private soltarParticulas(bolita: Bolita, { p: punto, radio, repele, gas }: VistaBola, dt: number) {
    if (!repele && !gas) {
      return;
    }

    bolita.proxima -= dt;
    if (bolita.proxima > 0) {
      return;
    }

    if (repele) {
      bolita.proxima = 0.055;
      soltarCorazon(this.escena.corazones, punto, radio);
    } else {
      bolita.proxima = 0.07;
      soltarGas(this.escena.chispas, punto);
    }
  }

  private dejarRastro({ radio }: Bolita, { jugador, color, p: punto, v, efectos }: VistaBola, dt: number) {
    const { estela, chispas, pintable, mundo } = this.escena;
    const rapidez = Math.hypot(v.x, v.z);
    if (!efectos.ghost) {
      estela.pisar({ pelota: jugador, p: punto, radio, rapidez }, pintable, VIVO[color]);
    }

    if (rapidez > RAPIDA && Math.random() < dt * 60) {
      const atras = {
        x: punto.x - (v.x / rapidez) * radio,
        y: punto.y,
        z: punto.z - (v.z / rapidez) * radio
      };
      soltarRapidez(chispas, atras, VIVO[color]);
    }

    const enElAire = punto.y > mundo.caja.y0 + 0.6;
    if (efectos.chip && enElAire && Math.random() < dt * 40) {
      soltarVuelo(chispas, punto);
    }
  }
}
