#!/usr/bin/env node
/** Synchronize published metadata after `changeset version`. */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const root = resolve(scriptDirectory, '..')

function readJson(relativePath) {
  return JSON.parse(readFileSync(resolve(root, relativePath), 'utf8'))
}

function writeJson(relativePath, value, compact = false) {
  const content = compact ? JSON.stringify(value) : JSON.stringify(value, null, 2)
  writeFileSync(resolve(root, relativePath), `${content}\n`, 'utf8')
}

function updateJson(relativePath, fieldPaths, version, compact = false) {
  const value = readJson(relativePath)
  for (const fieldPath of fieldPaths) {
    const parts = fieldPath.split('.')
    let target = value
    for (const part of parts.slice(0, -1)) target = target[part]
    target[parts.at(-1)] = version
  }
  writeJson(relativePath, value, compact)
  console.log(`  ${relativePath} -> ${version}`)
}

function updateEmbeddedVersion(relativePath, pattern, version) {
  const absolutePath = resolve(root, relativePath)
  const content = readFileSync(absolutePath, 'utf8')
  if (!pattern.test(content)) throw new Error(`Version field not found in ${relativePath}`)
  const updated = content.replace(pattern, `$1"${version}"`)
  if (updated !== content) writeFileSync(absolutePath, updated, 'utf8')
  console.log(`  ${relativePath} -> ${version}`)
}

const runtimeVersion = readJson('packages/cesium-mcp-runtime/package.json').version
const devVersion = readJson('packages/cesium-mcp-dev/package.json').version
const bridgeVersion = readJson('packages/cesium-mcp-bridge/package.json').version
const webMcpVersion = readJson('packages/cesium-mcp-webmcp/package.json').version

// Changesets updates workspace manifests, but does not rewrite npm's lockfile.
// Keep local workspace metadata aligned without resolving external dependencies.
const lock = readJson('package-lock.json')
for (const workspace of readJson('package.json').workspaces) {
  const manifest = readJson(`${workspace}/package.json`)
  const entry = lock.packages[workspace]
  if (!entry) throw new Error(`Workspace missing from package-lock.json: ${workspace}`)
  entry.version = manifest.version
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    if (manifest[field]) entry[field] = manifest[field]
    else delete entry[field]
  }
}
writeJson('package-lock.json', lock)

console.log('Synchronizing published server metadata')

updateJson('packages/cesium-mcp-runtime/server.json', ['version', 'packages.0.version'], runtimeVersion)
updateJson('packages/cesium-mcp-dev/server.json', ['version', 'packages.0.version'], devVersion)
updateEmbeddedVersion(
  'tools-meta.json',
  /("serverInfo"\s*:\s*\{[^}]*"version"\s*:\s*)"[^"]+"/,
  runtimeVersion,
)
updateJson('worker/server-card.json', ['serverInfo.version'], runtimeVersion)
updateJson('worker/dev-server-card.json', ['serverInfo.version'], devVersion, true)

// Keep the primary example bundles aligned with each coordinated npm release.
const browserExamplePath = resolve(root, 'examples/browser-agent/index.html')
const browserExample = readFileSync(browserExamplePath, 'utf8')
  .replace(/(BRIDGE_SCRIPT_URL = 'https:\/\/cdn\.jsdelivr\.net\/npm\/cesium-mcp-bridge@)[^/]+/, `$1${bridgeVersion}`)
  .replace(/(<script src="https:\/\/(?:cdn\.jsdelivr\.net\/npm|unpkg\.com)\/cesium-mcp-webmcp@)[^/]+/g, `$1${webMcpVersion}`)
writeFileSync(browserExamplePath, browserExample, 'utf8')

console.log('Done.')
