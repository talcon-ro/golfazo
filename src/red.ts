import type { DataConnection, Peer } from 'peerjs';

/* Salas en línea: conexión directa entre navegadores (WebRTC) con PeerJS.
   Todos se conectan al anfitrión, que reenvía los mensajes. */
export interface Persona {
  id: string;
  nombre: string;
  color: number;
  espera: boolean;
}
export type Mensaje = { k: string } & Record<string, unknown>;

const PRE = 'golfazo-';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const limpio = (s: unknown) =>
  String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12) || 'Jugador';

export class Red {
  gente: Persona[] = [];
  codigo = '';
  yo = '';
  private con = new Map<string, DataConnection>();
  private peer!: Peer;
  private cerrada = false;
  alMensaje: (m: Mensaje, de: string) => void = () => {};
  alCambio: () => void = () => {};
  alSalir: (id: string) => void = () => {};
  alCerrar: (motivo: string) => void = () => {};
  private visto = new Map<string, number>();
  private latido = 0;
  private fueras = new Map<string, () => void>();

  private constructor(public anfitrion: boolean) {
    // un latido cada 2 s: si alguien cierra de golpe, WebRTC puede tardar medio minuto en avisar
    this.latido = window.setInterval(() => {
      this.enviar({ k: 'late' });
      const t = performance.now();
      for (const id of [...this.con.keys()]) {
        if (t - (this.visto.get(id) ?? t) > 12000) {
          this.fueras.get(id)?.();
        }
      }
    }, 2000);
    addEventListener('pagehide', this.despedida);
  }

  private despedida = () => {
    this.enviar({ k: 'chau' });
    this.salir();
  };

  private static async abrir(id?: string): Promise<Peer> {
    const { Peer } = await import('peerjs');
    const q = new URLSearchParams(location.search).get('broker');
    const [host, port] = (q || '').split(':'); // ?broker=host:puerto permite usar un servidor PeerJS propio
    const op = q ? { host, port: +port, path: '/', secure: false } : {};
    const p = id ? new Peer(id, op) : new Peer(op);
    return new Promise((ok, mal) => {
      const t = setTimeout(() => {
        p.destroy();
        mal(new Error('No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.'));
      }, 12000);
      p.once('open', () => {
        clearTimeout(t);
        ok(p);
      });
      p.once('error', e => {
        clearTimeout(t);
        p.destroy();
        mal(e);
      });
    });
  }

  static async crear(nombre: string, color: number): Promise<Red> {
    for (let i = 0; ; i++) {
      const c = Array.from({ length: 5 }, () => LETRAS[(Math.random() * LETRAS.length) | 0]).join('');
      try {
        const r = new Red(true);
        r.peer = await Red.abrir(PRE + c);
        r.codigo = c;
        r.yo = r.peer.id;
        r.gente = [{ id: r.yo, nombre: limpio(nombre), color, espera: false }];
        r.peer.on('connection', q => r.entra(q));
        r.peer.on('disconnected', () => {
          if (!r.cerrada) {
            r.peer.reconnect();
          }
        });
        return r;
      } catch (e) {
        if ((e as { type?: string }).type !== 'unavailable-id' || i > 3) {
          throw e;
        }
      }
    }
  }

  static async unirse(codigo: string, nombre: string, color: number): Promise<Red> {
    const r = new Red(false);
    r.peer = await Red.abrir();
    r.codigo = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
    r.yo = r.peer.id;
    const q = r.peer.connect(PRE + r.codigo, { reliable: true, metadata: { nombre: limpio(nombre), color } });
    await new Promise<void>((ok, mal) => {
      const t = setTimeout(() => mal(new Error('La sala no respondió.')), 14000);
      q.once('open', () => {
        clearTimeout(t);
        ok();
      });
      r.peer.once('error', e => {
        clearTimeout(t);
        mal(
          (e as { type?: string }).type === 'peer-unavailable'
            ? new Error('No existe una sala con ese código.')
            : e
        );
      });
    }).catch(e => {
      r.salir();
      throw e;
    });
    const fin = () => {
      if (!r.cerrada) {
        r.salir();
        r.alCerrar('Se cerró la sala.');
      }
    };

    r.con.set(q.peer, q);
    r.visto.set(q.peer, performance.now());
    r.fueras.set(q.peer, fin);
    q.on('data', d => r.llega(d, q.peer));
    q.on('close', fin);
    return r;
  }

  /** Alguien se conecta a la sala que abrimos */
  private entra(q: DataConnection) {
    const fuera = () => {
      if (!this.con.delete(q.peer)) {
        return;
      }

      this.fueras.delete(q.peer);
      this.visto.delete(q.peer);
      this.gente = this.gente.filter(g => g.id !== q.peer);
      q.close();
      this.alSalir(q.peer);
      this.alCambio();
    };

    q.on('open', () => {
      if (this.con.size >= 24) {
        q.close();
        return;
      }

      this.con.set(q.peer, q);
      this.visto.set(q.peer, performance.now());
      this.fueras.set(q.peer, fuera);
      const d = (q.metadata || {}) as { nombre?: string; color?: number };
      const usados = new Set(this.gente.map(g => g.color));
      let c = Number(d.color) | 0;
      if (c < 0 || c > 7 || usados.has(c)) {
        c = [0, 1, 2, 3, 4, 5, 6, 7].find(k => !usados.has(k)) ?? 0;
      }

      let n = limpio(d.nombre);
      if (this.gente.some(g => g.nombre === n)) {
        n = n.slice(0, 10) + ' ' + (this.gente.length + 1);
      }

      this.gente.push({ id: q.peer, nombre: n, color: c, espera: this.gente.length >= 8 });
      this.alCambio();
    });
    q.on('data', d => this.llega(d, q.peer));
    q.on('close', fuera);
    q.on('error', fuera);
  }

  private llega(d: unknown, de: string) {
    if (!d || typeof d !== 'object' || typeof (d as Mensaje).k !== 'string') {
      return;
    }

    const m = d as Mensaje;
    this.visto.set(de, performance.now());
    if (m.k === 'chau') {
      this.fueras.get(de)?.();
    } else if (m.k !== 'late') {
      this.alMensaje(m, de);
    }
  }

  /** Anfitrión: a todos (menos uno). Invitado: al anfitrión. */
  enviar(m: Mensaje, menos = '') {
    for (const [id, q] of this.con) {
      if (id !== menos && q.open) {
        q.send(m);
      }
    }
  }

  a(id: string, m: Mensaje) {
    const q = this.con.get(id);
    if (q?.open) {
      q.send(m);
    }
  }

  salir() {
    this.cerrada = true;
    clearInterval(this.latido);
    removeEventListener('pagehide', this.despedida);
    for (const q of this.con.values()) {
      q.close();
    }

    this.con.clear();
    this.peer?.destroy();
  }
}
