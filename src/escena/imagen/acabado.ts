import type * as THREE from 'three';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/** El último paso: los colores como los muestra la pantalla. El mapeo de tonos los lava un poco, así que acá se
    recupera la saturación (1 = tal cual) */
export function acabado(saturacion: { value: number }): OutputPass {
  const paso = new OutputPass();
  const material = paso.material as THREE.RawShaderMaterial;
  material.fragmentShader = material.fragmentShader
    .replace(
      '// color space',
      'gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, satura ) );\n// color space'
    )
    .replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform float satura;');
  material.uniforms.satura = saturacion;
  return paso;
}
