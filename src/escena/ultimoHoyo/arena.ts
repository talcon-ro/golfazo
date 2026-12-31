/* Todo lo que Último Hoyo le agrega a la escena: guardianes, escudos, bochitas y lo que lleva puesto cada personaje */

import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { COLORES } from '../../configuracion/colores/jugadores';
import { GUARDIAN } from '../../configuracion/ultimoHoyo';
import { guardianEnPie } from '../../ultimoHoyo/guardianes';
import { enLaCancha, estaCon } from '../../ultimoHoyo/luchador';
import type { Luchador } from '../../ultimoHoyo/tipos';
import type { UltimoHoyo } from '../../ultimoHoyo/ultimoHoyo';
import { soltar } from '../comun/soltar';
import type { Escena } from '../escena';
import { Bandera3D } from './bandera';
import { Bochitas3D } from './bochitas';
import { Disfraz, type Burbuja } from './disfraz';
import { Escudo3D } from './escudo';
import { Guardian3D } from './guardian';

const CENTRO = { x: 0, y: 0, z: 0 };
const colorDe = ({ jugador }: Luchador) => COLORES[jugador.color][1];

export class ArenaEnEscena {
  private raiz = new THREE.Group();
  private guardianes: Guardian3D[];
  private escudos: Escudo3D[];
  private banderas: Bandera3D[];
  private disfraces: Disfraz[];
  private bochitas: Bochitas3D;

  constructor(
    private escena: Escena,
    private partida: UltimoHoyo
  ) {
    const { luchadores } = partida;
    this.guardianes = luchadores.map(l => new Guardian3D(colorDe(l), l.base.guardian, CENTRO));
    this.escudos = luchadores.map(l => new Escudo3D(colorDe(l)));
    this.banderas = luchadores.map(l => new Bandera3D(colorDe(l), l.base.hoyo));
    escena.campo.ocultarBanderas(); // las del golf son todas iguales: acá cada hoyo tiene dueño
    this.disfraces = luchadores.map(l => {
      const { x, z } = l.base.salida;
      return new Disfraz(l.personaje.id, Math.atan2(z, -x));
    });
    this.bochitas = new Bochitas3D(luchadores.map(colorDe));
    this.raiz.add(
      this.bochitas.raiz,
      ...[...this.guardianes, ...this.escudos, ...this.banderas, ...this.disfraces].map(({ raiz }) => raiz)
    );
    escena.raiz.add(this.raiz);
  }

  guardianDe({ jugador }: Luchador): Guardian3D {
    return this.guardianes[jugador.i];
  }

  /** yo: a quién controla quien mira. lugares: dónde se dibuja cada pelota en este cuadro */
  actualizar(dt: number, yo: Luchador | null, lugares: Map<number, V3>) {
    const { partida, escena } = this;
    const { t } = partida.entorno;
    partida.luchadores.forEach((luchador, i) => {
      const { blanco, recarga } = luchador.guardian;
      this.guardianes[i].actualizar(dt, {
        cayo: !guardianEnPie(luchador),
        blanco: this.dondeEsta(blanco, lugares),
        alerta: !!blanco && !!yo && 'jugador' in blanco && blanco.jugador === yo.jugador.i,
        carga: 1 - Math.min(1, Math.max(0, recarga / GUARDIAN.ENTRE_DISPAROS))
      });
      this.escudos[i].actualizar(partida.entorno.defensas!.escudos[i], t);
      this.banderas[i].actualizar(escena.reloj, escena.cam.lente.position, !luchador.eliminado);
      const { bola } = luchador.jugador;
      this.disfraces[i].actualizar(
        dt,
        {
          p: lugares.get(i)!,
          v: bola.v,
          radio: enLaCancha(luchador) ? bola.r : 0,
          burbuja: burbujaDe(luchador)
        },
        escena.reloj
      );
    });
    this.bochitas.actualizar(partida.bochitas, escena.reloj);
  }

  private dondeEsta(blanco: Luchador['guardian']['blanco'], lugares: Map<number, V3>): V3 | null {
    if (!blanco) {
      return null;
    }

    return 'jugador' in blanco
      ? lugares.get(blanco.jugador)!
      : (this.partida.bochitas.find(({ id }) => id === blanco.bochita)?.p ?? null);
  }

  soltar() {
    soltar(this.raiz);
  }
}

function burbujaDe(luchador: Luchador): Burbuja | null {
  if (estaCon(luchador, 'plantarse')) {
    return 'plantarse';
  }

  if (estaCon(luchador, 'esquive')) {
    return 'esquive';
  }

  return luchador.protegido > 0 ? 'recien' : null;
}
