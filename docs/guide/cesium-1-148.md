# CesiumJS 1.148.1 support

Runtime, Bridge and Dev 1.148.1 target CesiumJS `~1.148.1` and ES2022 browsers. Enable the `tiles`, `bim` and `layer` toolsets or use `CESIUM_TOOLSETS=all`. Here `call` represents an MCP invocation returning the successful result's `data`. Configure the app with ion read access to the relevant assets. The public tutorials can have different scopes.

## BIM properties and quantities

Check the index, then discover the exact key and type. For subsequent pages repeat the filter and projection with the returned `continuationToken`. Select up to 20 unique keys. Aggregations cover all matches in source units. For an empty numeric set, min, max and avg are `null` in MCP JSON.

```js
await call('load3dTiles', { id: 'model', ionAssetId: 6093105 })
const layerId = 'model'
const index = await call('getBimPropertyIndexStatus', { layerId })
const fields = await call('listBimProperties', { layerId, top: 1000 })
const volume = fields.items.find(item => item.propertyKey === 'Net Volume' && item.type === 'number')
if (index.status === 'Completed' && volume) {
  await call('listBimPropertyValues', { layerId, ...volume, top: 10 })
  const filter = { [volume.propertyKey]: { $gt: 0 } }
  await call('queryBimElements', { layerId, filter, includeProperties: [volume.propertyKey] })
  await call('aggregateBimElements', { layerId, filter, propertyKeys: [volume.propertyKey] })
}
```

## Model changes

The [official change detection sample](https://cesium.com/learn/bim-cad/change-detection/) provides these revisions and a finished report. Read `Inserted`, `Updated` or `Deleted` rows. Pass `nextPage` as `page` with the same filter. Visualization reads the full report, with a default of 5,000 changes and hard limits of 10,000 changes or 100 pages. Only deleted elements appear on the old model, in red. Green and yellow indicate inserted and updated elements on the new model. Clear both layers to restore.

The tool checks the order and relationship within the latest 1,000 revisions. Report rows supply only element IDs and operations. Verify that the report belongs to this pair. Tools read existing reports without uploading assets or starting processing jobs.

```js
await call('load3dTiles', { id: 'old', ionAssetId: 5855374, flyTo: false })
await call('load3dTiles', { id: 'new', ionAssetId: 5855380 })
await call('listBimRevisions', { layerId: 'new' })
const reportAssetId = 6236575
await call('listBimChanges', { reportAssetId, filter: 'Updated' })
await call('visualizeBimChanges', {
  previousLayerId: 'old', latestLayerId: 'new', reportAssetId, isolate: true,
})
for (const layerId of ['old', 'new']) await call('clearBimSelection', { layerId })
```

## Vector layers

Supply your own source URLs. MVT refines lazily from levels 0 to 22. For minZoom above 8, specify an extent covering at most 50,000 tiles at that minimum. List layers again as tiles arrive. Use a zero-based `index` for duplicate names. Visibility works for 3D Tiles 1.1 groups, MVT source layers and GeoJSON with a `featureLayerName`. Pass `vectorGeoJson: true` for filled MAXAR_content_geojson tile polygons.

```js
await call('loadVectorTiles', { source: 'mvt', id: 'base', url: mvtTemplate, maxZoom: 14 })
await call('listFeatureLayers', { layerId: 'base' })
await call('setFeatureLayerVisibility', { layerId: 'base', name: 'water', visible: false })
await call('addGeoJsonPrimitive', { id: 'cities', featureLayerName: 'Cities', url: citiesUrl })
await call('updateLayerStyle', {
  layerId: 'cities',
  circleStyle: { radius: 9, color: 'cyan', property: 'pop_max', minimum: 100000, threshold: 8000000, aboveColor: 'magenta' },
})
await call('updateLayerStyle', { layerId: 'cities', circleStyle: { reset: true } })
```

`circleStyle` uses CircleVectorPrimitive. Filter numeric values with minimum and maximum and switch to aboveColor at threshold. Each call replaces the circle style. Reset restores ordinary points. Named GeoJSON layers use the experimental `GeoJsonPrimitive.fromProvider`. See [vector tiles](./vector-tiles.md) for draped picking and compatibility limits.

## Gaussian splats and 3D Tiles 2.0

Choose `tint`, `height`, `classification` or `original`. Height bands use model-local Z. Classification requires FEATURE_ID_0. Only preset shaders are accepted. Use a .tileset.gltf URL directly for 2.0 tiles and vectors. For voxels, use a URL with `voxel: true` to inspect fields, shape and dimensions and toggle visibility.

```js
await call('load3dGaussianSplat', {
  id: 'station', ionAssetId: 5871434, position: [4.665889, 45.250167, 100],
})
await call('setGaussianSplatShader', { layerId: 'station', mode: 'height', interval: 12 })
await call('setGaussianSplatShader', { layerId: 'station', mode: 'original' })
await call('load3dTiles', { id: 'volume', voxel: true, url: voxelTilesetUrl })
await call('getLayerSchema', { layerId: 'volume' })
```

## Local verification

These opt-in tests use public samples, a local browser and network access. BIM and reports use ion. The vector suite prefers cached OpenFreeMap, Natural Earth and official state data, and includes synthetic groups and voxels from Cesium. See `artifacts/bim-live` and `artifacts/cesium-148` for results. Set `CESIUM_TEST_USE_BUNDLED=1` to use an installed Playwright Chromium.

```sh
npm run build
npm run test:bim:live -- --asset 6093105
npm run test:bim:live -- --asset 6093184
npm run test:bim:live -- --scenario changes
npm run test:bim:live -- --scenario hydro
npm run test:bim:live -- --scenario vectors
npm run test:bim:live -- --scenario splats
```
