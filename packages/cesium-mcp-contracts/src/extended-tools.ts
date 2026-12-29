import type { CesiumToolContract, JsonSchema } from './types'
import { resolveCesiumToolMetadata } from './metadata'

const stringSchema: JsonSchema = { type: 'string', minLength: 1, maxLength: 500 }
const idSchema: JsonSchema = { type: 'string', minLength: 1, maxLength: 200 }
const urlSchema: JsonSchema = { type: 'string', minLength: 1, maxLength: 4096 }
const numberSchema: JsonSchema = { type: 'number' }
const booleanSchema: JsonSchema = { type: 'boolean' }
const colorSchema: JsonSchema = { type: 'string', minLength: 1, maxLength: 64 }
const longitudeSchema: JsonSchema = { type: 'number', minimum: -180, maximum: 180 }
const latitudeSchema: JsonSchema = { type: 'number', minimum: -90, maximum: 90 }
const heightSchema: JsonSchema = { type: 'number', minimum: -12000, maximum: 50000000 }
const durationSchema: JsonSchema = { type: 'number', minimum: 0, maximum: 86400 }
const positionTupleSchema: JsonSchema = {
  type: 'array',
  prefixItems: [longitudeSchema, latitudeSchema, heightSchema],
  items: numberSchema,
  minItems: 2,
  maxItems: 3,
}
const positionObjectSchema: JsonSchema = {
  type: 'object',
  properties: {
    longitude: longitudeSchema,
    latitude: latitudeSchema,
    height: heightSchema,
  },
  required: ['longitude', 'latitude'],
  additionalProperties: false,
}
const positionsSchema: JsonSchema = {
  type: 'array',
  items: positionObjectSchema,
  minItems: 2,
  maxItems: 10000,
}
const orientationSchema: JsonSchema = {
  type: 'object',
  properties: {
    heading: numberSchema,
    pitch: numberSchema,
    roll: numberSchema,
  },
  required: ['heading', 'pitch', 'roll'],
  additionalProperties: false,
}
const materialSchema: JsonSchema = {
  oneOf: [
    colorSchema,
    {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['color', 'image', 'checkerboard', 'stripe', 'grid'] },
        color: colorSchema,
        image: urlSchema,
        evenColor: colorSchema,
        oddColor: colorSchema,
        orientation: { type: 'string', enum: ['horizontal', 'vertical'] },
        cellAlpha: { type: 'number', minimum: 0, maximum: 1 },
      },
      required: ['type'],
      additionalProperties: true,
    },
  ],
}
const bridgeResultSchema: JsonSchema = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    data: {},
    message: { type: 'string' },
    error: { type: 'string' },
  },
  required: ['success'],
  additionalProperties: false,
}
const expressionNumberSchema: JsonSchema = { oneOf: [numberSchema, stringSchema] }
const tileStyleSchema: JsonSchema = {
  type: 'object',
  description: 'For vector 3D Tiles and MVT use this branch, not layerStyle. Example: {color: "color(\'#ff8800\')", lineWidth: 7}. Unspecified expressions are preserved.',
  properties: {
    color: { oneOf: [stringSchema, { type: 'object', properties: { conditions: { type: 'array', items: { type: 'array', items: stringSchema, minItems: 2, maxItems: 2 } } }, required: ['conditions'], additionalProperties: false }] },
    show: { oneOf: [booleanSchema, stringSchema] },
    lineWidth: expressionNumberSchema,
    pointSize: expressionNumberSchema,
    pointOutlineColor: stringSchema,
    pointOutlineWidth: expressionNumberSchema,
    meta: { type: 'object', additionalProperties: stringSchema },
  },
  additionalProperties: false,
}

function objectSchema(
  properties: Record<string, JsonSchema>,
  required: string[] = [],
): JsonSchema {
  return {
    type: 'object',
    properties,
    ...(required.length > 0 ? { required } : {}),
    additionalProperties: false,
  }
}

function tool(
  name: string,
  description: string,
  properties: Record<string, JsonSchema> = {},
  required: string[] = [],
  annotations?: CesiumToolContract['annotations'],
): CesiumToolContract {
  const fullDescription = `${description} Returns { success: boolean, data?: unknown, message?: string, error?: string }.`
  return {
    name,
    action: name,
    description: fullDescription,
    inputSchema: objectSchema(properties, required),
    outputSchema: bridgeResultSchema,
    ...resolveCesiumToolMetadata(name, fullDescription, annotations),
  }
}

