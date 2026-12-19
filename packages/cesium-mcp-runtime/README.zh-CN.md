# cesium-mcp-runtime

1.148.1 支持 BIM 属性发现、版本差异、矢量子图层、圆点过滤、高斯泼溅着色和 3D Tiles 2.0。

**使用统计默认开启**，启动时通过 stderr 告知。设置 `CESIUM_TELEMETRY_DISABLED=1`、`DO_NOT_TRACK=1` 或传入 `--no-telemetry` 关闭。[收集范围与隐私说明](https://gaopengbin.github.io/cesium-mcp/zh-CN/guide/telemetry.html)。

[English](README.md) | **中文**

> MCP 服务器，让 AI 智能体通过模型上下文协议实时控制 Cesium 地球。

[![npm version](https://img.shields.io/npm/v/cesium-mcp-runtime.svg)](https://www.npmjs.com/package/cesium-mcp-runtime)
[![license](https://img.shields.io/npm/l/cesium-mcp-runtime.svg)](LICENSE)

> **发布通道**：`latest` 使用稳定版 MCP SDK v2，通过同一个 stdio/HTTP
> 入口同时支持 MCP `2025-11-25` 和 `2026-07-28`。
> 如果你只是想体验 “AI + Cesium”，更推荐从
> [examples/browser-agent](../../examples/browser-agent/) 开始（零后端、三分钟上手）。
> 详见 [我应该用哪种模式？](https://gaopengbin.github.io/cesium-mcp/zh-CN/guide/which-mode.html)。

## 架构

```
AI 智能体 <--MCP stdio--> cesium-mcp-runtime <--WebSocket--> 浏览器 (cesium-mcp-bridge)
AI 智能体 <--MCP HTTP---> cesium-mcp-runtime <--WebSocket--> 浏览器 (cesium-mcp-bridge)
```

运行时作为 MCP 兼容 AI 客户端（Claude Desktop、VS Code Copilot、Cursor 等）与运行 CesiumJS 的浏览器之间的桥梁。它将 MCP 工具调用转换为 WebSocket 命令，由 [cesium-mcp-bridge](https://www.npmjs.com/package/cesium-mcp-bridge) 在浏览器端执行。

npm 包会直接携带浏览器 Bridge bundle，因此 `http://localhost:9100/` 内置 Viewer 不再依赖 unpkg 回退；CesiumJS 本身仍从 Cesium 官方 CDN 加载。

普通 MCP 用户只需使用这一个包：运行 `cesium-mcp-runtime` 并打开内置 Viewer。只有开发自定义 CesiumJS 页面时，才需要单独安装 `cesium-mcp-bridge`。

支持两种传输模式：

| 传输方式 | 适用场景 | 协议 |
|----------|----------|------|
| **stdio**（默认） | 本地 AI 客户端（Claude Desktop、VS Code、Cursor） | 标准输入输出 |
| **http** | 远程/云端 MCP 客户端（Dify、自定义后端） | [Streamable HTTP](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http) |

## 矢量瓦片

通过 `CESIUM_TOOLSETS=view,entity,layer,interaction,tiles` 或 `enable_toolset` 启用 `tiles` 工具组。`loadVectorTiles` 可加载 MVT 的 `/{z}/{x}/{y}` 地址和矢量 3D Tiles；点击后用 `getSelectedTileFeature` 读取属性，再用 `updateLayerStyle` 的 `tileStyle.color`、`tileStyle.lineWidth` 修改图层。修改后通过 `getLayerSchema.metadata.tileStyle` 读回实际表达式。

矢量渲染与贴地需要 CesiumJS 1.148.1，贴地拾取优先使用原生结果，必要时使用有限额的兼容路径。MCP Apps 面板加载外部数据时须用 `CESIUM_MAP_DATA_ORIGINS` 配置准确来源。详见[矢量瓦片指南](https://gaopengbin.github.io/cesium-mcp/zh-CN/guide/vector-tiles)。

## 安装与运行

```bash
# 稳定通道（stdio 模式，默认）
npx -y cesium-mcp-runtime

# 也可以全局安装
npm install -g cesium-mcp-runtime
cesium-mcp-runtime
```

然后打开 `http://localhost:9100/` 使用内置 Viewer。默认路径不需要另外安装 Bridge。

### Streamable HTTP 模式

用于远程/云端 MCP 客户端（如 Dify）：

```bash
# 以 HTTP 传输模式启动
npx -y cesium-mcp-runtime --transport http --port 3000

# MCP 端点：POST http://localhost:3000/mcp
```

也可通过环境变量配置：

```bash
MCP_TRANSPORT=http MCP_HTTP_PORT=3000 npx -y cesium-mcp-runtime
```

HTTP 模式下默认启用全部 88 个 Cesium 命令工具（无需动态工具集发现）。

## MCP 客户端配置

### 网络访问

Runtime 的 HTTP 和 WebSocket 端口默认只监听 `127.0.0.1`。本机 MCP 客户端和 localhost 页面继续可用；直接通过 `file://` 打开的页面请改用本地 HTTP 服务。

| 环境变量 | 用途 |
|---|---|
| `CESIUM_HOST` | 监听地址，默认 `127.0.0.1`；非回环地址必须配置 `CESIUM_AUTH_TOKEN`。 |
| `CESIUM_AUTH_TOKEN` | 连接密钥。设置后所有 API 和 WebSocket 连接（包括本机客户端）均需鉴权。 |
| `CESIUM_ALLOWED_HOSTS` | 额外允许的精确主机名，逗号分隔，不带端口；默认允许回环地址和监听地址，不接受通配符。 |
| `CESIUM_ALLOWED_ORIGINS` | 允许访问的 HTTPS 页面来源，逗号分隔；默认允许回环地址的 HTTP/HTTPS 来源，不接受通配符。 |

远程访问应通过反向代理提供 HTTPS/WSS，并显式配置域名与 Viewer 来源。例如设置 `CESIUM_HOST=0.0.0.0`、`CESIUM_ALLOWED_HOSTS=maps.example.com`、`CESIUM_ALLOWED_ORIGINS=https://maps.example.com`，将生成的连接密钥放入服务端 `CESIUM_AUTH_TOKEN` 环境变量。代理需保留 Host 请求头并支持 WebSocket 升级。

MCP HTTP 和 REST 客户端发送 `Authorization: Bearer <token>`。启用鉴权后，内置 Viewer 会要求输入连接密钥，仅在当前页面持有。自定义浏览器 Bridge 使用 WebSocket 子协议传递密钥：

```js
const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(token)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const ws = new WebSocket('wss://maps.example.com/?session=demo', [
  'cesium-mcp', `cesium-token.${encoded}`,
])
```

不要把密钥放入 URL 查询参数，代理日志也不要记录 Authorization 或 `Sec-WebSocket-Protocol` 请求头。Viewer HTML 和 Bridge 脚本是公开静态资源；API 和 WebSocket 升级仍需密钥。本机第二个 Runtime 实例需配置相同密钥才能中继已有实例。浏览器 session ID 只用于选择 Viewer，不用于鉴权。

### Claude Desktop

```json
{
  "mcpServers": {
    "cesium": {
      "command": "npx",
      "args": ["-y", "cesium-mcp-runtime"],
      "env": {
        "CESIUM_WS_PORT": "9100",
        "DEFAULT_SESSION_ID": "default"
      }
    }
  }
}
```

### VS Code (Copilot)

在 `.vscode/mcp.json` 中：

```json
{
  "servers": {
    "cesium": {
      "command": "npx",
      "args": ["-y", "cesium-mcp-runtime"],
      "env": {
        "DEFAULT_SESSION_ID": "default"
      }
    }
  }
}
```

### Cursor

在 `.cursor/mcp.json` 中：

```json
{
  "mcpServers": {
    "cesium": {
      "command": "npx",
      "args": ["-y", "cesium-mcp-runtime"]
    }
  }
}
```

## MCP 工具（88 个命令工具 + 2 个发现元工具）

工具按 **14 个工具集** 组织。默认启用 4 个核心工具集（31 个工具）。可通过环境变量或由 AI 智能体在运行时动态激活额外的工具集。共享标题、行为标注、多语言描述、默认值、输入校验、对外发布的输出 Schema 和结构化结果统一从 `cesium-mcp-contracts` 的标准 JSON Schema 生成；旧客户端仍可读取文本 `content`。

### 工具集概览

| 工具集 | 工具数 | 默认启用 | 描述 |
|--------|--------|----------|------|
| `view` | 8 | 是 | 相机视角控制 + 视点书签 + 场景导出 |
| `entity` | 10 | 是 | 核心实体操作 + 批量、查询与属性查看 |
| `layer` | 10 | 是 | 图层管理（GeoJSON、Schema、样式、底图） |
| `interaction` | 3 | 是 | 截图、高亮与测量 |
| `camera` | 4 | — | 高级相机控制（环绕、注视） |
| `entity-ext` | 7 | — | 扩展实体类型（盒体、柱体、墙等） |
| `animation` | 8 | — | 动画系统（路径点、时钟、追踪、光照） |
| `tiles` | 11 | — | 3D Tiles、高斯泼溅、地形、影像服务、CZML 与 KML |
| `bim` | 16 | — | 构件属性、工程量、版本和变更报告 |
| `geometry` | 5 | — | 批量编辑、捕捉和裁剪 |
| `trajectory` | 1 | — | 轨迹回放 |
| `heatmap` | 1 | — | 热力图可视化 |
| `scene` | 3 | — | 场景选项、后处理效果与 Runtime 专属 Ion 凭据 |
| `geolocation` | 1 | — | 地理编码 — 将地址/地名转换为坐标（Nominatim/OSM） |

### 工具集配置

```json
{
  "mcpServers": {
    "cesium": {
      "command": "npx",
      "args": ["-y", "cesium-mcp-runtime"],
      "env": {
        "CESIUM_TOOLSETS": "all"
      }
    }
  }
}
```

| `CESIUM_TOOLSETS` 值 | 效果 |
|----------------------|------|
| *（未设置）* | 默认 4 个工具集（31 工具 + 2 元工具） |
| `view,entity,camera,animation` | 仅启用指定的工具集 + 2 元工具 |
| `all` | 全部 88 个命令工具，无元工具 |

### 动态发现（元工具）

非 `all` 模式下，始终注册两个元工具，AI 可在运行时按需发现并激活额外能力：

| 工具 | 描述 |
|------|------|
| `list_toolsets` | 列出所有工具集及其启用状态和包含的工具 |
| `enable_toolset` | 动态启用一个工具集 -- 新工具立即可用 |

### 视图

| 工具 | 描述 |
|------|------|
| `flyTo` | 飞行到坐标（经度、纬度、高度、朝向、俯仰、翻滚、时长） |
| `setView` | 瞬间设置相机位置 |
| `getView` | 获取当前相机状态 |
| `zoomToExtent` | 缩放到边界框（west, south, east, north） |

### 实体

| 工具 | 描述 |
|------|------|
| `addMarker` | 在坐标处添加标记 |
| `addLabel` | 在地图上添加文字标注 |
| `addModel` | 添加 3D 模型（glTF/GLB 或 Ion 资产） |
| `addPolygon` | 添加带样式的多边形 |
| `addPolyline` | 添加带样式的折线 |
| `updateEntity` | 更新实体属性 |
| `removeEntity` | 按 ID 删除实体 |

### 图层

| 工具 | 描述 |
|------|------|
| `addGeoJsonLayer` | 添加带样式的 GeoJSON（等值线、分类等） |
| `listLayers` | 列出所有图层 |
| `removeLayer` | 按 ID 删除图层 |
| `setLayerVisibility` | 切换图层可见性 |
| `updateLayerStyle` | 修改图层颜色/透明度/宽度 |
| `setBasemap` | 切换底图 |

### 相机 *（工具集: camera）*

| 工具 | 描述 |
|------|------|
| `lookAtTransform` | 环绕式相机注视某位置（朝向/俯仰/距离） |
| `startOrbit` | 开始相机环绕旋转 |
| `stopOrbit` | 停止环绕动画 |
| `setCameraOptions` | 配置相机控制器（启用/禁用旋转、缩放、倾斜） |

### 扩展实体类型 *（工具集: entity-ext）*

| 工具 | 描述 |
|------|------|
| `addBillboard` | 在指定位置添加图片图标 |
| `addBox` | 添加带尺寸和材质的 3D 盒体 |
| `addCorridor` | 添加走廊（带宽度的路径） |
| `addCylinder` | 添加圆柱体或圆锥体 |
| `addEllipse` | 添加椭圆 |
| `addRectangle` | 按地理范围添加矩形 |
| `addWall` | 沿路径添加墙体 |

### 动画 *（工具集: animation）*

| 工具 | 描述 |
|------|------|
| `createAnimation` | 创建基于时间的路径动画（实体沿路径运动） |
| `controlAnimation` | 播放或暂停当前动画 |
| `removeAnimation` | 删除动画实体 |
| `listAnimations` | 列出所有活跃的动画 |
| `updateAnimationPath` | 更新动画路径的可视属性 |
| `trackEntity` | 相机追踪实体 |
| `controlClock` | 配置 Cesium 时钟（时间范围、速度、动画状态） |
| `setGlobeLighting` | 启用/禁用地球光照和大气效果 |

### 三维数据 *（工具集: tiles）*

| 工具 | 描述 |
|------|------|
| `load3dTiles` | 从 URL 或 Ion 资产 ID 加载 3D Tiles |
| `loadTerrain` | 设置地形提供器 |
| `loadImageryService` | 添加影像服务（WMS/WMTS/XYZ/Ion） |

### 交互 *（工具集: interaction）*

| 工具 | 描述 |
|------|------|
| `screenshot` | 截取地图为 base64 PNG |
| `highlight` | 高亮图层要素 |

### 其他

| 工具 | 工具集 | 描述 |
|------|--------|------|
| `playTrajectory` | trajectory | 沿坐标路径动画播放实体运动 |
| `addHeatmap` | heatmap | 从点数据生成热力图 |

## MCP 资源

| URI | 描述 |
|-----|------|
| `cesium://scene/camera` | 当前相机位置、朝向、俯仰、翻滚 |
| `cesium://scene/layers` | 所有已加载图层列表（类型与可见性） |

## 环境变量

| 变量 | 默认值 | 描述 |
|------|--------|------|
| `CESIUM_WS_PORT` | `9100` | WebSocket 服务器端口 |
| `DEFAULT_SESSION_ID` | `default` | MCP 工具路由的首选浏览器会话 |
| `CESIUM_TOOLSETS` | *（未设置）* | 工具集激活：省略使用默认集，`all` 启用全部，或逗号分隔列表 |
| `CESIUM_LOCALE` | `en` | 工具描述语言：`en`（英文，默认）或 `zh-CN`（中文） |
| `MCP_TRANSPORT` | `stdio` | MCP 传输模式：`stdio` 或 `http` |
| `MCP_HTTP_PORT` | *（自动）* | Streamable HTTP 模式的端口（默认：`CESIUM_WS_PORT` + 100） |

## 浏览器端设置

浏览器页面需要通过 WebSocket 连接到运行时，并将命令转发给 `cesium-mcp-bridge`：

```typescript
import { CesiumBridge } from 'cesium-mcp-bridge'

const bridge = new CesiumBridge(viewer)
const ws = new WebSocket('ws://localhost:9100?session=default')

ws.onmessage = async (event) => {
  const { id, method, params } = JSON.parse(event.data)
  try {
    const result = await bridge.execute({ action: method, params })
    ws.send(JSON.stringify({ id, result }))
  } catch (error) {
    ws.send(JSON.stringify({ id, error: { message: String(error) } }))
  }
}
```

## 会话路由

多个浏览器标签页可以使用不同的会话 ID 连接到同一个运行时：

```
标签页 A: ws://localhost:9100?session=geoagent
标签页 B: ws://localhost:9100?session=demo
```

### 通过 MCP URL 路由（推荐用于 Dify 等第三方集成）

在 MCP HTTP 端点 URL 后添加 `?session=xxx`：

```
http://localhost:3216/mcp?session=geoagent
```

该连接的所有工具调用会自动路由到对应浏览器，无需在提示词或工具参数中注入 `sessionId`。

### 路由优先级

1. 工具参数中的 `sessionId`（单次调用级覆盖）
2. MCP HTTP URL 中的 `?session=xxx`（连接级）
3. `DEFAULT_SESSION_ID` 环境变量
4. 第一个已连接的浏览器（兜底）

显式路由采用失败关闭策略：工具参数或 MCP URL 指定的会话缺失、断开时，调用会直接返回错误，不会在另一个 Viewer 中执行。只有调用方没有显式选择会话时，才会使用默认会话或首个已连接浏览器。待处理响应也只接受接收命令的浏览器返回；该浏览器断线时，其请求会立即失败。

## 资源句柄

Runtime 始终注册 `storeResource`、`listResources` 和 `deleteResource`。大型 GeoJSON 或 CZML 只需存储一次，随后把返回的 `resourceId` 传给 `addGeoJsonLayer`、`addGeoJsonPrimitive`、`addLabel`、`addHeatmap` 或 `loadCzml`。

资源按照用于命令路由的浏览器 `sessionId` 隔离，默认 30 分钟过期。只有消费工具解析句柄后，资源正文才会发往浏览器；原有内联 `data` 和远程 `url` 调用保持兼容。

详见[资源句柄指南](https://gaopengbin.github.io/cesium-mcp/zh-CN/guide/resource-handles)。

## HTTP 推送 API

运行时还暴露了 HTTP 端点，用于非 MCP 集成（如 FastAPI 后端）：

```bash
curl -X POST http://localhost:9100/push \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "default", "command": {"action": "flyTo", "params": {"longitude": 116.39, "latitude": 39.91}}}'
```

## 兼容性

| 通道 | Runtime | Bridge | MCP 协议 | Cesium |
|------|---------|--------|----------|--------|
| 1.148.x | 1.148.1+（1.148.x） | 对应同步版本 | `2025-11-25` + `2026-07-28` | `~1.148.1` |
| 1.147.x | 1.147.1+（1.147.x） | 对应同步版本 | `2025-11-25` + `2026-07-28` | `~1.147.0` |
| 历史 2.0.0 | 2.0.0 | 2.0.0 | `2025-11-25` + `2026-07-28` | `~1.147.0` |
| 历史 1.148.0 | 1.148.0 | 1.148.0 | `2025-11-25` + `2026-07-28` | `~1.145.0` |

稳定版通过同一个 stdio/HTTP 入口服务两代协议，使用
`@modelcontextprotocol/server`、`@modelcontextprotocol/node` `2.0.0`。

仓库单独精确锁定官方 conformance runner，并通过以下命令验证
`2026-07-28` 的 `server-stateless` 场景：

```bash
npm run test:conformance:mcp
```

一致性测试专用诊断工具只会在上述命令中启用，不会注册到正常的 stdio、
HTTP 或浏览器 Demo Runtime 中。

## 许可证

MIT
