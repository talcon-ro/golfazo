/* Último Hoyo en pantalla: reemplaza el HUD, las teclas y el final del golf mientras se juega */

import type { V3 } from '../../comun/tipos';
import { OBJETOS, type IdObjeto } from '../../configuracion/objetos';
import { ALCANCE_DESTELLO } from '../../configuracion/personajes';
import { ArenaEnEscena } from '../../escena/ultimoHoyo/arena';
import { anuncio, aviso } from '../../interfaz/avisos';
import { comoSeJuegaAlUltimo } from '../../interfaz/ultimoHoyo/ayuda';
import { CartelesDelUltimo } from '../../interfaz/ultimoHoyo/carteles';
import { mostrarFinalDelUltimo } from '../../interfaz/ultimoHoyo/final';
import { HudDelUltimo } from '../../interfaz/ultimoHoyo/hud';
import { abrirTiendita } from '../../interfaz/ultimoHoyo/tiendita';
import type { Aviso } from '../../partida/tipos';
import { sonar } from '../../sonido/sonar';
import { porQueNo, porQueNoAhi, usarHabilidad } from '../../ultimoHoyo/habilidades';
import { comprar, porQueNoCompra, tiendaAbierta } from '../../ultimoHoyo/tienda';
import type { Luchador, Suceso } from '../../ultimoHoyo/tipos';
import type { UltimoHoyo } from '../../ultimoHoyo/ultimoHoyo';
import { ponerHoyo } from '../avisos/ponerHoyo';
import { terminarColocar } from '../colocar/colocar';
import type { Cuadro } from '../cuadro/tipos';
import { programar } from '../espera';
import { juego, soltarMira, tiroEnMano, type ModoAparte } from '../estado';
import { ir } from '../ir';
import { ajustes } from '../pantallas/ajustes';
import { mostrarSuceso } from './sucesos';

/** La cámara va más alta y más lejos que en el golf: hay que ver venir a los demás. De pie entra menos a los costados */
const CAMARA = { pitch: 0.86, dist: innerWidth < innerHeight ? 13.5 : 11 };
/** Segundos entre que alguien gana y la tabla */
const HASTA_LA_TABLA = 2.6;

interface AlTerminar {
  otra(): void;
  cambiar(): void;
}

export class ModoUltimoHoyo implements ModoAparte {
  /** en qué lugar de la lista está quien juega en este equipo */
  private miLugar: number;
  private arena?: ArenaEnEscena;
  private hud?: HudDelUltimo;
  private carteles?: CartelesDelUltimo;

  constructor(
    readonly partida: UltimoHoyo,
    private despues: AlTerminar
  ) {
    this.miLugar = partida.jugadores.findIndex(({ tipo }) => tipo === 'humano');
  }

  /** Quien juega en este equipo */
  get yo(): Luchador {
    return this.partida.luchadores[this.miLugar];
  }

  /* ---- lo que pasa ---- */

  atender(que: Aviso): boolean {
    if (que.a === 'hoyo') {
      this.preparar();
    } else if (que.a === 'finHoyo') {
      this.terminar();
    } else if (que.a === 'quieta') {
      this.quieta(que);
    } else {
      return false; // golpes, rebotes y demás se ven y suenan como siempre
    }

    return true;
  }
  /** Lo propio de este modo */
  contar(luchador: Luchador, suceso: Suceso) {
    const { arena, carteles } = this;
    if (arena && carteles) {
      mostrarSuceso({ modo: this, arena, carteles }, luchador, suceso);
    }
  }

  private preparar() {
    ponerHoyo();
    this.sacar();
    const { partida, yo } = this;
    const { escena } = juego;
    escena.cam.pitch = CAMARA.pitch;
    escena.cam.dist = CAMARA.dist;
    escena.cam.encarar(yo.base.salida, this.rival.base.hoyo);
    this.arena = new ArenaEnEscena(escena, partida);
    this.carteles = new CartelesDelUltimo(partida.luchadores, punto => escena.aPantalla(punto));
    this.hud = new HudDelUltimo(yo, {
      usar: casillero => this.usar(casillero),
      tienda: () => this.tienda(),
      camara: () => escena.cam.cambiar(),
      centrar: () => this.mirarAlRival(),
      ajustes: () => ajustes()
    });
    anuncio('Último Hoyo', 'Embocá en el hoyo rival y cuidá el tuyo');
  }

  private quieta({ j: jugador, empujado }: Extract<Aviso, { a: 'quieta' }>) {
    if (jugador === this.yo.jugador && !juego.hoyo.girado && !empujado && !tiroEnMano()) {
      this.mirarAlRival();
    }
  }
  /** De los que quedan, el que está más cerca */
  get rival(): Luchador {
    const { p } = this.yo.jugador.bola;
    const lejania = ({ base: { hoyo } }: Luchador) => Math.hypot(hoyo.x - p.x, hoyo.z - p.z);
    const rivales = this.partida.luchadores.filter(luchador => luchador !== this.yo);
    const vivos = rivales.filter(({ eliminado }) => !eliminado);
    return [...(vivos.length ? vivos : rivales)].sort((a, b) => lejania(a) - lejania(b))[0];
  }
  mirarAlRival() {
    juego.escena.cam.encarar(this.yo.jugador.bola.p, this.rival.base.hoyo);
  }

