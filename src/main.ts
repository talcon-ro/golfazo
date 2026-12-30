/* Por acá empieza todo. Cada carpeta tiene un tema; el README cuenta qué hay en cada una */

import { abrirJuego } from './juego/abrir';
import { seguirDespuesDelHoyo } from './juego/alTerminarHoyo';
import { abrirCreador } from './juego/creador/abrir';
import { habiaQueAbrirCreador } from './juego/creador/actualizar';
import { empezarBucle } from './juego/cuadro/bucle';
import { entrarEnLinea } from './juego/enLinea/entrar';
import { escucharPunteros } from './juego/entrada/punteros';
import { escucharTeclado } from './juego/entrada/teclado';
import { juego } from './juego/estado';
import { ir } from './juego/ir';
import { inicio } from './juego/pantallas/inicio';
import { abrirParaPruebas } from './juego/paraPruebas';
import { direccion, enPrueba } from './juego/preferencias';
import './estilos.css';
import './aero.css';
import '@fontsource/bungee/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/rubik/latin-900.css';
import '@fontsource/hind/latin-500.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/latin-700.css';

ir.alInicio = inicio;
ir.aLoQueSigue = seguirDespuesDelHoyo;

abrirJuego();
escucharPunteros();
escucharTeclado();
addEventListener('resize', () => juego.escena.imagen.tamano());
if (enPrueba) {
  abrirParaPruebas();
}

/** Las banderas y los "?" se dibujan con la letra del juego: hay que esperarla, pero no para siempre */
async function esperarLaLetra() {
  const demasiado = new Promise(listo => setTimeout(listo, 2500));
  try {
    await Promise.race([document.fonts.load('40px Bungee', '?1'), demasiado]);
  } catch {
    /* sin la letra se juega igual */
  }
}

async function empezar() {
  await esperarLaLetra();
  inicio();
  if (direccion.has('sala')) {
    entrarEnLinea();
  } else if (habiaQueAbrirCreador()) {
    abrirCreador();
  }

  empezarBucle();
}
void empezar();
