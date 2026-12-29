import { afterEach, expect, it, vi } from 'vitest'
import * as C from 'cesium'
import { LayerManager } from './layer.js'
import { clearBimSelection } from './bim.js'
import { listBimChanges, visualizeBimChanges } from './bim-changes.js'

afterEach(() => vi.unstubAllGlobals())
function setup() {
  const viewer = { scene: { requestRender: vi.fn() } } as unknown as C.Viewer
  const manager = new LayerManager(viewer)
  const style = new C.Cesium3DTileStyle({ color: "color('blue')" })
  const tilesets = [0, 1].map(() => ({ style }) as C.Cesium3DTileset)
  manager.setCesiumRefs('old', { tileset: tilesets[0]!, ionAssetId: 41 })
  manager.setCesiumRefs('new', { tileset: tilesets[1]!, ionAssetId: 42 })
  const fetcher = vi.fn(async (url: string) => {
    if (url.includes('tileset-revisions')) return Response.json({ items: [{ assetId: 42 }, { assetId: 41 }] })
    if (url.includes('/endpoint')) return Response.json({ type: 'CHANGE_DETECTION', accessToken: 'scoped', url: 'https://assets.ion.cesium.com/10/report.json' })
    if (url.includes('page=2')) return Response.json({ items: [{ id: '9007199254740993', operation: 'Deleted' }] })
    return Response.json({ items: [{ id: '3', operation: 'Updated' }, { id: '4', operation: 'Inserted' }], next: 'report.json?page=2' })
  })
  vi.stubGlobal('fetch', fetcher)
  const params = { previousLayerId: 'old', latestLayerId: 'new', reportAssetId: 10 }
  return { manager, viewer, params, style, old: tilesets[0]!, current: tilesets[1]!, fetcher }
}
const feature = (id: bigint) => ({ getProperty: () => id }) as unknown as C.Cesium3DTileFeature

it('renders all report pages on the appropriate model, preserving IDs and styles', async () => {
  const { manager, viewer, params, old, current, style } = setup()
  const result = await visualizeBimChanges(viewer, manager, params)
  expect(result.counts).toEqual({ Inserted: 1, Updated: 1, Deleted: 1 })
  expect(old.style!.show.evaluate(feature(9007199254740993n))).toBe(true)
  expect(old.style!.show.evaluate(feature(3n))).toBe(false)
  expect(current.style!.color.evaluateColor(feature(4n), new C.Color())).toEqual(C.Color.LIME)
  expect(current.style!.color.evaluateColor(feature(3n), new C.Color())).toEqual(C.Color.YELLOW)
  for (const layerId of ['old', 'new']) clearBimSelection(viewer, manager, { layerId })
  expect(old.style).toBe(style)
  expect(current.style).toBe(style)
})
it('does not touch either model on invalid revision order or overflow', async () => {
  const { manager, viewer, params, old, current, style } = setup()
  await expect(visualizeBimChanges(viewer, manager, { ...params, maxElements: 2 })).rejects.toThrow(/limit/)
  await expect(visualizeBimChanges(viewer, manager, { ...params, previousLayerId: 'new', latestLayerId: 'old' })).rejects.toThrow(/revision/)
  expect(old.style).toBe(style)
  expect(current.style).toBe(style)
})
it('does not apply a stale report after a layer is replaced or a selection is cleared', async () => {
  const { manager, viewer, params, old, current, style } = setup()
  const first = visualizeBimChanges(viewer, manager, params)
  clearBimSelection(viewer, manager, { layerId: 'old' })
  await expect(first).rejects.toThrow(/selection changed/)
  const second = visualizeBimChanges(viewer, manager, params)
  manager.setCesiumRefs('old', { tileset: current, ionAssetId: 43 })
  await expect(second).rejects.toThrow(/replaced/)
  expect(current.style).toBe(style)
  expect(old.style).toBe(style)
})
it('never follows a foreign next URL or exposes the scoped report credential', async () => {
  const { fetcher } = setup()
  fetcher.mockResolvedValueOnce(Response.json({ type: 'CHANGE_DETECTION', accessToken: 'scoped', url: 'https://assets.ion.cesium.com/10/report.json' }))
    .mockResolvedValueOnce(Response.json({ items: [], next: 'https://example.org/report.json?page=2' }))
  await expect(listBimChanges({ reportAssetId: 10 })).rejects.toThrow(/pagination/)
  expect(fetcher).toHaveBeenCalledTimes(2)
})
