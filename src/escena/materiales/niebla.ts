/* Cambia la niebla y la luz de todos los materiales de three. Alcanza con importar este archivo una vez */
import * as THREE from 'three';

/* La señal: en las canchas con tinta o en la bahía, la luz y la niebla se calculan distinto. Viaja en la niebla, que es
   lo único que three ya le pasa a todos los materiales: fogNear lleva 1000, 2000, 3000 o 4000 de más */
/** dibujito: la luz se aplana en dos tonos */
export const SENAL_DIBUJO = 1000;
/** Bahía Burbuja: las torres terminan en el mar, no en el vacío */
export const SENAL_AERO = 2000;
/** Barrio Rosquilla: es un dibujito, y además tiene suelo. Las torres terminan en el pasto */
export const SENAL_PUEBLO = 3000;
/** Colina Sakura: es un dibujito, con la sombra de los animes */
export const SENAL_ANIME = 4000;

/** Desde dónde empieza la niebla, sin la señal */
export const nieblaSinSenal = (cerca: number) =>
  cerca - (cerca > 900 ? Math.floor((cerca + 100) / 1000) * 1000 : 0);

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
  #define ANIME ( fogNear > 3900. )
  #define PUEBLO ( fogNear > 2900. && fogNear < 3900. )
  #define DIBUJO ( PUEBLO || ANIME || ( fogNear > 900. && fogNear < 1900. ) )
  #define AERO ( fogNear > 1900. && fogNear < 2900. )
  #define NIEBLA_CERCA ( fogNear > 900. ? fogNear - floor( ( fogNear + 100. ) / 1000. ) * 1000. : fogNear )
#endif`;
PARTES.fog_fragment = `#ifdef USE_FOG
  float fogAlto = 1. - smoothstep( -21., -.8, vFogY ); fogAlto = AERO || PUEBLO || ANIME ? 0. : 1. - ( 1. - fogAlto ) * ( 1. - fogAlto * .35 );   // en la bahía, en el barrio y en el valle las torres llegan al suelo
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max( fogAlto, smoothstep( NIEBLA_CERCA, fogFar, vFogDepth ) * ( PUEBLO ? .3 : AERO || ANIME ? .8 : .92 ) ) );
#endif`;

/* ---- dibujito ---- */

PARTES.opaque_fragment =
  `#if defined( USE_FOG ) && defined( STANDARD )
  if ( DIBUJO ) {
    // como en la tele: un color plano, y otro apenas más oscuro del lado de la sombra. De noche se apaga todo por igual
    vec3 luzT = totalDiffuse / max( vec3( .02 ), diffuseColor.rgb ); float luz = dot( luzT, vec3( .3333 ) ), an = fwidth( luz ) * .7 + .006;
    float dia = smoothstep( .02, .3, dot( fogColor, vec3( .3333 ) ) );
    float claro = smoothstep( .6 - an, .6 + an, luz / mix( .45, 1., dia ) );
    vec3 tono = mix( ANIME ? vec3( .70, .72, .86 ) : vec3( .84, .82, .86 ), vec3( 1. ), claro );
    // en los animes, justo donde termina la luz hay una franjita más cálida
    if ( ANIME ) tono *= 1. + vec3( .1, .01, -.05 ) * claro * ( 1. - smoothstep( .68 - an, .68 + an, luz / mix( .45, 1., dia ) ) );
    tono *= mix( vec3( .42, .44, .68 ), vec3( 1. ), dia );
    // y todo el cuadro toma algo del color del aire: dorado a la tarde, gris con lluvia
    if ( ANIME ) tono *= mix( vec3( 1. ), clamp( fogColor * vec3( 1.77, 1.35, 1.17 ), .45, 1.12 ), .45 * dia );
    float bri = dot( reflectedLight.directSpecular, vec3( .3333 ) );
    outgoingLight = diffuseColor.rgb * tono + totalEmissiveRadiance * .25 + vec3( .9 ) * smoothstep( .5, .56, bri ) * step( roughnessFactor, .33 );
  }
#endif
` + PARTES.opaque_fragment;
