// Shaders propios (GLSL): cáusticas sobre el fondo y superficie del agua con olas
import { DoubleSide, ShaderMaterial } from 'three'

// Uniforms compartidos: el tiempo y la "claridad" del agua (0 = turbia, 1 = limpia, según el estado del ecosistema)
export const waterUniforms = { uTime: { value: 0 }, uClarity: { value: 1 } }

// Cáusticas: patrón de luz que forma el agua al refractar el sol (basado en el clásico de David Hoskins)
const CAUSTIC = /* glsl */ `
float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * 6.28318530718, 6.28318530718) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}
`

// Inyecta las cáusticas en un MeshStandardMaterial (conserva texturas, luces y niebla de Three.js)
export function patchCaustics(material, strength = 0.6) {
  if (material.userData.caustics) return
  material.userData.caustics = true
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime
    shader.uniforms.uClarity = waterUniforms.uClarity
    shader.uniforms.uStrength = { value: strength }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform float uClarity;\nuniform float uStrength;\nvarying vec3 vWPos;\n${CAUSTIC}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float cs = caustic(vWPos.xz * 0.12, uTime * 0.6) * uClarity * uStrength;
  diffuseColor.rgb += cs * vec3(0.55, 0.85, 1.0);`)
  }
  material.customProgramCacheKey = () => 'caustics' + strength
  material.needsUpdate = true
}

// Superficie del agua vista desde abajo: olas en el vértice, color y brillo en el fragmento
export function createSurfaceMaterial() {
  return new ShaderMaterial({
    uniforms: { uTime: waterUniforms.uTime, uClarity: waterUniforms.uClarity },
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec3 p = position;
        p.z += sin(p.x * 0.35 + uTime * 0.9) * 0.25 + cos(p.y * 0.3 + uTime * 0.7) * 0.25;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uClarity;
      varying vec3 vWorld;
      void main() {
        float d = length(vWorld.xz - cameraPosition.xz);
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float h = (sin(vWorld.x * 0.35 + uTime * 0.9) + cos(vWorld.z * 0.3 + uTime * 0.7)) * 0.25
                + sin((vWorld.x + vWorld.z) * 0.8 + uTime * 1.7) * 0.25;
        float k = smoothstep(-0.5, 0.8, h);
        vec3 clear = mix(vec3(0.10, 0.45, 0.65), vec3(0.55, 0.85, 0.95), k);
        vec3 murky = mix(vec3(0.25, 0.30, 0.18), vec3(0.45, 0.48, 0.30), k);
        vec3 col = mix(murky, clear, uClarity);
        float fres = pow(1.0 - abs(viewDir.y), 2.0);
        col += fres * 0.25;
        float alpha = (0.55 + fres * 0.35) * (1.0 - smoothstep(30.0, 90.0, d));
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}
