import * as Cesium from 'cesium'
import type { BimChange, ListBimChangesParams, VisualizeBimChangesParams } from '../types.js'
import type { LayerManager } from './layer.js'
import { context, elementId, ionAssetRequest, listBimRevisions, readIonJson, unchanged } from './bim.js'

const operations: BimChange[] = ['Inserted', 'Updated', 'Deleted']

// Equivalent to IonChangeDetectionService, with bounded reads, abort and no token in URLs.
// Only ion may supply the scoped report endpoint. A caller never supplies a URL or next link.
async function openReport(reportAssetId: number, signal?: AbortSignal) {
  if (!Number.isSafeInteger(reportAssetId) || reportAssetId < 1) throw new Error('Expected a positive report asset ID')
  const endpoint = await ionAssetRequest(reportAssetId, 'endpoint', {}, signal)
  if (endpoint.type !== 'CHANGE_DETECTION' || typeof endpoint.accessToken !== 'string' || !endpoint.accessToken || typeof endpoint.url !== 'string') {
    throw new Error('Use a completed ion CHANGE_DETECTION report asset')
  }
  if (!URL.canParse(endpoint.url)) throw new Error('Invalid ion report endpoint')
  const url = new URL(endpoint.url)
  if (url.protocol !== 'https:' || url.username || url.password || !url.pathname.endsWith('/report.json')) throw new Error('Invalid ion report endpoint')
  const base = new URL('paginated/report.json', url)
  return async (page: number, filter?: BimChange) => {
    if (!Number.isSafeInteger(page) || page < 1 || (filter !== undefined && !operations.includes(filter))) throw new Error('Invalid report page or filter')
    const target = new URL(base)
    if (page > 1) target.searchParams.set('page', String(page))
    if (filter) target.searchParams.set('filter', filter)
    const data = await readIonJson(target, endpoint.accessToken, signal)
    if (!Array.isArray(data.items) || data.items.length > 1000) throw new Error('Invalid ion change report')
    const items = data.items.map(({ id, operation }: { id: unknown; operation: BimChange }) => {
      if (!operations.includes(operation) || (filter && operation !== filter)) throw new Error('Invalid report operation')
      return { id: elementId(id), operation }
    })
    if (data.next != null) {
      if (typeof data.next !== 'string' || !URL.canParse(data.next, base)) throw new Error('Invalid report pagination')
      const next = new URL(data.next, base)
      if (next.origin !== base.origin || next.pathname !== base.pathname || next.searchParams.get('page') !== String(page + 1)
        || (next.searchParams.get('filter') ?? undefined) !== filter || !items.length) throw new Error('Invalid report pagination')
    }
    return { reportAssetId, page, items, nextPage: data.next == null ? null : page + 1 }
  }
}

export async function listBimChanges(params: ListBimChangesParams, signal?: AbortSignal) {
  const read = await openReport(params.reportAssetId, signal)
  return read(params.page ?? 1, params.filter)
}

function prepareStyle(refs: ReturnType<typeof context>, colors: Map<string, Cesium.Color>, isolate: boolean) {
  const base = refs.bimSelectionStyle && refs.tileset.style === refs.bimSelectionStyle ? refs.bimBaseStyle : refs.tileset.style
  const style = new Cesium.Cesium3DTileStyle(base?.style)
  function lookup(feature: Cesium.Cesium3DTileFeature) {
    const id = feature.getProperty('element')
    return id == null ? undefined : colors.get(String(id))
  }
  style.show = {
    evaluate: (feature: Cesium.Cesium3DTileFeature) => Boolean(base?.show?.evaluate(feature) ?? true) && (!isolate || !!lookup(feature)),
    evaluateColor: () => Cesium.Color.WHITE,
  }
  const evaluateColor = (feature: Cesium.Cesium3DTileFeature, result: Cesium.Color) => {
    const color = lookup(feature)
    return color ? Cesium.Color.clone(color, result) : base?.color?.evaluateColor(feature, result) ?? Cesium.Color.clone(Cesium.Color.WHITE, result)
  }
  style.color = { evaluateColor, evaluate: (feature: Cesium.Cesium3DTileFeature) => evaluateColor(feature, new Cesium.Color()) }
  return { base, style }
}

export async function visualizeBimChanges(viewer: Cesium.Viewer, manager: LayerManager, params: VisualizeBimChangesParams, signal?: AbortSignal) {
  const { previousLayerId, latestLayerId, reportAssetId, maxElements = 5000 } = params
  const previous = context(manager, previousLayerId)
  const latest = context(manager, latestLayerId)
  if (previous.ionAssetId === latest.ionAssetId) throw new Error('Choose two different BIM revisions')
  if (!Number.isSafeInteger(maxElements) || maxElements < 1 || maxElements > 10000) throw new Error('Invalid change limit')
  const palette = {
    Inserted: Cesium.Color.fromCssColorString(params.insertedColor ?? 'lime'),
    Updated: Cesium.Color.fromCssColorString(params.updatedColor ?? 'yellow'),
    Deleted: Cesium.Color.fromCssColorString(params.deletedColor ?? 'red'),
  }
  if (Object.values(palette).some(color => !color)) throw new Error('Invalid change highlight color')
  const before = previous.bimRevision = (previous.bimRevision ?? 0) + 1
  const after = latest.bimRevision = (latest.bimRevision ?? 0) + 1
  signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(25000)]) : AbortSignal.timeout(25000)
  const revisions = await listBimRevisions(manager, { layerId: latestLayerId, limit: 1000 }, signal)
  const ids = revisions.items.map(item => item.assetId)
  if (!ids.includes(latest.ionAssetId) || ids.indexOf(previous.ionAssetId) <= ids.indexOf(latest.ionAssetId)) {
    throw new Error('Expected related BIM revisions in chronological order (latest 1000 revisions)')
  }
  const read = await openReport(reportAssetId, signal)
  const counts = { Inserted: 0, Updated: 0, Deleted: 0 }
  const removed = new Map<string, Cesium.Color>()
  const changed = new Map<string, Cesium.Color>()
  for (let page = 1; ; page++) {
    const { items, nextPage } = await read(page)
    for (const { id, operation } of items) {
      if (removed.has(id) || changed.has(id)) throw new Error('Duplicate change ID in report')
      if (removed.size + changed.size >= maxElements) throw new Error('Change limit exceeded. Previous styles retained')
      const target = operation === 'Deleted' ? removed : changed
      target.set(id, palette[operation])
      counts[operation]++
    }
    if (!nextPage) break
    if (page >= 100) throw new Error('Report pagination limit exceeded')
  }
  unchanged(manager, previousLayerId, previous, signal)
  unchanged(manager, latestLayerId, latest, signal)
  if (before !== previous.bimRevision || after !== latest.bimRevision) throw new Error('BIM selection changed while loading report')
  const plans = [
    { refs: previous, ...prepareStyle(previous, removed, true) },
    { refs: latest, ...prepareStyle(latest, changed, params.isolate ?? false) },
  ]
  for (const { refs, base, style } of plans) {
    refs.bimBaseStyle = base
    refs.bimSelectionStyle = style
    refs.tileset.style = style
  }
  viewer.scene.requestRender()
  return {
    reportAssetId, previousLayerId, latestLayerId, counts,
    scope: 'Full report counts, not visible geometry. Check that the selected report belongs to this revision pair.',
    restore: 'Call clearBimSelection once per layer',
  }
}
