/* Sienta a los vecinos en los jardines y las veredas que hay al lado de cada hoyo, donde quede lugar entre la casa, el
   árbol y lo demás. Nunca adentro de la cancha ni entre la cámara y la pelota */
import { adentro } from '../../mundo/geometria';
import { GRADO } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { ADORNOS } from '../adornos/adornos';
import { bordeCerca, type Alrededor } from '../cancha/alrededor';
import type { Obra } from '../cancha/obra';
import type { Sitio } from '../personajes/tipos';

/** Lo que ocupa cada uno sentado, desde su centro */
const RADIO: Record<NonNullable<Sitio['jardin']>, number> = { grande: 1.3, mediano: 0.75, chico: 0.45 };
const INTENTOS = 30;
/** En cuántos jardines hay alguien, y en cuántos hay además una cría. 1 = en todos los que tengan lugar */
const CON_VECINO = 0.85;
const CON_CRIA = 0.4;

/** gente: 0 nadie, 1 lo normal */
export function sentarVecinos(obra: Obra, { estorba }: Alrededor, gente: number) {
  const { azar } = obra;
  for (const { mundo, origen } of obra.lugares) {
    for (const [x, v, ancho, largo, alto, grados] of mundo.datos.torres ?? []) {
      const giro = grados * GRADO;
      const sentar = (jardin: NonNullable<Sitio['jardin']>): boolean => {
        const radio = RADIO[jardin];
        for (let intento = 0; intento < INTENTOS; intento++) {
          const alCostado = (azar() - 0.5) * (ancho - radio * 2);
          const alFondo = (azar() - 0.5) * (largo - radio * 2);
          const lugar = {
            x: x + origen.x + alCostado * Math.cos(giro) + alFondo * Math.sin(giro),
            y: alto + origen.y,
            z: -v + origen.z - alCostado * Math.sin(giro) + alFondo * Math.cos(giro)
          };
          if (hayLugar(obra, lugar, radio) && !estorba(lugar.x, lugar.z)) {
            obra.sitios.push({ ...lugar, isla: 0, lejos: false, jardin });
            return true;
          }
        }

        return false;
      };

      if (azar() < CON_VECINO * gente) {
        const entraUnoGrande = Math.min(ancho, largo) > RADIO.grande * 2 && azar() < 0.35 && sentar('grande');
        if (!entraUnoGrande) {
          sentar('mediano');
        }
      }

      if (azar() < CON_CRIA * gente) {
        sentar('chico');
      }
    }
  }
}

function hayLugar({ lugares, adornos, sitios }: Obra, { x, z }: V3, radio: number): boolean {
  const lejosDeLosHoyos = lugares.every(({ mundo, origen }) => {
    const [u, v] = [x - origen.x, z - origen.z];
    return (
      !bordeCerca(mundo.contornos, u, v, radio + 0.3) &&
      !mundo.contornos.some(contorno => adentro(contorno, u, v))
    );
  });
  return (
    lejosDeLosHoyos &&
    sitios.every(s => Math.hypot(s.x - x, s.z - z) > radio + RADIO[s.jardin ?? 'mediano'] + 0.1) &&
    adornos.every(puesto => {
      const { plano, radio: delAdorno } = ADORNOS[puesto.id];
      return plano || Math.hypot(puesto.x - x, puesto.z - z) > delAdorno * puesto.escala[0] * 0.85 + radio;
    })
  );
}
