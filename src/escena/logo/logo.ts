/* El nombre del juego como una cancha más: cada letra es una torre con piso de baldositas y pared del color de la cancha que se ve atrás. La última O es un hoyo de verdad, con su bandera, y cada tanto pasa una pelota saltando de letra en letra. Se dibuja encima de la escena con su propia cámara, en el lugar que le marca el <h1> de la portada */
import * as THREE from 'three';
import { clamp } from '../../comun/numeros';
import type { Tema } from '../../configuracion/colores/tema';
import { Chispas } from '../efectos/chispas';
import { Bandera } from './bandera';
import { HONDO_HOYO, ponerHoyo } from './hoyo';
import { armarJugada, SORTEO, type Jugada } from './jugadas';
import { Letra, type Animo } from './letra';
import { ESTIRA, JUNTO, LA_BANDERA, LA_F, LA_O_DEL_HOYO } from './medidas';
import { Pelotitas } from './pelotitas';
import { Resorte } from './resorte';
import { Siesta } from './siesta';

const { sin, min, random } = Math;
const CONFETI = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff'];
/** Cuánto se recuesta el nombre hacia atrás */
const RECOSTADO = 0.88;
const LEJOS_CAMARA = 15;
const DIRECCION_SOL = new THREE.Vector3(-2.2, 5.4, 6.2);
/** Segundos que tarda en irse */
const SALIDA = 0.55;

export class Logo3D {
  readonly escena = new THREE.Scene();
  readonly camara = new THREE.PerspectiveCamera(30, 1, 1, 60);
  visible = false;
  /** se está durmiendo la siesta */
  dormido = false;
  /** sin F */
  golazo = false;
  /** todo de oro: premio por encontrar todos los secretos */
  oro = false;
  /** sin vaivén, para quien pidió menos movimiento */
  quieto = false;

  private raiz = new THREE.Group();
  private ancho: number;
  private letras: Letra[];
  private bandera = new Bandera(HONDO_HOYO);
  private copa: THREE.MeshStandardMaterial;
  private pelotitas: Pelotitas;
  private siesta: Siesta;
  private chispas = new Chispas(220);
  private sol = new THREE.DirectionalLight('#fff6ea', 2.05);
  private rayo = new THREE.Raycaster();
  /** Zonas invisibles, un poco más grandes que lo que se ve y siempre quietas: se puede tocar una letra aunque justo esté saltando */
  private zonas: THREE.Mesh[] = [];

  private t = 0;
  /** segundos desde que empezó a irse; 0: no se va */
  private saliendo = 0;
  /** cuánto se inclina hacia el cursor */
  private haciaElCursor = { x: new Resorte(0, 40, 9), y: new Resorte(0, 40, 9) };
  private tareas: { falta: number; hacer: () => void }[] = [];
  /** segundos hasta la próxima jugada y el próximo gesto */
  private faltaJugada = 3.2;
  private faltaGesto = 5;
  /** segundos que quedan con pelota de fútbol */
  private futbol = 0;
  private alGol: (() => void) | null = null;

  constructor() {
    const { lugares, ancho } = Letra.lugares();
    this.ancho = ancho;
    this.letras = lugares.map((x, i) => {
      const letra = new Letra(i, x);
      this.raiz.add(letra.grupo);
      this.agregarZona(this.raiz, i, [letra.ancho + JUNTO, 0.24, 0.8 * ESTIRA], [x, -0.06, 0]);
      return letra;
    });
    const { grupo: laO } = this.letras[LA_O_DEL_HOYO];
    this.copa = ponerHoyo(laO);
    laO.add(this.bandera.grupo);
    this.agregarZona(this.bandera.grupo, LA_BANDERA, [0.86, 0.74, 0.3], [0.34, 0.92, 0]);
    this.pelotitas = new Pelotitas(this.raiz);
    this.siesta = new Siesta(this.raiz);
    this.raiz.add(this.chispas.malla);
    this.iluminar();
    this.bandera.pintar();
  }

