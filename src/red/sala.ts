/* Salas en línea: conexión directa entre navegadores (WebRTC) con PeerJS.
   Todos se conectan al anfitrión, que reenvía los mensajes. */

import type { DataConnection, Peer } from 'peerjs';
import { conectar } from './conexion';

/** Alguien que está en la sala */
export interface Persona {
  id: string;
  nombre: string;
  color: number;
  /** la sala está llena: mira hasta que se libere un lugar */
  espera: boolean;
}
/** k dice de qué se trata; el resto depende de eso */
export type Mensaje = { k: string } & Record<string, unknown>;

const PREFIJO = 'golfazo-';
/** Sin 0, O, 1, I ni L: se confunden al dictarlos */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const COLORES = [0, 1, 2, 3, 4, 5, 6, 7];
const JUGADORES = 8;
/** Contando a los que miran */
const CONECTADOS = 24;
/** Cada cuánto se avisa que uno sigue ahí, y cuánto silencio se perdona, en milisegundos.
 * Si alguien cierra de golpe, WebRTC puede tardar medio minuto en avisar */
const LATIDO = 2000;
const SILENCIO = 12000;

const nombreLimpio = (nombre: unknown) =>
  String(nombre ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12) || 'Jugador';
const tipoDeError = (error: unknown) => (error as { type?: string }).type;

interface Contacto {
  conexion: DataConnection;
  /** cuándo llegó lo último */
  visto: number;
  /** qué hacer cuando se va */
  seFue: () => void;
}

/** Una sala, vista desde este navegador */
export class Sala {
  gente: Persona[] = [];
  codigo = '';
  /** mi identificador */
  yo = '';
  alMensaje: (m: Mensaje, de: string) => void = () => {};
  alCambio: () => void = () => {};
  alSalir: (id: string) => void = () => {};
  alCerrar: (motivo: string) => void = () => {};
  private contactos = new Map<string, Contacto>();
  private cerrada = false;
  private latido: number;

  private constructor(
    private peer: Peer,
    readonly anfitrion: boolean
  ) {
    this.yo = peer.id;
    this.latido = window.setInterval(() => this.latir(), LATIDO);
    addEventListener('pagehide', this.despedirse);
  }

  /* ---- abrir y entrar ---- */

  /** Abre una sala con un código nuevo. Si justo está usado, prueba con otro */
  static async crear(nombre: string, color: number): Promise<Sala> {
    for (let intento = 0; ; intento++) {
      const codigo = Array.from({ length: 5 }, () => LETRAS[(Math.random() * LETRAS.length) | 0]).join('');
      try {
        const sala = new Sala(await conectar(PREFIJO + codigo), true);
        sala.codigo = codigo;
        sala.gente = [{ id: sala.yo, nombre: nombreLimpio(nombre), color, espera: false }];
        sala.peer.on('connection', c => sala.recibir(c));
        sala.peer.on('disconnected', () => {
          if (!sala.cerrada) {
            sala.peer.reconnect();
          }
        });
        return sala;
      } catch (error) {
        if (tipoDeError(error) !== 'unavailable-id' || intento > 3) {
          throw error;
        }
      }
    }
  }

  static async unirse(codigo: string, nombre: string, color: number): Promise<Sala> {
    const sala = new Sala(await conectar(), false);
    sala.codigo = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const conexion = sala.peer.connect(PREFIJO + sala.codigo, {
      reliable: true,
      metadata: { nombre: nombreLimpio(nombre), color }
    });
    try {
      await sala.esperarRespuesta(conexion);
    } catch (error) {
      sala.salir();
      throw error;
    }

    const seCerro = () => {
      if (!sala.cerrada) {
        sala.salir();
        sala.alCerrar('Se cerró la sala.');
      }
    };

    sala.agendar(conexion, seCerro);
    conexion.on('data', d => sala.llega(d, conexion.peer));
    conexion.on('close', seCerro);
    return sala;
  }

  private esperarRespuesta(conexion: DataConnection): Promise<void> {
    return new Promise((ok, mal) => {
      const demora = setTimeout(() => mal(new Error('La sala no respondió.')), 14000);
      conexion.once('open', () => {
        clearTimeout(demora);
        ok();
      });
      this.peer.once('error', e => {
        clearTimeout(demora);
        const noExiste = tipoDeError(e) === 'peer-unavailable';
        mal(noExiste ? new Error('No existe una sala con ese código.') : e);
      });
    });
  }

  /* ---- los que llegan a la sala que abrimos ---- */

  private recibir(conexion: DataConnection) {
    const id = conexion.peer;
    const seFue = () => {
      if (this.contactos.delete(id)) {
        this.gente = this.gente.filter(g => g.id !== id);
        conexion.close();
        this.alSalir(id);
        this.alCambio();
      }
    };

    conexion.on('open', () => {
      if (this.contactos.size >= CONECTADOS) {
        conexion.close();
        return;
      }

      this.agendar(conexion, seFue);
      this.gente.push(this.presentar(id, conexion.metadata ?? {}));
      this.alCambio();
    });
    conexion.on('data', d => this.llega(d, id));
    conexion.on('close', seFue);
    conexion.on('error', seFue);
  }

  /** Le busca un color y un nombre que no tenga nadie */
  private presentar(id: string, datos: { nombre?: string; color?: number }): Persona {
    const { gente } = this;
    const libres = COLORES.filter(c => !gente.some(g => g.color === c));
    const pedido = Number(datos.color) | 0;
    const pedidoNombre = nombreLimpio(datos.nombre);
    const repetido = gente.some(g => g.nombre === pedidoNombre);
    return {
      id,
      nombre: repetido ? `${pedidoNombre.slice(0, 10)} ${gente.length + 1}` : pedidoNombre,
      color: libres.includes(pedido) ? pedido : (libres[0] ?? 0),
      espera: gente.length >= JUGADORES
    };
  }

  private agendar(conexion: DataConnection, seFue: () => void) {
    this.contactos.set(conexion.peer, { conexion, visto: performance.now(), seFue });
  }

  /* ---- mensajes ---- */

  private latir() {
    this.enviar({ k: 'late' });
    const ahora = performance.now();
    for (const { visto, seFue } of [...this.contactos.values()]) {
      if (ahora - visto > SILENCIO) {
        seFue();
      }
    }
  }

  private llega(d: unknown, de: string) {
    const mensaje = d as Mensaje | null;
    if (typeof mensaje !== 'object' || typeof mensaje?.k !== 'string') {
      return;
    }

    const contacto = this.contactos.get(de);
    if (contacto) {
      contacto.visto = performance.now();
    }

    if (mensaje.k === 'chau') {
      contacto?.seFue();
    } else if (mensaje.k !== 'late') {
      this.alMensaje(mensaje, de);
    }
  }

  /** Anfitrión: a todos (menos uno). Invitado: al anfitrión */
  enviar(m: Mensaje, menos = '') {
    for (const [id, { conexion }] of this.contactos) {
      if (id !== menos && conexion.open) {
        conexion.send(m);
      }
    }
  }

  /** A uno solo */
  enviarA(id: string, m: Mensaje) {
    const conexion = this.contactos.get(id)?.conexion;
    if (conexion?.open) {
      conexion.send(m);
    }
  }

  /* ---- irse ---- */

  private despedirse = () => {
    this.enviar({ k: 'chau' });
    this.salir();
  };

  salir() {
    this.cerrada = true;
    clearInterval(this.latido);
    removeEventListener('pagehide', this.despedirse);
    for (const { conexion } of this.contactos.values()) {
      conexion.close();
    }

    this.contactos.clear();
    this.peer.destroy();
  }
}
