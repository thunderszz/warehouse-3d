/* The strip lighting is baked offline into luce.png: here it is read and applied to every material. */
import * as T from 'three';
import { NEON, SALA, CARICO } from './pianta.js';

const NX = 228, NZ = 85, NY = 16;
const vuota = () => { const t = new T.Data3DTexture(new Uint8Array([120, 120, 120, 255]), 1, 1, 1); t.needsUpdate = true; return t; };
export const U = { lA: { value: vuota() }, lB: { value: vuota() }, lP: { value: null }, lN: { value: null }, forza: { value: 1.8 }, base: { value: .47 }, giorno: { value: 0 }, uN: { value: 1 }, uT: { value: 0 } };

async function pixel(url) {
  const r = await fetch(new URL(url, import.meta.url)); if (!r.ok) throw new Error(url); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return g.getImageData(0, 0, b.width, b.height);
}
/* two volumes: light coming from east/top/south and from west/bottom/north. Every point of the hall knows how much light it gets from each side */
export async function caricaLuce() {
  const { data } = await pixel('luce.png'), n = NX * NZ * NY * 4;
  for (const [k, da] of [['lA', 0], ['lB', n]]) { const t = new T.Data3DTexture(new Uint8Array(data.buffer.slice(da, da + n)), NX, NZ, NY); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; U[k].value = t; }
  const p = await pixel('pavimento.png'), c = document.createElement('canvas'); c.width = p.width; c.height = p.height; c.getContext('2d').putImageData(p, 0, 0); const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; U.lP.value = t;
}
/* map of the lights seen from below: the floor reflects it in the right place */
export function mappaNeon() {
  const w = 1024, h = 384, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), k = w / CARICO.x, kz = h / SALA.z; g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
  for (const [x, z, v] of NEON) { const a = (v ? .16 : 1.5) * k, b = (v ? 1.5 : .16) * kz; g.fillRect(x * k - a / 2, z * kz - b / 2, a, b); }
  const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; U.lN.value = t;
}

const V_DICH = 'varying vec3 vPW;', V_POS = `vec4 pW=vec4(transformed,1.);
#ifdef USE_INSTANCING
pW=instanceMatrix*pW;
#endif
vPW=(modelMatrix*pW).xyz;`;
const F_DICH = `varying vec3 vPW; uniform sampler3D lA; uniform sampler3D lB; uniform float forza; uniform float base; uniform float giorno;
vec3 luceV(vec3 p,vec3 n,float off){vec3 q=p+n*off;q=clamp(vec3(q.x/45.6,q.z/17.,q.y/3.2),vec3(.003,.007,.035),vec3(.997,.993,.965));
vec3 a=texture(lA,q).rgb,b=texture(lB,q).rgb;vec3 w=n*n;float e=dot(w,mix(b*b,a*a,step(vec3(0.),n)))*2.2;
e=e*forza+base*(.7+.3*n.y);return max(e,giorno*(.62+.3*n.y+.12*n.z-.06*n.x))*mix(vec3(1.02,.985,.93),vec3(1.,.992,.97),clamp(e*1.6,0.,1.));}`;
/* modo: 'terra' uses the fine floor map and the reflections of the lights */
export function illumina(m, modo = '', extra) {
  const prima = m.onBeforeCompile, off = modo === 'sottile' ? '.03' : '.11';
  m.onBeforeCompile = (s, r) => {
    prima?.call(m, s, r); extra?.(s); Object.assign(s.uniforms, { lA: U.lA, lB: U.lB, forza: U.forza, base: U.base, giorno: U.giorno, lP: U.lP, lN: U.lN });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_DICH).replace('#include <fog_vertex>', '#include <fog_vertex>\n' + V_POS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + F_DICH + (modo === 'terra' ? 'uniform sampler2D lP; uniform sampler2D lN;' : ''))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
{vec3 nW=normalize(inverseTransformDirection(normal,viewMatrix));
${modo === 'terra' ? `float lp=texture2D(lP,vec2(vPW.x/45.6,vPW.z/17.04)).r;vec3 eB=vec3(1.,.98,.945)*max(lp*lp*2.2*forza+base,giorno*.8);
vec3 vW=normalize(vPW-cameraPosition),rW=reflect(vW,vec3(0.,1.,0.));vec2 sN=vPW.xz+rW.xz/max(rW.y,.04)*2.86;float dN=length(sN-vPW.xz);
float nn=texture2D(lN,sN/vec2(45.6,17.),2.2+dN*.16).r*.5+texture2D(lN,sN/vec2(45.6,17.),4.4).r*.9;float fr=.035+.6*pow(1.-max(0.,-vW.y),4.);
totalEmissiveRadiance+=vec3(1.,.99,.96)*nn*fr*(.25+eB.r*.75)*(1.-smoothstep(10.,24.,dN))*uLucido;` : `vec3 eB=luceV(vPW,nW,${off});`}
#if defined(RE_IndirectDiffuse)
irradiance+=eB*PI;
#endif
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
iblIrradiance=vec3(0.);radiance*=clamp(dot(eB,vec3(.22)),.03,1.2);
#endif
}`);
    if (modo === 'terra') { s.uniforms.uLucido = m.userData.lucido; s.fragmentShader = s.fragmentShader.replace('uniform sampler2D lN;', 'uniform sampler2D lN; uniform float uLucido;'); }
  };
  const chiave = m.customProgramCacheKey?.() || ''; m.customProgramCacheKey = () => chiave + 'L' + modo; return m;
}
/* material with the light already in it */
export const mat = (c, rough = .8, metal = 0, o = {}) => { const { modo, ...r } = o; return illumina(new T.MeshStandardMaterial({ color: new T.Color(c), roughness: rough, metalness: metal, envMapIntensity: 1, ...r }), modo); };
