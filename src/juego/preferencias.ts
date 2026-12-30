/* Lo que eligió el jugador y se recuerda entre visitas, y lo que viene en la dirección */

import { guardarMemoria, leerJson } from '../comun/memoria';
import type { Prueba } from '../editor/hojas/poderes/prueba';
import type { Calidad } from '../escena/imagen/imagen';

/** ?sala=CÓDIGO entra a una sala. ?calidad=baja elige los gráficos. ?prueba deja el juego a mano en la consola */
export const direccion = new URLSearchParams(location.search);
/** Para las pruebas automáticas: sin sorteos, y con `gm` en la consola */
export const enPrueba = direccion.has('prueba');

const CLAVE = 'golfazo';
/** Así se llamaba el juego antes: quien ya había jugado conserva lo suyo */
const CLAVE_VIEJA = 'golpe-maestro-3d';

export const preferencias = {
  nombre: '',
  color: 0,
  /** volumen de la interfaz, del mundo y de la música, de 0 a 1 */
  vInt: 0.8,
  vMun: 0.8,
  vMus: 0.4,
  calidad: 'auto' as Calidad,
  /** el sol hace sombra */
  sol: false,
  /** ya tiró alguna vez: no hace falta explicarle cómo */
  visto: false,
  /** para el menú: secretos encontrados, sorpresas que faltan salir y visitas */
  secretos: [] as string[],
  bolsa: [] as string[],
  visitas: 0,
  /** con qué se prueba un mapa del creador */
  prueba: { bots: 0 } as Prueba
};

/** Trae lo guardado, salvo lo que tenga otra forma */
function recuperar() {
  const guardado = (leerJson(CLAVE) ?? leerJson(CLAVE_VIEJA) ?? {}) as Record<string, unknown>;
  for (const [clave, actual] of Object.entries(preferencias)) {
    const valor = guardado[clave];
    if (typeof valor === typeof actual && Array.isArray(valor) === Array.isArray(actual)) {
      Object.assign(preferencias, { [clave]: valor });
    }
  }
}
recuperar();

export const guardarPreferencias = () => guardarMemoria(CLAVE, JSON.stringify(preferencias));
