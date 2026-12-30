/** Shader de vértices para pintar toda la pantalla de una. v: el lugar en la pantalla, de 0 a 1 */
export const PANTALLA_ENTERA =
  'varying vec2 v; void main(){ v = uv; gl_Position = vec4( position.xy, 0., 1. ); }';
