/* El último paso antes de mostrar el cuadro: los colores como los entiende la pantalla y los retoques finales */

import * as THREE from 'three';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RETOQUES } from '../../configuracion/graficos';

/** El mapeo de tonos lava un poco los colores: acá se recupera la saturación (1 = tal cual) */
const SATURAR =
  'gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, satura ) );';

/** retoques: x = esquinas, y = contraste, z = calidez, w = sin encandilar */
const RETOCAR = `
  if ( retoques != vec4( 0. ) ) {
    vec3 c = clamp( gl_FragColor.rgb, 0., 1. );
    // se baja el color entero, no cada canal por su lado: así un lila claro sigue siendo lila
    float brillo = max( c.r, max( c.g, c.b ) );
    c *= 1. - max( brillo - .8, 0. ) * retoques.w / max( brillo, .001 );
    c = mix( c, c * c * ( 3. - 2. * c ), retoques.y );
    float luz = dot( c, vec3( .3, .59, .11 ) );
    c += mix( vec3( -.6, -.1, 1. ), vec3( 1., .3, -1. ), smoothstep( .15, .85, luz ) ) * retoques.z;
    vec2 alCentro = vUv * 2. - 1.;
    c *= 1. - retoques.x * smoothstep( .5, 1.9, dot( alCentro, alCentro ) );
    // un grano que no se ve: evita los escalones en los degradés del cielo
    c += ( fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5 ) / 255.;
    gl_FragColor.rgb = c;
  }
`;

export class Acabado extends OutputPass {
  private saturacion = { value: 1.17 };
  private retoques = { value: new THREE.Vector4() };

  constructor() {
    super();
    const material = this.material as THREE.RawShaderMaterial;
    material.fragmentShader = material.fragmentShader
      .replace(
        'uniform sampler2D tDiffuse;',
        'uniform sampler2D tDiffuse; uniform float satura; uniform vec4 retoques;'
      )
      .replace('// color space', `${SATURAR}\n// color space`)
      // al final, con los colores ya como se ven en la pantalla
      .replace(/\}\s*$/, `${RETOCAR}}`);
    material.uniforms.satura = this.saturacion;
    material.uniforms.retoques = this.retoques;
  }

  saturar(cuanto: number) {
    this.saturacion.value = cuanto;
  }

  /** fresco: sin el tono cálido */
  retocar(si: boolean, fresco: boolean) {
    const { esquinas, contraste, calidez, sinEncandilar } = RETOQUES;
    const retoques = this.retoques.value.set(esquinas, contraste, fresco ? 0 : calidez, sinEncandilar);
    retoques.multiplyScalar(si ? 1 : 0);
  }
}
