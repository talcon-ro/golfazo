/* Lo que eligió el jugador y se recuerda entre visitas, y lo que viene en la dirección */

import { guardarMemoria, leerJson } from '../comun/memoria';
import type { Estilo } from '../configuracion/estilos';
import { NIVELES, type Detalle, type Graficos } from '../configuracion/niveles';
import type { Prueba } from '../editor/hojas/poderes/prueba';

/** ?sala=CÓDIGO entra a una sala. ?calidad=bajo elige los gráficos. ?prueba deja el juego a mano en la consola */
export const direccion = new URLSearchParams(location.search);
/** Para las pruebas automáticas: sin sorteos, y con `gm` en la consola */
export const enPrueba = direccion.has('prueba');

const CLAVE = 'golfazo';
/** Así se llamaba el juego antes: quien ya había jugado conserva lo suyo */
const CLAVE_VIEJA = 'golpe-maestro-3d';

/** Lo elegido hasta ahora. Los valores de acá son los de la primera visita */
export const preferencias = {
  nombre: '',
  color: 0,
  /** volumen de la interfaz, del mundo y de la música, de 0 a 1 */
  vInt: 0.8,
  vMun: 0.8,
  vMus: 0.4,
  estilo: 'normal' as Estilo,
  graficos: 'auto' as Graficos,
  /** cada cosa, para cuando son personalizados */
  detalle: NIVELES.medio as Detalle,
  /** a qué nivel llegó el automático la última vez */
  automatico: '',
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
  // antes los gráficos se guardaban con otro nombre
  guardado.graficos ??= guardado.calidad;
  for (const [clave, actual] of Object.entries(preferencias)) {
    const valor = guardado[clave];
    if (typeof valor === typeof actual && Array.isArray(valor) === Array.isArray(actual)) {
      Object.assign(preferencias, { [clave]: valor });
    }
  }
}
recuperar();

/** Las guarda en el navegador */
export const guardarPreferencias = () => guardarMemoria(CLAVE, JSON.stringify(preferencias));
