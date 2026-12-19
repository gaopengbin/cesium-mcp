import assert from 'node:assert/strict'
import { join } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'

const tutorials = 'https://cesium.com/learn/bim-cad/change-detection/'
const sampleData = 'https://cesium.com/downloads/cesiumjs/releases/1.148.1/Apps/SampleData/'
async function sample(url) {
  const result = await fetch(url, { signal: AbortSignal.timeout(45000) })
  assert.equal(result.status, 200)
  return Buffer.from(await result.arrayBuffer())
}

export async function verifyScenario({ scenario, call, page, report, output, vectorData }) {
  assert.equal(report.renderer, '1.148.1')
  report.scenario = scenario
  async function shot(name) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: join(output, name + '.png'), timeout: 120000 })
  }
  async function visible(id) {
    await page.waitForFunction(id => {
      const tileset = b.layerManager.getCesiumRefs(id).tileset
      return tileset.tilesLoaded && tileset._selectedTiles.length > 0
    }, id, { timeout: 90000 })
  }
  async function zoom(id, distance) {
    await page.evaluate(async ({ id, distance }) => {
      const target = b.layerManager.getCesiumRefs(id).tileset
      await v.zoomTo(target, distance ? new Cesium.HeadingPitchRange(0, -0.45, distance) : undefined)
    }, { id, distance })
    await visible(id)
  }
  async function colors() {
    return page.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = v.canvas.width
      canvas.height = v.canvas.height
      const ctx = canvas.getContext('2d')
      v.scene.requestRender()
      v.render()
      ctx.drawImage(v.canvas, 0, 0)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      const counts = { red: 0, green: 0, yellow: 0, cyan: 0, magenta: 0, orange: 0 }
      let x, y
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, blue] = [data[i], data[i + 1], data[i + 2]]
        if (r > 80 && g < r * .35 && blue < r * .35) counts.red++
        if (g > 80 && r < g * .35 && blue < g * .35) counts.green++
        if (r > 80 && g > 80 && Math.abs(r - g) < 35 && blue < r * .35) counts.yellow++
        if (g > 100 && blue > 110 && r < 40) counts.cyan++
        if (r > 120 && blue > 120 && g < 60) {
          counts.magenta++
          if (x === undefined && i / 4 > canvas.width * 100) {
            x = i / 4 % canvas.width
            y = Math.floor(i / 4 / canvas.width)
          }
        }
        if (r > 140 && g > 50 && g < 180 && blue < 35) counts.orange++
      }
      return { ...counts, x, y }
    })
  }
  if (scenario === 'changes') {
    // Use the public, read-only sample from the official tutorial only in this opt-in test.
    const source = (await sample(tutorials)).toString()
    const encoded = source.match(/sandcastle\.cesium\.com\/#c=([^"]+)/)?.[1]
    assert.ok(encoded)
    const example = inflateRawSync(Buffer.from(encoded, 'base64')).toString()
    const token = example.match(/eyJ[\w.-]+/)?.[0]
    assert.ok(token && example.includes('reportAssetId = 6236575'))
    report.credential = 'Public change detection tutorial sample'
    await page.evaluate(token => { Cesium.Ion.defaultAccessToken = token }, token)
    const reportAssetId = 6236575
    report.assets = [5855374, 5855380, reportAssetId]
    for (const [id, ionAssetId] of [['old', 5855374], ['new', 5855380]]) {
      await call('load3dTiles', { id, ionAssetId, flyTo: false })
    }
    await zoom('new', 19)
    await page.evaluate(() => {
      const sphere = b.layerManager.getCesiumRefs('new').tileset.boundingSphere
      v.camera.viewBoundingSphere(sphere, new Cesium.HeadingPitchRange(-0.85, -0.62, 19))
      v.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    })
    await visible('old')
    const revisions = await call('listBimRevisions', { layerId: 'new' })
    assert.deepEqual(revisions.items.slice(0, 2).map(row => row.assetId), [5855380, 5855374])
    const rows = await call('listBimChanges', { reportAssetId })
    const updated = await call('listBimChanges', { reportAssetId, filter: 'Updated' })
    assert.ok(updated.items.length && updated.items.every(row => row.operation === 'Updated'))
    const result = await call('visualizeBimChanges', { previousLayerId: 'old', latestLayerId: 'new', reportAssetId, isolate: true })
    report.counts = result.counts
    assert.equal(result.counts.Updated, updated.items.length)
    assert.equal(Object.values(result.counts).reduce((a, b) => a + b), rows.items.length)
    await shot('highlight')
    report.pixels = await colors()
    console.log(report.counts, report.pixels)
    await call('setLayerVisibility', { id: 'new', visible: false })
    await shot('deleted')
    report.deletedPixels = (await colors()).red
    assert.ok(report.pixels.green > 10 && report.deletedPixels > 10 && report.pixels.yellow > 10)
    await call('setLayerVisibility', { id: 'new', visible: true })
    for (const layerId of ['old', 'new']) await call('clearBimSelection', { layerId })
    await call('setLayerVisibility', { id: 'old', visible: false })
    await shot('restored')
    assert.ok(await page.evaluate(() => ['old', 'new'].every(id => !b.layerManager.getCesiumRefs(id).tileset.style)))
    report.checks.push('Official model revisions and report, filtered read, three rendered colors and style restoration')
  }
  if (scenario === 'splats') {
    report.assets = [5871434]
    await call('load3dGaussianSplat', { id: 'splats', ionAssetId: 5871434, position: [4.665889, 45.250167, 100], flyTo: false })
    await zoom('splats', 200)
    await page.evaluate(() => { v.scene.globe.show = false; v.targetFrameRate = 6 })
    for (let i = 0; i < 60; i++) {
      const stats = await page.evaluate(() => {
        const t = b.layerManager.getCesiumRefs('splats').tileset
        const p = t.gaussianSplatPrimitive
        return { selected: t._selectedTiles.length, count: p?._numSplats, ready: !!p?._drawCommand, ids: p?._featureIdCount, frame: v.scene.frameState.frameNumber }
      })
      if (!(i % 5)) console.log(stats)
      if (stats.ready && stats.count > 0) {
        report.splats = stats
        break
      }
      await page.waitForTimeout(1000)
    }
    assert.ok(report.splats?.count > 0, 'Wait for GPU splat sorting and texture upload')
    await shot('before')
    report.pixels = {}
    for (const mode of ['tint', 'height', 'classification', 'original']) {
      await call('setGaussianSplatShader', { layerId: 'splats', mode, color: '#ff00ff', interval: 12 })
      await shot(mode)
      report.pixels[mode] = await colors()
      console.log(mode, report.pixels[mode])
    }
    assert.ok(report.pixels.tint.magenta > report.pixels.original.magenta + 100)
    assert.ok(report.pixels.height.cyan > 50)
    assert.ok(report.pixels.classification.cyan > report.pixels.original.cyan + 50)
    report.checks.push('Official substation splats, ENU placement, tint, height, classification and reset')
  }
  async function vectors() {
    const base = new URL('/data/', page.url()).href
    const tilesUrl = sampleData + 'vector/sample-us-states-2.0.tileset.gltf'
    const mvtUrl = 'https://tiles.openfreemap.org/planet/latest/0/0/0.pbf'
    const naturalEarth = 'https://api.github.com/repos/nvkelso/natural-earth-vector/contents/geojson/'
    const geoUrl = naturalEarth + 'ne_110m_rivers_lake_centerlines.geojson'
    const placesUrl = naturalEarth + 'ne_110m_populated_places_simple.geojson'
    const groups = 'Cesium3DTiles/Layers/geojson/'
    const voxel = 'Cesium3DTiles/Voxel/VoxelBox3DTiles2/'
    const fixtures = [
      ...['center.geojson', 'layer_ll.json', 'layer_lr.json', 'layer_ul.json', 'layer_ur.json',
        'lines.geojson', 'mixed_lines.geojson', 'mixed_points.geojson', 'mixed_polygons.geojson',
        'points.geojson', 'polygons.geojson', 'tileset.json'].map(file => groups + file),
      ...['content/0/0/0/0.gltf', 'content/0/0/0/a.bin', 'subtrees/0/0/0/0.subtree.gltf',
        'voxels.tileset.gltf'].map(file => voxel + file),
    ]
    const nycUrl = 'https://tiles.openfreemap.org/planet/latest/14/4823/6160.pbf'
    report.sources = [tilesUrl, mvtUrl, nycUrl, geoUrl, placesUrl]
    report.syntheticData = 'Official groups and voxel fixtures only'
    report.officialFixtures = [sampleData + groups + 'tileset.json', sampleData + voxel + 'voxels.tileset.gltf']
    const inputs = [
      ['vector/sample-us-states-2.0.tileset.gltf', tilesUrl, 'model/gltf+json'],
      ['vector/sample-us-states-2.0.glb', tilesUrl.replace('.tileset.gltf', '.glb'), 'model/gltf-binary'],
      ['0/0/0.pbf', mvtUrl, 'application/vnd.mapbox-vector-tile'],
      ['14/4823/6160.pbf', nycUrl, 'application/vnd.mapbox-vector-tile'],
      ['natural-earth-rivers.geojson', geoUrl, 'application/json'],
      ['places.geojson', placesUrl, 'application/json'],
      ...fixtures.map(file => [file, sampleData + file, file.endsWith('.bin') ? 'application/octet-stream' : 'application/json']),
    ]
    await Promise.all(inputs.map(async ([file, url, type]) => {
      const bytes = await readFile(join('artifacts/vector-tiles', file)).catch(async () => {
        const source = await sample(url)
        return url.startsWith(naturalEarth) ? Buffer.from(JSON.parse(source.toString()).content, 'base64') : source
      })
      vectorData.set('/data/' + file, { bytes, type })
    }))
    await call('loadVectorTiles', {
      source: 'tileset', id: 'states', url: base + inputs[0][0], flyTo: false, tileStyle: { color: "color('#ff00ff')" },
    })
    await call('setView', { longitude: -98, latitude: 38, height: 6500000, pitch: -90 })
    await visible('states')
    await shot('states')
    report.states = await colors()
    console.log('states', report.states)
    assert.ok(report.states.magenta > 100)
    await call('removeLayer', { id: 'states' })
    await call('addGeoJsonPrimitive', { id: 'rivers', featureLayerName: 'Natural Earth', url: base + 'natural-earth-rivers.geojson', flyTo: false })
    const geo = await call('listFeatureLayers', { layerId: 'rivers' })
    assert.equal(geo.items[0].name, 'Natural Earth')
    await call('setFeatureLayerVisibility', { layerId: 'rivers', name: 'Natural Earth', visible: false })
    assert.equal((await call('listFeatureLayers', { layerId: 'rivers' })).items[0].visible, false)
    await call('setFeatureLayerVisibility', { layerId: 'rivers', index: 0, visible: true })
    await shot('geojson')
    await call('removeLayer', { id: 'rivers' })
    const layerId = 'cities'
    await call('addGeoJsonPrimitive', { id: layerId, featureLayerName: 'Cities', url: base + 'places.geojson', flyTo: false })
    const circleStyle = { property: 'pop_max', minimum: 100000, threshold: 8000000, radius: 10, color: '#00ffff', aboveColor: '#ff00ff', outlineWidth: 2 }
    await call('updateLayerStyle', { layerId, circleStyle })
    await shot('cities')
    report.cities = await colors()
    console.log('cities', report.cities)
    assert.ok(report.cities.cyan > 100 && report.cities.magenta > 100)
    await call('updateLayerStyle', { layerId, circleStyle: { ...circleStyle, minimum: 8000000 } })
    await shot('cities-filtered')
    report.filteredCities = await colors()
    assert.ok(report.filteredCities.cyan === 0 && report.filteredCities.magenta > 100)
    await page.mouse.click(report.filteredCities.x + 1, report.filteredCities.y + 3)
    const picked = await call('getSelectedTileFeature')
    assert.equal(picked.feature?.layerId, layerId)
    assert.ok(picked.feature.properties.pop_max >= 8000000)
    report.city = picked.feature.properties.name
    await call('setFeatureLayerVisibility', { layerId, index: 0, visible: false })
    assert.equal((await colors()).magenta, 0)
    await call('setFeatureLayerVisibility', { layerId, index: 0, visible: true })
    await call('updateLayerStyle', { layerId, circleStyle: { reset: true } })
    assert.equal((await colors()).magenta, 0)
    await call('removeLayer', { id: layerId })
    report.checks.push('Natural Earth cities, numeric population filter, threshold colors, layer toggling and reset')
    await call('loadVectorTiles', { id: 'mvt', source: 'mvt', url: base + '{z}/{x}/{y}.pbf', maxZoom: 0, flyTo: false, tileStyle: { color: "color('#00ffff')", lineWidth: '4' } })
    await page.waitForFunction(() => b.layerManager.getCesiumRefs('mvt').provider.featureLayers.length > 1)
    const layers = await call('listFeatureLayers', { layerId: 'mvt' })
    report.mvt = layers.items
    await shot('mvt')
    const water = layers.items.find(layer => layer.name === 'water')
    assert.ok(water)
    report.visible = await colors()
    await call('setFeatureLayerVisibility', { layerId: 'mvt', name: 'water', visible: false })
    await shot('mvt-hidden')
    report.hidden = await colors()
    console.log('MVT', layers.items, report.visible, report.hidden)
    assert.ok(report.visible.cyan > report.hidden.cyan + 50)
    const hidden = await call('listFeatureLayers', { layerId: 'mvt' })
    assert.ok(hidden.items.every(item => item.visible === (item.index !== water.index)))
    await call('setFeatureLayerVisibility', { layerId: 'mvt', index: water.index, visible: true })
    await shot('mvt-restored')
    assert.ok((await colors()).cyan > report.hidden.cyan + 50)
    report.checks.push('Official 3D Tiles 2.0 state polygons, Natural Earth GeoJSON and OpenFreeMap MVT sublayer visibility')
    await call('removeLayer', { id: 'mvt' })

    await call('setView', { longitude: -74.01489, latitude: 40.70563, height: 2250, pitch: -90 })
    await call('loadVectorTiles', {
      id: 'nyc', source: 'mvt', url: base + '{z}/{x}/{y}.pbf', minZoom: 14, maxZoom: 14,
      extent: [-74.0258, 40.6974, -74.0040, 40.7138], flyTo: false, tileStyle: { color: "color('#ff00ff')" },
    })
    await visible('nyc')
    report.nyc = (await call('listFeatureLayers', { layerId: 'nyc' })).items
    console.log('NYC', report.nyc)
    assert.ok(report.nyc.some(layer => layer.name === 'building'))
    for (const layer of report.nyc) {
      if (layer.name !== 'building') await call('setFeatureLayerVisibility', { layerId: 'nyc', index: layer.index, visible: false })
    }
    await shot('nyc')
    report.manhattanBuildings = (await colors()).magenta
    assert.ok(report.manhattanBuildings > 100)
    await call('setFeatureLayerVisibility', { layerId: 'nyc', name: 'building', visible: false })
    await page.waitForTimeout(400)
    assert.equal((await colors()).magenta, 0)
    await call('removeLayer', { id: 'nyc' })
    report.checks.push('OpenFreeMap Manhattan level 14 with a bounded minimum zoom')
    await call('setView', { longitude: -98, latitude: 38, height: 6500000, pitch: -90 })

    await call('load3dTiles', { id: 'groups', url: base + groups + 'tileset.json', vectorGeoJson: true, flyTo: false })
    await page.evaluate(async () => {
      await v.zoomTo(b.layerManager.getCesiumRefs('groups').tileset, new Cesium.HeadingPitchRange(0, -Math.PI / 2, 0))
    })
    await visible('groups')
    report.groups = (await call('listFeatureLayers', { layerId: 'groups' })).items
    console.log('groups', report.groups)
    assert.equal(report.groups.length, 4)
    await shot('groups')
    await call('setFeatureLayerVisibility', { layerId: 'groups', index: 2, visible: false })
    assert.equal((await call('listFeatureLayers', { layerId: 'groups' })).items[2].visible, false)
    await shot('groups-hidden')
    await call('removeLayer', { id: 'groups' })

    await call('load3dTiles', { id: 'voxel', url: base + voxel + 'voxels.tileset.gltf', voxel: true, flyTo: false })
    report.voxel = await call('getLayerSchema', { layerId: 'voxel' })
    console.log('voxel', report.voxel)
    assert.deepEqual(report.voxel.metadata.extras.dimensions, [2, 4, 3])
    assert.deepEqual(report.voxel.fields[0], { name: 'a', type: 'VEC4' })
    await page.evaluate(() => {
      const primitive = b.layerManager.getCesiumRefs('voxel').voxel
      v.camera.flyToBoundingSphere(primitive.boundingSphere, { duration: 0 })
    })
    await page.waitForFunction(() => b.layerManager.getCesiumRefs('voxel').voxel.ready)
    await shot('voxel')
    assert.ok((await colors()).magenta > 100)
    await call('setLayerVisibility', { id: 'voxel', visible: false })
    assert.equal(await page.evaluate(() => b.layerManager.getCesiumRefs('voxel').voxel.show), false)
    await call('removeLayer', { id: 'voxel' })
    report.checks.push('Official 3D Tiles groups, GeoJSON tile content and 3D Tiles 2.0 voxel box schema and visibility')
  }

  async function hydro() {
    report.assets = [5135960]
    await call('loadVectorTiles', {
      source: 'tileset', id: 'hydro', ionAssetId: 5135960, flyTo: false, clampTarget: 'terrain',
      tileStyle: { color: "color('#ff00ff')", lineWidth: '5' },
    })
    await call('setView', { longitude: 86.859391, latitude: 26.907291, height: 73151, pitch: -90 })
    await visible('hydro')
    await shot('rivers')
    report.before = await colors()
    console.log(report.before)
    assert.ok(report.before.magenta > 100)
    await page.mouse.click(report.before.x, report.before.y)
    const selected = await call('getSelectedTileFeature')
    report.feature = selected.feature
    assert.ok(selected.feature?.properties?.ORD_FLOW != null)
    await call('updateLayerStyle', { layerId: 'hydro', tileStyle: { color: "color('#ff8800')", lineWidth: '7' } })
    await shot('rivers-styled')
    report.after = await colors()
    assert.ok(report.after.orange > 100 && report.after.magenta < report.before.magenta / 2)
    report.checks.push('Official HydroRIVERS, terrain drape, click attributes and MCP restyling')
  }
  if (scenario === 'vectors') await vectors()
  if (scenario === 'hydro') await hydro()
}