const entityName = { name: { ...stringSchema, maxLength: 200 } }
const entityPosition = {
  longitude: longitudeSchema,
  latitude: latitudeSchema,
  height: { ...heightSchema, default: 0 },
}
const entityAppearance = {
  material: materialSchema,
  outline: booleanSchema,
  outlineColor: colorSchema,
  fill: { ...booleanSchema, default: true },
}

const bimLayer = { layerId: idSchema }
const readIon = { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }
const bimPage = {
  ...bimLayer, top: { type: 'integer', minimum: 1, maximum: 1000, default: 100 },
  continuationToken: { type: 'string', minLength: 1, maxLength: 8192 },
}
const positiveId = { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER }
const bimId = { type: 'string', pattern: '^(0|[1-9]\\d{0,19})$', maxLength: 20, description: 'Exact decimal element ID, always a string (never a floating point number)' }
const bimIds = { type: 'array', items: bimId, minItems: 1, maxItems: 10000 }
const bimFilter: JsonSchema = { oneOf: [{ type: 'object', additionalProperties: true }, { type: 'string', minLength: 1, maxLength: 8192 }], description: 'Official ion Asset Elements JSON filter; property names including dotted namespaces are verbatim. Example {"IFC Class Name":"ifcwall"}.' }
const screenPoint: JsonSchema = { type: 'array', items: { type: 'number', minimum: 0 }, minItems: 2, maxItems: 2 }
const blendOption: JsonSchema = { type: 'string', enum: ['opaque', 'translucent'] }
const clipRing: JsonSchema = { type: 'array', items: positionTupleSchema, minItems: 3, maxItems: 10000 }

