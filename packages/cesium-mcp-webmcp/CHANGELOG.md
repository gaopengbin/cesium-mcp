# cesium-mcp-webmcp

## 1.1.0

Use the 1.148.1 Bridge and share the new BIM, feature layer, voxel and splat contracts.

## 1.0.1

Use Bridge ~1.147.1, restoring the Cesium-aligned release line while excluding historical 1.148/2.x versions from dependency resolution. WebMCP keeps its independent semantic version.

## 1.0.0

### Major Changes

- [#61](https://github.com/gaopengbin/cesium-mcp/pull/61) [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Raise the tested renderer and peer dependency baseline to CesiumJS ~1.147.0 (Node >=22.17.0), pin engine/core/gltf/widgets, and update built-in Viewer and example URLs. Add BIM model tree/lineage and native precise snap integration, owned vector batch setPositions and pre-render pickObject metadata, native vector blending/cache/point-cloud/environment options, GPU snapping/measurement and clipping polygons with holes. Adopt the release's emissive materials and rendering/cache fixes. Older Cesium peer ranges are intentionally removed; upgrade before using this release. Local fixtures verify SDK parity, rendered behavior, river draping and MCP/WebMCP compatibility; private ion asset validation remains separate.

### Minor Changes

- [#61](https://github.com/gaopengbin/cesium-mcp/pull/61) [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add the optional bilingual BIM toolset: official ion element queries and full-model quantity statistics, geographic focus, streamed feature highlighting/isolation, complete paginated visual filtering, and restoration of original styles. Preserve exact decimal IDs and source units; keep credentials out of tool arguments/results and errors. Include reproducible local MCP/WebMCP rendering checks without upgrading the Cesium renderer.

### Patch Changes

- Updated dependencies [[`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712), [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712), [`96e04ab`](https://github.com/gaopengbin/cesium-mcp/commit/96e04ab54b56bf969f9b5e4004e16648b0d63712)]:
  - cesium-mcp-bridge@2.0.0
  - cesium-mcp-contracts@0.9.0
  - cesium-mcp-telemetry@0.1.2

## 0.6.0

### Minor Changes

- [#59](https://github.com/gaopengbin/cesium-mcp/pull/59) [`311b219`](https://github.com/gaopengbin/cesium-mcp/commit/311b21938c4021af34a9daa49c2f2a256cbb666e) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add default-on usage counters with a startup/console disclosure and documented opt-out. Respect CESIUM_TELEMETRY_DISABLED, DO_NOT_TRACK, browser DNT/GPC and Node CI/test environments. Collect only random installation identifiers, package/version, OS family, known events/tools, outcomes, coarse latency and counts; never tool arguments/results, map data or credentials. Add a separate, bounded collector and authenticated aggregate reporting. Provision the collector and privacy documentation before publishing these clients.

### Patch Changes

- Updated dependencies [[`311b219`](https://github.com/gaopengbin/cesium-mcp/commit/311b21938c4021af34a9daa49c2f2a256cbb666e)]:
  - cesium-mcp-bridge@1.148.0
  - cesium-mcp-telemetry@0.1.1

## 0.5.0

### Minor Changes

- Add vector 3D Tiles and native MVT loading, metadata from clicked managed features, and expression-based layer styling including line widths. Share selection across browser and MCP Apps integrations, clear stale selection during layer lifecycle changes, and declare configurable custom data origins for map panels.

  Require CesiumJS 1.145 and support vector draping on terrain, 3D Tiles or both. Bound excessive MVT tile hierarchies, preserve existing layers on failed replacement, return applied styles with layer schemas, and preserve expressions during partial updates. Report failed browser commands as MCP errors so agents can correct their arguments. Accept Codex turns that complete after reconnect notifications and use an ephemeral HTTPS provider for the local preview.

### Patch Changes

- Updated dependencies []:
  - cesium-mcp-bridge@1.147.0
  - cesium-mcp-contracts@0.8.0

## 0.4.0

### Minor Changes

- [#53](https://github.com/gaopengbin/cesium-mcp/pull/53) [`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Separate model-facing tool names from stable browser Bridge actions across the canonical contracts, MCP Runtime, WebMCP, and browser function-calling adapter. Existing public tool names and actions remain unchanged. Add a bilingual 61-tool naming audit and a compatibility-first migration policy for future naming improvements.

- [#53](https://github.com/gaopengbin/cesium-mcp/pull/53) [`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add session-scoped resource handles for storing GeoJSON and CZML once, then resolving `resourceId` across MCP, WebMCP, and the hosted function-calling agent.

### Patch Changes

- Updated dependencies [[`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05), [`298232d`](https://github.com/gaopengbin/cesium-mcp/commit/298232d626012bc597d07146be0e545c024d0c05)]:
  - cesium-mcp-contracts@0.7.0
  - cesium-mcp-bridge@1.146.0

## 0.3.0

### Minor Changes

- [#52](https://github.com/gaopengbin/cesium-mcp/pull/52) [`f9480a7`](https://github.com/gaopengbin/cesium-mcp/commit/f9480a7dc812c1c02bfa76f46bb6d9a86c358896) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Forward WebMCP execution signals through Bridge executors. Cancel pending camera and screenshot work, prevent cancelled layer and terrain loads from attaching late, and release late disposable resources. Terrain commands now await completion and report failures. Viewer registrations drain in-flight calls on unregister; use dispose() to cancel work before destroying the Viewer.

### Patch Changes

- [#50](https://github.com/gaopengbin/cesium-mcp/pull/50) [`219cb0c`](https://github.com/gaopengbin/cesium-mcp/commit/219cb0c2382a095bc359910e7fcf22a9632b7c7b) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Build and test against CesiumJS 1.145, update the built-in Viewer and examples, and allow the verified 1.145 peer dependency while retaining support for 1.143. The development and CI baseline is Node.js 22 or newer, matching CesiumJS's engine requirement.

- Updated dependencies [[`f9480a7`](https://github.com/gaopengbin/cesium-mcp/commit/f9480a7dc812c1c02bfa76f46bb6d9a86c358896), [`219cb0c`](https://github.com/gaopengbin/cesium-mcp/commit/219cb0c2382a095bc359910e7fcf22a9632b7c7b)]:
  - cesium-mcp-bridge@1.145.3

## 0.2.5

### Patch Changes

- [#36](https://github.com/gaopengbin/cesium-mcp/pull/36) [`5ae55e6`](https://github.com/gaopengbin/cesium-mcp/commit/5ae55e6ed0a38a84efc591428863bb0e7244c5b1) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Add a one-package Viewer integration and harden WebMCP lifecycle registration with feature detection, inspectable tool payloads, and immediate cancellation of superseded batches.

## 0.2.4

### Patch Changes

- Updated dependencies [[`33daff9`](https://github.com/gaopengbin/cesium-mcp/commit/33daff93c32e74d5476dd8d9461b33bf3ad88139)]:
  - cesium-mcp-contracts@0.6.0

## 0.2.3

### Patch Changes

- Updated dependencies [[`b2b9c92`](https://github.com/gaopengbin/cesium-mcp/commit/b2b9c92db6034e8ecb6c17f5a139ec6bf960bb30)]:
  - cesium-mcp-contracts@0.5.0

## 0.2.2

### Patch Changes

- [`2c9bfd9`](https://github.com/gaopengbin/cesium-mcp/commit/2c9bfd958503cb6d6eedaecc694bc4ac497a80ea) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Use the shared JSON Schemas as the executable source for Runtime validation and defaults, align contract fields with Bridge support and CesiumJS 1.143 behavior, and expose the corrected schemas through WebMCP.

- Updated dependencies [[`2c9bfd9`](https://github.com/gaopengbin/cesium-mcp/commit/2c9bfd958503cb6d6eedaecc694bc4ac497a80ea)]:
  - cesium-mcp-contracts@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`e1f3eaf`](https://github.com/gaopengbin/cesium-mcp/commit/e1f3eaffc009284ea67da6de2cba39f0aa419b67)]:
  - cesium-mcp-contracts@0.3.0

## 0.2.0

### Minor Changes

- [`d92a2bb`](https://github.com/gaopengbin/cesium-mcp/commit/d92a2bb0b7d55499174b596f9a41d7b92636f7ea) Thanks [@gaopengbin](https://github.com/gaopengbin)! - Publish the canonical shared tool inventory and toolset definitions, re-export them from the WebMCP adapter, and derive the Runtime toolset manifest from those contracts while keeping credential and MCP discovery tools explicitly separated.

### Patch Changes

- Updated dependencies [[`d92a2bb`](https://github.com/gaopengbin/cesium-mcp/commit/d92a2bb0b7d55499174b596f9a41d7b92636f7ea)]:
  - cesium-mcp-contracts@0.2.0
