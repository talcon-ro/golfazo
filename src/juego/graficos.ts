/* Con qué gráficos se ve el juego: el nivel que eligió quien juega, lo que retocó a mano, o lo que decida el automático */

import { ESTILOS, type Estilo } from '../configuracion/estilos';
import { NIVELES, ORDEN, type Detalle, type Graficos, type Nivel } from '../configuracion/niveles';
import { Automatico } from './automatico';
import { juego } from './estado';
import { direccion, guardarPreferencias, preferencias } from './preferencias';

let automatico: Automatico | null = null;

/** Los nombres que tenían antes, en lo guardado y en la dirección */
const DE_ANTES: Record<string, Graficos> = { baja: 'bajo', alta: 'alto', maxima: 'muyAlto' };
/** Lo que se eligió, si es algo que existe. Si no, automático */
function entender(pedido: string | null): Graficos {
  const graficos = DE_ANTES[pedido ?? ''] ?? pedido;
  const existe = graficos === 'personalizado' || ORDEN.includes(graficos as Nivel);
  return existe ? (graficos as Graficos) : 'auto';
}

/** Al abrir el juego. En la dirección, ?calidad=medio manda sobre lo guardado */
export function empezarGraficos() {
  preferencias.graficos = entender(preferencias.graficos);
  juego.escena.imagen.ponerSol(preferencias.sol);
  ponerEstilo(preferencias.estilo in ESTILOS ? preferencias.estilo : 'normal');
  aplicar(direccion.has('calidad') ? entender(direccion.get('calidad')) : preferencias.graficos);
}

/** Cambia el estilo y lo recuerda */
export function ponerEstilo(estilo: Estilo) {
  preferencias.estilo = estilo;
  guardarPreferencias();
  juego.escena.ponerEstilo(ESTILOS[estilo]);
  const { classList } = document.documentElement;
  classList.toggle('menos-cuqui', estilo !== 'normal');
  classList.toggle('nada-cuqui', estilo === 'nadaCuqui');
}

/** Cambia los gráficos y los recuerda */
export function elegirGraficos(graficos: Graficos) {
  preferencias.graficos = graficos;
  guardarPreferencias();
  aplicar(graficos);
}

/** Cambia una sola cosa de lo que se está viendo: los gráficos pasan a ser personalizados */
export function retocarGraficos(cambio: Partial<Detalle>) {
  preferencias.detalle = { ...detalleActual(), ...cambio };
  elegirGraficos('personalizado');
}

/** Lo que se está viendo ahora */
export function detalleActual(): Detalle {
  const { graficos } = preferencias;
  if (graficos === 'personalizado') {
    // lo que falte, porque se guardó con una versión anterior, sale del nivel medio
    return { ...NIVELES.medio, ...preferencias.detalle };
  }

  return NIVELES[graficos === 'auto' ? (automatico?.nivel ?? 'medio') : graficos];
}

function aplicar(graficos: Graficos) {
  const { escena } = juego;
  if (graficos === 'auto') {
    automatico = new Automatico(preferencias.automatico, (nivel, limite) => {
      escena.ponerDetalle(NIVELES[nivel], limite);
      preferencias.automatico = nivel;
      guardarPreferencias();
    });
    return;
  }

  automatico = null;
  escena.ponerDetalle(graficos === 'personalizado' ? detalleActual() : NIVELES[graficos]);
}

/** Lo que tardó cada cuadro, en milisegundos. Solo le importa al automático */
export const medirCuadro = (ms: number) => automatico?.medir(ms);
/** Un momento tranquilo, entre hoyo y hoyo: si sobra equipo, acá se mejora la imagen */
export const probarMejoresGraficos = () => automatico?.mejorar();
