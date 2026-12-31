/* El creador se descarga recién cuando se abre. Si la página quedó abierta desde antes de una
   actualización, ese archivo ya no existe: se actualiza la página y el creador se abre solo */

import { borrarMemoria, guardarMemoria, leerMemoria } from '../../comun/memoria';

const CLAVE = 'golfazo-abrir';

/** Recarga la página y vuelve directo al creador */
export function actualizarYAbrirCreador() {
  guardarMemoria(CLAVE, 'crear', 'sesion');
  setTimeout(() => location.reload(), 900);
}
/** Se pregunta una sola vez, al abrir la página */
export function habiaQueAbrirCreador(): boolean {
  const pendiente = leerMemoria(CLAVE, 'sesion');
  borrarMemoria(CLAVE, 'sesion');
  return pendiente === 'crear';
}

/** El juego publicado ya no es el que está abierto */
export async function hayOtraVersion(): Promise<boolean> {
  if (import.meta.env.DEV) {
    return false;
  }

  try {
    const respuesta = await fetch(location.pathname, { cache: 'reload' });
    const esteArchivo = import.meta.url.split('/').pop()!;
    return respuesta.ok && !(await respuesta.text()).includes(esteArchivo);
  } catch {
    return false;
  }
}
