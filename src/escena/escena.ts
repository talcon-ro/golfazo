/* Todo lo que se ve en 3D. Junta la cancha, el cielo, las pelotas y los efectos, y los dibuja */

import * as THREE from 'three';
import type { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import type { DatosCancha } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { TEMAS } from '../configuracion/colores/canchas';
import type { Tema } from '../configuracion/colores/tema';
import { MEDIDAS } from '../configuracion/medidas';
import { ESTILOS, type AspectoDeEstilo } from '../configuracion/estilos';
import { NIVELES, type Detalle } from '../configuracion/niveles';
import { adentro } from '../mundo/geometria';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { Bolas } from './bolas/bolas';
import { Camara } from './camara/camara';
import { alPiso, aPantalla, rayo } from './camara/puntero';
import { Campo } from './cancha/campo';
import { repartir } from './cancha/repartir';
import { Cielo } from './cielo/cielo';
import { Chispas } from './efectos/chispas';
import { gCorazon } from './efectos/corazon';
import { Estela } from './efectos/estela';
import { Mira } from './efectos/mira/mira';
import { confeti, salvasDelPodio } from './festejo';
import { Imagen } from './imagen/imagen';
import { Logo3D } from './logo/logo';
import { UNIFORMES } from './materiales/uniformes';
import { Publico } from './personajes/publico';
import { Serpentina } from './personajes/serpentina';
import { EntornoEnEscena } from './poderes/entorno';
import { Previa } from './poderes/previa';
import { Podio3D } from './podio/podio';
import type { Puesto3D, SonidoDePodio } from './podio/tipos';
import { Sorpresas } from './sorpresas/sorpresas';

interface QueCargar {
  mundos: Mundo[];
  /** cuál de los hoyos */
  hoyo: number;
  cancha: DatosCancha;
  /** identifica a la cancha armada: si no cambia, no se arma de nuevo */
  clave: string;
  semilla: number;
  /** solo el hoyo, sin torres ni público (el creador de mapas) */
  solo?: boolean;
  /** el número que va en su bandera, si no es el de siempre */
  numero?: number;
}

/** Cómo va el hoyo en este cuadro, para mover sus mecanismos */
interface Cuadro {
  /** a dónde mira la cámara, y si tiene que apurarse para seguirlo */
  foco: V3;
  rapida: boolean;
  /** segundos desde que empezó el hoyo */
  tiempo: number;
  cajas: { vuelve: number }[];
  /** copas que tienen una pelota cerca */
  cerca: number[];
}
/** Un cuadro sin partida: para el podio, el editor y las fotos */
export const SIN_PARTIDA: Cuadro = {
  foco: { x: 0, y: 0, z: 0 },
  rapida: false,
  tiempo: 0,
  cajas: [],
  cerca: []
};

/** El juego en 3D: junta la cancha, la cámara, el cielo, las pelotas y los efectos, y los dibuja */
export class Escena {
  readonly raiz = new THREE.Scene();
  readonly cam = new Camara();
  readonly cielo = new Cielo(this.raiz);
  readonly imagen: Imagen;

  /* la cancha armada */
  campo!: Campo;
  publico!: Publico;
  serpentina!: Serpentina;
  tema: Tema = TEMAS.plaza;
  mundo!: Mundo;
  private clave = '';
  private conSerpentina = false;
  /** cuán cuqui se ve todo: configuracion/estilos.ts */
  estilo: AspectoDeEstilo = ESTILOS.normal;

  /* efectos y pelotas */
  readonly chispas = new Chispas();
  readonly corazones = new Chispas(150, gCorazon());
  readonly mira = new Mira();
  readonly estela = new Estela();
  readonly bolas = new Bolas(this);
  readonly poderes = new EntornoEnEscena(this);
  readonly previa = new Previa(this);

  /** cosas que pasan en el cielo: globos, ovnis, ballenas… */
  readonly sorpresas = new Sorpresas(this);
  /** nombre en 3D de la portada: se dibuja encima, con su propia cámara */
  logo: Logo3D | null = null;
  private pasoDelLogo: RenderPass | null = null;
  podio: Podio3D | null = null;
  /** parte de la pantalla que tapa la tabla del podio */
  tapa = { x: 0, y: 0 };

  private detalle: Detalle = NIVELES.medioAlto;
  // para no crear objetos nuevos en cada cuadro
  private vista = new THREE.Frustum();
  private aPantallaDesdeLaCancha = new THREE.Matrix4();

  /** segundos desde que se abrió el juego */
  reloj = 0;

  constructor(canvas: HTMLCanvasElement) {
    const { cielo } = this;
    this.imagen = new Imagen(canvas, this.raiz, this.cam, cielo.sol);
    cielo.conectar(this.imagen.renderer);
    this.raiz.add(
      cielo.boveda,
      cielo.sol,
      cielo.sol.target,
      cielo.luzAmbiente,
      this.chispas.malla,
      this.corazones.malla,
      this.bolas.corazoncitos.malla,
      this.mira.raiz,
      this.estela.malla,
      this.poderes.vendavales.malla,
      this.poderes.chorros.malla,
      this.previa.raiz
    );
    this.imagen.tamano();
  }

  /* ---- los gráficos ---- */

  /** Cuánto detalle lleva todo. limite: ver Imagen.ponerDetalle */
  ponerDetalle(detalle: Detalle, limite?: Parameters<Imagen['ponerDetalle']>[1]) {
    this.detalle = detalle;
    UNIFORMES.uGrano.value = +detalle.texturas;
    this.imagen.ponerDetalle(detalle, limite);
    this.ponerGente();
  }

  ponerEstilo(estilo: AspectoDeEstilo) {
    this.estilo = estilo;
    this.imagen.ponerColor(estilo.color);
    this.ponerGente();
    this.podio?.ponerEstilo(estilo);
  }

  /** Con gráficos bajos queda la mitad de la gente, y no vuela la serpentina. En los estilos menos cuquis no hay nadie */
  private ponerGente() {
    const { publico, serpentina, detalle } = this;
    const { personajes } = this.estilo;
    if (publico) {
      publico.raiz.visible = personajes;
      publico.pocos = !detalle.personajes;
      serpentina.raiz.visible = this.conSerpentina && detalle.personajes && personajes;
    }
  }

  /* ---- la cancha ---- */

  /** Pone un hoyo. Si la cancha ya está armada, solo se corre el mundo y devuelve cuánto se movió */
  cargar(que: QueCargar): V3 | undefined {
    const { mundos, hoyo, clave, solo = false } = que;
    this.cerrarPodio();
    this.mundo = mundos[hoyo];
    this.limpiar();
    let corre: V3 | undefined;
    if (clave === this.clave) {
      const antes = this.campo.origenDe(this.campo.actual);
      const ahora = this.campo.origenDe(hoyo);
      corre = { x: antes.x - ahora.x, y: antes.y - ahora.y, z: antes.z - ahora.z };
    } else {
      this.clave = clave;
      this.armar(que);
    }

    this.campo.irAlHoyo(solo ? 0 : hoyo);
    const { x, y, z } = this.campo.raiz.position;
    const { centro, radio } = this.campo;
    this.cielo.alumbrar(x + centro.x, y, z + centro.z, radio + 6);
    return corre;
  }

  private armar({ mundos, hoyo, cancha, semilla, solo = false, numero = hoyo + 1 }: QueCargar) {
    this.campo?.soltar();
    this.publico?.soltar();
    this.serpentina?.soltar();
    const ambiente = cancha.clima;
    this.tema = cancha.tema ?? TEMAS[cancha.id];
    const lugares = solo
      ? [{ mundo: mundos[hoyo], origen: { x: 0, y: 0, z: 0 } }]
      : repartir(mundos, ambiente?.aire);
    this.campo = new Campo(lugares, this.tema, semilla, {
      ambiente,
      solo,
      numeros: this.numerosDeBandera(mundos.length, hoyo, numero)
    });
    const { centro, caja, pilares, sitios, raiz, radio } = this.campo;
    /** por dónde dan vueltas los que vuelan */
    const anillo = {
      c: { x: centro.x, y: 1, z: centro.z },
      rx: (caja.x1 - caja.x0) / 2 + 7,
      rz: (caja.z1 - caja.z0) / 2 + 7
    };
    const sinVuelos = solo || ambiente?.gente === 0;
    this.publico = new Publico(pilares, sitios, semilla, this.tema, sinVuelos ? null : anillo);
    this.serpentina = new Serpentina(anillo, this.tema.bicho);
    this.conSerpentina = !solo && ambiente?.bicho !== false;
    this.ponerGente();
    raiz.add(this.publico.raiz, this.serpentina.raiz);
    this.raiz.add(raiz);

    this.imagen.acabar(this.tema, solo);
    this.estela.brillar(this.tema.oscuro ? 1.2 : 1.05);
    const lugar = { hora: ambiente?.hora, propio: !!ambiente?.aire, sinCancha: solo, radio };
    if (this.cielo.pintar(this.tema, lugar)) {
      this.logo?.tema(this.tema, this.cielo.reflejo);
    }
  }

  /** El número de cada bandera: en un torneo, la del hoyo que se juega lleva el número de ronda y las dos se cambian */
  private numerosDeBandera(cuantos: number, hoyo: number, numero: number) {
    const numeros = Array.from({ length: cuantos }, (_, i) => i + 1);
    if (numero <= cuantos) {
      numeros[numero - 1] = hoyo + 1;
    }

    numeros[hoyo] = numero;
    return numeros;
  }

  /** Saca todo lo que era del hoyo anterior */
  private limpiar() {
    this.mira.ocultar();
    this.previa.ocultar();
    this.bolas.limpiar();
    this.poderes.limpiar();
    this.corazones.limpiar();
    this.estela.limpiar();
  }

  /** La altura del piso; NaN donde no hay */
  altura = (x: number, z: number) => suelo(this.mundo, x, z);
  /** Igual, pero un piso que no se ve cuenta como vacío: la mira no puede delatar dónde hay */
  alturaALaVista = (x: number, z: number) =>
    this.mundo.noSeVen.some(contorno => adentro(contorno, x, z)) ? NaN : this.altura(x, z);
  /** Igual que altura, pero sin piso adentro del hoyo: para no pintar baldosas en el aire */
  pintable = (x: number, z: number) =>
    this.mundo.hoyos.some(copa => Math.hypot(copa.x - x, copa.z - z) < MEDIDAS.RADIO_HOYO + 0.1)
      ? NaN
      : this.altura(x, z);

  /* ---- el podio y la portada ---- */

  /** La ceremonia final: reemplaza a la cancha hasta que se carga otra */
  abrirPodio(
    puestos: Puesto3D[],
    alCaer: (puesto: number, punto: V3) => void,
    suena: (sonido: SonidoDePodio) => void
  ) {
    this.cerrarPodio();
    this.limpiar();
    this.campo.raiz.visible = false;
    this.podio = new Podio3D(puestos, this.tema, this.campo.centro.x | 0, alCaer, suena);
    this.podio.ponerEstilo(this.estilo);
    this.raiz.add(this.podio.raiz);
    this.cielo.alumbrar(0, 1, 0, 14);
  }

  private cerrarPodio() {
    if (this.podio) {
      this.podio.soltar();
      this.podio = null;
      this.campo.raiz.visible = true;
      this.cam.tamano(innerWidth, innerHeight);
    }
  }

  conLogo(): Logo3D {
    if (!this.logo) {
      this.logo = new Logo3D();
      this.pasoDelLogo = this.imagen.sumarEncima(this.logo.escena, this.logo.camara);
      this.logo.tema(this.tema, this.cielo.reflejo);
    }

    return this.logo;
  }

  /** Deja la escena lista para jugar: sin sorpresas ni cambios de clima */
  serio() {
    this.sorpresas.cortar();
    this.logo?.salir();
    if (this.cielo.climaActual !== 'dia' || this.cielo.momentoActual) {
      this.cielo.clima('dia', true);
    }

    if (this.imagen.esRetro) {
      this.imagen.ponerRetro(false);
    }
  }

  /* ---- cada cuadro ---- */

  dibujar(dt: number, cuadro: Cuadro) {
    this.reloj += dt;
    UNIFORMES.uT.value = this.reloj;
    if (this.logo) {
      this.logo.actualizar(dt, this.cielo.sol.castShadow);
      this.pasoDelLogo!.enabled = this.logo.visible;
    }

    if (this.podio) {
      this.moverPodio(dt, this.podio);
    } else {
      this.moverCancha(dt, cuadro);
    }

    this.cielo.boveda.position.copy(this.cam.lente.position);
    this.imagen.enfocar(this.podio ? null : cuadro.foco);
    this.imagen.dibujar(dt);
  }

  private moverPodio(dt: number, podio: Podio3D) {
    podio.actualizar(dt, this.reloj, salvasDelPodio(this.chispas, this.tema));
    podio.camara(this.cam.lente, innerWidth, innerHeight, this.tapa, dt);
    this.chispas.actualizar(dt);
  }

  private moverCancha(dt: number, { foco, rapida, tiempo, cajas, cerca }: Cuadro) {
    const { cam, campo, reloj } = this;
    const ojo = cam.lente.position;
    this.cielo.actualizar(dt);
    this.sorpresas.actualizar(dt);
    cam.actualizar(dt, foco, rapida);
    campo.actualizar(dt, reloj, { tiempo, cajas, cerca, camara: ojo });
    this.moverPersonajes(dt, foco);
    this.chispas.actualizar(dt);
    this.corazones.giro = Math.atan2(ojo.x - foco.x, ojo.z - foco.z);
    this.corazones.actualizar(dt);
    this.poderes.girar(reloj);
  }

  private moverPersonajes(dt: number, foco: V3) {
    const { cam, campo, publico, serpentina, reloj } = this;
    const origen = campo.origenDe(campo.actual);
    const corrida = campo.raiz.position;
    const ojo = cam.lente.position;
    if (this.estilo.personajes) {
      publico.actualizar(
        dt,
        reloj,
        { x: foco.x + origen.x, y: foco.y + origen.y, z: foco.z + origen.z },
        {
          ojo: { x: ojo.x - corrida.x, y: ojo.y - corrida.y, z: ojo.z - corrida.z },
          cuadro: this.loQueSeVe()
        }
      );
    }

    serpentina.actualizar(dt, reloj);
    // en la vista aérea bajan los que vuelan, para no tapar la cancha
    const alto = cam.modo === 2 && !cam.enIntro ? -16 : 0;
    const { position } = serpentina.raiz;
    position.y += (alto - position.y) * Math.min(1, dt * 2.5);
    publico.baja = position.y;
  }

  /** Lo que entra en la pantalla, medido desde la cancha */
  private loQueSeVe(): THREE.Frustum {
    const { lente } = this.cam;
    const matriz = this.aPantallaDesdeLaCancha;
    lente.updateMatrixWorld();
    matriz.makeTranslation(this.campo.raiz.position).premultiply(lente.matrixWorldInverse);
    return this.vista.setFromProjectionMatrix(matriz.premultiply(lente.projectionMatrix));
  }

  /* ---- reacciones ---- */

  confeti(punto: V3, cuantos = 90) {
    if (this.estilo.fiesta) {
      confeti(this.chispas, punto, cuantos, this.cam.picado);
    }

    this.serpentina.apurar();
  }

  /** Hace reaccionar al público que está cerca de un punto del hoyo */
  animar(animo: Parameters<Publico['reaccionar']>[0], dura: number, parte = 1, lugar?: V3) {
    const origen = this.campo.origenDe(this.campo.actual);
    const donde = lugar && { x: lugar.x + origen.x, y: 0, z: lugar.z + origen.z };
    this.publico.reaccionar(animo, dura, parte, donde);
  }

  /* ---- la pantalla ---- */

  aPantalla(punto: V3): V3 {
    return aPantalla(this.cam.lente, punto);
  }

  rayo(x: number, y: number) {
    return rayo(this.cam.lente, x, y);
  }

  /** Punto del piso del hoyo actual bajo el cursor. Si apunta al vacío, el del plano a esa altura */
  alPiso(x: number, y: number, alto: number): V3 {
    return alPiso(this.cam.lente, this.mundo, x, y, alto);
  }

  /** Dibuja ya, en el tamaño pedido, y devuelve la foto */
  foto(ancho: number, alto: number, calidad?: number): string {
    const quieto = { ...SIN_PARTIDA, tiempo: this.reloj };
    return this.imagen.foto(ancho, alto, () => this.dibujar(1 / 60, quieto), calidad);
  }

  /** Prepara en la placa de video los materiales de algo que todavía no se ve, sin frenar el juego */
  preparar(cosa: THREE.Object3D): Promise<unknown> {
    return this.imagen.preparar(cosa, this.raiz);
  }
}
