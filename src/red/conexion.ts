/* Se conecta al servidor que presenta a los jugadores entre sí */

import type { Peer, PeerOptions } from 'peerjs';

const DEMORA = 12000;

/** Se anota en el servidor que presenta a los navegadores entre sí. El juego en sí no pasa por ahí.
 * `?broker=host:puerto` en la dirección permite usar un servidor PeerJS propio */
export async function conectar(id?: string): Promise<Peer> {
  const { Peer } = await import('peerjs');
  const propio = new URLSearchParams(location.search).get('broker');
  const [host, port] = (propio || '').split(':');
  const opciones: PeerOptions = propio ? { host, port: +port, path: '/', secure: false } : {};
  const peer = id ? new Peer(id, opciones) : new Peer(opciones);
  return new Promise((ok, mal) => {
    const demora = setTimeout(() => {
      peer.destroy();
      mal(new Error('No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.'));
    }, DEMORA);
    peer.once('open', () => {
      clearTimeout(demora);
      ok(peer);
    });
    peer.once('error', e => {
      clearTimeout(demora);
      peer.destroy();
      mal(e);
    });
  });
}