  private agregarZona(
    donde: THREE.Object3D,
    letra: number,
    medidas: [number, number, number],
    lugar: [number, number, number]
  ) {
    const zona = new THREE.Mesh(
      new THREE.BoxGeometry(...medidas),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    zona.position.set(...lugar);
    zona.userData.letra = letra;
    donde.add(zona);
    this.zonas.push(zona);
  }

  private iluminar() {
    const { sol, escena } = this;
    Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 2, bottom: -2, near: 1, far: 16 });
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 1024);
    sol.shadow.bias = -0.0006;
    sol.shadow.normalBias = 0.012;
    sol.shadow.radius = 3;
    escena.add(this.raiz, sol, sol.target, new THREE.HemisphereLight('#ffffff', '#7a6fa0', 0.5));
    escena.environmentIntensity = 0.22;
  }

  /* ---- colores y lugar ---- */

  /** Número (o dibujo) de la bandera */
  numero(texto: string) {
    this.bandera.escribir(texto);
  }

  /** Toma los colores de la cancha: entre su pared y los botones del menú. Si son opuestos la mezcla da gris: ahí, el de los botones */
  tema(tema: Tema, reflejo: THREE.Texture | null) {
    const costado = new THREE.Color(tema.pared).lerp(new THREE.Color(tema.interfaz.barra), 0.6);
    if (costado.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace).s < 0.25) {
      costado.set(tema.interfaz.barra);
    }

    const pared = costado.clone().lerp(new THREE.Color('#ffffff'), 0.16);
    for (const { colores } of this.letras) {
      colores.cL.value.copy(costado);
      colores.cB.value.copy(pared);
    }

    this.copa.color.copy(costado);
    this.escena.environment = reflejo;
    this.bandera.pintarDe(tema.bandera);
  }

  /** Lugar del <h1> en la pantalla: centro y cuerpo de letra, en píxeles */
  ubicar(cx: number, cy: number, cuerpo: number, ancho: number, alto: number) {
    const { camara, raiz, sol } = this;
    camara.fov = (2 * Math.atan(alto / cuerpo / 2 / LEJOS_CAMARA) * 180) / Math.PI;
    camara.aspect = ancho / alto;
    camara.position.set(0, 0, LEJOS_CAMARA);
    camara.updateProjectionMatrix();
    raiz.position.set((cx - ancho / 2) / cuerpo, (alto / 2 - cy) / cuerpo, 0);
    sol.target.position.copy(raiz.position);
    sol.position.copy(raiz.position).add(DIRECCION_SOL);
  }

  /* ---- entradas y salidas ---- */

  entrar() {
    this.visible = true;
    this.saliendo = 0;
    this.faltaJugada = 3.4;
    this.letras.forEach((letra, i) => letra.entrar(0.12 + i * 0.085));
    this.bandera.esconder();
    this.luego(1.15, () => this.bandera.aparecer());
  }

  salir() {
    if (!this.visible || this.saliendo) {
      return;
    }

    this.saliendo = 0.001;
    this.tareas = [];
    this.pelotitas.quitar();
    for (const letra of this.letras) {
      letra.salir();
    }
  }

  private luego(segundos: number, hacer: () => void) {
    this.tareas.push({ falta: segundos, hacer });
  }

  /* ---- toques ---- */

  /** Sigue al cursor: la palabra entera se inclina hacia él y se levanta la letra que tiene abajo. Devuelve cuál es */
  apuntar(x: number, y: number, ancho: number, alto: number): number {
    this.haciaElCursor.x.meta = clamp((x / ancho - 0.22) * 0.5, -0.3, 0.34);
    this.haciaElCursor.y.meta = clamp((y / alto - 0.25) * 0.3, -0.14, 0.2);
    const tocada = this.cual(x, y, ancho, alto);
    for (const letra of this.letras) {
      const conBandera = tocada === LA_BANDERA && letra.indice === LA_O_DEL_HOYO;
      letra.alzar(letra.indice === tocada || conBandera);
    }

    return tocada;
  }

  /** Letra bajo el punto: 0 a 6, 7 = bandera, -1 = ninguna */
  cual(x: number, y: number, ancho: number, alto: number): number {
    if (!this.visible || this.saliendo) {
      return -1;
    }

    this.rayo.setFromCamera(new THREE.Vector2((x / ancho) * 2 - 1, 1 - (y / alto) * 2), this.camara);
    const aLaVista = [...this.letras.map(l => l.malla), ...this.bandera.grupo.children];
    const [tocado] = [
      ...this.rayo.intersectObjects(aLaVista, false),
      ...this.rayo.intersectObjects(this.zonas, false)
    ];
    return tocado ? tocado.object.userData.letra : -1;
  }

  golpear(i: number, fuerza = 1) {
    this.letras[i]?.golpear(fuerza);
  }

  /** Saltan una atrás de la otra */
  ola(fuerza = 1) {
    this.letras.forEach((letra, i) => this.luego(i * 0.07, () => letra.saltar(fuerza)));
  }

  confeti(cuantos = 60) {
    this.tirarConfeti(
      this.letras[LA_O_DEL_HOYO],
      cuantos,
      { velocidad: 1.1, sube: 3.4, vida: 1.8, luz: 1.1 },
      0.2
    );
  }

  fiesta() {
    this.ola(1.5);
    this.letras.forEach((letra, i) =>
      this.luego(i * 0.1, () =>
        this.tirarConfeti(letra, 22, { velocidad: 1, sube: 3.6, vida: 1.9, luz: 1.15 }, 0.15)
      )
    );
  }

  private tirarConfeti(
    letra: Letra,
    cuantos: number,
    como: { velocidad: number; sube: number; vida: number; luz: number },
    y: number
  ) {
    this.chispas.emitir(cuantos, {
      p: { x: letra.x.valor, y, z: 0 },
      colores: CONFETI,
      gravedad: 3.4,
      tamano: 0.075,
      papel: true,
      ...como
    });
  }

  /** La F se cae, las demás se juntan y queda GOLAZO, con pelota de fútbol. Después la F vuelve a su lugar. Devuelve si se pudo */
  sinF(alGol: () => void): boolean {
    if (this.golazo || !this.visible) {
      return false;
    }

    this.golazo = true;
    this.faltaJugada = 14;
    const laF = this.letras[LA_F];
    const lugarQueDeja = laF.ancho + JUNTO;
    for (let i = 0; i < 7; i++) {
      this.luego(i * 0.09, () => {
        laF.ladea.velocidad += i % 2 ? 9 : -9;
      });
    }

    this.luego(0.7, () => {
      laF.y.meta = -4.4;
    });
    this.luego(1.15, () => {
      for (const letra of this.letras) {
        if (letra !== laF) {
          letra.x.meta = letra.xPropio + (letra.indice < LA_F ? lugarQueDeja / 2 : -lugarQueDeja / 2);
        }
      }
    });
    this.luego(2, () => {
      this.futbol = 9;
      this.jugar('escala');
      this.alGol = alGol;
    });
    this.luego(8.6, () => {
      for (const { x, xPropio } of this.letras) {
        x.meta = xPropio;
        x.velocidad += xPropio < laF.xPropio ? -1.4 : 1.4;
      }

      laF.y.meta = 0;
      laF.y.velocidad = 5;
    });
    this.luego(9.6, () => {
      this.ola(0.7);
      this.golazo = false;
    });
    return true;
  }

  /* ---- la pelota que pasa ---- */

  /** Sin jugada, sale una al azar */
  jugar(jugada?: Jugada) {
    if (!this.pelotitas.hayLibre) {
      return;
    }

    const cual = jugada ?? SORTEO[(random() * SORTEO.length) | 0];
    if (cual === 'lluvia') {
      for (let i = 0; i < 3; i++) {
        this.luego(i * 0.38, () => this.jugar('largo'));
      }

      return;
    }

    const saltos = armarJugada(cual, {
      letras: this.letras,
      ancho: this.ancho,
      sinF: this.golazo,
      alPicar: (i, lugar) => this.picar(i, lugar),
      alPegarEnLaBandera: () => this.bandera.sacudir(16),
      alEntrar: () => {
        this.bandera.sacudir();
        this.confeti(this.futbol > 0 ? 150 : 34);
        this.luego(0.12, () => this.ola(0.55));
        this.alGol?.();
        this.alGol = null;
      }
    });
    this.pelotitas.tirar(saltos, this.futbol > 0);
  }

  private picar(i: number, lugar: THREE.Vector3) {
    this.golpear(i, 0.75);
    this.chispas.emitir(7, {
      p: lugar,
      colores: ['#ffffff', i <= LA_F ? '#d9d6ee' : '#ffe08a'],
      velocidad: 0.7,
      sube: 0.9,
      vida: 0.4,
      gravedad: 3,
      tamano: 0.035
    });
  }

  /* ---- cada cuadro ---- */

  actualizar(segundos: number, sombras: boolean) {
    if (!this.visible) {
      return;
    }

    const dt = min(segundos, 0.05);
    this.t += dt;
    this.sol.castShadow = sombras;
    if (this.saliendo) {
      this.saliendo += dt;
      if (this.saliendo > SALIDA) {
        this.visible = false;
        return;
      }
    }

    this.hacerTareas(dt);
    this.futbol = Math.max(0, this.futbol - dt);
    const { t, dormido, oro } = this;
    const animo: Animo = { dormido, oro, vivo: this.quieto ? 0 : 1 };
    this.balancear(dt, animo.vivo);
    for (const letra of this.letras) {
      letra.actualizar(dt, t, animo);
    }

    this.bandera.actualizar(dt, t, animo);
    this.pelotitas.actualizar(dt);
    this.siesta.actualizar(t, dormido, this.letras[LA_O_DEL_HOYO - 1]);
    this.chispas.actualizar(dt);
    if (!this.saliendo && !dormido && !this.quieto) {
      this.jugarSola(dt);
    }
  }

  private hacerTareas(dt: number) {
    for (const tarea of [...this.tareas]) {
      tarea.falta -= dt;
      if (tarea.falta <= 0) {
        this.tareas.splice(this.tareas.indexOf(tarea), 1);
        tarea.hacer();
      }
    }
  }

  /** Vaivén de todo el nombre */
  private balancear(dt: number, vivo: number) {
    const { raiz, t } = this;
    const { x, y } = this.haciaElCursor;
    x.paso(dt);
    y.paso(dt);
    raiz.rotation.set(RECOSTADO + y.valor + sin(t * 0.7) * 0.035 * vivo, 0, 0);
    raiz.rotateY(0.05 + x.valor * 0.35 + sin(t * 0.53) * 0.03 * vivo);
    raiz.rotateZ(-x.valor * 0.3 + sin(t * 0.41 + 1) * 0.02 * vivo);
  }

  /** Sola también hace cosas: jugadas y gestos */
  private jugarSola(dt: number) {
    this.faltaJugada -= dt;
    if (this.faltaJugada <= 0) {
      this.faltaJugada = 6 + random() * 6;
      this.jugar();
    }

    if (this.golazo) {
      return;
    }

    this.faltaGesto -= dt;
    if (this.faltaGesto <= 0) {
      this.faltaGesto = 3 + random() * 5;
      this.gesto();
    }
  }

  private gesto() {
    const letra = this.letras[(random() * this.letras.length) | 0];
    const suerte = random();
    if (suerte < 0.3) {
      letra.saltar(0.8);
    } else if (suerte < 0.45) {
      this.ola(0.6);
    } else if (suerte < 0.6 && letra.indice !== LA_O_DEL_HOYO) {
      letra.girar();
    } else if (suerte < 0.8) {
      letra.ladea.velocidad += 7;
    } else {
      for (const l of this.letras) {
        l.inclina.velocidad += sin(l.indice * 1.3) * 3;
      }
    }
  }
}
