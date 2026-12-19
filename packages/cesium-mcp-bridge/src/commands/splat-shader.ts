import * as Cesium from 'cesium'
import type { SetGaussianSplatShaderParams } from '../types.js'

// Only fixed shader programs are executable. All user parameters are uniforms.
export function createSplatShader(tileset: Cesium.Cesium3DTileset, params: SetGaussianSplatShaderParams) {
  const { mode, interval = 10, strength = 1 } = params
  if (mode === 'original') return undefined
  if (!['height', 'tint', 'classification'].includes(mode)) throw new Error('Unknown splat shader mode')
  if (!Number.isFinite(interval) || interval < 0.01 || interval > 100000 || !Number.isFinite(strength) || strength < 0 || strength > 1) throw new Error('Invalid shader interval or strength')
  const color = Cesium.Color.fromCssColorString(params.color ?? '#00bbff')
  if (!color) throw new Error('Invalid splat tint')
  const height = mode === 'height' ? Cesium.Cartographic.fromCartesian(tileset.boundingSphere.center)?.height : 0
  if (!Number.isFinite(height)) throw new Error('Place the splat at geographic coordinates first')
  const sources = {
    tint: 'vec3 target = u_tint;',
    height: `
      vec3 local = (czm_inverseModelView * vec4(fsInput.attributes.positionEC, 1.0)).xyz;
      float t = (local.z + u_referenceHeight) / u_interval;
      vec3 target = 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));`,
    classification: `
      float code = float(fsInput.attributes.featureId_0);
      vec3 target = code == 0.0 ? material.diffuse : 0.5 + 0.5 * cos(code * 2.4 + vec3(0.0, 2.0, 4.0));`,
  }
  return new Cesium.CustomShader({
    uniforms: {
      u_strength: { type: Cesium.UniformType.FLOAT, value: strength },
      u_referenceHeight: { type: Cesium.UniformType.FLOAT, value: height },
      u_interval: { type: Cesium.UniformType.FLOAT, value: interval },
      u_tint: { type: Cesium.UniformType.VEC3, value: new Cesium.Cartesian3(color.red, color.green, color.blue) },
    },
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        ${sources[mode]}
        material.diffuse = mix(material.diffuse, target, u_strength);
      }`,
  })
}

export function releaseSplatShader(refs: { tileset?: Cesium.Cesium3DTileset; shader?: Cesium.CustomShader; originalShader?: Cesium.CustomShader }) {
  if (!refs.shader) return
  if (refs.tileset?.customShader === refs.shader) refs.tileset.customShader = refs.originalShader
  refs.shader.destroy()
  refs.shader = undefined
  refs.originalShader = undefined
}