  private terminar() {
    const { partida, yo, despues } = this;
    soltarMira();
    terminarColocar();
    const gano = yo.puesto === 1;
    anuncio(gano ? '¡Ganaste!' : 'Te eliminaron', '', gano ? '#ffc83d' : '#fff');
    sonar(gano ? 'uno' : 'malo');
    if (gano) {
      juego.alrededor.festejar();
    }

    programar(HASTA_LA_TABLA, () => {
      this.hud!.raiz.hidden = true;
      mostrarFinalDelUltimo({
        yo,
        luchadores: partida.luchadores,
        segundos: partida.entorno.t,
        otra: despues.otra,
        cambiar: () => {
          ir.alInicio();
          despues.cambiar();
        },
        menu: ir.alInicio
      });
    });
  }

  /* ---- cada cuadro ---- */

  dibujar({ dt, lugares, puedeTirar }: Cuadro) {
    const { partida, yo } = this;
    this.arena?.actualizar(dt, yo, lugares);
    this.carteles?.actualizar(yo, lugares, partida.enRectaFinal);
    const abierta = tiendaAbierta(yo);
    this.hud?.actualizar({
      yo,
      luchadores: partida.luchadores,
      segundos: partida.entorno.t,
      abierta,
      alcanza: Object.values(OBJETOS).some(({ id }) => !porQueNoCompra(partida, yo, id)),
      pista: this.pista(puedeTirar)
    });
  }

  /** El renglón de ayuda: qué conviene saber ahora */
  private pista(puedeTirar: boolean): string {
    const { yo, partida, rival } = this;
    const { coloca } = juego;
    if (partida.estado !== 'juego') {
      return '';
    }

    if (coloca) {
      return coloca.motivo || 'Tocá a dónde querés aparecer';
    }

    if (yo.jugador.fase === 'cae') {
      return `Volvés en ${Math.ceil(yo.jugador.faltaVolver)}. Mientras, podés comprar en la tiendita`;
    }

    if (partida.sinDefensas) {
      return 'El hoyo enemigo te va llevando: tirá para llegar primero';
    }

    if (rival.guardian.caido > 0) {
      return 'Cayó el guardián rival: ¡embocá por el hueco del escudo!';
    }

    const { blanco } = rival.guardian;
    if (blanco && 'jugador' in blanco && blanco.jugador === yo.jugador.i) {
      return 'El guardián te está apuntando: pegale y salí de su círculo';
    }

    return puedeTirar && partida.entorno.t < 12
      ? 'Arrastrá hacia atrás y soltá. Podés tirar aunque no hayas frenado del todo'
      : '';
  }

  /* ---- lo que hace quien juega ---- */

  tecla(tecla: string): boolean {
    const casillero = ['1', '2', '3'].indexOf(tecla);
    if (casillero >= 0) {
      this.usar(casillero);
      return true;
    }

    const atajos: Record<string, () => void> = {
      b: () => this.tienda(),
      f: () => this.mirarAlRival(),
      h: () => {}, // la vista limpia y la tabla son del golf
      t: () => {}
    };
    atajos[tecla]?.();
    return tecla in atajos;
  }

  /** Se activa al primer toque: acá hay que ser rápido */
  private usar(casillero: number) {
    const { partida, yo } = this;
    if (juego.coloca) {
      terminarColocar(); // tocarla otra vez es arrepentirse
      return;
    }

    const motivo = porQueNo(partida, yo, casillero);
    if (motivo) {
      aviso(motivo);
      sonar('suelta');
    } else if (yo.personaje.habilidades[casillero].pideLugar) {
      this.elegirLugar(casillero);
    } else {
      usarHabilidad(partida, yo, casillero);
    }
  }
  private elegirLugar(casillero: number) {
    const { partida, yo } = this;
    const { modo, pitch, dist, yaw } = juego.escena.cam;
    soltarMira();
    juego.coloca = {
      id: 'teleport',
      jugador: yo.jugador,
      lugar: null,
      motivo: '',
      direccion: yaw,
      cursor: null,
      fijo: false,
      lejos: false,
      camara: { modo, pitch, dist },
      propio: {
        alcance: ALCANCE_DESTELLO,
        motivo: (lugar: V3) => porQueNoAhi(partida, yo, lugar),
        usar: (lugar: V3) => usarHabilidad(partida, yo, casillero, lugar)
      }
    };
  }

  private tienda() {
    const { partida, yo } = this;
    if (partida.estado === 'juego') {
      soltarMira();
      abrirTiendita(partida, yo, (id: IdObjeto) => comprar(partida, yo, id));
    }
  }

  ayuda = () => comoSeJuegaAlUltimo(this.yo.personaje);

  /* ---- irse ---- */

  irse() {
    this.sacar();
  }
  private sacar() {
    this.arena?.soltar();
    this.hud?.soltar();
    this.carteles?.soltar();
  }
}
