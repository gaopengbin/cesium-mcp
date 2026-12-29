import * as Cesium from 'cesium';

/**
 * 颜色输入格式：CSS 字符串或 RGBA 对象 (0-1 范围)
 */
type ColorInput = string | {
    red: number;
    green: number;
    blue: number;
    alpha?: number;
};

interface BridgeCommand {
    action: string;
    params: Record<string, unknown>;
}
interface BridgeResult {
    success: boolean;
    data?: unknown;
    error?: string;
    message?: string;
}
interface FlyToParams {
    longitude: number;
    latitude: number;
    height?: number;
    heading?: number;
    pitch?: number;
    roll?: number;
    duration?: number;
}
interface SetViewParams {
    longitude: number;
    latitude: number;
    height?: number;
    heading?: number;
    pitch?: number;
    roll?: number;
}
interface ViewState {
    longitude: number;
    latitude: number;
    height: number;
    heading: number;
    pitch: number;
    roll: number;
}
interface ZoomToExtentParams {
    bbox: [number, number, number, number];
    duration?: number;
}
interface LayerInfo {
    id: string;
    name: string;
    type: string;
    visible: boolean;
    color: string;
    dataRefId?: string;
}
interface ChoroplethStyle {
    field: string;
    breaks: number[];
    colors: string[];
}
interface CategoryStyle {
    field: string;
    colors?: string[];
}
interface LayerStyle {
    color?: string;
    opacity?: number;
    pointSize?: number;
    strokeWidth?: number;
    /** Thematic styles are mutually exclusive: randomColor, gradient, choropleth, category. */
    /** 每个面/实体随机颜色 */
    randomColor?: boolean;
    /** 按索引渐变填充，指定色系起止色如 ['#FF0000', '#0000FF'] */
    gradient?: [string, string];
    choropleth?: ChoroplethStyle;
    category?: CategoryStyle;
}
interface ImageryLayerStyle {
    /** Alpha in range 0-1. Visibility is controlled by setLayerVisibility. */
    alpha?: number;
    brightness?: number;
    contrast?: number;
    hue?: number;
    saturation?: number;
    gamma?: number;
}
interface PrimitiveLayerStyle {
    color?: string;
    /** Updates the current fill alpha even when color is omitted. */
    opacity?: number;
    outlineColor?: string;
    outlineWidth?: number;
    pointSize?: number;
    lineWidth?: number;
}
interface AddGeoJsonLayerParams {
    id?: string;
    name?: string;
    data?: Record<string, unknown>;
    url?: string;
    style?: LayerStyle;
    dataRefId?: string;
    /** Disable automatic framing when a workflow controls the camera separately. */
    flyTo?: boolean;
    labelField?: string;
    labelStyle?: {
        font?: string;
        fillColor?: string;
        outlineColor?: string;
        outlineWidth?: number;
        pixelOffset?: [number, number];
        scale?: number;
    };
}
interface AddGeoJsonPrimitiveParams {
    featureLayerName?: string;
    id?: string;
    name?: string;
    data?: any;
    url?: string;
    allowPicking?: boolean;
    blendOption?: 'opaque' | 'translucent';
    pickMetadata?: Record<string, unknown>;
    flyTo?: boolean;
    show?: boolean;
}
interface AddHeatmapParams {
    id?: string;
    name?: string;
    data: Record<string, unknown>;
    radius?: number;
    gradient?: Record<number, string>;
    blur?: number;
    maxOpacity?: number;
    minOpacity?: number;
    resolution?: number;
}
interface SetBasemapParams {
    basemap: 'dark' | 'satellite' | 'standard' | 'osm' | 'arcgis' | 'light' | 'tianditu_vec' | 'tianditu_img' | 'amap' | 'amap_satellite' | string;
    /** Token for providers that require authentication (e.g. tianditu) */
    token?: string;
    /** Custom URL template with {x},{y},{z} placeholders. When provided, basemap type is ignored. */
    url?: string;
}
interface Load3dTilesParams {
    voxel?: boolean;
    vectorGeoJson?: boolean;
    id?: string;
    name?: string;
    url?: string;
    ionAssetId?: number;
    maximumScreenSpaceError?: number;
    heightOffset?: number;
    flyTo?: boolean;
    clampToGround?: boolean;
    clampTarget?: 'none' | 'terrain' | '3d-tiles' | 'ground';
    tileStyle?: UpdateLayerStyleParams['tileStyle'];
}
interface BimLayerParams {
    layerId: string;
}
interface BimElement {
    id: string;
    label?: string;
    properties?: Record<string, {
        value: unknown;
        displayValue?: string;
        units?: string | null;
    }>;
    location?: {
        center: {
            longitude: number;
            latitude: number;
            height?: number;
        };
        radius?: number;
    };
}
interface BimPageParams extends BimLayerParams {
    top?: number;
    continuationToken?: string;
}
type BimPropertyType = 'number' | 'string' | 'boolean';
interface ListBimPropertyValuesParams extends BimPageParams {
    propertyKey: string;
    type: BimPropertyType;
}
interface ListBimRevisionsParams extends BimLayerParams {
    page?: number;
    limit?: number;
}
type BimChange = 'Inserted' | 'Updated' | 'Deleted';
interface ListBimChangesParams {
    reportAssetId: number;
    page?: number;
    filter?: BimChange;
}
interface VisualizeBimChangesParams {
    reportAssetId: number;
    previousLayerId: string;
    latestLayerId: string;
    insertedColor?: string;
    updatedColor?: string;
    deletedColor?: string;
    isolate?: boolean;
    maxElements?: number;
}
interface QueryBimElementsParams extends BimLayerParams {
    includeProperties?: string[];
    filter?: Record<string, unknown> | string;
    top?: number;
    continuationToken?: string;
}
interface BimElementPage {
    layerId: string;
    items: BimElement[];
    total: number | null;
    continuationToken?: string;
}
interface GetBimElementParams extends BimLayerParams {
    elementId: string;
}
interface GetBimTreeParams extends BimLayerParams {
    nodeKey?: string;
}
interface AggregateBimElementsParams extends BimLayerParams {
    propertyKeys: string[];
    filter?: QueryBimElementsParams['filter'];
}
interface BimAggregationResult {
    layerId: string;
    total: number;
    aggregations: {
        propertyKey: string;
        count: number;
        min: number | null;
        max: number | null;
        avg: number | null;
        sum: number;
    }[];
    scope: 'all-matching-elements';
    units: string;
}
interface BimElementIdsParams extends BimLayerParams {
    elementIds: string[];
}
interface SelectBimElementsParams extends BimElementIdsParams {
    isolate?: boolean;
    color?: string;
}
interface FilterBimElementsParams extends BimLayerParams {
    filter: QueryBimElementsParams['filter'];
    maxElements?: number;
    color?: string;
}
interface FocusBimElementsParams extends BimElementIdsParams {
    duration?: number;
}
type GeographicPosition = [number, number, number?];
interface UpdateVectorCollectionParams {
    layerId: string;
    collection: 'points' | 'polylines' | 'polygons';
    primitiveOffset?: number;
    primitiveCount?: number;
    positions?: GeographicPosition[];
    blendOption?: 'opaque' | 'translucent';
}
interface SetTilesetOptionsParams {
    layerId: string;
    cacheBytes?: number;
    maximumCacheOverflowBytes?: number;
    maximumScreenSpaceError?: number;
    vectorBlendOption?: 'opaque' | 'translucent';
    pointCloudBackFaceCulling?: boolean;
    dynamicEnvironmentMapEnabled?: boolean;
}
interface SnapToGeometryParams {
    x: number;
    y: number;
    width?: number;
}
interface MeasureSnappedDistanceParams {
    points: [[number, number], [number, number]];
    width?: number;
}
interface SetClippingPolygonsParams {
    layerId?: string;
    polygons?: {
        positions: GeographicPosition[];
        holes?: GeographicPosition[][];
    }[];
    inverse?: boolean;
    enabled?: boolean;
    clear?: boolean;
}
interface SnapBimElementParams extends GetBimElementParams {
    position: GeographicPosition;
    snapAperture?: number;
}
interface LoadVectorTilesParams extends Load3dTilesParams {
    source: 'tileset' | 'mvt';
    minZoom?: number;
    maxZoom?: number;
    extent?: [number, number, number, number];
    featureIdProperty?: string;
}
interface SetFeatureLayerVisibilityParams {
    layerId: string;
    name?: string;
    index?: number;
    visible: boolean;
}
interface SetGaussianSplatShaderParams {
    layerId: string;
    mode: 'original' | 'height' | 'tint' | 'classification';
    color?: string;
    strength?: number;
    interval?: number;
}
interface AddGaussianSplatParams {
    id?: string;
    name?: string;
    url?: string;
    ionAssetId?: number;
    position?: GeographicPosition;
    flyTo?: boolean;
    maximumScreenSpaceError?: number;
    show?: boolean;
}
interface LoadTerrainParams {
    provider: 'cesiumion' | 'arcgis' | 'flat';
    url?: string;
    cesiumIonAssetId?: number;
}
interface LoadImageryServiceParams {
    id?: string;
    name?: string;
    url?: string;
    ionAssetId?: number;
    serviceType?: 'wms' | 'wmts' | 'xyz' | 'arcgis_mapserver' | 'ion';
    layerName?: string;
    opacity?: number;
}
interface LoadCzmlParams {
    id?: string;
    name?: string;
    data?: unknown[];
    url?: string;
    sourceUri?: string;
    clampToGround?: boolean;
    flyTo?: boolean;
}
interface LoadKmlParams {
    id?: string;
    name?: string;
    url?: string;
    data?: string;
    sourceUri?: string;
    clampToGround?: boolean;
    flyTo?: boolean;
}
interface PlayTrajectoryParams {
    id?: string;
    name?: string;
    coordinates: number[][];
    durationSeconds?: number;
    trailSeconds?: number;
    label?: string;
}
interface AddLabelParams {
    dataRefId?: string;
    data?: Record<string, unknown>;
    field: string;
    style?: {
        font?: string;
        fillColor?: string;
        outlineColor?: string;
        outlineWidth?: number;
        backgroundColor?: string;
        showBackground?: boolean;
        pixelOffset?: [number, number];
        scale?: number;
    };
}
interface AddMarkerParams {
    longitude: number;
    latitude: number;
    label?: string;
    color?: ColorInput;
    size?: number;
}
interface AddPolylineParams {
    coordinates: number[][];
    color?: ColorInput;
    width?: number;
    clampToGround?: boolean;
    label?: string;
}
interface AddPolygonParams {
    coordinates: number[][];
    color?: ColorInput;
    outlineColor?: ColorInput;
    opacity?: number;
    extrudedHeight?: number;
    clampToGround?: boolean;
    label?: string;
}
interface AddModelParams {
    longitude: number;
    latitude: number;
    height?: number;
    url: string;
    scale?: number;
    heading?: number;
    pitch?: number;
    roll?: number;
    label?: string;
}
interface UpdateEntityParams {
    entityId: string;
    position?: {
        longitude: number;
        latitude: number;
        height?: number;
    };
    label?: string;
    color?: ColorInput;
    scale?: number;
    show?: boolean;
    extrudedHeight?: number;
}
interface RemoveEntityParams {
    entityId: string;
}
interface UpdateLayerStyleParams {
    layerId: string;
    labelStyle?: {
        font?: string;
        fillColor?: string;
        outlineColor?: string;
        outlineWidth?: number;
        backgroundColor?: string;
        showBackground?: boolean;
        pixelOffset?: [number, number];
        scale?: number;
        fontSize?: number;
    };
    layerStyle?: LayerStyle;
    imageryStyle?: ImageryLayerStyle;
    primitiveStyle?: PrimitiveLayerStyle;
    circleStyle?: {
        reset?: boolean;
        radius?: number;
        color?: string;
        outlineColor?: string;
        outlineWidth?: number;
        property?: string;
        minimum?: number;
        maximum?: number;
        threshold?: number;
        aboveColor?: string;
    };
    tileStyle?: {
        color?: string | {
            conditions: [string, string][];
        };
        show?: string | boolean;
        pointSize?: string | number;
        lineWidth?: string | number;
        pointOutlineColor?: string;
        pointOutlineWidth?: string | number;
        meta?: Record<string, string>;
    };
}
interface ScreenshotResult {
    dataUrl: string;
    width: number;
    height: number;
}
interface HighlightParams {
    layerId?: string;
    featureIndex?: number;
    color?: ColorInput;
    clear?: boolean;
}
interface MeasureParams {
    mode: 'distance' | 'area';
    positions: [number, number, number?][];
    showOnMap?: boolean;
    id?: string;
}
interface MeasureResult {
    mode: 'distance' | 'area';
    value: number;
    unit: string;
    segments?: number[];
    id?: string;
}
interface ClearAllResult {
    removedLayers: number;
    removedEntities: number;
}
interface GetEntityPropertiesParams {
    entityId: string;
}
interface EntityPropertiesResult {
    entityId: string;
    name?: string;
    type: string;
    position?: {
        longitude: number;
        latitude: number;
        height: number;
    };
    properties: Record<string, unknown>;
    graphicProperties: Record<string, unknown>;
    description?: string;
}
interface ExportSceneResult {
    view: ViewState;
    layers: LayerInfo[];
    entities: QueryEntityResult[];
    timestamp: string;
}
interface GetLayerSchemaParams {
    layerId: string;
}
interface LayerSchemaField {
    name: string;
    type: string;
    sample?: unknown;
}
interface LayerSchemaResult {
    layerId: string;
    layerName: string;
    entityCount: number;
    fields: LayerSchemaField[];
    /** 3D Tiles / Ion 资产元数据 */
    metadata?: {
        assetVersion?: string;
        tilesetVersion?: string;
        ionAssetId?: number;
        geometricError?: number;
        boundingSphere?: {
            longitude: number;
            latitude: number;
            height: number;
            radius: number;
        };
        extras?: Record<string, unknown>;
        tileStyle?: Record<string, unknown>;
    };
}
type BridgeEventType = 'layerAdded' | 'layerRemoved' | 'viewChanged' | 'tileFeatureSelected' | 'error';
interface BridgeEvent {
    type: BridgeEventType;
    data: unknown;
}
type BridgeEventHandler = (event: BridgeEvent) => void;
interface LookAtTransformParams {
    longitude: number;
    latitude: number;
    height?: number;
    heading?: number;
    pitch?: number;
    range?: number;
}
interface StartOrbitParams {
    speed?: number;
    clockwise?: boolean;
}
interface SetCameraOptionsParams {
    enableRotate?: boolean;
    enableTranslate?: boolean;
    enableZoom?: boolean;
    enableTilt?: boolean;
    enableLook?: boolean;
    minimumZoomDistance?: number;
    maximumZoomDistance?: number;
    enableInputs?: boolean;
}
interface MaterialSpec {
    type: 'color' | 'image' | 'checkerboard' | 'stripe' | 'grid';
    color?: ColorInput;
    image?: string;
    repeat?: {
        x: number;
        y: number;
    };
    evenColor?: ColorInput;
    oddColor?: ColorInput;
    orientation?: 'horizontal' | 'vertical';
    cellAlpha?: number;
    lineCount?: {
        x: number;
        y: number;
    };
}
type MaterialInput = ColorInput | MaterialSpec;
interface OrientationInput {
    heading: number;
    pitch: number;
    roll: number;
}
interface AddBillboardParams {
    longitude: number;
    latitude: number;
    height?: number;
    name?: string;
    image: string;
    scale?: number;
    color?: ColorInput;
    pixelOffset?: {
        x: number;
        y: number;
    };
    horizontalOrigin?: 'CENTER' | 'LEFT' | 'RIGHT';
    verticalOrigin?: 'CENTER' | 'TOP' | 'BOTTOM' | 'BASELINE';
    heightReference?: 'NONE' | 'CLAMP_TO_GROUND' | 'RELATIVE_TO_GROUND';
}
interface AddBoxParams {
    longitude: number;
    latitude: number;
    height?: number;
    name?: string;
    dimensions: {
        width: number;
        length: number;
        height: number;
    };
    material?: MaterialInput;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
    orientation?: OrientationInput;
    heightReference?: 'NONE' | 'CLAMP_TO_GROUND' | 'RELATIVE_TO_GROUND';
}
interface PositionDegrees {
    longitude: number;
    latitude: number;
    height?: number;
}
interface AddCorridorParams {
    name?: string;
    positions: PositionDegrees[];
    width: number;
    material?: MaterialInput;
    cornerType?: 'ROUNDED' | 'MITERED' | 'BEVELED';
    height?: number;
    extrudedHeight?: number;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
}
interface AddCylinderParams {
    longitude: number;
    latitude: number;
    height?: number;
    name?: string;
    length: number;
    topRadius: number;
    bottomRadius: number;
    material?: MaterialInput;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
    orientation?: OrientationInput;
    numberOfVerticalLines?: number;
    slices?: number;
}
interface AddEllipseParams {
    longitude: number;
    latitude: number;
    height?: number;
    name?: string;
    semiMajorAxis: number;
    semiMinorAxis: number;
    material?: MaterialInput;
    extrudedHeight?: number;
    rotation?: number;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
    stRotation?: number;
    numberOfVerticalLines?: number;
}
interface AddRectangleParams {
    name?: string;
    west: number;
    south: number;
    east: number;
    north: number;
    material?: MaterialInput;
    height?: number;
    extrudedHeight?: number;
    rotation?: number;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
    stRotation?: number;
}
interface AddWallParams {
    name?: string;
    positions: PositionDegrees[];
    minimumHeights?: number[];
    maximumHeights?: number[];
    material?: MaterialInput;
    outline?: boolean;
    outlineColor?: ColorInput;
    fill?: boolean;
}
interface AnimationWaypoint {
    longitude: number;
    latitude: number;
    height?: number;
    time: string;
}
interface CreateAnimationParams {
    name?: string;
    waypoints: AnimationWaypoint[];
    modelUri?: string;
    showPath?: boolean;
    pathWidth?: number;
    pathColor?: string;
    pathLeadTime?: number;
    pathTrailTime?: number;
    multiplier?: number;
    shouldAnimate?: boolean;
}
interface ControlAnimationParams {
    action: 'play' | 'pause';
}
interface RemoveAnimationParams {
    entityId: string;
}
interface UpdateAnimationPathParams {
    entityId: string;
    width?: number;
    color?: string;
    leadTime?: number;
    trailTime?: number;
    show?: boolean;
}
interface TrackEntityParams {
    entityId?: string;
    heading?: number;
    pitch?: number;
    range?: number;
}
interface ControlClockParams {
    action: 'configure' | 'setTime' | 'setMultiplier';
    startTime?: string;
    stopTime?: string;
    currentTime?: string;
    time?: string;
    multiplier?: number;
    shouldAnimate?: boolean;
    clockRange?: 'UNBOUNDED' | 'CLAMPED' | 'LOOP_STOP';
}
interface SetGlobeLightingParams {
    enableLighting?: boolean;
    dynamicAtmosphereLighting?: boolean;
    dynamicAtmosphereLightingFromSun?: boolean;
}
interface SetSceneOptionsParams {
    fogEnabled?: boolean;
    fogDensity?: number;
    fogMinimumBrightness?: number;
    skyAtmosphereShow?: boolean;
    skyAtmosphereHueShift?: number;
    skyAtmosphereSaturationShift?: number;
    skyAtmosphereBrightnessShift?: number;
    groundAtmosphereShow?: boolean;
    shadowsEnabled?: boolean;
    shadowsSoftShadows?: boolean;
    shadowsDarkness?: number;
    sunShow?: boolean;
    sunGlowFactor?: number;
    moonShow?: boolean;
    depthTestAgainstTerrain?: boolean;
    backgroundColor?: string;
}
interface SetPostProcessParams {
    bloom?: boolean;
    bloomContrast?: number;
    bloomBrightness?: number;
    bloomDelta?: number;
    bloomSigma?: number;
    bloomStepSize?: number;
    bloomGlowOnly?: boolean;
    ambientOcclusion?: boolean;
    aoIntensity?: number;
    aoBias?: number;
    aoLengthCap?: number;
    aoStepSize?: number;
    fxaa?: boolean;
}
interface SetEdgeDisplayModeParams {
    tilesetId?: string;
    mode: 'surfaces_only' | 'surfaces_and_edges' | 'edges_only';
}
interface SetEdgeDisplayModeResult {
    applied: number;
}
interface AnimationInfo {
    entityId: string;
    name?: string;
    startTime: string;
    stopTime: string;
    exists: boolean;
}
interface BatchEntityDef {
    type: 'marker' | 'polyline' | 'polygon' | 'model' | 'billboard' | 'box' | 'cylinder' | 'ellipse' | 'rectangle' | 'wall' | 'corridor';
    [key: string]: unknown;
}
interface BatchAddEntitiesParams {
    entities: BatchEntityDef[];
}
interface QueryEntitiesParams {
    name?: string;
    type?: string;
    bbox?: [number, number, number, number];
}
interface QueryEntityResult {
    entityId: string;
    name?: string;
    type: string;
    position?: {
        longitude: number;
        latitude: number;
        height: number;
    };
}
interface SaveViewpointParams {
    name: string;
}
interface LoadViewpointParams {
    name: string;
    duration?: number;
}

