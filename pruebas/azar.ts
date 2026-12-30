/* El azar de las pruebas es siempre el mismo: si algo falla, falla en todas las corridas y se puede buscar.
   Se importa primero en cada prueba. Para probar con otra tirada: AZAR=7 npm test */
import { azar } from '../src/escena/comun/numeros';

Math.random = azar(Number(process.env.AZAR ?? 1));
