/* Mientras se prueba un mapa: poderes a la mano, sin buscar cajas. No cambia el mapa */

import { MAX_PODERES, type IdPoder } from '../../../configuracion/poderes';
import { el } from '../../../interfaz/dom';
import { cerrarModal, modal, ventana } from '../../../interfaz/ventanas';
import { nota } from '../campos';
import { botonesDePoderes, botonListo } from './botones';

/** tocar da o saca ese poder; si devuelve false hay que cerrar */
export function ventanaMano(mano: () => IdPoder[], sinRivales: boolean, tocar: (id: IdPoder) => boolean) {
  const { n: nodo, cuerpo } = ventana('Darme poderes', 640, cerrarModal);
  nodo.classList.add('v-prueba');
  const poderes = botonesDePoderes(id => {
    if (tocar(id)) {
      poderes.marcar(mano());
    } else {
      cerrarModal();
    }
  });
  cuerpo.append(
    nota(
      `Tocá los que quieras probar: los tenés al instante, hasta ${MAX_PODERES} a la vez. No cambia lo que dan las cajas.`
    )
  );
  if (sinRivales) {
    cuerpo.append(
      el(
        '<p class="nota ojo">Estás sin rivales. Si elegís un poder que necesita uno, se suma un bot y el hoyo empieza de nuevo.</p>'
      )
    );
  }

  cuerpo.append(poderes.nodo, botonListo());
  poderes.marcar(mano());
  modal(nodo);
}
