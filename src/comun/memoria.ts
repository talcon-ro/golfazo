/* Lo que el navegador recuerda. Si no da permiso o no hay lugar, el juego sigue igual y no recuerda nada */

/** siempre: entre visitas. sesion: hasta que se cierra la pestaña */
type Cuanto = 'siempre' | 'sesion';
/** Se pide cada vez: con las cookies bloqueadas, hasta nombrarlo da error */
const almacen = (cuanto: Cuanto) => (cuanto === 'siempre' ? localStorage : sessionStorage);

/** Lo que se guardó con esa clave. Nada si no hay o no se puede leer */
export function leerMemoria(clave: string, cuanto: Cuanto = 'siempre'): string | null {
  try {
    return almacen(cuanto).getItem(clave);
  } catch {
    return null;
  }
}

/** Devuelve false si no entró: el navegador tiene un cupo */
export function guardarMemoria(clave: string, valor: string, cuanto: Cuanto = 'siempre'): boolean {
  try {
    almacen(cuanto).setItem(clave, valor);
    return true;
  } catch {
    return false;
  }
}

export function borrarMemoria(clave: string, cuanto: Cuanto = 'siempre') {
  try {
    almacen(cuanto).removeItem(clave);
  } catch {
    /* no estaba */
  }
}

/** Todo lo guardado cuyo nombre empieza así */
export function clavesDeMemoria(comienzo: string): string[] {
  try {
    return Object.keys(localStorage).filter(clave => clave.startsWith(comienzo));
  } catch {
    return [];
  }
}

/** Lo mismo que leerMemoria, para lo que se guardó con JSON. null si no hay o está roto */
export function leerJson(clave: string): unknown {
  try {
    return JSON.parse(leerMemoria(clave) ?? 'null');
  } catch {
    return null;
  }
}
