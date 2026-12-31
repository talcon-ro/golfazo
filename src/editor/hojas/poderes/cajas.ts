/* Ventana "Qué dan las cajas". Es la única lista de poderes del creador y vive en el mapa:
   la abren la sección Poderes, la caja elegida y la prueba */

import { IDS, type IdPoder } from '../../../configuracion/poderes';
import { el } from '../../../interfaz/dom';
import { ICONO } from '../../../interfaz/iconos';
import { cerrarModal, modal, ventana } from '../../../interfaz/ventanas';
import { botonesDePoderes, botonListo } from './botones';
import { conPoderesPropios, queFalta, resumen, type Cajas } from './resumen';

/** alVolver: qué se abre al cerrarla */
export function ventanaCajas(cajas: Cajas, alVolver?: () => void) {
  const { n: nodo, cuerpo } = ventana('Qué dan las cajas', 640, cerrarModal);
  nodo.classList.add('v-prueba');
  const elegidas = cajas.elegidas();
  const lista = new ListaDePoderes(cajas);
  const poderes = botonesDePoderes(id => cambiar(() => lista.ponerOSacar(id)));
  const quien = el(
    `<div class="seg"><button data-s="0">Como las demás</button><button data-s="1">Propios</button></div>`
  );
  const encabezado = el(
    `<div class="fila entre"><h3 class="grupo">${tituloPara(elegidas.length)}</h3></div>`
  );
  const cualquiera = el(
    `<button class="b s" data-v="cualquiera">${ICONO.turnos}<span>Cualquiera</span></button>`
  );
  const explicacion = el('<p class="nota" role="status"></p>');
  const ojo = el('<p class="nota ojo"></p>');
  const aparte = el(
    `<div class="fila aparte"><span></span><button class="b s" data-v="igualar">Que den lo mismo</button></div>`
  );

  const mostrar = () => {
    const actuales = lista.poderes();
    const propias = conPoderesPropios(cajas).length;
    const falta = queFalta(cajas);
    poderes.marcar(actuales);
    for (const boton of quien.querySelectorAll<HTMLElement>('[data-s]')) {
      boton.setAttribute('aria-pressed', String((boton.dataset.s === '1') === lista.sonPropios));
    }

    cualquiera.hidden = lista.sonPropios;
    cualquiera.setAttribute('aria-pressed', String(!actuales.length));
    explicacion.textContent = lista.sonPropios
      ? explicarPropios(actuales, elegidas.length > 1)
      : explicarDelHoyo(actuales, cajas.bots());
    ojo.hidden = !falta;
    ojo.textContent = falta;
    aparte.hidden = !!elegidas.length || !propias;
    aparte.firstElementChild!.textContent =
      propias > 1
        ? `${propias} cajas tienen poderes propios y no siguen esta lista.`
        : 'Una caja tiene poderes propios y no sigue esta lista.';
  };

  const cambiar = (cambio: () => void) => {
    cambio();
    mostrar();
  };

  for (const boton of quien.querySelectorAll<HTMLElement>('[data-s]')) {
    boton.onclick = () => cambiar(() => lista.usarPropios(boton.dataset.s === '1'));
  }

  cualquiera.onclick = () => cambiar(() => lista.poner([]));
  aparte.querySelector('button')!.onclick = () => cambiar(() => lista.igualarTodas());
  encabezado.append(elegidas.length ? quien : cualquiera);
  cuerpo.append(
    encabezado,
    ...(elegidas.length ? [cualquiera] : []),
    explicacion,
    aparte,
    ojo,
    poderes.nodo,
    botonListo()
  );
  mostrar();
  modal(nodo, alVolver);
}

/** La lista que se está cambiando: la de todo el hoyo o la de las cajas elegidas */
class ListaDePoderes {
  private elegidas;
  /** las cajas elegidas no siguen la lista del hoyo */
  sonPropios: boolean;

  constructor(private cajas: Cajas) {
    this.elegidas = cajas.elegidas();
    this.sonPropios = this.elegidas.some(pieza => pieza.po?.length);
  }

  poderes(): IdPoder[] {
    const propios = this.elegidas.find(pieza => pieza.po?.length)?.po;
    return (this.sonPropios ? propios : this.cajas.hoyo().poderes) ?? [];
  }

  /** Vacía: dan cualquiera, o lo mismo que las demás */
  poner(lista: IdPoder[]) {
    const nueva = () => (lista.length ? [...lista] : undefined);
    this.cajas.cambiar(() => {
      if (this.sonPropios) {
        this.elegidas.forEach(caja => ponerOBorrar(caja, 'po', nueva()));
      } else {
        ponerOBorrar(this.cajas.hoyo(), 'poderes', nueva());
      }
    });
  }

  ponerOSacar(id: IdPoder) {
    const actuales = this.poderes();
    this.poner(actuales.includes(id) ? actuales.filter(otro => otro !== id) : [...actuales, id]);
  }

  /** Al pasar a propios empiezan iguales a los del hoyo; al volver, se borran */
  usarPropios(si: boolean) {
    if (si === this.sonPropios) {
      return;
    }

    if (si) {
      const delHoyo = this.cajas.hoyo().poderes ?? [];
      this.sonPropios = true;
      if (delHoyo.length) {
        this.poner(delHoyo);
      }
    } else {
      this.poner([]);
      this.sonPropios = false;
    }
  }

  igualarTodas() {
    this.cajas.cambiar(() => {
      for (const caja of conPoderesPropios(this.cajas)) {
        delete caja.po;
      }
    });
  }
}
function ponerOBorrar<T, K extends keyof T>(objeto: T, clave: K, valor: T[K] | undefined) {
  if (valor === undefined) {
    delete objeto[clave];
  } else {
    objeto[clave] = valor;
  }
}

/* ---------- textos ---------- */
function tituloPara(elegidas: number): string {
  if (!elegidas) {
    return 'Todas las de este hoyo';
  }

  return elegidas > 1 ? `Estas ${elegidas} cajas dan` : 'Esta caja da';
}
const solo = (poderes: IdPoder[]) =>
  poderes.length > 1 ? `solo estos ${poderes.length}` : `solo ${resumen(poderes)}`;
function explicarPropios(poderes: IdPoder[], varias: boolean): string {
  if (!poderes.length) {
    return 'Elegí los poderes. Mientras no haya ninguno, da lo mismo que las demás.';
  }

  return `${varias ? 'Estas cajas dan' : 'Esta caja da'} ${solo(poderes)}, sin importar lo que den las demás.`;
}
function explicarDelHoyo(poderes: IdPoder[], bots: number): string {
  if (poderes.length) {
    return `Las cajas de este hoyo dan ${solo(poderes)}.`;
  }

  return bots
    ? 'Las cajas dan cualquier poder.'
    : `Las cajas dan cualquier poder. Jugando sin rivales, solo los que no necesitan uno; con un bot salen los ${IDS.length}.`;
}
