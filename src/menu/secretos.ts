/* Los secretos del menú: cuáles hay y cuáles se encontraron */

import { anuncio } from '../interfaz/avisos';
import { el } from '../interfaz/dom';
import { cerrarModal, modal, ventana } from '../interfaz/ventanas';
import { sonar } from '../sonido/sonar';
import type { Mandos } from './tipos';

/** Nombre y pista de cada uno. El orden es el de la lista que ve quien juega */
const SECRETOS = {
  piano: ['Afinación perfecta', 'El nombre se toca como un piano: letra por letra, de izquierda a derecha.'],
  golazo: ['¡Golazo!', 'Hay una letra que, si la molestás mucho, se va.'],
  hoyo19: ['Hoyo 19', 'Los golfistas siempre terminan en el mismo hoyo. Tocá la bandera hasta llegar.'],
  siesta: ['La siesta', 'Las letras también se cansan si nadie las toca por un rato.'],
  globos: ['Diez pinchazos', 'Los globos no están solo para decorar.'],
  ovni: ['Encuentro cercano', 'No estamos solos. Y les gustan las banderas.'],
  piloto: ['Rulo de práctica', 'El piloto de la avioneta acepta pedidos.'],
  serpentina: ['Cosquillas', 'La Serpentina tiene cosquillas. Insistile.'],
  carpinchos: ['Lluvia de carpinchos', 'El público también quiere jugar. Hay que animarlo bastante.'],
  luna: ['Luna de hoyuelos', 'A veces sale una luna muy golpeable.'],
  ochobits: ['Ocho bits', 'Arriba, arriba, abajo, abajo… ¿te suena? Con el dedo también vale.'],
  trasnoche: ['Trasnoche', 'Vení a visitar el menú cuando todos duermen.']
} as const;
/** El nombre corto de cada secreto */
export type IdSecreto = keyof typeof SECRETOS;
const TODOS = Object.keys(SECRETOS) as IdSecreto[];

/** Lleva la cuenta de los secretos encontrados */
export class Secretos {
  constructor(
    private mandos: Mandos,
    private alCompletar: () => void
  ) {
    mandos.pref.secretos = mandos.pref.secretos.filter(s => s in SECRETOS);
  }

  get completos() {
    return this.mandos.pref.secretos.length === TODOS.length;
  }

  /** Se encontró uno. Si ya se conocía, no pasa nada */
  hallar(id: IdSecreto) {
    const { secretos } = this.mandos.pref;
    if (secretos.includes(id)) {
      return;
    }

    secretos.push(id);
    this.mandos.guardar();
    sonar('bloque');
    const cuantos = this.completos
      ? '¡Los encontraste todos! El nombre ahora es de oro'
      : `Secreto ${secretos.length} de ${TODOS.length}`;
    anuncio(SECRETOS[id][0], cuantos, '#ebc162');
    this.actualizarBoton();
    if (this.completos) {
      this.alCompletar();
    }
  }

  /** El botón de la portada que cuenta los encontrados. Sin ninguno no se ve, para no arruinar la sorpresa */
  actualizarBoton() {
    const boton = document.querySelector<HTMLElement>('.portada [data-v=secretos]');
    if (boton) {
      const { length } = this.mandos.pref.secretos;
      boton.hidden = !length;
      boton.textContent = `Secretos ${length}/${TODOS.length}`;
    }
  }

  /** La ventana con todos: los encontrados con su nombre y los demás solo con la pista */
  mostrarLista() {
    const { secretos } = this.mandos.pref;
    const { n: nodo, cuerpo } = ventana('Secretos', 620, cerrarModal);
    const consejo = this.completos
      ? 'El nombre de la portada es de oro.'
      : 'Para los que faltan, va una pista.';
    const renglones = TODOS.map(id => {
      const [nombre, pista] = SECRETOS[id];
      const hallado = secretos.includes(id);
      return `<li class="${hallado ? 'si' : ''}"><b>${hallado ? nombre : '???'}</b><span>${pista}</span></li>`;
    });
    cuerpo.append(
      el(`<p class="lema">Encontraste ${secretos.length} de ${TODOS.length}. ${consejo}</p>`),
      el(`<ol class="secretos">${renglones.join('')}</ol>`)
    );
    modal(nodo);
  }
}
