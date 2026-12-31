/* La presentación de un hoyo del anime: el título del episodio (src/estilos/hud/episodio.css) */

import { anunciar } from './avisos';

/** El cartel con el que empieza cada episodio */
export function tituloDeEpisodio(numero: string, titulo: string, detalle: string) {
  const nodo = document.createElement('div');
  nodo.className = 'episodio';
  const arriba = document.createElement('b');
  const abajo = document.createElement('small');
  arriba.textContent = numero;
  abajo.textContent = detalle;
  nodo.append(arriba, titulo, abajo);
  anunciar(nodo);
}
