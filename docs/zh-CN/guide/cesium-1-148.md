# CesiumJS 1.148.1 适配

Runtime、Bridge 和 Dev 的 1.148.1 使用 CesiumJS `~1.148.1`。浏览器需支持 ES2022。启用 `tiles`、`bim` 和 `layer` 工具集，或设置 `CESIUM_TOOLSETS=all`。下例中 `call` 代表调用 MCP 工具并取成功结果的 `data`。请在应用中配置有对应读取权限的 ion 凭据。示例资产的授权范围各不相同。

## 构件属性和工程量

先看索引状态，再从资产获取精确键和类型。分页时保留筛选条件和字段列表，传入上页返回的 `continuationToken`。每次最多选择 20 个不同的属性键。聚合覆盖所有匹配项，保留源单位。无数值时最小值、最大值和均值在 MCP JSON 中为 `null`。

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

## 两版 BIM 的变化

使用[官方变更检测示例](https://cesium.com/learn/bim-cad/change-detection/)中的资产。工具只读取已生成的报告，支持 `Inserted`、`Updated`、`Deleted`。用 `nextPage` 作为下一页的 `page`，保留筛选条件。可视化读取完整报告，默认最多 5,000 项，上限 10,000 项或 100 页。旧版只显示红色删除项，新版以绿色表示新增、黄色表示修改。分别清除两层选择即可还原。

会校验最近 1,000 个版本内的模型关系和顺序。报告行只有构件 ID 和操作类型，调用方需确认报告与所选两版匹配。工具不会上传模型或触发云端处理。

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

## 矢量图层

把变量换成自己的源地址。MVT 按需细化，支持 0–22 级。最小级别超过 8 时需限定范围，该级别最多覆盖 50,000 个瓦片。源图层随瓦片加载出现，必要时重新列出。名称重复时用从 0 开始的 `index`。3D Tiles 1.1 分组、MVT 源图层和带 `featureLayerName` 的 GeoJSON 共用显隐接口。要把 MAXAR_content_geojson 面渲染成填充多边形，在加载瓦片集时传 `vectorGeoJson: true`。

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

`circleStyle` 使用原生 CircleVectorPrimitive。可用 minimum 和 maximum 过滤数值，达到 threshold 后改用 aboveColor。每次调用替换圆点样式，reset 恢复普通点。命名 GeoJSON 图层用到了实验性的 `GeoJsonPrimitive.fromProvider`。贴地拾取和兼容范围见[矢量瓦片](./vector-tiles.md)。

## 高斯泼溅和 3D Tiles 2.0

着色支持 `tint`、`height`、`classification` 和 `original`。高度模式按模型局部 Z 轴分带，分类需要资产提供 FEATURE_ID_0。只接受预设着色器。加载普通 2.0 瓦片或矢量时可直接传入 .tileset.gltf 地址。体素使用 URL 和 `voxel: true`，可读字段、形状、维度并控制显隐。

```js
await call('load3dGaussianSplat', {
  id: 'station', ionAssetId: 5871434, position: [4.665889, 45.250167, 100],
})
await call('setGaussianSplatShader', { layerId: 'station', mode: 'height', interval: 12 })
await call('setGaussianSplatShader', { layerId: 'station', mode: 'original' })
await call('load3dTiles', { id: 'volume', voxel: true, url: voxelTilesetUrl })
await call('getLayerSchema', { layerId: 'volume' })
```

## 复测

以下命令使用公开示例和本机浏览器，会发出网络请求。构件和云端报告测试访问 ion。矢量测试优先读取本地缓存，包含 OpenFreeMap、Natural Earth 和官方州界数据，另有官方合成分组与体素样例。结果保存在 `artifacts/bim-live` 和 `artifacts/cesium-148`。可用 `CESIUM_TEST_USE_BUNDLED=1` 选择已安装的 Playwright Chromium。

```sh
npm run build
npm run test:bim:live -- --asset 6093105
npm run test:bim:live -- --asset 6093184
npm run test:bim:live -- --scenario changes
npm run test:bim:live -- --scenario hydro
npm run test:bim:live -- --scenario vectors
npm run test:bim:live -- --scenario splats
```
