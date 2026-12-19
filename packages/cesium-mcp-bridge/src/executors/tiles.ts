import type { BridgeExecutor } from '../bridge.js'
import type {
  AddGaussianSplatParams,
  SetFeatureLayerVisibilityParams,
  SetGaussianSplatShaderParams,
  Load3dTilesParams,
  LoadVectorTilesParams,
  LoadCzmlParams,
  LoadImageryServiceParams,
  LoadKmlParams,
  LoadTerrainParams,
  SetEdgeDisplayModeParams,
} from '../types.js'

export const tilesExecutors = {
  listFeatureLayers(params, bridge) {
    return { success: true, data: bridge.layerManager.listFeatureLayers(params.layerId as string) }
  },
  setFeatureLayerVisibility(params, bridge) {
    return { success: true, data: bridge.layerManager.setFeatureLayerVisibility(params as unknown as SetFeatureLayerVisibilityParams) }
  },
  setGaussianSplatShader(params, bridge) {
    return { success: true, data: bridge.layerManager.setGaussianSplatShader(params as unknown as SetGaussianSplatShaderParams) }
  },
  async load3dTiles(params, bridge, context = {}) {
    const info = await bridge.load3dTiles(params as unknown as Load3dTilesParams, context.signal)
    return {
      success: true,
      data: info,
      message: `3D Tiles '${info.name}' loaded`,
    }
  },
  async loadVectorTiles(params, bridge, context = {}) {
    return { success: true, data: await bridge.loadVectorTiles(params as unknown as LoadVectorTilesParams, context.signal) }
  },
  async load3dGaussianSplat(params, bridge, context = {}) {
    const info = await bridge.load3dGaussianSplat(params as unknown as AddGaussianSplatParams, context.signal)
    return {
      success: true,
      data: info,
      message: `3D Gaussian Splat '${info.name}' loaded`,
    }
  },
  async loadTerrain(params, bridge, context = {}) {
    await bridge.loadTerrain(params as unknown as LoadTerrainParams, context.signal)
    return { success: true, message: 'Terrain provider updated' }
  },
  async loadImageryService(params, bridge, context = {}) {
    const info = await bridge.loadImageryService(params as unknown as LoadImageryServiceParams, context.signal)
    return {
      success: true,
      data: info,
      message: `Imagery service '${info.name}' loaded`,
    }
  },
  async loadCzml(params, bridge, context = {}) {
    const info = await bridge.loadCzml(params as unknown as LoadCzmlParams, context.signal)
    return {
      success: true,
      data: info,
      message: `CZML data source '${info.name}' loaded`,
    }
  },
  async loadKml(params, bridge, context = {}) {
    const info = await bridge.loadKml(params as unknown as LoadKmlParams, context.signal)
    return {
      success: true,
      data: info,
      message: `KML data source '${info.name}' loaded`,
    }
  },
  setEdgeDisplayMode(params, bridge) {
    const result = bridge.setEdgeDisplayMode(
      params as unknown as SetEdgeDisplayModeParams,
    )
    return {
      success: true,
      data: result,
      message: `Edge display mode set on ${result.applied} tileset(s)`,
    }
  },
} satisfies Readonly<Record<string, BridgeExecutor>>
