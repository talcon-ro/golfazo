/* El suelo del barrio: una cuadrícula de calles con veredas, entradas de auto y pasto. Son colores planos con línea fina */
import * as THREE from 'three';
import { RUIDO } from '../materiales/ruido';
import { enShader, TRAZOS } from '../materiales/trazos';
import { ASFALTO, LINEA, PASTO, VEREDA } from './colores';

/** Las medidas del barrio. Las calles son la línea del medio de cada una */
export const CUADRA = {
  /** de una calle a la otra, a lo ancho y a lo largo */
  ancho: 40,
  largo: 64,
  /** del medio de la calle al cordón, y a donde termina la vereda */
  cordon: 2.7,
  vereda: 4,
  /** cuántos terrenos hay de cada lado, y el frente de cada uno */
  terrenos: 4,
  frente: 14,
  /** del medio del terreno al medio de la entrada del auto, y hasta dónde llega desde la calle */
  entrada: 3.3,
  fondoEntrada: 8.6
};

const { ancho, largo, cordon, vereda, terrenos, frente, entrada, fondoEntrada } = CUADRA;
const n = (x: number) => x.toFixed(3);

const PINTURA = `
  float raya( float d, float grosor ){ float w = fwidth( d ); return ( 1. - smoothstep( grosor, grosor + w * 1.2, abs( d ) ) ) * ( 1. - smoothstep( .15, .9, w ) * .7 ); }
  vec3 suelo( vec2 p ){
    vec2 c = vec2( ${n(ancho)}, ${n(largo)} ), alMedio = abs( mod( p + c * .5, c ) - c * .5 );
    float d = min( alMedio.x, alMedio.y ), aLoLargo = alMedio.x < alMedio.y ? p.y : p.x, esquina = max( alMedio.x, alMedio.y );
    vec3 linea = ${enShader(LINEA)};
    if ( d < ${n(cordon)} ) {   // la calle
      vec3 calle = ${enShader(ASFALTO)}; float guion = step( abs( fract( aLoLargo / 5. ) - .5 ), .22 ) * step( 6., esquina );
      calle = mix( calle, ${enShader('#d9b64a')}, ( 1. - smoothstep( .1, .1 + fwidth( d ), d ) ) * guion );
      return mix( calle, linea, raya( d - ${n(cordon)}, .035 ) );
    }
    // cada terreno tiene su verde, y su entrada para el auto
    float z = mod( p.y, c.y ) - ${n(vereda)}, cual = clamp( floor( z / ${n(frente)} ), 0., ${n(terrenos - 1)} );
    float lado = sign( mod( p.x + c.x * .5, c.x ) - c.x * .5 ), suerte = h2( vec2( floor( ( p.x + c.x * .5 ) / c.x ) * 2. + lado, cual + floor( p.y / c.y ) * 9. ) );
    float aLaEntrada = abs( z - ( cual + .5 ) * ${n(frente)} - lado * ${n(-entrada)} ) - 1.35;
    if ( d < ${n(vereda)} ) {
      float junta = abs( fract( aLoLargo / 2.2 ) - .5 ) * 2.2;
      return mix( ${enShader(VEREDA)}, linea, max( max( raya( d - ${n(cordon)}, .035 ), raya( d - ${n(vereda)}, .03 ) ), raya( junta, .02 ) * .8 ) );
    }
    vec3 pasto = ${enShader(PASTO)}; if ( suerte > .8 ) pasto = ${enShader('#8fc95a')}; else if ( suerte > .5 ) pasto = ${enShader('#45b87c')};
    float medianera = ${n(ancho / 2)} - alMedio.x; pasto = mix( pasto, pasto * .55, matas( p, 1.7 ) );
    if ( alMedio.x < ${n(fondoEntrada)} && alMedio.y > ${n(vereda)} ) {
      pasto = mix( ${enShader('#c4c2ca')}, pasto, step( 0., aLaEntrada ) );
      pasto = mix( pasto, linea, raya( aLaEntrada, .03 ) );
    }
    // más allá de donde hay casas de verdad, van pintadas en el suelo: un techo visto desde arriba y dos árboles
    vec2 terreno = vec2( ( floor( p.x / c.x + .5 ) ) * c.x + lado * 12., floor( p.y / c.y ) * c.y + ${n(vereda)} + ( cual + .5 ) * ${n(frente)} ), q = p - terreno;
    if ( length( terreno ) > uHasta && alMedio.y > ${n(vereda)} ) {
      float copa = min( length( q - vec2( lado * 5.5, 4. ) ), length( q - vec2( lado * 5., - 3.5 - suerte ) ) ) - 1.6 - suerte * .5, techo = max( abs( q.x ) - 2.9, abs( q.y ) - 4.6 );
      pasto = mix( pasto, ${enShader('#5f9a48')}, step( copa, 0. ) ); pasto = mix( pasto, linea, raya( copa, .04 ) );
      vec3 tejas = suerte > .66 ? ${enShader('#8a5630')} : suerte > .33 ? ${enShader('#a5543f')} : ${enShader('#6a5a86')};
      pasto = mix( pasto, tejas * ( q.x > 0. ? .82 : 1. ), step( techo, 0. ) ); pasto = mix( pasto, linea, max( raya( techo, .04 ), raya( q.x, .03 ) * step( techo, 0. ) ) );
    }
    return mix( pasto, linea, raya( d - ${n(vereda)}, .03 ) );
  }`;

/** Un disco de pasto y calles, tan grande que se pierde en el horizonte. hasta: hasta dónde hay casas de verdad */
export function sueloDelBarrio(hasta: number): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({ roughness: 1 });
  material.onBeforeCompile = shader => {
    shader.uniforms.uHasta = { value: hasta };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSuelo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuelo = position.xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vSuelo; uniform float uHasta; ${RUIDO} ${TRAZOS} ${PINTURA}`
      )
      .replace('#include <color_fragment>', 'diffuseColor.rgb = suelo( vSuelo );');
  };
  material.customProgramCacheKey = () => 'suelo del barrio';
  return new THREE.Mesh(new THREE.CircleGeometry(300, 64).rotateX(-Math.PI / 2), material);
}
