# cesium-mcp-bridge

## 1.148.1

Add ion BIM property discovery, projections, revision comparisons, native feature layers, numeric circle filters, splat shaders and 3D Tiles 2.0 voxel loading. Target CesiumJS ~1.148.1.

## 1.147.1

Restore the documented Cesium-aligned version policy: major.minor follows CesiumJS 1.147 and patch identifies MCP iterations. This release retains all BIM/geometry features and fixes from 2.0.0, including the real-asset snap-route correction. Requires CesiumJS ~1.147.0 and Node >=22.17.0. The immutable 2.0.0 release remains available for pinned users.

## 2.0.0

### Major Changes

- [#61](https://github.com/gaopengbin/cesium-mcp/pull/61) [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Raise the tested renderer and peer dependency baseline to CesiumJS ~1.147.0 (Node >=22.17.0), pin engine/core/gltf/widgets, and update built-in Viewer and example URLs. Add BIM model tree/lineage and native precise snap integration, owned vector batch setPositions and pre-render pickObject metadata, native vector blending/cache/point-cloud/environment options, GPU snapping/measurement and clipping polygons with holes. Adopt the release's emissive materials and rendering/cache fixes. Older Cesium peer ranges are intentionally removed; upgrade before using this release. Local fixtures verify SDK parity, rendered behavior, river draping and MCP/WebMCP compatibility; private ion asset validation remains separate.

### Minor Changes

- [#61](https://github.com/gaopengbin/cesium-mcp/pull/61) [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add the optional bilingual BIM toolset: official ion element queries and full-model quantity statistics, geographic focus, streamed feature highlighting/isolation, complete paginated visual filtering, and restoration of original styles. Preserve exact decimal IDs and source units; keep credentials out of tool arguments/results and errors. Include reproducible local MCP/WebMCP rendering checks without upgrading the Cesium renderer.

### Patch Changes

- [#61](https://github.com/gaopengbin/cesium-mcp/pull/61) [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Fix precise BIM snapping to use the live ion unversioned /assets/{id}/ecef and /assets/{id}/elements/{hexId}/snap routes, while keeping element queries and model trees under /v1/assets. This difference was found by real read-only acceptance on the official public Snowdon Towers RVT/IFC assets, not synthetic fixtures. Add an opt-in live MCP/browser acceptance runner and regression checks that distinguish both route families. No account assets are created or modified.

- Updated dependencies [[`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712), [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712)]:
  - cesium-mcp-contracts@0.9.0
  - cesium-mcp-telemetry@0.1.2

## 1.148.0

### Minor Changes

- [#59](https://github.com/gaopengbin/cesium-mcp/pull/59) [`311b219`](https://github.com/gaopengbin/cesium-mcp/commit/311b21938c4021af34a9daa49c2f2a256cbb666e) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add default-on usage counters with a startup/console disclosure and documented opt-out. Respect CESIUM_TELEMETRY_DISABLED, DO_NOT_TRACK, browser DNT/GPC and Node CI/test environments. Collect only random installation identifiers, package/version, OS family, known events/tools, outcomes, coarse latency and counts; never tool arguments/results, map data or credentials. Add a separate, bounded collector and authenticated aggregate reporting. Provision the collector and privacy documentation before publishing these clients.

### Patch Changes

- Updated dependencies [[`311b219`](https://github.com/gaopengbin/cesium-mcp/commit/311b21938c4021af34a9daa49c2f2a256cbb666e)]:
  - cesium-mcp-telemetry@0.1.1

## 1.147.0

### Minor Changes

- Add vector 3D Tiles and native MVT loading, metadata from clicked managed features, and expression-based layer styling including line widths. Share selection across browser and MCP Apps integrations, clear stale selection during layer lifecycle changes, and declare configurable custom data origins for map panels.

  Require CesiumJS 1.145 and support vector draping on terrain, 3D Tiles or both. Bound excessive MVT tile hierarchies, preserve existing layers on failed replacement, return applied styles with layer schemas, and preserve expressions during partial updates. Report failed browser commands as MCP errors so agents can correct their arguments. Accept Codex turns that complete after reconnect notifications and use an ephemeral HTTPS provider for the local preview.

### Patch Changes

- Add an interactive MCP Apps map resource and openCesiumMap tool with OpenAI global/thread entrypoint metadata. Map controls use existing MCP tools with isolated browser sessions; camera state, layers and selected-object properties flow back through model context, and selections can be sent to the conversation. Include a local preview host with a separate map origin for Cesium workers.

  Replace place-only search with a context-aware conversation composer. Native Apps send messages to the host conversation; local preview uses the signed-in Codex CLI for follow-up questions and real map tool execution, with visible replies and cancellation. Add polygon extrusion-height editing, including GeoJSON data-source entities, to the canonical updateEntity contract and Bridge.

  Preserve explicit browser sessions across parameterless Runtime handlers and omit absent optional layer and entity mutation fields so inline GeoJSON, updateEntity and removeEntity results satisfy their output contracts.

  Include a standalone local development plugin with bundled Runtime dependencies, map operation guidance and a repo marketplace.

  Carry embedded-map commands through app-only MCP exchanges, bundle Cesium workers for Blob startup, and version the UI resource to invalidate the earlier WebSocket-based page. This supports desktop sandbox policies that block local WebSockets and external Worker entry scripts. Preserve session discovery through secondary Runtime relays.

  Replace location-only starter cards with runnable GeoJSON choropleth, batch extruded-building and weighted-heatmap demos. Track demo-owned resources for safe switching and removal, expose their IDs in model context, and send analysis requests through the host conversation. Add an optional GeoJSON flyTo flag so multi-step workflows can control the final camera without competing automatic flights.

  Move the map defaults and demos to the United States. Add San Francisco hexagon styling, a more detailed Manhattan planning scene and Los Angeles heatmap overlays. Use genuine live Viewer screenshots as bundled card covers, with capture provenance and build-time hash checks to keep the images in sync with demo plans.

- Updated dependencies []:
  - cesium-mcp-contracts@0.8.0

## 1.146.0

### Patch Changes

- Updated dependencies [[`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05), [`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05)]:
  - cesium-mcp-contracts@0.7.0

## 1.145.3

### Patch Changes

- [#52](https://github.com/gaopengbin/cesium-mcp/pull/52) [`f9480a7`](https://github.com/gaopengbin/cesium-mcp/commit/f9480a7dc812c1c02bfa76f46bb6d9a86c358896) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Forward WebMCP execution signals through Bridge executors. Cancel pending camera and screenshot work, prevent cancelled layer and terrain loads from attaching late, and release late disposable resources. Terrain commands now await completion and report failures. Viewer registrations drain in-flight calls on unregister; use dispose() to cancel work before destroying the Viewer.

- [#50](https://github.com/gaopengbin/cesium-mcp/pull/50) [`219cb0c`](https://github.com/gaopengbin/cesium-mcp/commit/219cb0c2382a095bc359910e7fcf22a9632b7c7b) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Build and test against CesiumJS 1.145, update the built-in Viewer and examples, and allow the verified 1.145 peer dependency while retaining support for 1.143. The development and CI baseline is Node.js 22 or newer, matching CesiumJS's engine requirement.

## 1.145.2

### Patch Changes

- [#48](https://github.com/gaopengbin/cesium-mcp/pull/48) [`91ed163`](https://github.com/gaopengbin/cesium-mcp/commit/91ed1632b4db55d065e4a76678235b3e339d5c6b) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Omit absent optional layer references from tool results, including the fix from PR [#45](https://github.com/gaopengbin/cesium-mcp/issues/45). Rebuild the browser Bridge bundled with Runtime.

  Default Runtime to loopback networking. Add configurable exact host/origin allowlists and token authentication for network clients, with authenticated WebSocket connections and local relay support.

  Refresh compatible dependency versions for the Runtime HTTP adapter and Cesium HTML sanitization.

## 1.145.1

## 1.145.0

### Minor Changes

- [`33daff9`](https://github.com/gaopengbin/cesium-mcp/commit/33daff93c32e74d5476dd8d9461b33bf3ad88139) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Close the canonical output-contract loop across Contracts, Bridge, and MCP Runtime. Shared tools now advertise their canonical output schemas, return MCP structured content alongside legacy text content, and validate browser execution results with an opt-out for custom integrations. Screenshot calls also preserve their PNG image content while exposing structured metadata.

### Patch Changes

- Updated dependencies [[`33daff9`](https://github.com/gaopengbin/cesium-mcp/commit/33daff93c32e74d5476dd8d9461b33bf3ad88139)]:
  - cesium-mcp-contracts@0.6.0

## 1.144.1

## 1.144.0

### Minor Changes

- [`87bb9d2`](https://github.com/gaopengbin/cesium-mcp/commit/87bb9d22f66922b272348b534eb575993e85beb0) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Complete the domain executor registry for all 60 browser-safe Bridge tools, remove the central command switch, and preserve the internal Ion-token compatibility command outside the shared AI tool surface.

### Patch Changes

- [`0740204`](https://github.com/gaopengbin/cesium-mcp/commit/0740204eab9d031704f01a04a21e2a62a4c68425) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Move interaction, scene, and tiles command paths into domain executor registries while preserving existing command results and override behavior.

- [`477f4f7`](https://github.com/gaopengbin/cesium-mcp/commit/477f4f7d66a0a38d1e8a61e8fb330710ca726310) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Move the entity and layer command paths into domain executor registries with shared-contract coverage tests and unchanged command result shapes.

- [`6316dcf`](https://github.com/gaopengbin/cesium-mcp/commit/6316dcf1bc3e0c0bc8d5bae6dd1c281808fdb12e) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Move the view and advanced-camera command paths into domain executor registries while preserving command results and user override precedence.

- [`98f980b`](https://github.com/gaopengbin/cesium-mcp/commit/98f980bf447f2091625ed4772b7fb02235159529) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Isolate browser sessions with exact fail-closed routing and response ownership, and strengthen Bridge disposal by cancelling pending viewer activity and releasing internal references.

- [`b2b9c92`](https://github.com/gaopengbin/cesium-mcp/commit/b2b9c92db6034e8ecb6c17f5a139ec6bf960bb30) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add shared runtime input validation, per-command Bridge executor overrides, per-Viewer state isolation, and an idempotent Bridge lifecycle cleanup API.

- Updated dependencies [[`b2b9c92`](https://github.com/gaopengbin/cesium-mcp/commit/b2b9c92db6034e8ecb6c17f5a139ec6bf960bb30)]:
  - cesium-mcp-contracts@0.5.0

## 1.143.4

## 1.143.4-next.1

## 1.143.4-next.0

### Patch Changes

- Rebuild the browser bundle with the existing heatmap.js strict-mode patch
  applied, avoiding assignment to the read-only `ImageData.data` property.

## 1.143.3

### Patch Changes

- [`2c9bfd9`](https://github.com/gaopengbin/cesium-mcp/commit/2c9bfd958503cb6d6eedaecc694bc4ac497a80ea) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Use the shared JSON Schemas as the executable source for Runtime validation and defaults, align contract fields with Bridge support and CesiumJS 1.143 behavior, and expose the corrected schemas through WebMCP.

## 1.143.2

## 1.143.1

## 1.143.0

### Minor Changes

- [`ed91e1a`](https://github.com/gaopengbin/cesium-mcp/commit/ed91e1ac3a81eb7e7e8febe588f17929ad183c2a) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add transport-neutral Cesium tool contracts and a separate native WebMCP
  adapter package, then wire both into the browser-agent example without coupling
  WebMCP to the Cesium execution bridge or backend runtime. Provide 61 browser-safe
  contracts across 12 selectable WebMCP toolsets while keeping a 15-tool core mode.
  Update the tested
  CesiumJS baseline to 1.143 and refresh the MCP v1 SDK and WebSocket runtime
  dependencies to patched versions.

## 1.142.3

### Patch Changes

- [`4879ed8`](https://github.com/gaopengbin/cesium-mcp/commit/4879ed8053ca60abc1385f19b6129d7f3b6a059a) Thanks [@gaopengbin](https://github.com/gaopengbin)! - fix(entity): derive layerId from Cesium entity.id to avoid collisions in batchAddEntities

  The layer registration path for `addMarker` / `addPolyline` / `addPolygon` /
  `addModel` and the shared `_registerEntityLayer` (billboard / box / cylinder /
  ellipse / rectangle / wall / corridor) previously built `layerId` from
  `Date.now()`. When `batchAddEntities` loops these helpers synchronously within
  the same millisecond, multiple entities collide on the same layerId. The
  consequences: `LayerManager._cesiumRefs` (a Map) silently overwrites the
  earlier Cesium entity reference, `layers` (an Array) accumulates duplicate
  records with the same id, and any subsequent `removeLayer(id)` targets the
  overwritten (last) refs — so users see the wrong entity removed, or an
  "impossible to delete" entry that keeps its Cesium visual around.

  Now each layerId is `${type}_${entity.id}` where entity.id is Cesium's own
  UUID (unique per entity, generated at `new Entity({...})` time). The fix is
  targeted at the five in-memory synchronous paths; the async loaders in
  `LayerManager` (geojson / imagery / 3dtiles / czml / kml / heatmap) keep their
  `id ?? \`type\_\${Date.now()}\`` pattern because they are naturally spaced by
  awaited fetch/load and already accept an explicit id override.

  Also wraps the batchAddEntities loop with Cesium's official batch-insert
  optimization: `viewer.entities.suspendEvents()` / `resumeEvents()`, so
  `collectionChanged` fires once for the whole batch instead of per entity.

## 1.142.2

### Patch Changes

- [`fedeac5`](https://github.com/gaopengbin/cesium-mcp/commit/fedeac5a4bb503410b45398719f2625daf7764c4) Thanks [@gaopengbin](https://github.com/gaopengbin)! - fix(view): resolve flyTo/zoomToExtent promises on cancel and via a fallback timer

  `viewer.camera.flyToBoundingSphere` / `flyTo` may fire neither `complete` nor
  `cancel` when the camera is already near the target or the flight is preempted
  by a subsequent camera command. This left the awaited promise pending forever
  and surfaced as `浏览器响应超时（30000ms）` on the runtime side.

  Both handlers now also resolve on `cancel` and install a `duration + 1s`
  fallback timer as a last resort, so the WebSocket reply is always sent back
  to the runtime.

## 1.142.1

### Patch Changes

- [`2739034`](https://github.com/gaopengbin/cesium-mcp/commit/2739034f9ee06fe1f0ebfff2f2250b3666292f62) Thanks [@gaopengbin](https://github.com/gaopengbin)! - feat(layer): split updateLayerStyle into entity/imagery/primitive channels

  Replace the single untyped layerStyle param with three typed style channels:

  - `layerStyle` — entity layer style, including mutually-exclusive GeoJSON
    thematic styles (choropleth / category / randomColor / gradient)
  - `imageryStyle` — imagery visual style (alpha, brightness, contrast, hue,
    saturation, gamma); visibility stays controlled by setLayerVisibility
  - `primitiveStyle` — GeoJSON Primitive material style (color, opacity,
    outlineColor, outlineWidth, pointSize, lineWidth)

  Runtime adds zod schemas with mutual-exclusion refinement; the bridge keeps
  matching validation guards for non-MCP callers.

## 1.139.11

### Patch Changes

- feat: screenshot adds 5s timeout fallback — if postRender doesn't fire, directly captures canvas
- feat: queryEntities computes centroid from polygon/polyline geometry for bbox matching (entities without position property)
- feat: queryEntities uses bounding box intersection instead of point containment for geometry entities
- feat: getEntityProperties extracts description, material color, polygon/polyline coordinates
- feat: getEntityProperties falls back to geometry centroid for position-less entities
- feat: layer schema extracts 3DTiles/Ion metadata (asset version, geometricError, boundingSphere center, ionAssetId)

## 1.139.10

### Patch Changes

- fix: queryEntities now searches DataSource entities (GeoJSON/CZML/KML layers) — previously only checked viewer.entities, missing all layer-loaded features
- fix: getEntityProperties now finds entities across all DataSources
- feat: highlight supports backup/restore — `clear: true` precisely restores original material/color/size
- feat: highlight supports global clear (no layerId) to restore all highlighted entities
- feat: highlight expanded from 3 to 13 entity types (added billboard, model, label, box, cylinder, ellipse, rectangle, wall, corridor)
- refactor: queryEntities deduplicates type detection via shared `detectEntityType` helper

## 1.139.9

### Patch Changes

- fix: use Cesium native APIs for flyTo/setView to fix view centering — target point now precisely centered in viewport at all pitch/heading angles
  - flyTo: replaced manual `_offsetCamera()` with `camera.flyToBoundingSphere` + `HeadingPitchRange`
  - setView: replaced offset approach with `camera.lookAt` + `lookAtTransform(Matrix4.IDENTITY)`

## 1.139.8

### Patch Changes

- feat: 9 new commands — getEntityProperties, clearAll, getLayerSchema, loadCzml, loadKml, measure, exportScene, setSceneOptions, setPostProcess
- feat: 3D Tiles styling support in updateLayerStyle
- docs: comprehensive documentation update

## 1.139.7

### Patch Changes

- chore: version bump to align with cesium-mcp-runtime v1.139.7

## 1.139.6

### Patch Changes

- feat: P0 feature pack — batchAddEntities (bulk entity creation), queryEntities (filter by name/type/bbox), viewpoint bookmarks (save/load/list), GeoJSON URL loading support

## 1.139.5

## 1.139.4

## 1.139.3

### Patch Changes

- feat: fuse CesiumGS official tools — 19 new commands (camera 4, entity-types 7, animation 8), 10 toolsets with dynamic discovery, CESIUM_TOOLSETS env var, comprehensive documentation update

## 1.139.1

### Patch Changes

- fix: addMarker auto-generates layerId, updateLayerStyle supports marker entities and labelStyle/layerStyle params, zoomToExtent uses individual number params for OpenAI compatibility
