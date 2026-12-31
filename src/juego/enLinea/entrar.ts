/* La pantalla para crear una sala o entrar con un código */

import { el } from '../../interfaz/dom';
import { pantalla, ventana } from '../../interfaz/ventanas';
import { Sala } from '../../red/sala';
import { juego } from '../estado';
import { ir } from '../ir';
import { direccion, guardarPreferencias, preferencias } from '../preferencias';
import { atenderSala } from './atenderSala';
import { salaDeEspera } from './salaDeEspera';

const LARGO_DEL_CODIGO = 5;

/** La pantalla para crear una sala o entrar con un código. Con un enlace (?sala=) el código ya viene puesto */
export function entrarEnLinea() {
  const nodo = el(`<section class="vent" style="--an:520px">
    <header><h2>En línea</h2></header>
    <div class="cuerpo">
      <p class="nota">Se conectan los navegadores directamente entre sí. Quien crea la sala tiene que dejar el juego abierto.</p>
      <label class="op">Tu nombre<input class="codin" style="letter-spacing:0;text-transform:none;font-size:1.1rem;height:48px" maxlength="12" autocomplete="off"></label>
      <button class="b p g" data-c>Crear una sala</button>
      <div class="fila">
        <input class="codin cre" style="width:auto;min-width:0" maxlength="${LARGO_DEL_CODIGO}" placeholder="CÓDIGO" aria-label="Código de la sala" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <button class="b g" data-u>Unirse</button>
      </div>
      <p class="err" role="alert"></p>
      <div><button class="b s" data-v>Volver</button></div>
    </div>
  </section>`);
  const [nombre, codigo] = nodo.querySelectorAll('input');
  const boton = (cual: string) => nodo.querySelector<HTMLElement>(`[data-${cual}]`)!;
  const error = nodo.querySelector('.err')!;
  const habilitar = (si: boolean) => nodo.querySelectorAll('button').forEach(b => (b.disabled = !si));
  nombre.value = preferencias.nombre;
  codigo.value = (direccion.get('sala') || '').toUpperCase();

  const intentar = async (abrir: () => Promise<Sala>) => {
    preferencias.nombre = nombre.value.trim();
    guardarPreferencias();
    error.textContent = '';
    habilitar(false);
    try {
      entrarA(await abrir());
    } catch (e) {
      error.textContent = porQueNo(e);
      habilitar(true);
    }
  };

  const crear = () => intentar(() => Sala.crear(nombre.value || 'Anfitrión', preferencias.color));
  const unirse = () => {
    if (codigo.value.trim().length < LARGO_DEL_CODIGO) {
      error.textContent = `El código tiene ${LARGO_DEL_CODIGO} letras o números.`;
      return;
    }

    void intentar(() => Sala.unirse(codigo.value, nombre.value || 'Invitado', preferencias.color));
  };

  boton('c').onclick = crear;
  boton('u').onclick = unirse;
  boton('v').onclick = ir.alInicio;
  codigo.onkeydown = e => {
    if (e.key === 'Enter') {
      unirse();
    }
  };

  pantalla(nodo, true);
  if (codigo.value) {
    (nombre.value ? boton('u') : nombre).focus();
  }
}

function entrarA(sala: Sala) {
  juego.sala = sala;
  juego.jugandoEnSala = false;
  atenderSala(sala);
  if (sala.anfitrion) {
    salaDeEspera();
    return;
  }

  const { n: nodo, cuerpo } = ventana('Conectado', 460);
  cuerpo.append(el('<p>Esperando los datos de la sala…</p>'));
  pantalla(nodo, true);
}
function porQueNo(error: unknown): string {
  const { type, message } = error as { type?: string; message?: string };
  if (type === 'network' || type === 'server-error') {
    return 'No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.';
  }

  return message || 'No se pudo conectar.';
}
