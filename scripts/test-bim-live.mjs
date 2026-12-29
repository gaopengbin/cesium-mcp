import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import { resolve, join, extname, sep } from 'node:path'
import { chromium } from 'playwright'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import * as Cesium from 'cesium'

const root = resolve('.')
const arg = name => process.argv[process.argv.indexOf(name) + 1]
const publicSample = process.argv.includes('--public-sample')
const assetId = Number(process.argv.includes('--asset') ? arg('--asset') : 6093105)
assert.ok(Number.isSafeInteger(assetId) && assetId > 0)
if (publicSample) assert.ok([6093105, 6093184, 5161569].includes(assetId), 'Public mode is limited to documented official tutorial assets')
const token = publicSample ? Cesium.Ion.defaultAccessToken : process.env.CESIUM_ION_TOKEN
assert.ok(token, 'Configure CESIUM_ION_TOKEN locally, or explicitly use --public-sample')
const scenario = process.argv.includes('--scenario') ? arg('--scenario') : undefined
if (scenario) assert.ok(publicSample && ['changes', 'splats', 'vectors', 'hydro'].includes(scenario))
const output = scenario ? join(root, 'artifacts/cesium-148', scenario) : join(root, 'artifacts/bim-live', String(assetId))
await mkdir(output, { recursive: true })
const report = { checkedAt: new Date().toISOString(), assetId, credential: publicSample ? 'Official tutorial CesiumJS public sample token' : 'Locally configured token', syntheticData: false, cloudResponsesIntercepted: false, checks: [], network: [], browserErrors: [], success: false }
const redact = value => String(value).replaceAll(token, '[REDACTED]').replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED]').replace(/access_token=[^&\s"\\]+/g, 'access_token=REDACTED')
const freePort = async () => { const server = createServer(); await new Promise(done => server.listen(0, '127.0.0.1', done)); const port = server.address().port; await new Promise(done => server.close(done)); return port }
const wsPort = await freePort(), httpPort = await freePort()
let browser, page, runtime, site, client
const vectorData = new Map()
try {
  site = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    if (scenario === 'vectors' && path.startsWith('/data/')) {
      const entry = vectorData.get(path)
      if (!entry) { res.writeHead(404); res.end(); return }
      res.setHeader('Content-Type', entry.type)
      res.end(entry.bytes)
      return
    }
    if (path === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(`<!doctype html><html><head><link rel="stylesheet" href="/cesium/Widgets/widgets.css"><style>html,body,#map{height:100%;width:100%;margin:0}#note{position:fixed;top:12px;left:12px;background:#111b;color:white;padding:8px;pointer-events:none}</style><script>window.CESIUM_BASE_URL='/cesium/';window.CESIUM_MCP_TELEMETRY_DISABLED=true</script><script src="/cesium/Cesium.js"></script><script src="/bridge.js"></script></head><body><div id="map"></div><div id="note">CesiumJS 1.148.1 · ${scenario ?? 'ion BIM ' + assetId}</div><script>
      window.v=new Cesium.Viewer('map',{baseLayer:false,terrainProvider:new Cesium.EllipsoidTerrainProvider(),animation:false,timeline:false,geocoder:false,baseLayerPicker:false,infoBox:false,selectionIndicator:false,navigationHelpButton:false,homeButton:false,sceneModePicker:false});
      v.clock.currentTime=Cesium.JulianDate.fromIso8601('2026-06-21T17:00:00Z');
      window.b=new CesiumMcpBridge.CesiumBridge(v,{telemetry:false});
      window.ws=new WebSocket('ws://127.0.0.1:${wsPort}/?session=bim-live');
      ws.onmessage=async function(e){const m=JSON.parse(e.data);const result=await b.execute({action:m.method,params:m.params||{}});if(m.id)this.send(JSON.stringify({id:m.id,result}));};
      </script></body></html>`)
      return
    }
    const vendor = join(root, 'node_modules/cesium/Build/Cesium')
    const file = path === '/bridge.js' ? join(root, 'packages/cesium-mcp-bridge/dist/cesium-mcp-bridge.browser.global.js') : resolve(vendor, '.' + path.slice('/cesium'.length))
    if (path !== '/bridge.js' && (!path.startsWith('/cesium/') || !file.startsWith(vendor + sep))) { res.writeHead(404); res.end(); return }
    try { res.setHeader('Content-Type', { '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' }[extname(file)] ?? 'application/octet-stream'); res.end(await readFile(file)) } catch { res.writeHead(404); res.end() }
  })
  await new Promise(done => site.listen(0, '127.0.0.1', done))
  runtime = spawn(process.execPath, ['packages/cesium-mcp-runtime/dist/cli.js', '--transport', 'http', '--port', String(httpPort)], { env: { ...process.env, CESIUM_TELEMETRY_DISABLED: '1', CESIUM_ION_TOKEN: '', CESIUM_WS_PORT: String(wsPort), CESIUM_TOOLSETS: 'all' }, stdio: ['ignore', 'pipe', 'pipe'] })
  runtime.stdout.resume(); runtime.stderr.resume()
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://127.0.0.1:${wsPort}/api/status`)).ok) break } catch {}; await new Promise(done => setTimeout(done, 250)) }
  browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
  page = await browser.newPage({ viewport: scenario === 'splats' ? { width: 640, height: 460 } : { width: 1100, height: 800 } })
  page.on('pageerror', error => report.browserErrors.push(redact(error.message)))
  page.on('response', response => { const url = new URL(response.url()); if (url.hostname === 'api.cesium.com') report.network.push({ method: response.request().method(), path: url.pathname, status: response.status() }) })
  if (scenario) page.on('console', msg => {
    if (msg.type() === 'error') console.log('Viewer error:', redact(msg.text()).slice(0, 350))
  })
  await page.goto(`http://127.0.0.1:${site.address().port}`)
  await page.evaluate(value => { Cesium.Ion.defaultAccessToken = value }, token)
  await page.waitForFunction(() => ws.readyState === 1)
  report.renderer = await page.evaluate(() => Cesium.VERSION)
  client = new Client({ name: 'real-ion-bim-acceptance', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${httpPort}/mcp`)))
  if (scenario) await page.evaluate(() => {
    v.scene.globe.baseColor = Cesium.Color.fromCssColorString('#24384c')
    v.scene.backgroundColor = Cesium.Color.fromCssColorString('#172538')
    v.scene.skyAtmosphere.show = false
    v.scene.skyBox.show = false
    v.scene.fog.enabled = false
  })
  const invoke = async (name, params = {}) => {
    if (scenario) console.log(name)
    const response = await client.callTool({ name, arguments: { sessionId: 'bim-live', ...params } })
    if (response.isError) throw new Error(`${name}: ${redact(JSON.stringify(response.content))}`)
    const result = response.structuredContent ?? JSON.parse(response.content.find(item => item.type === 'text').text)
    assert.equal(result.success, true, `${name}: ${redact(result.error)}`)
    return result.data
  }
  const retryableReads = new Set(['listBimRevisions', 'listBimChanges', 'getBimPropertyIndexStatus', 'listBimProperties', 'listBimPropertyValues', 'queryBimElements', 'getBimElement', 'getBimTree', 'getBimElementParents', 'aggregateBimElements', 'snapBimElement'])
  const call = async (name, params = {}) => {
    for (let attempt = 0; ; attempt++) {
      try { return await invoke(name, params) }
      catch (error) {
        if (attempt >= 2 || !retryableReads.has(name) || !/timed out|HTTP (429|50[234])/.test(error.message)) throw error
        report.retries ??= []
        report.retries.push({ tool: name, retry: attempt + 1, reason: 'Transient cloud timeout/rate limit/server failure' })
        await new Promise(done => setTimeout(done, (attempt + 1) * 1000))
      }
    }
  }
  if (scenario) {
    delete report.assetId
    const { verifyScenario } = await import('./cesium-148-scenarios.mjs')
    await verifyScenario({ scenario, call, page, report, output, vectorData })
  } else await verifyModel()

  async function verifyModel() {
    await call('load3dTiles', { id: 'live-model', ionAssetId: assetId, flyTo: false })
    await page.evaluate(async () => { const tileset=b.layerManager.getCesiumRefs('live-model').tileset; await v.zoomTo(tileset) })
    await page.waitForFunction(() => b.layerManager.getCesiumRefs('live-model').tileset.tilesLoaded, undefined, { timeout: 90000 })
    await page.screenshot({ path: join(output, 'whole-model.png') })
    const one = await call('queryBimElements', { layerId: 'live-model', top: 2 })
    const two = await call('queryBimElements', { layerId: 'live-model', top: 2, continuationToken: one.continuationToken })
    assert.ok(one.total > 2 && new Set([...one.items, ...two.items].map(item => item.id)).size === 4)
    report.totalElements = one.total
    report.checks.push('Real cloud tileset load and cursor pagination through MCP HTTP/WebSocket')
    console.log(`Live asset ${assetId}: ${one.total} elements; pagination passed`)
    const roots = await call('getBimTree', { layerId: 'live-model' })
    assert.ok(roots.nodes.length)
    const children = await call('getBimTree', { layerId: 'live-model', nodeKey: roots.nodes[0].key })
    report.tree = { roots: roots.nodes.length, firstChildren: children.nodes.length }
    const propertyKey = 'Net Volume'
    const filter = { [propertyKey]: { $gt: 0 } }
    const filtered = await call('queryBimElements', { layerId: 'live-model', top: 1000, filter })
    assert.ok(filtered.total > 0)
    const layerId = 'live-model'
    const status = await call('getBimPropertyIndexStatus', { layerId })
    assert.equal(status.status, 'Completed')
    const keys = await call('listBimProperties', { layerId, top: 1000 })
    const key = keys.items.find(row => row.propertyKey === propertyKey && row.type === 'number')
    assert.ok(key)
    const values = await call('listBimPropertyValues', { layerId, ...key, top: 2 })
    assert.ok(values.continuationToken && values.items.length === 2)
    const more = await call('listBimPropertyValues', { layerId, ...key, top: 2, continuationToken: values.continuationToken })
    assert.equal(new Set([...values.items, ...more.items].map(row => row.value)).size, 4)
    const projected = await call('queryBimElements', { layerId, filter, top: 5, includeProperties: [propertyKey] })
    assert.ok(projected.items.length === 5 && projected.items.every(item => item.properties[propertyKey].value > 0))
    report.index = { status: status.status, properties: keys.total, projected: projected.items.length, distinctValuesChecked: 4 }
    report.checks.push('Real indexed BIM properties, typed value pagination and projected query')
    const selected = filtered.items.find(item => item.location) ?? filtered.items[0]
    const detail = await call('getBimElement', { layerId: 'live-model', elementId: selected.id })
    assert.ok(detail.location && typeof detail.properties[propertyKey].value === 'number')
    const first = projected.items[0]
    const projectedDetail = first.id === detail.id ? detail : await call('getBimElement', { layerId, elementId: first.id })
    assert.equal(projectedDetail.properties[propertyKey].value, first.properties[propertyKey].value)
    const parents = await call('getBimElementParents', { layerId: 'live-model', elementId: detail.id })
    assert.ok(parents.path.some(node => node.id === detail.id))
    const aggregate = await call('aggregateBimElements', { layerId: 'live-model', propertyKeys: [propertyKey], filter })
    assert.equal(aggregate.total, filtered.total)
    report.quantity = { propertyKey, units: detail.properties[propertyKey].units, matched: aggregate.total, statistics: aggregate.aggregations[0] }
    // Sum projected raw values independently across pages, including the larger sample.
    if (filtered.total <= 5000) {
      const rows = new Map()
      let continuationToken
      do {
        const batch = await call('queryBimElements', { layerId, filter, top: 250, includeProperties: [propertyKey], continuationToken })
        for (const row of batch.items) {
          const property = row.properties[propertyKey]
          assert.ok(Number.isFinite(property.value) && !rows.has(row.id))
          assert.equal(property.units, report.quantity.units)
          rows.set(row.id, property.value)
        }
        continuationToken = batch.continuationToken
        assert.ok(!continuationToken || batch.items.length > 0 && rows.size < filtered.total)
      } while (continuationToken)
      assert.equal(rows.size, aggregate.aggregations[0].count)
      const total = [...rows.values()].reduce((sum, value) => sum + value, 0)
      assert.ok(Math.abs(total - aggregate.aggregations[0].sum) < 1e-8 * Math.max(1, Math.abs(total)))
      report.quantity.independent = { numericElements: rows.size, sum: total, difference: total - aggregate.aggregations[0].sum }
    }
    report.checks.push('Real model tree/lineage, full-property units, server quantity statistics and matched count')
    console.log(`Live quantities: ${aggregate.total} matches, ${aggregate.aggregations[0].sum} ${detail.properties[propertyKey].units}`)
    await call('selectBimElements', { layerId: 'live-model', elementIds: [detail.id], isolate: true, color: '#ff8800' })
    await call('focusBimElements', { layerId: 'live-model', elementIds: [detail.id], duration: 0 })
    await page.waitForFunction(() => b.layerManager.getCesiumRefs('live-model').tileset.tilesLoaded, undefined, { timeout: 90000 })
    await page.waitForTimeout(1000)
    const hit = await page.evaluate(({ location, id }) => {
      const p = Cesium.SceneTransforms.worldToWindowCoordinates(v.scene, Cesium.Cartesian3.fromDegrees(location.center.longitude, location.center.latitude, location.center.height ?? 0))
      const candidates = [[p.x, p.y]]
      for (const radius of [4, 8, 16, 32, 64, 96, 128, 192]) for (let i = 0; i < 32; i++) candidates.push([p.x + Math.cos(i * Math.PI / 16) * radius, p.y + Math.sin(i * Math.PI / 16) * radius])
      let first
      for (const [x, y] of candidates) {
        if (x < 0 || y < 0 || x >= v.scene.canvas.clientWidth || y >= v.scene.canvas.clientHeight) continue
        const feature = v.scene.pick(new Cesium.Cartesian2(x, y))
        if (!feature?.getProperty || String(feature.getProperty('element')) !== id) continue
        const snap = v.scene.snap(new Cesium.Cartesian2(x, y), { width: 40 })
        const toGeo = position => {
          if (!position) return undefined
          const g = Cesium.Cartographic.fromCartesian(position)
          return [Cesium.Math.toDegrees(g.longitude), Cesium.Math.toDegrees(g.latitude), g.height]
        }
        const result = { x, y, color: [feature.color.red, feature.color.green, feature.color.blue], snapPosition: toGeo(snap?.surfacePosition ?? snap?.position), snappedEdge: snap?.isEdge ?? false }
        first ??= result
        if (snap?.isEdge) return result
      }
      return first
    }, { location: detail.location, id: detail.id })
    assert.ok(hit, 'Focused/isolated real component must be pickable in the rendered scene')
    assert.ok(hit.color[0] > .9 && hit.color[1] > .3 && hit.color[1] < .7 && hit.color[2] < .1)
    await page.mouse.click(hit.x, hit.y)
    const picked = await call('getSelectedTileFeature')
    assert.equal(picked.feature.properties.element, detail.id)
    await page.screenshot({ path: join(output, 'focused-highlight.png') })
    report.selection = { elementId: detail.id, label: detail.label, units: detail.properties[propertyKey].units, hit }
    report.checks.push('Real streamed BIM geometry: geographic focus, isolation, orange highlight and mouse click → exact element properties')
    console.log(`Live rendered selection: element ${detail.id}, edge snap=${hit.snappedEdge}`)
    if (hit.snapPosition) {
      report.preciseSnap = await call('snapBimElement', { layerId: 'live-model', elementId: detail.id, position: hit.snapPosition, snapAperture: 100 })
      assert.equal(report.preciseSnap.snapped, true, 'Real source-geometry refinement must hit')
      report.checks.push('Real ion ECEF and native IonSnapService source-geometry refinement returned a precise hit')
    } else throw new Error('No native snap position found on real geometry')
    const isolated = await call('filterBimElements', { layerId: 'live-model', filter, color: '#00ff00' })
    assert.equal(isolated.selected, aggregate.total, 'Visual filter must include every matching page')
    report.filteredElements = isolated.selected
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(output, 'filtered.png') })
    await call('clearBimSelection', { layerId: 'live-model' })
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(output, 'restored.png') })
    report.checks.push('Real server filter applied to map and original appearance restored')
  }
  assert.deepEqual(report.browserErrors, [])
  report.success = true
} catch (error) {
  report.error = redact(error.stack)
  process.exitCode = 1
  await page?.screenshot({ path: join(output, 'failure.png') }).catch(() => {})
} finally {
  await client?.close().catch(() => {})
  await browser?.close()
  if (runtime && runtime.exitCode === null) { runtime.kill(); await new Promise(done => runtime.once('exit', done)) }
  if (site) { site.closeAllConnections(); await new Promise(done => site.close(done)) }
  report.completedAt = new Date().toISOString()
  const serialized = redact(JSON.stringify(report, null, 2))
  await writeFile(join(output, `run-${report.checkedAt.replace(/[:.]/g, '-')}.json`), serialized)
  const exists = await access(join(output, 'acceptance.json')).then(() => true, () => false)
  if (report.success || !exists) await writeFile(join(output, 'acceptance.json'), serialized)
  console.log(JSON.stringify({ assetId: report.assetId, scenario, success: report.success, checks: report.checks, quantity: report.quantity, preciseSnap: report.preciseSnap, error: report.error }, null, 2))
}
