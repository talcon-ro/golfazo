/* El sonido de los botones */

import { iniciarAudio } from '../sonido/mesa';
import { sonar } from '../sonido/sonar';

/** Todos los botones suenan. Los de los poderes tienen su propio sonido */
export function sonarBotones() {
  const alTocar = (e: MouseEvent) => {
    const boton = (e.target as HTMLElement).closest('button');
    if (boton) {
      iniciarAudio();
      if (!boton.matches('.ran,[data-id]')) {
        sonar('boton');
      }
    }
  };

  document.addEventListener('click', alTocar, true);
}