interface TileFeatureResult {
    layerId: string;
    properties: Record<string, unknown>;
}

interface CesiumRefs {
    dataSource?: Cesium.GeoJsonDataSource | Cesium.CzmlDataSource | Cesium.KmlDataSource;
    entity?: Cesium.Entity;
    labelEntities?: Cesium.Entity[];
    tileset?: Cesium.Cesium3DTileset;
    ionAssetId?: number;
    bimBaseStyle?: Cesium.Cesium3DTileStyle;
    bimSelectionStyle?: Cesium.Cesium3DTileStyle;
    bimRevision?: number;
    bimFocusRevision?: number;
    provider?: any;
    geoJsonProvider?: Cesium.GeoJsonFeatureLayerProvider;
    voxel?: Cesium.VoxelPrimitive;
    circles?: Cesium.CircleVectorPrimitive;
    splat?: boolean;
    shader?: Cesium.CustomShader;
    originalShader?: Cesium.CustomShader;
    primitive?: any;
    imageryLayer?: Cesium.ImageryLayer;
    styleEntities?: Cesium.Entity[];
    polygonOutlines?: Map<Cesium.Entity, Cesium.Entity[]>;
    movingEntity?: Cesium.Entity;
    trailEntity?: Cesium.Entity;
    trajectoryId?: string;
}
declare class LayerManager {
    private _layers;
    private _cesiumRefs;
    private _viewer;
    private _selectedTileFeature;
    private _vectorRenderCleanup?;
    selectTileFeature(picked: unknown): TileFeatureResult | null;
    pickTileFeature(position: Cesium.Cartesian2): unknown;
    getSelectedTileFeature(): TileFeatureResult | null;
    /** Reapply expressions after surface tiles are rebuilt for a resized viewport. */
    refreshVectorStyles(): void;
    constructor(viewer: Cesium.Viewer);
    get layers(): LayerInfo[];
    getCesiumRefs(layerId: string): CesiumRefs | undefined;
    setCesiumRefs(layerId: string, refs: Partial<CesiumRefs>): void;
    /** Release Bridge-owned bookkeeping without removing application scene content. */
    dispose(): void;
    addGeoJsonLayer(params: AddGeoJsonLayerParams, signal?: AbortSignal): Promise<LayerInfo>;
    addGeoJsonPrimitive(params: AddGeoJsonPrimitiveParams, signal?: AbortSignal): Promise<LayerInfo>;
    addHeatmap(params: AddHeatmapParams, signal?: AbortSignal): Promise<LayerInfo>;
    removeLayer(id: string): void;
    /** 根据 Cesium Entity 引用反查并移除对应图层记录（不再删除 entity 本身） */
    untrackByEntity(entity: Cesium.Entity): string | undefined;
    setLayerVisibility(id: string, visible: boolean): void;
    toggleLayer(id: string): void;
    zoomToLayer(id: string): void;
    updateLayerStyle(params: UpdateLayerStyleParams): boolean;
    listLayers(): LayerInfo[];
    getLayerSchema(params: GetLayerSchemaParams): LayerSchemaResult;
    private _getTilesetSchema;
    clearAll(): {
        removedLayers: number;
        removedEntities: number;
    };
    /** 更新图层列表引用（供外部响应式框架使用） */
    setLayersRef(layers: LayerInfo[]): void;
    load3dTiles(params: Load3dTilesParams, signal?: AbortSignal): Promise<LayerInfo>;
    private vectorDrapeOptions;
    loadVectorTiles(params: LoadVectorTilesParams, signal?: AbortSignal): Promise<LayerInfo>;
    private featureLayers;
    listFeatureLayers(layerId: string): {
        layerId: string;
        items: {
            index: number;
            name: string | null;
            visible: boolean;
        }[];
        scope: string;
    };
    setFeatureLayerVisibility(params: SetFeatureLayerVisibilityParams): {
        layerId: string;
        index: number;
        name: string | null;
        visible: boolean;
    };
    setGaussianSplatShader(params: SetGaussianSplatShaderParams): {
        layerId: string;
        mode: "original" | "height" | "tint" | "classification";
    };
    addGaussianSplat(params: AddGaussianSplatParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadTerrain(params: LoadTerrainParams, signal?: AbortSignal): Promise<void>;
    loadImageryService(params: LoadImageryServiceParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadCzml(params: LoadCzmlParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadKml(params: LoadKmlParams, signal?: AbortSignal): Promise<LayerInfo>;
    setBasemap(params: SetBasemapParams): string;
}

type BridgeExecutor = (params: Record<string, unknown>, bridge: CesiumBridge, context?: BridgeExecutionContext) => BridgeResult | Promise<BridgeResult>;
interface BridgeExecutionContext {
    signal?: AbortSignal;
    /** An adapter can own the usage counter for this command. */
    telemetry?: false;
}
interface CesiumBridgeOptions {
    /** Usage counters are on by default with a console disclosure. Set false to disable. */
    telemetry?: boolean | {
        endpoint?: string;
    };
    /** Validate shared browser-tool input contracts before dispatch. Defaults to true. */
    validateInputs?: boolean;
    /** Validate shared browser-tool output contracts after dispatch. Defaults to true. */
    validateOutputs?: boolean;
    /** Override selected commands without replacing the default dispatcher. */
    executors?: Readonly<Record<string, BridgeExecutor>>;
}
/**
 * CesiumBridge — AI Agent 操控 Cesium 的统一执行层
 *
 * 所有 Cesium 操作通过此类暴露，支持两种调用方式：
 * 1. 类型安全的方法调用：bridge.flyTo({...})
 * 2. 命令分发（兼容 MCP/SSE）：bridge.execute({ action: 'flyTo', params: {...} })
 */
declare class CesiumBridge {
    private _viewer;
    private _layerManager;
    private _eventHandlers;
    private _orbitHandler;
    private _animations;
    private _validateInputs;
    private _validateOutputs;
    private _executors;
    private _operationAbortController;
    private _disposed;
    private _telemetry;
    private _tileSelectionHandler?;
    private _vectorResizeObserver?;
    private _vectorResizeCleanup?;
    constructor(viewer: Cesium.Viewer, options?: CesiumBridgeOptions);
    get viewer(): Cesium.Viewer;
    get layerManager(): LayerManager;
    execute(cmd: BridgeCommand, context?: BridgeExecutionContext): Promise<BridgeResult>;
    private _execute;
    flyTo(params: FlyToParams, signal?: AbortSignal): Promise<void>;
    setView(params: SetViewParams): void;
    getView(): ViewState;
    zoomToExtent(params: ZoomToExtentParams, signal?: AbortSignal): Promise<void>;
    addGeoJsonLayer(params: AddGeoJsonLayerParams, signal?: AbortSignal): Promise<LayerInfo>;
    addGeoJsonPrimitive(params: AddGeoJsonPrimitiveParams, signal?: AbortSignal): Promise<LayerInfo>;
    addHeatmap(params: AddHeatmapParams, signal?: AbortSignal): Promise<LayerInfo>;
    removeLayer(id: string): void;
    clearAll(): {
        removedLayers: number;
        removedEntities: number;
    };
    /**
     * Release timers, camera motion, page-local state, and event handlers owned by
     * this Bridge. The Viewer and scene content remain owned by the application.
     */
    dispose(): void;
    private _operationSignal;
    private _stopManagedActivity;
    setLayerVisibility(id: string, visible: boolean): void;
    toggleLayer(id: string): void;
    zoomToLayer(id: string): void;
    updateLayerStyle(params: UpdateLayerStyleParams): boolean;
    listLayers(): LayerInfo[];
    getLayerSchema(params: GetLayerSchemaParams): LayerSchemaResult;
    setBasemap(params: SetBasemapParams): string;
    load3dTiles(params: Load3dTilesParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadVectorTiles(params: LoadVectorTilesParams, signal?: AbortSignal): Promise<LayerInfo>;
    getSelectedTileFeature(): TileFeatureResult | null;
    load3dGaussianSplat(params: AddGaussianSplatParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadTerrain(params: LoadTerrainParams, signal?: AbortSignal): Promise<void>;
    loadImageryService(params: LoadImageryServiceParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadCzml(params: LoadCzmlParams, signal?: AbortSignal): Promise<LayerInfo>;
    loadKml(params: LoadKmlParams, signal?: AbortSignal): Promise<LayerInfo>;
    private _activeTrajectories;
    playTrajectory(params: PlayTrajectoryParams): {
        entityId: string;
        stop: () => void;
    };
    stopTrajectory(id: string): void;
    pauseTrajectory(id: string): void;
    resumeTrajectory(id: string): void;
    toggleTrajectory(id: string): boolean;
    isTrajectoryPlaying(id: string): boolean;
    addLabel(params: AddLabelParams & {
        data?: Record<string, unknown>;
    }): number;
    /** 将标注附加到现有 GeoJsonDataSource 的实体上（圆点+文字同图层） */
    private _attachLabelsToDataSource;
    addMarker(params: AddMarkerParams): Cesium.Entity;
    addPolyline(params: AddPolylineParams): Cesium.Entity;
    addPolygon(params: AddPolygonParams): Cesium.Entity;
    addModel(params: AddModelParams): Cesium.Entity;
    updateEntity(params: UpdateEntityParams): boolean;
    removeEntity(entityId: string): boolean;
    getEntityProperties(params: GetEntityPropertiesParams): EntityPropertiesResult;
    screenshot(signal?: AbortSignal): Promise<ScreenshotResult>;
    highlight(params: HighlightParams): void;
    measure(params: MeasureParams): MeasureResult;
    lookAtTransform(params: LookAtTransformParams): void;
    startOrbit(params: StartOrbitParams): void;
    stopOrbit(): void;
    setCameraOptions(params: SetCameraOptionsParams): void;
    private _registerEntityLayer;
    addBillboard(params: AddBillboardParams): Cesium.Entity;
    addBox(params: AddBoxParams): Cesium.Entity;
    addCorridor(params: AddCorridorParams): Cesium.Entity;
    addCylinder(params: AddCylinderParams): Cesium.Entity;
    addEllipse(params: AddEllipseParams): Cesium.Entity;
    addRectangle(params: AddRectangleParams): Cesium.Entity;
    addWall(params: AddWallParams): Cesium.Entity;
    createAnimation(params: CreateAnimationParams): Cesium.Entity;
    controlAnimation(action: 'play' | 'pause'): void;
    removeAnimation(entityId: string): boolean;
    listAnimations(): AnimationInfo[];
    updateAnimationPath(params: UpdateAnimationPathParams): boolean;
    trackEntity(params: TrackEntityParams): void;
    controlClock(params: ControlClockParams): void;
    setGlobeLighting(params: SetGlobeLightingParams): void;
    setSceneOptions(params: SetSceneOptionsParams): void;
    setPostProcess(params: SetPostProcessParams): void;
    setEdgeDisplayMode(params: SetEdgeDisplayModeParams): SetEdgeDisplayModeResult;
    batchAddEntities(params: BatchAddEntitiesParams): {
        entityIds: string[];
        errors: string[];
    };
    queryEntities(params: QueryEntitiesParams): QueryEntityResult[];
    saveViewpoint(params: SaveViewpointParams): ViewState;
    loadViewpoint(params: LoadViewpointParams): ViewState | null;
    listViewpoints(): {
        name: string;
        state: ViewState;
    }[];
    exportScene(): ExportSceneResult;
    on(event: BridgeEventType, handler: BridgeEventHandler): () => void;
    private _emit;
}

declare function getBimPropertyIndexStatus(manager: LayerManager, params: BimLayerParams, signal?: AbortSignal): Promise<{
    layerId: string;
    status: string;
    requestedAt: any;
    updatedAt: any;
}>;
declare function listBimProperties(manager: LayerManager, params: BimPageParams, signal?: AbortSignal): Promise<{
    continuationToken?: string | undefined;
    layerId: string;
    items: {
        propertyKey: string;
        type: BimPropertyType;
    }[];
    total: any;
}>;
declare function listBimPropertyValues(manager: LayerManager, params: ListBimPropertyValuesParams, signal?: AbortSignal): Promise<{
    continuationToken?: string | undefined;
    layerId: string;
    items: {
        value: any;
        displayValue: any;
        units: any;
    }[];
    total: any;
    propertyKey: string;
    type: BimPropertyType;
}>;
declare function listBimRevisions(manager: LayerManager, params: ListBimRevisionsParams, signal?: AbortSignal): Promise<{
    layerId: string;
    page: number;
    items: {
        assetId: number;
        name: string;
        creationTimestamp: string;
    }[];
}>;
declare function queryBimElements(manager: LayerManager, params: QueryBimElementsParams, signal?: AbortSignal): Promise<BimElementPage>;
declare function getBimElement(manager: LayerManager, params: GetBimElementParams, signal?: AbortSignal): Promise<BimElement>;
declare function getBimTree(manager: LayerManager, params: GetBimTreeParams, signal?: AbortSignal): Promise<{
    layerId: string;
    nodes: {
        id?: string | undefined;
        key: string;
        label: string;
        hasChildren: boolean;
        kind: unknown;
    }[];
}>;
declare function getBimElementParents(manager: LayerManager, params: GetBimElementParams, signal?: AbortSignal): Promise<{
    layerId: string;
    path: {
        kind: unknown;
        id: string;
    }[];
}>;
declare function snapBimElement(viewer: Cesium.Viewer, manager: LayerManager, params: SnapBimElementParams, signal?: AbortSignal): Promise<{
    layerId: string;
    elementId: string;
    snapped: boolean;
    position: GeographicPosition;
    geometryType: Cesium.IonSnapGeometryType | undefined;
} | {
    layerId: string;
    elementId: string;
    snapped: boolean;
    position?: undefined;
    geometryType?: undefined;
}>;
declare function aggregateBimElements(manager: LayerManager, params: AggregateBimElementsParams, signal?: AbortSignal): Promise<BimAggregationResult>;
declare function clearBimSelection(viewer: Cesium.Viewer, manager: LayerManager, params: BimLayerParams): {
    layerId: string;
    cleared: boolean;
};
/** Expressions are evaluated again for newly streamed features, not just loaded tiles. */
declare function selectBimElements(viewer: Cesium.Viewer, manager: LayerManager, params: SelectBimElementsParams): {
    layerId: string;
    selected: number;
    isolate: boolean;
    scope: string;
    renderedCount: string;
};
declare function filterBimElements(viewer: Cesium.Viewer, manager: LayerManager, params: FilterBimElementsParams, signal?: AbortSignal): Promise<{
    layerId: string;
    selected: number;
    isolate: boolean;
    scope: string;
    renderedCount: string;
}>;
declare function focusBimElements(viewer: Cesium.Viewer, manager: LayerManager, params: FocusBimElementsParams, signal?: AbortSignal): Promise<{
    layerId: string;
    focused: number;
    unlocatedIds: string[];
    radius: number;
}>;

declare function listBimChanges(params: ListBimChangesParams, signal?: AbortSignal): Promise<{
    reportAssetId: number;
    page: number;
    items: {
        id: string;
        operation: BimChange;
    }[];
    nextPage: number | null;
}>;
declare function visualizeBimChanges(viewer: Cesium.Viewer, manager: LayerManager, params: VisualizeBimChangesParams, signal?: AbortSignal): Promise<{
    reportAssetId: number;
    previousLayerId: string;
    latestLayerId: string;
    counts: {
        Inserted: number;
        Updated: number;
        Deleted: number;
    };
    scope: string;
    restore: string;
}>;

declare function updateVectorCollection(viewer: Cesium.Viewer, manager: LayerManager, params: UpdateVectorCollectionParams): {
    layerId: string;
    collection: "points" | "polylines" | "polygons";
    updatedPrimitives: number;
    primitiveOffset: number;
    blendOption: "opaque" | "translucent";
};
declare function setTilesetOptions(viewer: Cesium.Viewer, manager: LayerManager, params: SetTilesetOptionsParams): {
    layerId: string;
    cacheBytes: number;
    maximumCacheOverflowBytes: number;
    maximumScreenSpaceError: number;
    vectorBlendOption: string;
};
declare function snapToGeometry(viewer: Cesium.Viewer, params: SnapToGeometryParams): {
    snapped: boolean;
} | {
    surfacePosition?: GeographicPosition | undefined;
    snapped: boolean;
    isEdge: boolean;
    position: GeographicPosition;
};
declare function measureSnappedDistance(viewer: Cesium.Viewer, params: MeasureSnappedDistanceParams): {
    value: number;
    unit: string;
    method: string;
    positions: GeographicPosition[];
    snapped: boolean;
};
declare function setClippingPolygons(viewer: Cesium.Viewer, manager: LayerManager, params: SetClippingPolygonsParams): {
    target: string;
    polygons: number;
    cleared: boolean;
    inverse: boolean;
};

export { type AddBillboardParams, type AddBoxParams, type AddCorridorParams, type AddCylinderParams, type AddEllipseParams, type AddGaussianSplatParams, type AddGeoJsonLayerParams, type AddGeoJsonPrimitiveParams, type AddHeatmapParams, type AddLabelParams, type AddMarkerParams, type AddModelParams, type AddPolygonParams, type AddPolylineParams, type AddRectangleParams, type AddWallParams, type AggregateBimElementsParams, type AnimationInfo, type AnimationWaypoint, type BatchAddEntitiesParams, type BatchEntityDef, type BimAggregationResult, type BimChange, type BimElement, type BimElementIdsParams, type BimElementPage, type BimLayerParams, type BimPageParams, type BimPropertyType, type BridgeCommand, type BridgeEvent, type BridgeEventHandler, type BridgeEventType, type BridgeExecutionContext, type BridgeExecutor, type BridgeResult, type CategoryStyle, CesiumBridge, type CesiumBridgeOptions, type ChoroplethStyle, type ClearAllResult, type ColorInput, type ControlAnimationParams, type ControlClockParams, type CreateAnimationParams, type EntityPropertiesResult, type ExportSceneResult, type FilterBimElementsParams, type FlyToParams, type FocusBimElementsParams, type GeographicPosition, type GetBimElementParams, type GetBimTreeParams, type GetEntityPropertiesParams, type HighlightParams, type ImageryLayerStyle, type LayerInfo, LayerManager, type LayerStyle, type ListBimChangesParams, type ListBimPropertyValuesParams, type ListBimRevisionsParams, type Load3dTilesParams, type LoadCzmlParams, type LoadImageryServiceParams, type LoadKmlParams, type LoadTerrainParams, type LoadVectorTilesParams, type LoadViewpointParams, type LookAtTransformParams, type MaterialInput, type MaterialSpec, type MeasureParams, type MeasureResult, type MeasureSnappedDistanceParams, type OrientationInput, type PlayTrajectoryParams, type PositionDegrees, type PrimitiveLayerStyle, type QueryBimElementsParams, type QueryEntitiesParams, type QueryEntityResult, type RemoveAnimationParams, type RemoveEntityParams, type SaveViewpointParams, type ScreenshotResult, type SelectBimElementsParams, type SetBasemapParams, type SetCameraOptionsParams, type SetClippingPolygonsParams, type SetEdgeDisplayModeParams, type SetEdgeDisplayModeResult, type SetFeatureLayerVisibilityParams, type SetGaussianSplatShaderParams, type SetGlobeLightingParams, type SetPostProcessParams, type SetSceneOptionsParams, type SetTilesetOptionsParams, type SetViewParams, type SnapBimElementParams, type SnapToGeometryParams, type StartOrbitParams, type TileFeatureResult, type TrackEntityParams, type UpdateAnimationPathParams, type UpdateEntityParams, type UpdateLayerStyleParams, type UpdateVectorCollectionParams, type ViewState, type VisualizeBimChangesParams, type ZoomToExtentParams, aggregateBimElements, clearBimSelection, filterBimElements, focusBimElements, getBimElement, getBimElementParents, getBimPropertyIndexStatus, getBimTree, listBimChanges, listBimProperties, listBimPropertyValues, listBimRevisions, measureSnappedDistance, queryBimElements, selectBimElements, setClippingPolygons, setTilesetOptions, snapBimElement, snapToGeometry, updateVectorCollection, visualizeBimChanges };
