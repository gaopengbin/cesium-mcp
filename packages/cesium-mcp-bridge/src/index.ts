export { CesiumBridge } from './bridge'
export type { BridgeExecutor, BridgeExecutionContext, CesiumBridgeOptions } from './bridge'
export { LayerManager } from './commands/layer'
export { getBimPropertyIndexStatus, listBimProperties, listBimPropertyValues, listBimRevisions } from './commands/bim.js'
export { listBimChanges, visualizeBimChanges } from './commands/bim-changes.js'
export type { BimPageParams, BimPropertyType, ListBimPropertyValuesParams, ListBimRevisionsParams, BimChange, ListBimChangesParams, VisualizeBimChangesParams, SetFeatureLayerVisibilityParams, SetGaussianSplatShaderParams } from './types.js'
export { getBimTree, getBimElementParents, snapBimElement } from './commands/bim.js'
export { updateVectorCollection, setTilesetOptions, snapToGeometry, measureSnappedDistance, setClippingPolygons } from './commands/advanced.js'
export type { GetBimTreeParams, SnapBimElementParams, GeographicPosition, UpdateVectorCollectionParams, SetTilesetOptionsParams, SnapToGeometryParams, MeasureSnappedDistanceParams, SetClippingPolygonsParams } from './types.js'
export { queryBimElements, getBimElement, aggregateBimElements, focusBimElements, selectBimElements, filterBimElements, clearBimSelection } from './commands/bim.js'
export type { BimLayerParams, BimElement, BimElementPage, QueryBimElementsParams, GetBimElementParams, AggregateBimElementsParams, BimAggregationResult, BimElementIdsParams, SelectBimElementsParams, FilterBimElementsParams, FocusBimElementsParams } from './types.js'
export type { TileFeatureResult } from './commands/tile-selection.js'
export type { LoadVectorTilesParams } from './types.js'
export type {
  BridgeCommand,
  BridgeResult,
  BridgeEvent,
  BridgeEventType,
  BridgeEventHandler,
  FlyToParams,
  SetViewParams,
  ViewState,
  ZoomToExtentParams,
  LayerInfo,
  LayerStyle,
  ImageryLayerStyle,
  PrimitiveLayerStyle,
  ChoroplethStyle,
  CategoryStyle,
  AddGeoJsonLayerParams,
  AddGeoJsonPrimitiveParams,
  AddHeatmapParams,
  SetBasemapParams,
  Load3dTilesParams,
  AddGaussianSplatParams,
  LoadTerrainParams,
  LoadImageryServiceParams,
  LoadCzmlParams,
  LoadKmlParams,
  PlayTrajectoryParams,
  AddLabelParams,
  AddMarkerParams,
  AddPolylineParams,
  AddPolygonParams,
  AddModelParams,
  UpdateEntityParams,
  RemoveEntityParams,
  ScreenshotResult,
  HighlightParams,
  MeasureParams,
  MeasureResult,
  ClearAllResult,
  GetEntityPropertiesParams,
  EntityPropertiesResult,
  ExportSceneResult,
  UpdateLayerStyleParams,
  // Camera (融合官方)
  LookAtTransformParams,
  StartOrbitParams,
  SetCameraOptionsParams,
  // Entity Types (融合官方)
  MaterialSpec,
  MaterialInput,
  OrientationInput,
  PositionDegrees,
  AddBillboardParams,
  AddBoxParams,
  AddCorridorParams,
  AddCylinderParams,
  AddEllipseParams,
  AddRectangleParams,
  AddWallParams,
  // Animation (融合官方)
  AnimationWaypoint,
  CreateAnimationParams,
  ControlAnimationParams,
  RemoveAnimationParams,
  UpdateAnimationPathParams,
  TrackEntityParams,
  ControlClockParams,
  SetGlobeLightingParams,
  SetSceneOptionsParams,
  SetPostProcessParams,
  SetEdgeDisplayModeParams,
  SetEdgeDisplayModeResult,
  AnimationInfo,
  // Batch & Query
  BatchEntityDef,
  BatchAddEntitiesParams,
  QueryEntitiesParams,
  QueryEntityResult,
  // Viewpoint Bookmarks
  SaveViewpointParams,
  LoadViewpointParams,
} from './types'
export type { ColorInput } from './utils'
