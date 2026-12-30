/* Cambia la niebla y la luz de todos los materiales de three. Alcanza con importar este archivo una vez */
import * as THREE from 'three';

/* La señal: en las canchas con tinta o en la bahía, la luz y la niebla se calculan distinto. Viaja en la niebla, que es
   lo único que three ya le pasa a todos los materiales: fogNear lleva 1000 o 2000 de más */
/** dibujito: la luz se aplana en tres tonos */
export const SENAL_DIBUJO = 1000;
/** Bahía Burbuja: las torres terminan en el mar, no en el vacío */
export const SENAL_AERO = 2000;

/** Las partes con las que three arma los shaders de sus materiales */
const PARTES = THREE.ShaderChunk as unknown as Record<string, string>;

/* ---- niebla: además de la distancia, cuenta la altura. Las torres nacen del vacío y se desvanecen hacia abajo ---- */

PARTES.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth; varying float vFogY;
#endif`;
PARTES.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z; vFogY = dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) + cameraPosition.y;
#endif`;
PARTES.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float vFogDepth; varying float vFogY;
  #define DIBUJO ( fogNear > 900. && fogNear < 1900. )
  #define AERO ( fogNear > 1900. )
#endif`;
PARTES.fog_fragment = `#ifdef USE_FOG
  float fogAlto = 1. - smoothstep( -21., -.8, vFogY ); fogAlto = AERO ? 0. : 1. - ( 1. - fogAlto ) * ( 1. - fogAlto * .35 );   // en la bahía las torres terminan en el mar, no en el vacío
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max( fogAlto, smoothstep( DIBUJO ? fogNear - 1000. : AERO ? fogNear - 2000. : fogNear, fogFar, vFogDepth ) * ( AERO ? .8 : .92 ) ) );
#endif`;

/* ---- dibujito ---- */

PARTES.opaque_fragment =
  `#if defined( USE_FOG ) && defined( STANDARD )
  if ( DIBUJO ) {
    vec3 luzT = totalDiffuse / max( vec3( .02 ), diffuseColor.rgb ); float luz = dot( luzT, vec3( .3333 ) ), an = fwidth( luz ) * .7 + .006;
    vec3 tono = mix( mix( vec3( .68, .65, .8 ), vec3( .85, .83, .91 ), smoothstep( .4 - an, .4 + an, luz ) ), vec3( 1. ), smoothstep( .72 - an, .72 + an, luz ) );
    float bri = dot( reflectedLight.directSpecular, vec3( .3333 ) );
    outgoingLight = diffuseColor.rgb * tono + totalEmissiveRadiance * .25 + vec3( .9 ) * smoothstep( .5, .56, bri ) * step( roughnessFactor, .33 );
  }
#endif
` + PARTES.opaque_fragment;