export const cesiumExtendedToolContracts: readonly CesiumToolContract[] = [
  // View
  tool('zoomToExtent', 'Animate the camera to a west/south/east/north bounding box.', {
    bbox: {
      type: 'array',
      prefixItems: [longitudeSchema, latitudeSchema, longitudeSchema, latitudeSchema],
      items: numberSchema,
      minItems: 4,
      maxItems: 4,
    },
    duration: { type: 'number', minimum: 0, maximum: 60, default: 1.5 },
  }, ['bbox']),
  tool('saveViewpoint', 'Save the current camera state under a page-local name.', {
    name: { ...stringSchema, maxLength: 100 },
  }, ['name']),
  tool('loadViewpoint', 'Restore a previously saved page-local camera state.', {
    name: { ...stringSchema, maxLength: 100 },
    duration: { type: 'number', minimum: 0, maximum: 60, default: 2 },
  }, ['name']),
  tool('listViewpoints', 'List camera viewpoints saved in the current page.', {}, [], { readOnlyHint: true }),
  tool('exportScene', 'Export the current view, layer, and entity state as JSON.', {}, [], { readOnlyHint: true }),

  // Entity
  tool('addModel', 'Add a glTF or GLB model at geographic coordinates.', {
    ...entityPosition,
    url: urlSchema,
    scale: { type: 'number', exclusiveMinimum: 0, maximum: 100000, default: 1 },
    heading: { ...numberSchema, default: 0 },
    pitch: { ...numberSchema, default: 0 },
    roll: { ...numberSchema, default: 0 },
    label: { type: 'string', maxLength: 200 },
  }, ['longitude', 'latitude', 'url'], { untrustedContentHint: true }),
  tool('updateEntity', 'Update the position, appearance, label, visibility, or polygon extrusion height of an entity, including data-source entities.', {
    entityId: idSchema,
    position: positionObjectSchema,
    label: { type: 'string', maxLength: 200 },
    color: colorSchema,
    scale: { type: 'number', minimum: 0, maximum: 100000 },
    show: booleanSchema,
    extrudedHeight: { type: 'number', minimum: 0, maximum: 100000 },
  }, ['entityId']),
  tool('batchAddEntities', 'Add multiple supported entities in one page operation.', {
    entities: {
      type: 'array',
      minItems: 1,
      maxItems: 1000,
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['marker', 'polyline', 'polygon', 'model', 'billboard', 'box', 'cylinder', 'ellipse', 'rectangle', 'wall', 'corridor'],
          },
        },
        required: ['type'],
        additionalProperties: true,
      },
    },
  }, ['entities']),
  tool('queryEntities', 'Query page entities by name, type, or geographic extent.', {
    name: { type: 'string', maxLength: 200 },
    type: { type: 'string', maxLength: 100 },
    bbox: {
      type: 'array',
      prefixItems: [longitudeSchema, latitudeSchema, longitudeSchema, latitudeSchema],
      items: numberSchema,
      minItems: 4,
      maxItems: 4,
    },
  }, [], { readOnlyHint: true }),
  tool('getEntityProperties', 'Read the properties and graphics metadata for one entity.', {
    entityId: idSchema,
  }, ['entityId'], { readOnlyHint: true }),

  // Layer
  tool('addGeoJsonPrimitive', 'Render GeoJSON primitives. Set featureLayerName to use a native GeoJSON feature layer.', {
    featureLayerName: idSchema,
    flyTo: booleanSchema,
    blendOption,
    pickMetadata: { type: 'object', additionalProperties: true, description: 'Optional pick metadata set before first render using BufferPrimitive.pickObject; merged over feature properties. Cannot be replaced after rendering.' },
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    data: { type: 'object' },
    url: urlSchema,
    resourceId: idSchema,
    allowPicking: booleanSchema,
    show: booleanSchema,
  }, [], { untrustedContentHint: true }),
  tool('listLayers', 'List all layers currently managed by the page.', {}, [], { readOnlyHint: true }),
  tool('getLayerSchema', 'Inspect fields, entity counts, and metadata for a layer. For vector/3D Tiles, metadata.tileStyle returns the applied style expressions.', {
    layerId: idSchema,
  }, ['layerId'], { readOnlyHint: true }),
  tool('removeLayer', 'Remove a managed layer from the page.', {
    id: idSchema,
  }, ['id']),
  tool('setLayerVisibility', 'Show or hide a managed layer.', {
    id: idSchema,
    visible: booleanSchema,
  }, ['id', 'visible']),
  tool('updateLayerStyle', 'Update vector, imagery, primitive, or 3D Tiles styling for a layer.', {
    layerId: idSchema,
    labelStyle: { type: 'object', additionalProperties: true },
    layerStyle: { type: 'object', additionalProperties: true },
    imageryStyle: { type: 'object', additionalProperties: true },
    primitiveStyle: { type: 'object', additionalProperties: true },
    circleStyle: {
      type: 'object', additionalProperties: false,
      properties: {
        reset: booleanSchema, radius: { type: 'number', minimum: 0.01, maximum: 256 },
        color: colorSchema, outlineColor: colorSchema, outlineWidth: { type: 'number', minimum: 0, maximum: 64 },
        property: stringSchema, minimum: numberSchema, maximum: numberSchema, threshold: numberSchema, aboveColor: colorSchema,
      },
    },
    tileStyle: tileStyleSchema,
  }, ['layerId']),

  // Camera
  tool('lookAtTransform', 'Aim the camera at a geographic target with heading, pitch, and range.', {
    ...entityPosition,
    heading: { ...numberSchema, default: 0 },
    pitch: { ...numberSchema, default: -45 },
    range: { type: 'number', minimum: 0, maximum: 50000000, default: 1000 },
  }, ['longitude', 'latitude']),
  tool('startOrbit', 'Start continuous camera orbit around the current target.', {
    speed: { type: 'number', minimum: 0.001, maximum: 360, default: 0.005 },
    clockwise: { ...booleanSchema, default: true },
  }),
  tool('stopOrbit', 'Stop a camera orbit started by startOrbit.'),
  tool('setCameraOptions', 'Configure Cesium camera input and zoom constraints.', {
    enableRotate: booleanSchema,
    enableTranslate: booleanSchema,
    enableZoom: booleanSchema,
    enableTilt: booleanSchema,
    enableLook: booleanSchema,
    enableInputs: booleanSchema,
    minimumZoomDistance: { type: 'number', minimum: 0 },
    maximumZoomDistance: { type: 'number', minimum: 0 },
  }),

  // Extended entity types
  tool('addBillboard', 'Add an image billboard at geographic coordinates.', {
    ...entityPosition,
    ...entityName,
    image: urlSchema,
    scale: { type: 'number', exclusiveMinimum: 0, maximum: 1000, default: 1 },
    color: colorSchema,
    pixelOffset: objectSchema({ x: numberSchema, y: numberSchema }, ['x', 'y']),
    horizontalOrigin: { type: 'string', enum: ['CENTER', 'LEFT', 'RIGHT'] },
    verticalOrigin: { type: 'string', enum: ['CENTER', 'TOP', 'BOTTOM', 'BASELINE'] },
    heightReference: { type: 'string', enum: ['NONE', 'CLAMP_TO_GROUND', 'RELATIVE_TO_GROUND'] },
  }, ['longitude', 'latitude', 'image'], { untrustedContentHint: true }),
  tool('addBox', 'Add a three-dimensional box entity.', {
    ...entityPosition,
    ...entityName,
    dimensions: objectSchema({
      width: { type: 'number', exclusiveMinimum: 0 },
      length: { type: 'number', exclusiveMinimum: 0 },
      height: { type: 'number', exclusiveMinimum: 0 },
    }, ['width', 'length', 'height']),
    ...entityAppearance,
    outline: { ...booleanSchema, default: true },
    orientation: orientationSchema,
    heightReference: { type: 'string', enum: ['NONE', 'CLAMP_TO_GROUND', 'RELATIVE_TO_GROUND'] },
  }, ['longitude', 'latitude', 'dimensions']),
  tool('addCorridor', 'Add a corridor with a geographic centerline and width.', {
    ...entityName,
    positions: positionsSchema,
    width: { type: 'number', exclusiveMinimum: 0 },
    ...entityAppearance,
    outline: { ...booleanSchema, default: false },
    cornerType: { type: 'string', enum: ['ROUNDED', 'MITERED', 'BEVELED'] },
    height: heightSchema,
    extrudedHeight: heightSchema,
  }, ['positions', 'width']),
  tool('addCylinder', 'Add a cylinder or cone entity.', {
    ...entityPosition,
    ...entityName,
    length: { type: 'number', exclusiveMinimum: 0 },
    topRadius: { type: 'number', minimum: 0 },
    bottomRadius: { type: 'number', minimum: 0 },
    ...entityAppearance,
    outline: { ...booleanSchema, default: true },
    orientation: orientationSchema,
    numberOfVerticalLines: { type: 'integer', minimum: 0, maximum: 1024, default: 16 },
    slices: { type: 'integer', minimum: 3, maximum: 4096, default: 128 },
  }, ['longitude', 'latitude', 'length', 'topRadius', 'bottomRadius']),
  tool('addEllipse', 'Add an ellipse or circle entity.', {
    ...entityPosition,
    ...entityName,
    semiMajorAxis: { type: 'number', exclusiveMinimum: 0 },
    semiMinorAxis: { type: 'number', exclusiveMinimum: 0 },
    ...entityAppearance,
    outline: { ...booleanSchema, default: false },
    extrudedHeight: heightSchema,
    rotation: numberSchema,
    stRotation: numberSchema,
    numberOfVerticalLines: { type: 'integer', minimum: 0, maximum: 1024, default: 16 },
  }, ['longitude', 'latitude', 'semiMajorAxis', 'semiMinorAxis']),
  tool('addRectangle', 'Add a geographic rectangle entity.', {
    ...entityName,
    west: longitudeSchema,
    south: latitudeSchema,
    east: longitudeSchema,
    north: latitudeSchema,
    ...entityAppearance,
    outline: { ...booleanSchema, default: false },
    height: heightSchema,
    extrudedHeight: heightSchema,
    rotation: numberSchema,
    stRotation: numberSchema,
  }, ['west', 'south', 'east', 'north']),
  tool('addWall', 'Add a wall along geographic positions.', {
    ...entityName,
    positions: positionsSchema,
    minimumHeights: { type: 'array', items: heightSchema, maxItems: 10000 },
    maximumHeights: { type: 'array', items: heightSchema, maxItems: 10000 },
    ...entityAppearance,
    outline: { ...booleanSchema, default: false },
  }, ['positions']),

  // Animation
  tool('createAnimation', 'Create a time-dynamic entity moving through ISO-timestamped waypoints.', {
    ...entityName,
    waypoints: {
      type: 'array',
      minItems: 2,
      maxItems: 10000,
      items: objectSchema({
        ...entityPosition,
        time: { type: 'string', format: 'date-time' },
      }, ['longitude', 'latitude', 'time']),
    },
    modelUri: urlSchema,
    showPath: { ...booleanSchema, default: true },
    pathWidth: { type: 'number', minimum: 0, maximum: 64, default: 2 },
    pathColor: { ...colorSchema, default: '#00FF00' },
    pathLeadTime: { ...durationSchema, default: 0 },
    pathTrailTime: { type: 'number', minimum: 0, maximum: 1e12, default: 1e10 },
    multiplier: { type: 'number', minimum: 0, maximum: 100000, default: 1 },
    shouldAnimate: { ...booleanSchema, default: true },
  }, ['waypoints'], { untrustedContentHint: true }),
  tool('controlAnimation', 'Play or pause the Cesium clock animation.', {
    action: { type: 'string', enum: ['play', 'pause'] },
  }, ['action']),
  tool('removeAnimation', 'Remove one animated entity.', {
    entityId: idSchema,
  }, ['entityId']),
  tool('listAnimations', 'List animated entities in the current page.', {}, [], { readOnlyHint: true }),
  tool('updateAnimationPath', 'Update the path appearance of an animated entity.', {
    entityId: idSchema,
    width: { type: 'number', minimum: 0, maximum: 64 },
    color: colorSchema,
    leadTime: durationSchema,
    trailTime: durationSchema,
    show: booleanSchema,
  }, ['entityId']),
  tool('trackEntity', 'Track an entity with the Cesium camera, or stop tracking when entityId is omitted.', {
    entityId: idSchema,
    heading: { ...numberSchema, default: 0 },
    pitch: { ...numberSchema, default: -30 },
    range: { type: 'number', minimum: 0, maximum: 50000000, default: 500 },
  }),
  tool('controlClock', 'Configure Cesium simulation time, current time, speed, or range.', {
    action: { type: 'string', enum: ['configure', 'setTime', 'setMultiplier'] },
    startTime: { type: 'string', format: 'date-time' },
    stopTime: { type: 'string', format: 'date-time' },
    currentTime: { type: 'string', format: 'date-time' },
    time: { type: 'string', format: 'date-time' },
    multiplier: { type: 'number', minimum: 0, maximum: 100000 },
    shouldAnimate: booleanSchema,
    clockRange: { type: 'string', enum: ['UNBOUNDED', 'CLAMPED', 'LOOP_STOP'] },
  }, ['action']),
  tool('setGlobeLighting', 'Configure globe lighting and atmosphere lighting.', {
    enableLighting: booleanSchema,
    dynamicAtmosphereLighting: booleanSchema,
    dynamicAtmosphereLightingFromSun: booleanSchema,
  }),

  // Scene
  tool('setSceneOptions', 'Configure fog, atmosphere, shadows, celestial bodies, terrain depth testing, and background.', {
    fogEnabled: booleanSchema,
    fogDensity: { type: 'number', minimum: 0, maximum: 1 },
    fogMinimumBrightness: { type: 'number', minimum: 0, maximum: 1 },
    skyAtmosphereShow: booleanSchema,
    skyAtmosphereHueShift: numberSchema,
    skyAtmosphereSaturationShift: numberSchema,
    skyAtmosphereBrightnessShift: numberSchema,
    groundAtmosphereShow: booleanSchema,
    shadowsEnabled: booleanSchema,
    shadowsSoftShadows: booleanSchema,
    shadowsDarkness: { type: 'number', minimum: 0, maximum: 1 },
    sunShow: booleanSchema,
    sunGlowFactor: { type: 'number', minimum: 0 },
    moonShow: booleanSchema,
    depthTestAgainstTerrain: booleanSchema,
    backgroundColor: colorSchema,
  }),
  tool('setPostProcess', 'Configure bloom, ambient occlusion, and FXAA post-processing.', {
    bloom: booleanSchema,
    bloomContrast: numberSchema,
    bloomBrightness: numberSchema,
    bloomDelta: numberSchema,
    bloomSigma: numberSchema,
    bloomStepSize: numberSchema,
    bloomGlowOnly: booleanSchema,
    ambientOcclusion: booleanSchema,
    aoIntensity: numberSchema,
    aoBias: numberSchema,
    aoLengthCap: numberSchema,
    aoStepSize: numberSchema,
    fxaa: booleanSchema,
  }),

  // Tiles and external data
  tool('getSelectedTileFeature', 'Read the last clicked managed vector/3D Tiles feature attributes and layerId. Use updateLayerStyle with that layerId to style it. Returns feature=null when nothing is selected; metadata is a snapshot, not a whole-dataset query.', {}, [], { readOnlyHint: true }),
  tool('listFeatureLayers', 'List discovered MVT source layers, 3D Tiles groups or named GeoJSON feature layers. Recheck after MVT tiles stream.', bimLayer, ['layerId'], { readOnlyHint: true }),
  tool('setFeatureLayerVisibility', 'Show or hide a feature sublayer by unique name or zero-based index. Parent visibility stays independent.', {
    ...bimLayer, index: { type: 'integer', minimum: 0 }, name: stringSchema, visible: booleanSchema,
  }, ['layerId', 'visible']),
  tool('setGaussianSplatShader', 'Style a loaded splat with a preset custom shader. Classification requires feature ID 0. Use original to reset.', {
    ...bimLayer, mode: { type: 'string', enum: ['original', 'height', 'tint', 'classification'] },
    color: colorSchema, strength: { type: 'number', minimum: 0, maximum: 1 }, interval: { type: 'number', minimum: 0.01, maximum: 100000 },
  }, ['layerId', 'mode']),
  tool('loadVectorTiles', 'Load vector 3D Tiles 1.x/2.0 or lazy MVT {z}/{x}/{y} sources. Use listFeatureLayers after loading.', {
    vectorGeoJson: booleanSchema,
    source: { type: 'string', enum: ['tileset', 'mvt'] },
    id: idSchema, name: stringSchema, url: urlSchema,
    ionAssetId: { type: 'integer', minimum: 1 },
    minZoom: { type: 'integer', minimum: 0, maximum: 22 },
    maxZoom: { type: 'integer', minimum: 0, maximum: 22 },
    extent: { type: 'array', items: numberSchema, minItems: 4, maxItems: 4 },
    featureIdProperty: stringSchema,
    flyTo: booleanSchema, clampToGround: booleanSchema,
    clampTarget: { type: 'string', enum: ['none', 'terrain', '3d-tiles', 'ground'] },
    maximumScreenSpaceError: { type: 'number', minimum: 0 },
    tileStyle: tileStyleSchema,
  }, ['source'], { untrustedContentHint: true }),
  tool('load3dTiles', 'Load 3D Tiles 1.x or 2.0 (.tileset.gltf) from URL or ion. Enable vectorGeoJson for filled MAXAR_content_geojson polygons. Set voxel for a voxel tileset URL.', {
    voxel: booleanSchema,
    vectorGeoJson: booleanSchema,
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    url: urlSchema,
    ionAssetId: { type: 'integer', minimum: 1 },
    maximumScreenSpaceError: { type: 'number', minimum: 0, default: 16 },
    heightOffset: { ...numberSchema, default: 0 },
    flyTo: booleanSchema, clampToGround: booleanSchema,
    clampTarget: { type: 'string', enum: ['none', 'terrain', '3d-tiles', 'ground'] },
    tileStyle: tileStyleSchema,
  }, [], { untrustedContentHint: true }),
  tool('load3dGaussianSplat', 'Load Gaussian splats using exactly one URL or ionAssetId. Supply position for a local ENU model.', {
    ionAssetId: positiveId, position: positionTupleSchema, flyTo: booleanSchema,
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    url: urlSchema,
    maximumScreenSpaceError: { type: 'number', minimum: 0, default: 16 },
    show: { ...booleanSchema, default: true },
  }, [], { untrustedContentHint: true }),
  tool('loadTerrain', 'Switch the Cesium terrain provider.', {
    provider: { type: 'string', enum: ['cesiumion', 'arcgis', 'flat'] },
    url: urlSchema,
    cesiumIonAssetId: { type: 'integer', minimum: 1 },
  }, ['provider'], { untrustedContentHint: true }),
  tool('loadImageryService', 'Load WMS, WMTS, XYZ, ArcGIS MapServer, or ion imagery.', {
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    url: urlSchema,
    ionAssetId: { type: 'integer', minimum: 1 },
    serviceType: { type: 'string', enum: ['wms', 'wmts', 'xyz', 'arcgis_mapserver', 'ion'] },
    layerName: { type: 'string', maxLength: 500 },
    opacity: { type: 'number', minimum: 0, maximum: 1, default: 1 },
  }, [], { untrustedContentHint: true }),
  tool('loadCzml', 'Load CZML data from inline packets or a URL.', {
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    data: {
      type: 'array',
      items: { type: 'object', additionalProperties: true },
      maxItems: 10000,
    },
    url: urlSchema,
    resourceId: idSchema,
    sourceUri: urlSchema,
    clampToGround: booleanSchema,
    flyTo: booleanSchema,
  }, [], { untrustedContentHint: true }),
  tool('loadKml', 'Load KML or KMZ data from inline text or a URL.', {
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    url: urlSchema,
    data: { type: 'string', maxLength: 10000000 },
    sourceUri: urlSchema,
    clampToGround: booleanSchema,
    flyTo: booleanSchema,
  }, [], { untrustedContentHint: true }),
  tool('setEdgeDisplayMode', 'Set surface and edge rendering mode for one or all 3D Tiles layers.', {
    tilesetId: idSchema,
    mode: { type: 'string', enum: ['surfaces_only', 'surfaces_and_edges', 'edges_only'] },
  }, ['mode']),

  // Specialized visualization
  tool('playTrajectory', 'Play a moving entity along geographic coordinate tuples.', {
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    coordinates: { type: 'array', items: positionTupleSchema, minItems: 2, maxItems: 10000 },
    durationSeconds: { ...durationSchema, default: 10 },
    trailSeconds: { ...durationSchema, default: 2 },
    label: { type: 'string', maxLength: 200 },
  }, ['coordinates']),
  tool('addHeatmap', 'Add a heatmap from GeoJSON point features.', {
    id: idSchema,
    name: { ...stringSchema, maxLength: 200 },
    data: { type: 'object' },
    resourceId: idSchema,
    radius: { type: 'number', minimum: 1, maximum: 500, default: 30 },
    gradient: { type: 'object', additionalProperties: colorSchema },
    blur: { type: 'number', minimum: 0, maximum: 1, default: 0.85 },
    maxOpacity: { type: 'number', minimum: 0, maximum: 1, default: 0.8 },
    minOpacity: { type: 'number', minimum: 0, maximum: 1, default: 0 },
    resolution: { type: 'integer', minimum: 64, maximum: 4096, default: 512 },
  }, []),

  // BIM / ion Asset Elements: managed layers retain their ion provenance.
  tool('getBimPropertyIndexStatus', 'Check whether ion has indexed the BIM properties.', bimLayer, ['layerId'], readIon),
  tool('listBimProperties', 'Discover indexed BIM property keys and types with cursor pagination.', bimPage, ['layerId'], readIon),
  tool('listBimPropertyValues', 'List distinct typed BIM property values using the exact key and type from listBimProperties.', {
    ...bimPage, propertyKey: stringSchema, type: { type: 'string', enum: ['number', 'boolean', 'string'] },
  }, ['layerId', 'propertyKey', 'type'], readIon),
  tool('listBimRevisions', 'List related ion BIM tileset revisions, newest first.', {
    ...bimLayer, page: positiveId, limit: { type: 'integer', minimum: 1, maximum: 1000 },
  }, ['layerId'], readIon),
  tool('listBimChanges', 'Read one page of an existing ion change report. Repeat filter with nextPage as page.', {
    reportAssetId: positiveId, page: positiveId, filter: { type: 'string', enum: ['Inserted', 'Updated', 'Deleted'] },
  }, ['reportAssetId'], readIon),
  tool('visualizeBimChanges', 'Highlight the complete ion report. Supply the matching pair of loaded revisions. Deleted on previous, inserted and updated on latest. Restore each with clearBimSelection.', {
    reportAssetId: positiveId, previousLayerId: idSchema, latestLayerId: idSchema, isolate: booleanSchema,
    insertedColor: colorSchema, updatedColor: colorSchema, deletedColor: colorSchema,
    maxElements: { type: 'integer', minimum: 1, maximum: 10000, default: 5000 },
  }, ['reportAssetId', 'previousLayerId', 'latestLayerId'], { openWorldHint: true }),
  tool('queryBimElements', 'Query a page of ion BIM/CAD elements. Repeat filter and includeProperties when following continuationToken. Discover keys via listBimProperties.', {
    ...bimPage, filter: bimFilter,
    includeProperties: { type: 'array', items: stringSchema, maxItems: 20, uniqueItems: true },
  }, ['layerId'], readIon),
  tool('getBimElement', 'Read full BIM element properties, native units and geolocation from ion. Use the element property returned by getSelectedTileFeature as elementId.', {
    ...bimLayer, elementId: bimId,
  }, ['layerId', 'elementId'], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
  tool('aggregateBimElements', 'Compute count, min, max, avg and sum on the ion server across ALL matching elements, not just a displayed page. total counts matched elements; each property count counts numeric values. Use exact property keys from getBimElement. No unit conversion or mixed-unit normalization.', {
    ...bimLayer, filter: bimFilter,
    propertyKeys: { type: 'array', items: { type: 'string', minLength: 1, maxLength: 500 }, minItems: 1, maxItems: 20, uniqueItems: true },
  }, ['layerId', 'propertyKeys'], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
  tool('focusBimElements', 'Frame the geographic bounds of BIM elements. Fetches ion geolocation rather than assuming geometry is loaded. Returns elements without locations. Does not move the camera if none are located.', {
    ...bimLayer, elementIds: { ...bimIds, maxItems: 50 }, duration: { type: 'number', minimum: 0, maximum: 10, default: 1.5 },
  }, ['layerId', 'elementIds'], { openWorldHint: true }),
  tool('selectBimElements', 'Highlight exact BIM element IDs on a managed ion layer. isolate=true also hides other elements. Respects existing style visibility and applies to newly streamed tiles. clearBimSelection restores the original style.', {
    ...bimLayer, elementIds: bimIds, isolate: booleanSchema, color: colorSchema,
  }, ['layerId', 'elementIds']),
  tool('filterBimElements', 'Query ALL pages matching an ion filter, then isolate and highlight those BIM elements on the map. Refuses incomplete or oversized results and keeps the previous selection. Empty results hide all features. Use aggregateBimElements for unbounded quantity statistics.', {
    ...bimLayer, filter: bimFilter, color: colorSchema,
    maxElements: { type: 'integer', minimum: 1, maximum: 10000, default: 5000 },
  }, ['layerId', 'filter'], { openWorldHint: true }),
  tool('clearBimSelection', 'Clear BIM highlighting and isolation and restore the original tileset style. updateLayerStyle also clears the BIM selection.', bimLayer, ['layerId']),
  tool('getBimTree', 'Read official ion BIM model tree children. Omit nodeKey for roots; pass opaque returned keys to navigate subject/model/category/element hierarchy.', { ...bimLayer, nodeKey: { type: 'string', minLength: 1, maxLength: 8192 } }, ['layerId'], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
  tool('getBimElementParents', 'Get root-first BIM hierarchy lineage for an exact decimal element ID.', { ...bimLayer, elementId: bimId }, ['layerId', 'elementId'], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
  tool('snapBimElement', 'Refine a geographic point against official ion BIM geometry using IonSnapService, returning precise position or snapped=false. Decimal element IDs are converted losslessly to the SDK hex format. Requires geolocated, untransformed ion geometry; no approximate fallback.', { ...bimLayer, elementId: bimId, position: positionTupleSchema, snapAperture: { type: 'number', minimum: 1, maximum: 100 } }, ['layerId', 'elementId', 'position'], { readOnlyHint: true, openWorldHint: true }),
  tool('updateVectorCollection', 'Batch-update existing owned GeoJSON primitive buffers using native setPositions, and/or set blend mode. Positions are geographic coordinates for the complete primitive range. Vertex counts/topology must not change. Streamed server tile geometry is not editable.', {
    ...bimLayer, collection: { type: 'string', enum: ['points', 'polylines', 'polygons'] },
    positions: { type: 'array', items: positionTupleSchema, minItems: 1, maxItems: 10000 },
    primitiveOffset: { type: 'integer', minimum: 0 }, primitiveCount: { type: 'integer', minimum: 1, maximum: 10000 }, blendOption,
  }, ['layerId', 'collection']),
  tool('setTilesetOptions', 'Configure native tile cache budgets, vector opacity mode, dynamic environment lighting and point cloud back-face culling on a managed tileset.', {
    ...bimLayer, cacheBytes: { type: 'integer', minimum: 0, maximum: 8589934592 }, maximumCacheOverflowBytes: { type: 'integer', minimum: 0, maximum: 8589934592 }, maximumScreenSpaceError: { type: 'number', minimum: .1, maximum: 1024 }, vectorBlendOption: blendOption, pointCloudBackFaceCulling: booleanSchema, dynamicEnvironmentMapEnabled: booleanSchema,
  }, ['layerId']),
  tool('snapToGeometry', 'Snap at a canvas CSS pixel using native Scene.snap. Reports edge/surface position or snapped=false; no approximate position is substituted. Experimental; requires GPU support.', { x: { type: 'number', minimum: 0 }, y: { type: 'number', minimum: 0 }, width: { type: 'number', minimum: 1, maximum: 100 } }, ['x', 'y'], { readOnlyHint: true }),
  tool('measureSnappedDistance', 'Measure 3D straight-line distance in meters between two canvas CSS pixels, each snapped to real geometry. Fails if either point cannot snap.', { points: { type: 'array', items: screenPoint, minItems: 2, maxItems: 2 }, width: { type: 'number', minimum: 1, maximum: 100 } }, ['points'], { readOnlyHint: true }),
  tool('setClippingPolygons', 'Replace or remove clipping polygons on a managed tileset, or on the globe when layerId is omitted. Supports holes and inverse clipping. This is local Viewer clipping, not a cloud Clipping Assist asset creation job.', {
    ...bimLayer, polygons: { type: 'array', minItems: 1, maxItems: 100, items: objectSchema({ positions: clipRing, holes: { type: 'array', maxItems: 100, items: clipRing } }, ['positions']) }, clear: booleanSchema, inverse: booleanSchema, enabled: booleanSchema,
  }),
]
