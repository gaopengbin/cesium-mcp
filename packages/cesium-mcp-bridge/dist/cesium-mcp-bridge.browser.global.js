var CesiumMcpBridge = (function (exports) {
  'use strict';

  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    __defProp(target, "default", { value: mod, enumerable: true }) ,
    mod
  ));

  // cesium-global:cesium
  var require_cesium = __commonJS({
    "cesium-global:cesium"(exports$1, module) {
      module.exports = globalThis.Cesium;
    }
  });

  // ../../node_modules/heatmap.js/build/heatmap.js
  var require_heatmap = __commonJS({
    "../../node_modules/heatmap.js/build/heatmap.js"(exports$1, module) {
      (function(name, context2, factory) {
        if (typeof module !== "undefined" && module.exports) {
          module.exports = factory();
        } else if (typeof define === "function" && define.amd) {
          define(factory);
        } else {
          context2[name] = factory();
        }
      })("h337", exports$1, function() {
        var HeatmapConfig = {
          defaultRadius: 40,
          defaultRenderer: "canvas2d",
          defaultGradient: { 0.25: "rgb(0,0,255)", 0.55: "rgb(0,255,0)", 0.85: "yellow", 1: "rgb(255,0,0)" },
          defaultMaxOpacity: 1,
          defaultMinOpacity: 0,
          defaultBlur: 0.85,
          defaultXField: "x",
          defaultYField: "y",
          defaultValueField: "value",
          plugins: {}
        };
        var Store = (function StoreClosure() {
          var Store2 = function Store3(config) {
            this._coordinator = {};
            this._data = [];
            this._radi = [];
            this._min = 10;
            this._max = 1;
            this._xField = config["xField"] || config.defaultXField;
            this._yField = config["yField"] || config.defaultYField;
            this._valueField = config["valueField"] || config.defaultValueField;
            if (config["radius"]) {
              this._cfgRadius = config["radius"];
            }
          };
          var defaultRadius = HeatmapConfig.defaultRadius;
          Store2.prototype = {
            // when forceRender = false -> called from setData, omits renderall event
            _organiseData: function(dataPoint, forceRender) {
              var x = dataPoint[this._xField];
              var y = dataPoint[this._yField];
              var radi = this._radi;
              var store = this._data;
              var max = this._max;
              var min = this._min;
              var value = dataPoint[this._valueField] || 1;
              var radius = dataPoint.radius || this._cfgRadius || defaultRadius;
              if (!store[x]) {
                store[x] = [];
                radi[x] = [];
              }
              if (!store[x][y]) {
                store[x][y] = value;
                radi[x][y] = radius;
              } else {
                store[x][y] += value;
              }
              var storedVal = store[x][y];
              if (storedVal > max) {
                if (!forceRender) {
                  this._max = storedVal;
                } else {
                  this.setDataMax(storedVal);
                }
                return false;
              } else if (storedVal < min) {
                if (!forceRender) {
                  this._min = storedVal;
                } else {
                  this.setDataMin(storedVal);
                }
                return false;
              } else {
                return {
                  x,
                  y,
                  value,
                  radius,
                  min,
                  max
                };
              }
            },
            _unOrganizeData: function() {
              var unorganizedData = [];
              var data = this._data;
              var radi = this._radi;
              for (var x in data) {
                for (var y in data[x]) {
                  unorganizedData.push({
                    x,
                    y,
                    radius: radi[x][y],
                    value: data[x][y]
                  });
                }
              }
              return {
                min: this._min,
                max: this._max,
                data: unorganizedData
              };
            },
            _onExtremaChange: function() {
              this._coordinator.emit("extremachange", {
                min: this._min,
                max: this._max
              });
            },
            addData: function() {
              if (arguments[0].length > 0) {
                var dataArr = arguments[0];
                var dataLen = dataArr.length;
                while (dataLen--) {
                  this.addData.call(this, dataArr[dataLen]);
                }
              } else {
                var organisedEntry = this._organiseData(arguments[0], true);
                if (organisedEntry) {
                  if (this._data.length === 0) {
                    this._min = this._max = organisedEntry.value;
                  }
                  this._coordinator.emit("renderpartial", {
                    min: this._min,
                    max: this._max,
                    data: [organisedEntry]
                  });
                }
              }
              return this;
            },
            setData: function(data) {
              var dataPoints = data.data;
              var pointsLen = dataPoints.length;
              this._data = [];
              this._radi = [];
              for (var i = 0; i < pointsLen; i++) {
                this._organiseData(dataPoints[i], false);
              }
              this._max = data.max;
              this._min = data.min || 0;
              this._onExtremaChange();
              this._coordinator.emit("renderall", this._getInternalData());
              return this;
            },
            removeData: function() {
            },
            setDataMax: function(max) {
              this._max = max;
              this._onExtremaChange();
              this._coordinator.emit("renderall", this._getInternalData());
              return this;
            },
            setDataMin: function(min) {
              this._min = min;
              this._onExtremaChange();
              this._coordinator.emit("renderall", this._getInternalData());
              return this;
            },
            setCoordinator: function(coordinator) {
              this._coordinator = coordinator;
            },
            _getInternalData: function() {
              return {
                max: this._max,
                min: this._min,
                data: this._data,
                radi: this._radi
              };
            },
            getData: function() {
              return this._unOrganizeData();
            }
            /*,
            
                  TODO: rethink.
            
                getValueAt: function(point) {
                  var value;
                  var radius = 100;
                  var x = point.x;
                  var y = point.y;
                  var data = this._data;
            
                  if (data[x] && data[x][y]) {
                    return data[x][y];
                  } else {
                    var values = [];
                    // radial search for datapoints based on default radius
                    for(var distance = 1; distance < radius; distance++) {
                      var neighbors = distance * 2 +1;
                      var startX = x - distance;
                      var startY = y - distance;
            
                      for(var i = 0; i < neighbors; i++) {
                        for (var o = 0; o < neighbors; o++) {
                          if ((i == 0 || i == neighbors-1) || (o == 0 || o == neighbors-1)) {
                            if (data[startY+i] && data[startY+i][startX+o]) {
                              values.push(data[startY+i][startX+o]);
                            }
                          } else {
                            continue;
                          } 
                        }
                      }
                    }
                    if (values.length > 0) {
                      return Math.max.apply(Math, values);
                    }
                  }
                  return false;
                }*/
          };
          return Store2;
        })();
        var Canvas2dRenderer = (function Canvas2dRendererClosure() {
          var _getColorPalette = function(config) {
            var gradientConfig = config.gradient || config.defaultGradient;
            var paletteCanvas = document.createElement("canvas");
            var paletteCtx = paletteCanvas.getContext("2d");
            paletteCanvas.width = 256;
            paletteCanvas.height = 1;
            var gradient = paletteCtx.createLinearGradient(0, 0, 256, 1);
            for (var key in gradientConfig) {
              gradient.addColorStop(key, gradientConfig[key]);
            }
            paletteCtx.fillStyle = gradient;
            paletteCtx.fillRect(0, 0, 256, 1);
            return paletteCtx.getImageData(0, 0, 256, 1).data;
          };
          var _getPointTemplate = function(radius, blurFactor) {
            var tplCanvas = document.createElement("canvas");
            var tplCtx = tplCanvas.getContext("2d");
            var x = radius;
            var y = radius;
            tplCanvas.width = tplCanvas.height = radius * 2;
            if (blurFactor == 1) {
              tplCtx.beginPath();
              tplCtx.arc(x, y, radius, 0, 2 * Math.PI, false);
              tplCtx.fillStyle = "rgba(0,0,0,1)";
              tplCtx.fill();
            } else {
              var gradient = tplCtx.createRadialGradient(x, y, radius * blurFactor, x, y, radius);
              gradient.addColorStop(0, "rgba(0,0,0,1)");
              gradient.addColorStop(1, "rgba(0,0,0,0)");
              tplCtx.fillStyle = gradient;
              tplCtx.fillRect(0, 0, 2 * radius, 2 * radius);
            }
            return tplCanvas;
          };
          var _prepareData = function(data) {
            var renderData = [];
            var min = data.min;
            var max = data.max;
            var radi = data.radi;
            var data = data.data;
            var xValues = Object.keys(data);
            var xValuesLen = xValues.length;
            while (xValuesLen--) {
              var xValue = xValues[xValuesLen];
              var yValues = Object.keys(data[xValue]);
              var yValuesLen = yValues.length;
              while (yValuesLen--) {
                var yValue = yValues[yValuesLen];
                var value = data[xValue][yValue];
                var radius = radi[xValue][yValue];
                renderData.push({
                  x: xValue,
                  y: yValue,
                  value,
                  radius
                });
              }
            }
            return {
              min,
              max,
              data: renderData
            };
          };
          function Canvas2dRenderer2(config) {
            var container = config.container;
            var shadowCanvas = this.shadowCanvas = document.createElement("canvas");
            var canvas = this.canvas = config.canvas || document.createElement("canvas");
            this._renderBoundaries = [1e4, 1e4, 0, 0];
            var computed = getComputedStyle(config.container) || {};
            canvas.className = "heatmap-canvas";
            this._width = canvas.width = shadowCanvas.width = config.width || +computed.width.replace(/px/, "");
            this._height = canvas.height = shadowCanvas.height = config.height || +computed.height.replace(/px/, "");
            this.shadowCtx = shadowCanvas.getContext("2d");
            this.ctx = canvas.getContext("2d");
            canvas.style.cssText = shadowCanvas.style.cssText = "position:absolute;left:0;top:0;";
            container.style.position = "relative";
            container.appendChild(canvas);
            this._palette = _getColorPalette(config);
            this._templates = {};
            this._setStyles(config);
          }
          Canvas2dRenderer2.prototype = {
            renderPartial: function(data) {
              if (data.data.length > 0) {
                this._drawAlpha(data);
                this._colorize();
              }
            },
            renderAll: function(data) {
              this._clear();
              if (data.data.length > 0) {
                this._drawAlpha(_prepareData(data));
                this._colorize();
              }
            },
            _updateGradient: function(config) {
              this._palette = _getColorPalette(config);
            },
            updateConfig: function(config) {
              if (config["gradient"]) {
                this._updateGradient(config);
              }
              this._setStyles(config);
            },
            setDimensions: function(width, height) {
              this._width = width;
              this._height = height;
              this.canvas.width = this.shadowCanvas.width = width;
              this.canvas.height = this.shadowCanvas.height = height;
            },
            _clear: function() {
              this.shadowCtx.clearRect(0, 0, this._width, this._height);
              this.ctx.clearRect(0, 0, this._width, this._height);
            },
            _setStyles: function(config) {
              this._blur = config.blur == 0 ? 0 : config.blur || config.defaultBlur;
              if (config.backgroundColor) {
                this.canvas.style.backgroundColor = config.backgroundColor;
              }
              this._width = this.canvas.width = this.shadowCanvas.width = config.width || this._width;
              this._height = this.canvas.height = this.shadowCanvas.height = config.height || this._height;
              this._opacity = (config.opacity || 0) * 255;
              this._maxOpacity = (config.maxOpacity || config.defaultMaxOpacity) * 255;
              this._minOpacity = (config.minOpacity || config.defaultMinOpacity) * 255;
              this._useGradientOpacity = !!config.useGradientOpacity;
            },
            _drawAlpha: function(data) {
              var min = this._min = data.min;
              var max = this._max = data.max;
              var data = data.data || [];
              var dataLen = data.length;
              var blur = 1 - this._blur;
              while (dataLen--) {
                var point = data[dataLen];
                var x = point.x;
                var y = point.y;
                var radius = point.radius;
                var value = Math.min(point.value, max);
                var rectX = x - radius;
                var rectY = y - radius;
                var shadowCtx = this.shadowCtx;
                var tpl;
                if (!this._templates[radius]) {
                  this._templates[radius] = tpl = _getPointTemplate(radius, blur);
                } else {
                  tpl = this._templates[radius];
                }
                var templateAlpha = (value - min) / (max - min);
                shadowCtx.globalAlpha = templateAlpha < 0.01 ? 0.01 : templateAlpha;
                shadowCtx.drawImage(tpl, rectX, rectY);
                if (rectX < this._renderBoundaries[0]) {
                  this._renderBoundaries[0] = rectX;
                }
                if (rectY < this._renderBoundaries[1]) {
                  this._renderBoundaries[1] = rectY;
                }
                if (rectX + 2 * radius > this._renderBoundaries[2]) {
                  this._renderBoundaries[2] = rectX + 2 * radius;
                }
                if (rectY + 2 * radius > this._renderBoundaries[3]) {
                  this._renderBoundaries[3] = rectY + 2 * radius;
                }
              }
            },
            _colorize: function() {
              var x = this._renderBoundaries[0];
              var y = this._renderBoundaries[1];
              var width = this._renderBoundaries[2] - x;
              var height = this._renderBoundaries[3] - y;
              var maxWidth = this._width;
              var maxHeight = this._height;
              var opacity = this._opacity;
              var maxOpacity = this._maxOpacity;
              var minOpacity = this._minOpacity;
              var useGradientOpacity = this._useGradientOpacity;
              if (x < 0) {
                x = 0;
              }
              if (y < 0) {
                y = 0;
              }
              if (x + width > maxWidth) {
                width = maxWidth - x;
              }
              if (y + height > maxHeight) {
                height = maxHeight - y;
              }
              var img = this.shadowCtx.getImageData(x, y, width, height);
              var imgData = img.data;
              var len = imgData.length;
              var palette = this._palette;
              for (var i = 3; i < len; i += 4) {
                var alpha = imgData[i];
                var offset = alpha * 4;
                if (!offset) {
                  continue;
                }
                var finalAlpha;
                if (opacity > 0) {
                  finalAlpha = opacity;
                } else {
                  if (alpha < maxOpacity) {
                    if (alpha < minOpacity) {
                      finalAlpha = minOpacity;
                    } else {
                      finalAlpha = alpha;
                    }
                  } else {
                    finalAlpha = maxOpacity;
                  }
                }
                imgData[i - 3] = palette[offset];
                imgData[i - 2] = palette[offset + 1];
                imgData[i - 1] = palette[offset + 2];
                imgData[i] = useGradientOpacity ? palette[offset + 3] : finalAlpha;
              }
              this.ctx.putImageData(img, x, y);
              this._renderBoundaries = [1e3, 1e3, 0, 0];
            },
            getValueAt: function(point) {
              var value;
              var shadowCtx = this.shadowCtx;
              var img = shadowCtx.getImageData(point.x, point.y, 1, 1);
              var data = img.data[3];
              var max = this._max;
              var min = this._min;
              value = Math.abs(max - min) * (data / 255) >> 0;
              return value;
            },
            getDataURL: function() {
              return this.canvas.toDataURL();
            }
          };
          return Canvas2dRenderer2;
        })();
        var Renderer = (function RendererClosure() {
          var rendererFn = false;
          if (HeatmapConfig["defaultRenderer"] === "canvas2d") {
            rendererFn = Canvas2dRenderer;
          }
          return rendererFn;
        })();
        var Util = {
          merge: function() {
            var merged = {};
            var argsLen = arguments.length;
            for (var i = 0; i < argsLen; i++) {
              var obj = arguments[i];
              for (var key in obj) {
                merged[key] = obj[key];
              }
            }
            return merged;
          }
        };
        var Heatmap = (function HeatmapClosure() {
          var Coordinator = (function CoordinatorClosure() {
            function Coordinator2() {
              this.cStore = {};
            }
            Coordinator2.prototype = {
              on: function(evtName, callback, scope) {
                var cStore = this.cStore;
                if (!cStore[evtName]) {
                  cStore[evtName] = [];
                }
                cStore[evtName].push((function(data) {
                  return callback.call(scope, data);
                }));
              },
              emit: function(evtName, data) {
                var cStore = this.cStore;
                if (cStore[evtName]) {
                  var len = cStore[evtName].length;
                  for (var i = 0; i < len; i++) {
                    var callback = cStore[evtName][i];
                    callback(data);
                  }
                }
              }
            };
            return Coordinator2;
          })();
          var _connect = function(scope) {
            var renderer = scope._renderer;
            var coordinator = scope._coordinator;
            var store = scope._store;
            coordinator.on("renderpartial", renderer.renderPartial, renderer);
            coordinator.on("renderall", renderer.renderAll, renderer);
            coordinator.on("extremachange", function(data) {
              scope._config.onExtremaChange && scope._config.onExtremaChange({
                min: data.min,
                max: data.max,
                gradient: scope._config["gradient"] || scope._config["defaultGradient"]
              });
            });
            store.setCoordinator(coordinator);
          };
          function Heatmap2() {
            var config = this._config = Util.merge(HeatmapConfig, arguments[0] || {});
            this._coordinator = new Coordinator();
            if (config["plugin"]) {
              var pluginToLoad = config["plugin"];
              if (!HeatmapConfig.plugins[pluginToLoad]) {
                throw new Error("Plugin '" + pluginToLoad + "' not found. Maybe it was not registered.");
              } else {
                var plugin = HeatmapConfig.plugins[pluginToLoad];
                this._renderer = new plugin.renderer(config);
                this._store = new plugin.store(config);
              }
            } else {
              this._renderer = new Renderer(config);
              this._store = new Store(config);
            }
            _connect(this);
          }
          Heatmap2.prototype = {
            addData: function() {
              this._store.addData.apply(this._store, arguments);
              return this;
            },
            removeData: function() {
              this._store.removeData && this._store.removeData.apply(this._store, arguments);
              return this;
            },
            setData: function() {
              this._store.setData.apply(this._store, arguments);
              return this;
            },
            setDataMax: function() {
              this._store.setDataMax.apply(this._store, arguments);
              return this;
            },
            setDataMin: function() {
              this._store.setDataMin.apply(this._store, arguments);
              return this;
            },
            configure: function(config) {
              this._config = Util.merge(this._config, config);
              this._renderer.updateConfig(this._config);
              this._coordinator.emit("renderall", this._store._getInternalData());
              return this;
            },
            repaint: function() {
              this._coordinator.emit("renderall", this._store._getInternalData());
              return this;
            },
            getData: function() {
              return this._store.getData();
            },
            getDataURL: function() {
              return this._renderer.getDataURL();
            },
            getValueAt: function(point) {
              if (this._store.getValueAt) {
                return this._store.getValueAt(point);
              } else if (this._renderer.getValueAt) {
                return this._renderer.getValueAt(point);
              } else {
                return null;
              }
            }
          };
          return Heatmap2;
        })();
        var heatmapFactory = {
          create: function(config) {
            return new Heatmap(config);
          },
          register: function(pluginKey, plugin) {
            HeatmapConfig.plugins[pluginKey] = plugin;
          }
        };
        return heatmapFactory;
      });
    }
  });

  // src/bridge.ts
  var Cesium17 = __toESM(require_cesium());

  // ../cesium-mcp-contracts/dist/index.js
  var bimParameters = {
    includeProperties: "Up to 20 exact keys to include per element",
    propertyKey: "Verbatim indexed property key",
    type: "Value type from listBimProperties",
    page: "One-based page",
    limit: "Maximum revisions per page",
    reportAssetId: "Completed change report ID, separate from both tileset IDs",
    previousLayerId: "Earlier model layer ID",
    latestLayerId: "Later model layer ID",
    insertedColor: "Inserted color, default lime",
    updatedColor: "Updated color, default yellow",
    deletedColor: "Deleted color, default red",
    "layerId": "Managed ion 3D Tiles layer ID",
    "filter": "Official ion JSON filter with verbatim property keys",
    "top": "Elements per page (1\u20131000)",
    "continuationToken": "Opaque cursor from previous page",
    "elementId": "Exact decimal element ID string from picked element property",
    "propertyKeys": "Numeric property keys; totals use original source units",
    "elementIds": "Exact decimal ID strings; no floating point conversion",
    "duration": "Camera flight duration; zero means instant",
    "isolate": "Hide other elements while preserving existing visibility rules",
    "color": "Highlight CSS color",
    "maxElements": "Maximum complete visual filter result size; never silently truncate"
  };
  var geometryParameters = {
    layerId: "Managed layer ID; omit for globe clipping",
    nodeKey: "Opaque tree node key; omit for roots",
    elementId: "Exact decimal BIM element ID string",
    position: "Geographic [longitude, latitude, optional height] test point",
    snapAperture: "Server snap aperture in CSS pixels",
    collection: "Owned GeoJSON points, polylines or polygons collection",
    positions: "Replacement geographic vertices; topology and vertex count must match",
    primitiveOffset: "First primitive index in collection",
    primitiveCount: "Number of consecutive primitives",
    blendOption: "opaque or translucent",
    vectorBlendOption: "Vector tiles opaque or translucent mode",
    cacheBytes: "Tileset cache budget in bytes",
    maximumCacheOverflowBytes: "Additional cache overflow budget in bytes",
    maximumScreenSpaceError: "Maximum screen space error",
    pointCloudBackFaceCulling: "Cull back-facing points",
    dynamicEnvironmentMapEnabled: "Enable dynamic environment lighting",
    x: "Canvas CSS pixel X",
    y: "Canvas CSS pixel Y",
    width: "Snap aperture width in CSS pixels",
    points: "Two canvas CSS pixel [x,y] positions",
    polygons: "Clipping outer rings and optional hole rings",
    clear: "Remove clipping from the target",
    inverse: "Invert clipping region",
    enabled: "Enable clipping"
  };
  var paramDescriptions = {
    getBimTree: geometryParameters,
    getBimElementParents: geometryParameters,
    snapBimElement: geometryParameters,
    updateVectorCollection: geometryParameters,
    setTilesetOptions: geometryParameters,
    snapToGeometry: geometryParameters,
    measureSnappedDistance: geometryParameters,
    setClippingPolygons: geometryParameters,
    queryBimElements: bimParameters,
    listBimProperties: bimParameters,
    getBimPropertyIndexStatus: bimParameters,
    listBimPropertyValues: bimParameters,
    listBimRevisions: bimParameters,
    listBimChanges: { ...bimParameters, filter: "Inserted, Updated, Deleted" },
    visualizeBimChanges: bimParameters,
    listFeatureLayers: { layerId: "Parent layer ID" },
    setFeatureLayerVisibility: {
      layerId: "Parent layer ID",
      name: "Unique sublayer name",
      index: "Zero-based index instead of name",
      visible: "Show sublayer"
    },
    setGaussianSplatShader: {
      layerId: "Gaussian splat layer",
      mode: "original, height, tint, classification",
      color: "Tint CSS color",
      strength: "Mix factor 0\u20131",
      interval: "Height cycle in meters"
    },
    getBimElement: bimParameters,
    aggregateBimElements: bimParameters,
    focusBimElements: bimParameters,
    selectBimElements: bimParameters,
    filterBimElements: bimParameters,
    clearBimSelection: bimParameters,
    loadVectorTiles: {
      vectorGeoJson: "Render GeoJSON tile polygons as filled vectors",
      source: "Source format: tileset or mvt",
      id: "Layer ID",
      name: "Layer name",
      url: "Tileset URL or MVT {z}/{x}/{y} URL",
      ionAssetId: "Cesium ion asset ID",
      minZoom: "Minimum zoom",
      maxZoom: "Maximum zoom",
      extent: "Bounds [west, south, east, north] in degrees",
      featureIdProperty: "Stable source feature ID field",
      flyTo: "Fly to layer after loading",
      clampToGround: "Drape vectors on terrain (shortcut)",
      clampTarget: "Drape onto none, terrain, 3d-tiles or ground (both). Takes precedence over clampToGround; reload to change target.",
      maximumScreenSpaceError: "Screen space error",
      tileStyle: "Cesium3DTileStyle expressions including color conditions and lineWidth"
    },
    flyTo: {
      longitude: "Longitude (-180 to 180)",
      latitude: "Latitude (-90 to 90)",
      height: "Camera height (meters), default 50000",
      heading: "Heading angle (degrees), 0 = North",
      pitch: "Pitch angle (degrees), -90 = straight down",
      duration: "Flight animation duration (seconds)"
    },
    setView: {
      longitude: "Longitude (-180 to 180)",
      latitude: "Latitude (-90 to 90)",
      height: "Height (meters)",
      heading: "Heading angle (degrees)",
      pitch: "Pitch angle (degrees)",
      roll: "Roll angle (degrees)"
    },
    zoomToExtent: {
      bbox: "Geographic extent [west, south, east, north] in degrees",
      west: "West boundary longitude (degrees)",
      south: "South boundary latitude (degrees)",
      east: "East boundary longitude (degrees)",
      north: "North boundary latitude (degrees)",
      duration: "Animation duration (seconds)"
    },
    saveViewpoint: {
      name: "Bookmark name (unique identifier, overwrites if duplicate)"
    },
    loadViewpoint: {
      name: "Bookmark name",
      duration: "Fly animation duration (seconds), 0 = instant"
    },
    addMarker: {
      longitude: "Longitude (-180 to 180)",
      latitude: "Latitude (-90 to 90)",
      label: "Label text",
      color: "Marker color (CSS format)",
      size: "Point size (pixels)",
      id: "Custom layer ID (auto-generated if omitted)"
    },
    addLabel: {
      data: "GeoJSON FeatureCollection object",
      resourceId: "Stored GeoJSON resource ID (mutually exclusive with data)",
      field: 'Attribute field name for label text (e.g. "name", "population")',
      style: "Label style (font, fillColor, outlineColor, scale, etc.)"
    },
    addModel: {
      longitude: "Longitude (-180 to 180)",
      latitude: "Latitude (-90 to 90)",
      height: "Placement height (meters)",
      url: "glTF/GLB model file URL",
      scale: "Model scale factor",
      heading: "Heading angle (degrees), 0=North",
      pitch: "Pitch angle (degrees)",
      roll: "Roll angle (degrees)",
      label: "Model label text"
    },
    addPolygon: {
      coordinates: "Polygon outer ring coordinates [[lon, lat, height?], ...]",
      color: "Fill color (CSS format)",
      outlineColor: "Outline color",
      opacity: "Fill opacity (0-1)",
      extrudedHeight: "Extruded height (meters), for 3D effect",
      clampToGround: "Whether to clamp to ground",
      label: "Polygon label text"
    },
    addPolyline: {
      coordinates: "Polyline coordinates array [[lon, lat, height?], ...]",
      color: "Line color (CSS format)",
      width: "Line width (pixels)",
      clampToGround: "Whether to clamp to ground",
      label: "Polyline label text"
    },
    updateEntity: {
      extrudedHeight: "Polygon extrusion height in meters; also supports GeoJSON data-source polygons",
      entityId: "Entity ID (returned by addMarker/addPolyline etc.)",
      position: "New position coordinates",
      label: "New label text",
      color: "New color (CSS format)",
      scale: "New scale factor",
      show: "Whether to show"
    },
    removeEntity: {
      entityId: "Entity ID to remove"
    },
    batchAddEntities: {
      entities: "Array of entity definitions, each containing a type field and parameters for that type"
    },
    queryEntities: {
      name: "Name fuzzy match (case-insensitive)",
      type: "Filter by entity type",
      bbox: "Spatial extent filter [west, south, east, north] (degrees)"
    },
    addGeoJsonLayer: {
      id: "Layer ID (auto-generated if omitted)",
      name: "Layer display name",
      data: "GeoJSON FeatureCollection object (mutually exclusive with url)",
      url: "GeoJSON file URL (mutually exclusive with data, fetched in browser)",
      resourceId: "Stored GeoJSON resource ID (mutually exclusive with data or url)",
      style: "Style config (color, opacity, pointSize, choropleth, category)",
      flyTo: "Automatically frame the layer (default true); use false when controlling the camera separately"
    },
    addGeoJsonPrimitive: {
      featureLayerName: "Name for a native GeoJSON feature layer",
      flyTo: "Fly to the loaded geometry (default true)",
      blendOption: "Native opaque/translucent buffer blending mode",
      pickMetadata: "Additional pick metadata set before first render; locked afterwards",
      id: "Layer ID (auto-generated if omitted)",
      name: "Layer display name",
      data: "GeoJSON object (mutually exclusive with url)",
      url: "GeoJSON file URL (mutually exclusive with data)",
      resourceId: "Stored GeoJSON resource ID (mutually exclusive with data or url)",
      allowPicking: "Allow picking (default true, disable for better performance)",
      show: "Whether to show (default true)"
    },
    listLayers: {},
    getLayerSchema: {
      layerId: "Layer ID (get via listLayers)"
    },
    removeLayer: {
      id: "Layer ID to remove (get via listLayers)"
    },
    setLayerVisibility: {
      id: "Layer ID",
      visible: "Whether visible"
    },
    updateLayerStyle: {
      layerId: "Layer ID",
      labelStyle: "Label style (font, fillColor, outlineColor, outlineWidth, scale, etc.)",
      layerStyle: "Entity layer style (color, opacity, strokeWidth, pointSize; GeoJSON thematic styles choropleth/category/randomColor/gradient are mutually exclusive)",
      imageryStyle: "Imagery visual style (alpha, brightness, contrast, hue, saturation, gamma); use setLayerVisibility for show/hide",
      circleStyle: "GeoJSON primitive points. Set radius, color, outlineColor, outlineWidth. Filter a numeric property with minimum or maximum. Use aboveColor at or above threshold. Set reset to restore.",
      primitiveStyle: "GeoJSON Primitive material style (color, opacity, outlineColor, outlineWidth, pointSize, lineWidth); use setLayerVisibility for show/hide",
      tileStyle: `Required style branch for vector 3D Tiles and MVT: e.g. {color: "color('#ff8800')", lineWidth: 7}. Supports expressions, color conditions, show, pointSize and meta. Preserves unspecified fields.`
    },
    setBasemap: {
      basemap: "Basemap type: dark=dark theme, satellite=satellite imagery, standard=standard, osm=OpenStreetMap, arcgis=ArcGIS streets, light=light theme, tianditu_vec=Tianditu vector, tianditu_img=Tianditu imagery, amap=Amap roads, amap_satellite=Amap satellite",
      token: "Token for providers requiring authentication (e.g. Tianditu)",
      url: "Custom URL template with {x},{y},{z} placeholders. When provided, basemap param is ignored."
    },
    highlight: {
      layerId: "Layer ID",
      featureIndex: "Feature index (highlights all if omitted)",
      color: "Highlight color (CSS format)",
      clear: "Clear existing highlights and restore original styles"
    },
    measure: {
      mode: "Measurement mode: distance or area",
      positions: "Coordinate array [[lon, lat, alt?], ...]",
      showOnMap: "Whether to display measurement result on map",
      id: "Custom measurement entity ID"
    },
    getEntityProperties: {
      entityId: "Entity ID (obtainable via queryEntities)"
    },
    lookAtTransform: {
      longitude: "Target longitude (degrees)",
      latitude: "Target latitude (degrees)",
      height: "Target height (meters)",
      heading: "Camera heading (degrees), 0=North",
      pitch: "Camera pitch (degrees), -90=straight down",
      range: "Distance from target (meters)"
    },
    startOrbit: {
      speed: "Rotation speed (radians per tick)",
      clockwise: "Orbit direction"
    },
    setCameraOptions: {
      enableRotate: "Enable camera rotation",
      enableTranslate: "Enable camera translation",
      enableZoom: "Enable camera zoom",
      enableTilt: "Enable camera tilt",
      enableLook: "Enable camera look",
      minimumZoomDistance: "Minimum zoom distance (meters)",
      maximumZoomDistance: "Maximum zoom distance (meters)",
      enableInputs: "Enable/disable all camera inputs"
    },
    addBillboard: {
      longitude: "Longitude (degrees)",
      latitude: "Latitude (degrees)",
      height: "Height (meters)",
      name: "Billboard name",
      image: "Image URL for the billboard",
      scale: "Scale factor",
      color: "Tint color",
      pixelOffset: "Pixel offset from position",
      horizontalOrigin: "Horizontal origin",
      verticalOrigin: "Vertical origin",
      heightReference: "Height reference"
    },
    addBox: {
      longitude: "Longitude (degrees)",
      latitude: "Latitude (degrees)",
      height: "Height (meters)",
      name: "Box name",
      dimensions: "Box dimensions",
      material: "Material (color string, RGBA object, or material spec)",
      outline: "Show outline",
      outlineColor: "Outline color",
      fill: "Show fill",
      orientation: "Orientation (heading/pitch/roll in degrees)",
      heightReference: "Height reference"
    },
    addCorridor: {
      name: "Corridor name",
      positions: "Array of positions along the corridor",
      width: "Corridor width in meters",
      material: "Material",
      cornerType: "Corner type",
      height: "Height above ground (meters)",
      extrudedHeight: "Extruded height (meters)",
      outline: "Show outline",
      fill: "Show fill",
      outlineColor: "Outline color"
    },
    addCylinder: {
      longitude: "Longitude (degrees)",
      latitude: "Latitude (degrees)",
      height: "Height (meters)",
      name: "Cylinder name",
      length: "Cylinder length/height in meters",
      topRadius: "Top radius in meters",
      bottomRadius: "Bottom radius in meters",
      material: "Material",
      outline: "Show outline",
      outlineColor: "Outline color",
      fill: "Show fill",
      orientation: "Orientation (heading/pitch/roll in degrees)",
      numberOfVerticalLines: "Number of vertical lines",
      slices: "Number of slices"
    },
    addEllipse: {
      longitude: "Center longitude (degrees)",
      latitude: "Center latitude (degrees)",
      height: "Height (meters)",
      name: "Ellipse name",
      semiMajorAxis: "Semi-major axis in meters",
      semiMinorAxis: "Semi-minor axis in meters",
      material: "Material",
      extrudedHeight: "Extruded height (meters)",
      rotation: "Rotation (radians)",
      outline: "Show outline",
      outlineColor: "Outline color",
      fill: "Show fill",
      stRotation: "Texture rotation (radians)",
      numberOfVerticalLines: "Number of vertical lines"
    },
    addRectangle: {
      name: "Rectangle name",
      west: "West longitude (degrees)",
      south: "South latitude (degrees)",
      east: "East longitude (degrees)",
      north: "North latitude (degrees)",
      material: "Material",
      height: "Height (meters)",
      extrudedHeight: "Extruded height (meters)",
      rotation: "Rotation (radians)",
      outline: "Show outline",
      outlineColor: "Outline color",
      fill: "Show fill",
      stRotation: "Texture rotation (radians)"
    },
    addWall: {
      name: "Wall name",
      positions: "Array of positions along the wall",
      minimumHeights: "Minimum heights at each position",
      maximumHeights: "Maximum heights at each position",
      material: "Material",
      outline: "Show outline",
      outlineColor: "Outline color",
      fill: "Show fill"
    },
    createAnimation: {
      name: "Animation name",
      waypoints: "Array of waypoints with positions and timestamps",
      modelUri: "glTF/GLB model URL, or preset: cesium_man, cesium_air, ground_vehicle, cesium_drone",
      showPath: "Show trail path",
      pathWidth: "Path width (pixels)",
      pathColor: "Path color (CSS)",
      pathLeadTime: "Path lead time (seconds)",
      pathTrailTime: "Path trail time (seconds)",
      multiplier: "Clock speed multiplier",
      shouldAnimate: "Auto-start animation"
    },
    controlAnimation: {
      action: "Play or pause"
    },
    removeAnimation: {
      entityId: "Entity ID of the animation to remove"
    },
    updateAnimationPath: {
      entityId: "Entity ID of the animation",
      width: "New path width (pixels)",
      color: "New path color (CSS)",
      leadTime: "New lead time (seconds)",
      trailTime: "New trail time (seconds)",
      show: "Show/hide path"
    },
    trackEntity: {
      entityId: "Entity ID to track (omit to stop tracking)",
      heading: "Camera heading (degrees)",
      pitch: "Camera pitch (degrees)",
      range: "Camera distance from entity (meters)"
    },
    controlClock: {
      action: "Clock action",
      startTime: "ISO 8601 start time (for configure)",
      stopTime: "ISO 8601 stop time (for configure)",
      currentTime: "ISO 8601 current time (for configure)",
      time: "ISO 8601 time to jump to (for setTime)",
      multiplier: "Clock speed multiplier (for configure/setMultiplier)",
      shouldAnimate: "Whether clock should animate (for configure)",
      clockRange: "Clock range mode (for configure)"
    },
    setGlobeLighting: {
      enableLighting: "Enable globe lighting",
      dynamicAtmosphereLighting: "Enable dynamic atmosphere lighting",
      dynamicAtmosphereLightingFromSun: "Use sun position for atmosphere lighting"
    },
    setSceneOptions: {
      fogEnabled: "Enable/disable fog",
      fogDensity: "Fog density (0.0~1.0, default ~0.0002)",
      fogMinimumBrightness: "Minimum fog brightness (0.0~1.0)",
      skyAtmosphereShow: "Show sky atmosphere",
      skyAtmosphereHueShift: "Sky hue shift (-1.0~1.0)",
      skyAtmosphereSaturationShift: "Sky saturation shift (-1.0~1.0)",
      skyAtmosphereBrightnessShift: "Sky brightness shift (-1.0~1.0)",
      groundAtmosphereShow: "Show ground atmosphere",
      shadowsEnabled: "Enable shadows",
      shadowsSoftShadows: "Use soft shadows",
      shadowsDarkness: "Shadow darkness (0.0=no shadow, 1.0=fully dark)",
      sunShow: "Show the sun",
      sunGlowFactor: "Sun glow factor (default 1.0)",
      moonShow: "Show the moon",
      depthTestAgainstTerrain: "Enable depth test against terrain (entities behind terrain are hidden)",
      backgroundColor: 'Scene background color (CSS format, e.g. "#000000")'
    },
    setPostProcess: {
      bloom: "Enable bloom glow effect",
      bloomContrast: "Bloom contrast (default 128)",
      bloomBrightness: "Bloom brightness (default -0.3)",
      bloomDelta: "Bloom delta (default 1.0)",
      bloomSigma: "Bloom sigma (default 3.78)",
      bloomStepSize: "Bloom step size (default 5.0)",
      bloomGlowOnly: "Show only the glow (no base scene)",
      ambientOcclusion: "Enable ambient occlusion (SSAO)",
      aoIntensity: "AO intensity (default 3.0)",
      aoBias: "AO bias (default 0.1)",
      aoLengthCap: "AO length cap (default 0.26)",
      aoStepSize: "AO step size (default 1.95)",
      fxaa: "Enable FXAA anti-aliasing"
    },
    load3dTiles: {
      voxel: "Load a voxel tileset by URL using Cesium3DTilesVoxelProvider",
      vectorGeoJson: "Render GeoJSON tile polygons as filled vectors",
      id: "Layer ID",
      name: "Layer name",
      url: "tileset.json URL",
      ionAssetId: "Cesium Ion 3D Tiles asset ID",
      maximumScreenSpaceError: "Maximum screen space error (lower = more detailed)",
      heightOffset: "Height offset (meters)",
      flyTo: "Fly to layer after loading",
      clampToGround: "Drape vectors on terrain (shortcut)",
      clampTarget: "Vector draping target: none, terrain, 3d-tiles or ground",
      tileStyle: "Initial Cesium3DTileStyle expressions"
    },
    load3dGaussianSplat: {
      ionAssetId: "ion asset ID or URL",
      flyTo: "Fly to splat",
      position: "ENU origin [longitude,latitude,height]",
      id: "Layer ID",
      name: "Layer name",
      url: "Gaussian Splat tileset.json URL",
      maximumScreenSpaceError: "Maximum screen space error (lower = more detailed)",
      show: "Whether the layer is visible"
    },
    loadTerrain: {
      provider: "Terrain provider type",
      url: "Custom terrain service URL",
      cesiumIonAssetId: "Cesium Ion asset ID (required when provider=cesiumion)"
    },
    loadImageryService: {
      id: "Layer ID",
      name: "Layer name",
      url: "Imagery service URL",
      ionAssetId: "Cesium Ion imagery asset ID",
      serviceType: "Service type",
      layerName: "WMS/WMTS layer name",
      opacity: "Opacity (0-1)"
    },
    loadCzml: {
      id: "Layer ID (auto-generated if omitted)",
      name: "Data source display name",
      data: "CZML packet array (mutually exclusive with url)",
      url: "CZML file URL (mutually exclusive with data, browser-side fetch)",
      resourceId: "Stored CZML resource ID (mutually exclusive with data or url)",
      sourceUri: "Base URI for resolving relative references in CZML",
      clampToGround: "Clamp entities to ground surface",
      flyTo: "Fly to data extent after loading (default true)"
    },
    loadKml: {
      id: "Layer ID (auto-generated if omitted)",
      name: "Data source display name",
      url: "KML/KMZ file URL (mutually exclusive with data, browser-side fetch)",
      data: "KML XML string (mutually exclusive with url)",
      sourceUri: "Base URI for resolving relative references in KML",
      clampToGround: "Clamp entities to ground surface",
      flyTo: "Fly to data extent after loading (default true)"
    },
    setEdgeDisplayMode: {
      tilesetId: "Target layer ID (omit to apply to all 3D Tiles layers)",
      mode: "Edge mode: surfaces_only, surfaces_and_edges, or edges_only"
    },
    playTrajectory: {
      id: "Trajectory layer ID",
      name: "Trajectory name",
      coordinates: "Trajectory coordinates array [[lon, lat, alt?], ...]",
      durationSeconds: "Animation duration (seconds)",
      trailSeconds: "Trail length (seconds)",
      label: "Moving object label"
    },
    addHeatmap: {
      id: "Layer ID",
      name: "Layer name",
      data: "GeoJSON Point FeatureCollection",
      resourceId: "Stored GeoJSON resource ID (mutually exclusive with data)",
      radius: "Heat influence radius (pixels)",
      gradient: "Heatmap color gradient",
      blur: "Heat blur factor",
      maxOpacity: "Maximum heatmap opacity",
      minOpacity: "Minimum heatmap opacity",
      resolution: "Heatmap texture resolution in pixels"
    },
    geocode: {
      address: 'Address, landmark, or place name, e.g. "\u6545\u5BAB", "Eiffel Tower", "\u6771\u4EAC\u30BF\u30EF\u30FC"',
      countryCode: 'Two-letter ISO country code to restrict search scope (e.g. "CN", "US", "JP")'
    }
  };
  var toolDescriptions = {
    getBimPropertyIndexStatus: "\u67E5\u8BE2 BIM \u5C5E\u6027\u7D22\u5F15\u72B6\u6001",
    listBimProperties: "\u5206\u9875\u53D1\u73B0 BIM \u5C5E\u6027\u952E\u548C\u7C7B\u578B",
    listBimPropertyValues: "\u6309\u5C5E\u6027\u952E\u548C\u7C7B\u578B\u5206\u9875\u679A\u4E3E BIM \u5C5E\u6027\u503C",
    listBimRevisions: "\u6309\u4ECE\u65B0\u5230\u65E7\u7684\u987A\u5E8F\u67E5\u8BE2\u540C\u4E00\u6A21\u578B\u7684\u7248\u672C",
    listBimChanges: "\u5206\u9875\u8BFB\u53D6\u5DF2\u5B8C\u6210\u7684 ion \u53D8\u66F4\u62A5\u544A\uFF0C\u7528 nextPage \u7FFB\u9875\u5E76\u4FDD\u7559\u7B5B\u9009\u6761\u4EF6",
    visualizeBimChanges: "\u7528\u5339\u914D\u7684\u62A5\u544A\u548C\u4E24\u7248\u6A21\u578B\u663E\u793A\u5168\u90E8\u589E\u5220\u6539\u3002\u65E7\u7248\u4EC5\u663E\u793A\u5220\u9664\u9879\uFF0C\u65B0\u7248\u6807\u8BB0\u65B0\u589E\u548C\u4FEE\u6539\u3002\u5BF9\u4E24\u5C42\u5206\u522B\u8C03\u7528 clearBimSelection \u6062\u590D",
    listFeatureLayers: "\u5217\u51FA\u5DF2\u53D1\u73B0\u7684 MVT \u6E90\u56FE\u5C42\u30013D Tiles \u5206\u7EC4\u6216\u5DF2\u547D\u540D\u7684 GeoJSON \u8981\u7D20\u56FE\u5C42",
    setFeatureLayerVisibility: "\u7528\u552F\u4E00\u540D\u79F0\u6216\u4ECE\u96F6\u5F00\u59CB\u7684\u5E8F\u53F7\u8BBE\u7F6E\u5B50\u56FE\u5C42\u663E\u9690\uFF0C\u4FDD\u7559\u7236\u56FE\u5C42\u72B6\u6001",
    setGaussianSplatShader: "\u4E3A\u9AD8\u65AF\u6CFC\u6E85\u8BBE\u7F6E\u9AD8\u5EA6\u3001\u67D3\u8272\u6216\u5206\u7C7B\u7740\u8272\u3002\u5206\u7C7B\u9700\u8981 FEATURE_ID_0\uFF0Coriginal \u6062\u590D\u539F\u6837",
    getBimTree: "\u8BFB\u53D6 BIM \u6A21\u578B\u6811\u5B50\u8282\u70B9",
    getBimElementParents: "\u8BFB\u53D6 BIM \u6784\u4EF6\u6839\u5230\u53F6\u7684\u5C42\u7EA7\u8DEF\u5F84",
    snapBimElement: "\u4F7F\u7528\u5B98\u65B9 IonSnapService \u7CBE\u786E\u5438\u9644 BIM \u6784\u4EF6",
    updateVectorCollection: "\u6279\u91CF\u66F4\u65B0\u672C\u5730\u77E2\u91CF\u7F13\u51B2\u5750\u6807\u6216\u6DF7\u5408\u6A21\u5F0F\uFF0C\u4FDD\u6301\u62D3\u6251",
    setTilesetOptions: "\u8BBE\u7F6E\u74E6\u7247\u7F13\u5B58\u3001\u77E2\u91CF\u6DF7\u5408\u6A21\u5F0F\u3001\u73AF\u5883\u5149\u548C\u70B9\u4E91\u5254\u9664",
    snapToGeometry: "\u6309\u753B\u5E03\u50CF\u7D20\u5438\u9644\u771F\u5B9E\u51E0\u4F55\uFF0C\u4E0D\u4F2A\u9020\u547D\u4E2D\u70B9",
    measureSnappedDistance: "\u6D4B\u91CF\u4E24\u4E2A\u771F\u5B9E\u5438\u9644\u70B9\u4E4B\u95F4\u7684\u4E09\u7EF4\u76F4\u7EBF\u8DDD\u79BB",
    setClippingPolygons: "\u66FF\u6362\u6216\u79FB\u9664\u5730\u7403\u6216\u56FE\u5C42\u7684\u88C1\u526A\u591A\u8FB9\u5F62\uFF0C\u652F\u6301\u5B54\u6D1E",
    queryBimElements: "\u6309\u6761\u4EF6\u5206\u9875\u67E5\u8BE2\u6784\u4EF6\uFF0CincludeProperties \u6307\u5B9A\u8FD4\u56DE\u5C5E\u6027\uFF0C\u7FFB\u9875\u65F6\u4FDD\u7559\u539F\u6761\u4EF6\u548C\u5C5E\u6027\u5217\u8868",
    getBimElement: "\u8BFB\u53D6 BIM \u6784\u4EF6\u5B8C\u6574\u5C5E\u6027\u3001\u6E90\u5355\u4F4D\u548C\u5730\u7406\u4F4D\u7F6E\uFF0C\u53EF\u4F7F\u7528\u70B9\u51FB\u5C5E\u6027 element \u7684 ID",
    aggregateBimElements: "\u7531 ion \u670D\u52A1\u7AEF\u5BF9\u5168\u90E8\u5339\u914D\u6784\u4EF6\u8BA1\u7B97\u6570\u91CF\u3001\u6700\u5C0F\u503C\u3001\u6700\u5927\u503C\u3001\u5E73\u5747\u503C\u548C\u603B\u548C\uFF1B\u4E0D\u662F\u5F53\u524D\u9875\u7EDF\u8BA1\uFF0C\u4E0D\u81EA\u52A8\u6362\u7B97\u5355\u4F4D",
    focusBimElements: "\u6839\u636E ion \u6784\u4EF6\u5730\u7406\u8303\u56F4\u5B9A\u4F4D\u955C\u5934\uFF0C\u62A5\u544A\u65E0\u5730\u7406\u4F4D\u7F6E\u7684\u6784\u4EF6",
    selectBimElements: "\u6309\u7CBE\u786E\u6784\u4EF6 ID \u9AD8\u4EAE\uFF0Cisolate=true \u65F6\u9694\u79BB\u663E\u793A\uFF0C\u540E\u7EED\u6D41\u5165\u74E6\u7247\u540C\u6837\u751F\u6548",
    filterBimElements: "\u53D6\u5B8C\u6240\u6709\u5339\u914D\u5206\u9875\u540E\u9694\u79BB\u663E\u793A\u6784\u4EF6\uFF1B\u8D85\u8FC7\u4E0A\u9650\u3001\u5931\u8D25\u6216\u53D6\u6D88\u65F6\u4FDD\u6301\u539F\u573A\u666F\uFF0C\u7A7A\u7ED3\u679C\u9690\u85CF\u5168\u90E8\u6784\u4EF6",
    clearBimSelection: "\u6E05\u9664 BIM \u9AD8\u4EAE\u548C\u9694\u79BB\uFF0C\u6062\u590D\u539F\u6709\u56FE\u5C42\u6837\u5F0F\uFF1BupdateLayerStyle \u4E5F\u4F1A\u6E05\u9664\u8BE5\u9009\u62E9",
    loadVectorTiles: "\u52A0\u8F7D\u77E2\u91CF 3D Tiles \u6216\u6307\u5B9A\u8303\u56F4\u7684 MVT \u6570\u636E\u6E90",
    getSelectedTileFeature: "\u8BFB\u53D6\u70B9\u51FB\u7684\u77E2\u91CF\u74E6\u7247\u8981\u7D20\u5C5E\u6027\u548C layerId\uFF0C\u4F7F\u7528 updateLayerStyle \u7684 tileStyle \u4FEE\u6539\u6837\u5F0F",
    // — view
    flyTo: "\u98DE\u884C\u5230\u6307\u5B9A\u7ECF\u7EAC\u5EA6\u4F4D\u7F6E\uFF08\u5E26\u52A8\u753B\u8FC7\u6E21\uFF09",
    setView: "\u77AC\u95F4\u5207\u6362\u5230\u6307\u5B9A\u7ECF\u7EAC\u5EA6\u89C6\u89D2\uFF08\u65E0\u52A8\u753B\uFF09",
    getView: "\u83B7\u53D6\u5F53\u524D\u76F8\u673A\u89C6\u89D2\u4FE1\u606F\uFF08\u7ECF\u7EAC\u5EA6\u3001\u9AD8\u5EA6\u3001\u89D2\u5EA6\uFF09",
    zoomToExtent: "\u7F29\u653E\u5230\u6307\u5B9A\u5730\u7406\u8303\u56F4",
    saveViewpoint: "\u4FDD\u5B58\u5F53\u524D\u89C6\u89D2\u4E3A\u4E66\u7B7E\uFF08\u540D\u79F0 \u2192 \u89C6\u89D2\u72B6\u6001\uFF09\uFF0C\u53EF\u901A\u8FC7 loadViewpoint \u6062\u590D",
    loadViewpoint: "\u6062\u590D\u5DF2\u4FDD\u5B58\u7684\u89C6\u89D2\u4E66\u7B7E\uFF08\u5E26\u98DE\u884C\u52A8\u753B\uFF09\uFF0C\u8FD4\u56DE\u4FDD\u5B58\u7684\u89C6\u89D2\u72B6\u6001",
    listViewpoints: "\u5217\u51FA\u6240\u6709\u5DF2\u4FDD\u5B58\u7684\u89C6\u89D2\u4E66\u7B7E",
    // — entity
    addMarker: "\u5728\u6307\u5B9A\u7ECF\u7EAC\u5EA6\u6DFB\u52A0\u6807\u6CE8\u70B9\uFF0C\u8FD4\u56DE layerId \u4F9B\u540E\u7EED\u64CD\u4F5C",
    addLabel: "\u4E3A GeoJSON \u8981\u7D20\u6DFB\u52A0\u6587\u672C\u6807\u6CE8\uFF08\u663E\u793A\u5C5E\u6027\u503C\uFF09",
    addModel: "\u5728\u6307\u5B9A\u7ECF\u7EAC\u5EA6\u653E\u7F6E 3D \u6A21\u578B\uFF08glTF/GLB\uFF09\uFF0C\u8FD4\u56DE entityId",
    addPolygon: "\u5728\u5730\u56FE\u4E0A\u6DFB\u52A0\u591A\u8FB9\u5F62\u533A\u57DF\uFF08\u9762\u79EF\u3001\u8FB9\u754C\uFF09\uFF0C\u8FD4\u56DE entityId",
    addPolyline: "\u5728\u5730\u56FE\u4E0A\u6DFB\u52A0\u6298\u7EBF\uFF08\u8DEF\u5F84\u3001\u7EBF\u6BB5\uFF09\uFF0C\u8FD4\u56DE entityId",
    updateEntity: "\u66F4\u65B0\u5DF2\u6709\u5B9E\u4F53\u7684\u5C5E\u6027\uFF08\u4F4D\u7F6E\u3001\u989C\u8272\u3001\u6807\u7B7E\u3001\u7F29\u653E\u3001\u53EF\u89C1\u6027\u3001\u591A\u8FB9\u5F62\u62C9\u4F38\u9AD8\u5EA6\uFF09",
    removeEntity: "\u79FB\u9664\u5355\u4E2A\u5B9E\u4F53\uFF08\u901A\u8FC7 entityId\uFF09",
    batchAddEntities: "\u6279\u91CF\u6DFB\u52A0\u591A\u4E2A\u5B9E\u4F53\uFF08\u4E00\u6B21\u8C03\u7528\u521B\u5EFA\u591A\u4E2A marker/polyline/polygon/model \u7B49\uFF09\uFF0C\u8FD4\u56DE\u6240\u6709 entityId",
    queryEntities: "\u67E5\u8BE2\u5DF2\u6709\u5B9E\u4F53 \u2014 \u6309\u540D\u79F0\u3001\u7C7B\u578B\u3001\u7A7A\u95F4\u8303\u56F4\u8FC7\u6EE4\uFF0C\u8FD4\u56DE entityId/name/type/position \u5217\u8868",
    // — layer
    addGeoJsonLayer: "\u6DFB\u52A0 GeoJSON \u56FE\u5C42\u5230\u5730\u56FE\uFF08\u652F\u6301 Point/Line/Polygon\uFF0C\u53EF\u914D\u7F6E\u989C\u8272/\u5206\u7EA7/\u5206\u7C7B\u6E32\u67D3\uFF09\u3002data \u548C url \u4E8C\u9009\u4E00",
    addGeoJsonPrimitive: "\u9AD8\u6027\u80FD\u52A0\u8F7D\u5927\u89C4\u6A21 GeoJSON \u6570\u636E\uFF0810\u4E07+ \u8981\u7D20\uFF09\u3002\u7ED5\u8FC7 Entity \u7CFB\u7EDF\uFF0C\u76F4\u63A5\u4F7F\u7528 Primitive \u6E32\u67D3\uFF0C\u9002\u5408\u6D77\u91CF\u6570\u636E\u53EF\u89C6\u5316\u3002data \u548C url \u4E8C\u9009\u4E00",
    listLayers: "\u83B7\u53D6\u5F53\u524D\u6240\u6709\u56FE\u5C42\u5217\u8868\uFF08\u542B ID\u3001\u540D\u79F0\u3001\u7C7B\u578B\u3001\u53EF\u89C1\u6027\uFF09",
    getLayerSchema: "\u83B7\u53D6\u56FE\u5C42\u5B57\u6BB5\u3001\u793A\u4F8B\u503C\u548C\u5143\u6570\u636E\uFF1B\u77E2\u91CF/3D Tiles \u5728 metadata.tileStyle \u8FD4\u56DE\u5B9E\u9645\u751F\u6548\u7684\u6837\u5F0F\u8868\u8FBE\u5F0F\uFF0C\u7528\u4E8E\u4FEE\u6539\u540E\u8BFB\u56DE\u3002\u9002\u7528\u4E8E GeoJSON/CZML/KML/3D Tiles/MVT \u56FE\u5C42",
    removeLayer: "\u4ECE\u5730\u56FE\u4E0A\u79FB\u9664\u6307\u5B9A\u56FE\u5C42\uFF08\u6309\u56FE\u5C42ID\uFF09",
    setLayerVisibility: "\u8BBE\u7F6E\u56FE\u5C42\u53EF\u89C1\u6027",
    updateLayerStyle: "\u66F4\u65B0\u56FE\u5C42\u6837\u5F0F\u3002\u77E2\u91CF 3D Tiles \u548C MVT \u4F7F\u7528 tileStyle\uFF08\u989C\u8272\u8868\u8FBE\u5F0F\u3001lineWidth\u3001show\uFF09\uFF1BlayerStyle \u4EC5\u7528\u4E8E GeoJSON \u5B9E\u4F53\u56FE\u5C42\u3002layerId \u5FC5\u987B\u4E0E\u9009\u4E2D\u8981\u7D20\u6216\u56FE\u5C42\u5217\u8868\u4E2D\u7684 ID \u4E00\u81F4\u3002",
    setBasemap: "\u5207\u6362\u5E95\u56FE\u98CE\u683C\uFF08\u6697\u8272/\u536B\u661F/\u6807\u51C6/OSM/ArcGIS/\u6D45\u8272/\u5929\u5730\u56FE/\u9AD8\u5FB7\u7B49\uFF09",
    // — camera
    lookAtTransform: "\u4ECE\u6307\u5B9A\u822A\u5411/\u4FEF\u4EF0/\u8DDD\u79BB\u89C2\u5BDF\u7279\u5B9A\u4F4D\u7F6E\uFF08\u73AF\u7ED5\u5F0F\u76F8\u673A\uFF09",
    startOrbit: "\u5F00\u59CB\u56F4\u7ED5\u5F53\u524D\u89C6\u56FE\u4E2D\u5FC3\u65CB\u8F6C\u76F8\u673A",
    stopOrbit: "\u505C\u6B62\u76F8\u673A\u73AF\u7ED5\u52A8\u753B",
    setCameraOptions: "\u914D\u7F6E\u76F8\u673A\u63A7\u5236\u5668\u9009\u9879\uFF08\u542F\u7528/\u7981\u7528\u65CB\u8F6C\u3001\u7F29\u653E\u3001\u503E\u659C\u7B49\uFF09",
    // — entity-ext
    addBillboard: "\u5728\u5730\u7403\u4E0A\u6307\u5B9A\u4F4D\u7F6E\u6DFB\u52A0\u5E7F\u544A\u724C\uFF08\u56FE\u7247\u56FE\u6807\uFF09",
    addBox: "\u5728\u6307\u5B9A\u4F4D\u7F6E\u6DFB\u52A0 3D \u76D2\u5B50\u5B9E\u4F53",
    addCorridor: "\u6DFB\u52A0\u8D70\u5ECA\uFF08\u5E26\u5BBD\u5EA6\u7684\u8DEF\u5F84\uFF09\u5B9E\u4F53",
    addCylinder: "\u5728\u6307\u5B9A\u4F4D\u7F6E\u6DFB\u52A0\u5706\u67F1\u4F53\u6216\u5706\u9525\u4F53\u5B9E\u4F53",
    addEllipse: "\u5728\u6307\u5B9A\u4F4D\u7F6E\u6DFB\u52A0\u692D\u5706\u5F62\u5B9E\u4F53",
    addRectangle: "\u6DFB\u52A0\u7531\u5730\u7406\u8FB9\u754C\u5B9A\u4E49\u7684\u77E9\u5F62\u5B9E\u4F53",
    addWall: "\u6CBF\u4E00\u7CFB\u5217\u4F4D\u7F6E\u6DFB\u52A0\u5899\u4F53\u5B9E\u4F53",
    // — animation
    createAnimation: "\u521B\u5EFA\u57FA\u4E8E\u65F6\u95F4\u7684\u822A\u70B9\u52A8\u753B\uFF08\u5B9E\u4F53\u6CBF\u8DEF\u5F84\u79FB\u52A8\uFF09",
    controlAnimation: "\u64AD\u653E\u6216\u6682\u505C\u5F53\u524D\u52A8\u753B",
    removeAnimation: "\u79FB\u9664\u52A8\u753B\u5B9E\u4F53",
    listAnimations: "\u5217\u51FA\u6240\u6709\u6D3B\u52A8\u52A8\u753B",
    updateAnimationPath: "\u66F4\u65B0\u52A8\u753B\u8DEF\u5F84\u7684\u89C6\u89C9\u5C5E\u6027",
    trackEntity: "\u7528\u76F8\u673A\u8DDF\u8E2A\uFF08\u8DDF\u968F\uFF09\u5B9E\u4F53\uFF0C\u6216\u505C\u6B62\u8DDF\u8E2A",
    controlClock: "\u914D\u7F6E Cesium \u65F6\u949F\uFF08\u65F6\u95F4\u8303\u56F4\u3001\u901F\u5EA6\u3001\u52A8\u753B\u72B6\u6001\uFF09",
    setGlobeLighting: "\u542F\u7528/\u7981\u7528\u5730\u7403\u5149\u7167\u548C\u5927\u6C14\u6548\u679C",
    // — scene
    setSceneOptions: "\u914D\u7F6E\u573A\u666F\u73AF\u5883\uFF08\u96FE\u3001\u5927\u6C14\u3001\u9634\u5F71\u3001\u592A\u9633\u3001\u6708\u4EAE\u3001\u80CC\u666F\u8272\u3001\u6DF1\u5EA6\u6D4B\u8BD5\uFF09",
    setPostProcess: "\u914D\u7F6E\u540E\u5904\u7406\u7279\u6548\uFF08\u6CDB\u5149\u3001\u73AF\u5883\u5149\u906E\u853D SSAO\u3001\u6297\u952F\u9F7F FXAA\uFF09",
    // — tiles
    load3dTiles: "\u52A0\u8F7D 3D Tiles \u6570\u636E\u96C6\uFF08\u5982\u5EFA\u7B51\u767D\u819C\u3001\u57CE\u5E02\u6A21\u578B\uFF09",
    load3dGaussianSplat: "\u52A0\u8F7D 3D \u9AD8\u65AF\u6CFC\u6E85\uFF08Gaussian Splat\uFF09\u6570\u636E\u96C6",
    loadTerrain: "\u52A0\u8F7D\u6216\u5207\u6362\u5730\u5F62\uFF08\u5E73\u5766/ArcGIS/CesiumIon/\u81EA\u5B9A\u4E49 URL\uFF09",
    loadImageryService: "\u52A0\u8F7D\u5F71\u50CF\u670D\u52A1\u56FE\u5C42\uFF08WMS/WMTS/XYZ/ArcGIS MapServer\uFF09",
    loadCzml: "\u52A0\u8F7D CZML \u65F6\u5E8F\u6570\u636E\u6E90\uFF08CesiumJS \u539F\u751F\u683C\u5F0F\uFF0C\u652F\u6301\u65F6\u53D8\u4F4D\u7F6E/\u6837\u5F0F/\u52A8\u753B\uFF09\u3002data \u548C url \u4E8C\u9009\u4E00",
    loadKml: "\u52A0\u8F7D KML/KMZ \u6570\u636E\u6E90\uFF08Google Earth \u683C\u5F0F\uFF09\u3002data \u548C url \u4E8C\u9009\u4E00",
    setEdgeDisplayMode: "\u8BBE\u7F6E\u4E00\u4E2A\u6216\u5168\u90E8 3D Tiles \u56FE\u5C42\u7684\u8FB9\u7F18\u663E\u793A\u6A21\u5F0F",
    // — interaction
    screenshot: "\u622A\u53D6\u5F53\u524D\u5730\u56FE\u89C6\u56FE\uFF08\u8FD4\u56DE base64 PNG\uFF09",
    highlight: "\u9AD8\u4EAE\u6307\u5B9A\u56FE\u5C42\u7684\u8981\u7D20",
    measure: "\u6D4B\u91CF\u8DDD\u79BB\u6216\u9762\u79EF\uFF08\u57FA\u4E8E\u5750\u6807\u8BA1\u7B97\uFF0C\u53EF\u5728\u5730\u56FE\u4E0A\u663E\u793A\uFF09",
    // — clear
    clearAll: "\u6E05\u9664\u5730\u56FE\u4E0A\u7684\u6240\u6709\u56FE\u5C42\u3001\u5B9E\u4F53\u3001\u52A8\u753B\u548C\u8F68\u8FF9\uFF08\u4E00\u952E\u91CD\u7F6E\u573A\u666F\uFF09",
    // — entity inspection
    getEntityProperties: "\u83B7\u53D6\u6307\u5B9A\u5B9E\u4F53\u7684\u8BE6\u7EC6\u5C5E\u6027 \u2014 \u5305\u62EC\u7C7B\u578B\u3001\u4F4D\u7F6E\u3001\u81EA\u5B9A\u4E49\u5C5E\u6027\u548C\u56FE\u5F62\u5C5E\u6027",
    // — scene export
    exportScene: "\u5BFC\u51FA\u5F53\u524D\u573A\u666F\u5FEB\u7167 \u2014 \u5305\u542B\u89C6\u89D2\u3001\u56FE\u5C42\u5217\u8868\u3001\u5B9E\u4F53\u5217\u8868\u548C\u65F6\u95F4\u6233",
    // — trajectory
    playTrajectory: "\u64AD\u653E\u79FB\u52A8\u8F68\u8FF9\u52A8\u753B",
    // — heatmap
    addHeatmap: "\u6DFB\u52A0\u70ED\u529B\u56FE\u56FE\u5C42\uFF08\u57FA\u4E8E GeoJSON \u70B9\u6570\u636E\u751F\u6210\u70ED\u529B\u53EF\u89C6\u5316\uFF09",
    // — geolocation
    geocode: "\u5C06\u5730\u5740\u3001\u5730\u6807\u6216\u5730\u540D\u8F6C\u6362\u4E3A\u5730\u7406\u5750\u6807\uFF08\u7ECF\u7EAC\u5EA6\uFF09\u3002\u4F7F\u7528 OpenStreetMap Nominatim \u514D\u8D39\u670D\u52A1\uFF0C\u65E0\u9700 API Key\u3002"
  };
  var bimParameters2 = {
    includeProperties: "\u968F\u6784\u4EF6\u8FD4\u56DE\u7684\u5C5E\u6027\u952E\uFF0C\u6700\u591A 20 \u4E2A",
    propertyKey: "\u5B8C\u6574\u7D22\u5F15\u5C5E\u6027\u952E",
    type: "\u4ECE listBimProperties \u83B7\u53D6\u7684\u7C7B\u578B",
    page: "\u9875\u7801\uFF0C\u4ECE 1 \u5F00\u59CB",
    limit: "\u6BCF\u9875\u7248\u672C\u6570\u4E0A\u9650",
    reportAssetId: "\u5DF2\u5B8C\u6210\u7684\u53D8\u66F4\u62A5\u544A\u8D44\u4EA7 ID\uFF0C\u533A\u522B\u4E8E\u4E24\u7248\u6A21\u578B ID",
    previousLayerId: "\u65E7\u7248\u6A21\u578B\u56FE\u5C42 ID",
    latestLayerId: "\u65B0\u7248\u6A21\u578B\u56FE\u5C42 ID",
    insertedColor: "\u65B0\u589E\u989C\u8272\uFF0C\u9ED8\u8BA4\u4EAE\u7EFF",
    updatedColor: "\u4FEE\u6539\u989C\u8272\uFF0C\u9ED8\u8BA4\u9EC4",
    deletedColor: "\u5220\u9664\u989C\u8272\uFF0C\u9ED8\u8BA4\u7EA2",
    "layerId": "\u901A\u8FC7 ionAssetId \u52A0\u8F7D\u7684 3D Tiles \u56FE\u5C42 ID",
    "filter": "ion \u5B98\u65B9 JSON \u7B5B\u9009\u6761\u4EF6\uFF0C\u5C5E\u6027\u952E\u4FDD\u6301\u539F\u6837",
    "top": "\u6BCF\u9875\u6784\u4EF6\u6570\uFF081\u20131000\uFF09",
    "continuationToken": "\u4E0A\u4E00\u9875\u8FD4\u56DE\u7684\u4E0D\u900F\u660E\u5206\u9875\u6E38\u6807",
    "elementId": "\u70B9\u9009\u5C5E\u6027 element \u4E2D\u7684\u5341\u8FDB\u5236\u6784\u4EF6 ID \u5B57\u7B26\u4E32\uFF0C\u907F\u514D\u6570\u503C\u7CBE\u5EA6\u635F\u5931",
    "propertyKeys": "\u6570\u503C\u5C5E\u6027\u7684\u5B8C\u6574\u952E\u540D\uFF0C\u6309\u6E90\u5355\u4F4D\u7EDF\u8BA1\uFF0C\u4E0D\u81EA\u52A8\u6362\u7B97",
    "elementIds": "\u5341\u8FDB\u5236\u6784\u4EF6 ID \u5B57\u7B26\u4E32\u6570\u7EC4",
    "duration": "\u955C\u5934\u52A8\u753B\u79D2\u6570\uFF0C0 \u4E3A\u7ACB\u5373\u5B9A\u4F4D",
    "isolate": "\u4EC5\u663E\u793A\u9009\u4E2D\u6784\u4EF6\uFF0C\u540C\u65F6\u9075\u5B88\u539F\u6709\u53EF\u89C1\u6027\u89C4\u5219",
    "color": "\u9AD8\u4EAE CSS \u989C\u8272",
    "maxElements": "\u5B8C\u6574\u53EF\u89C6\u7B5B\u9009\u7ED3\u679C\u4E0A\u9650\uFF0C\u8D85\u9650\u4E0D\u5E94\u7528\u90E8\u5206\u7ED3\u679C"
  };
  var geometryParameters2 = {
    layerId: "\u53D7\u7BA1\u56FE\u5C42 ID\uFF0C\u88C1\u526A\u65F6\u7701\u7565\u8868\u793A\u5730\u7403",
    nodeKey: "\u4E0D\u900F\u660E\u6811\u8282\u70B9\u952E\uFF0C\u7701\u7565\u8868\u793A\u6839\u8282\u70B9",
    elementId: "\u5341\u8FDB\u5236\u6784\u4EF6 ID \u5B57\u7B26\u4E32",
    position: "\u6D4B\u8BD5\u70B9\u7ECF\u5EA6\u3001\u7EAC\u5EA6\u3001\u53EF\u9009\u9AD8\u5EA6",
    snapAperture: "\u670D\u52A1\u7AEF\u5438\u9644\u50CF\u7D20\u8303\u56F4",
    collection: "\u672C\u5730 GeoJSON \u7F13\u51B2\u96C6\u5408\uFF1A\u70B9\u3001\u7EBF\u6216\u9762",
    positions: "\u66FF\u6362\u7684\u5730\u7406\u5750\u6807\uFF0C\u9876\u70B9\u6570\u91CF\u548C\u62D3\u6251\u5FC5\u987B\u4FDD\u6301\u4E0D\u53D8",
    primitiveOffset: "\u8D77\u59CB\u56FE\u5143\u7D22\u5F15",
    primitiveCount: "\u8FDE\u7EED\u56FE\u5143\u6570\u91CF",
    blendOption: "\u4E0D\u900F\u660E\u6216\u534A\u900F\u660E",
    vectorBlendOption: "\u77E2\u91CF\u74E6\u7247\u6DF7\u5408\u6A21\u5F0F",
    cacheBytes: "\u74E6\u7247\u7F13\u5B58\u9884\u7B97\u5B57\u8282\u6570",
    maximumCacheOverflowBytes: "\u6700\u5927\u7F13\u5B58\u6EA2\u51FA\u9884\u7B97\u5B57\u8282\u6570",
    maximumScreenSpaceError: "\u6700\u5927\u5C4F\u5E55\u8BEF\u5DEE",
    pointCloudBackFaceCulling: "\u70B9\u4E91\u80CC\u9762\u5254\u9664",
    dynamicEnvironmentMapEnabled: "\u52A8\u6001\u73AF\u5883\u5149\u5F00\u5173",
    x: "\u753B\u5E03 CSS \u50CF\u7D20\u6A2A\u5750\u6807",
    y: "\u753B\u5E03 CSS \u50CF\u7D20\u7EB5\u5750\u6807",
    width: "\u5438\u9644\u50CF\u7D20\u8303\u56F4",
    points: "\u4E24\u4E2A\u753B\u5E03 CSS \u50CF\u7D20\u5750\u6807",
    polygons: "\u88C1\u526A\u5916\u73AF\u53CA\u5B54\u6D1E\u5750\u6807",
    clear: "\u79FB\u9664\u6307\u5B9A\u76EE\u6807\u7684\u88C1\u526A",
    inverse: "\u53CD\u5411\u88C1\u526A",
    enabled: "\u542F\u7528\u88C1\u526A"
  };
  var paramDescriptions2 = {
    getBimTree: geometryParameters2,
    getBimElementParents: geometryParameters2,
    snapBimElement: geometryParameters2,
    updateVectorCollection: geometryParameters2,
    setTilesetOptions: geometryParameters2,
    snapToGeometry: geometryParameters2,
    measureSnappedDistance: geometryParameters2,
    setClippingPolygons: geometryParameters2,
    queryBimElements: bimParameters2,
    listBimProperties: bimParameters2,
    getBimPropertyIndexStatus: bimParameters2,
    listBimPropertyValues: bimParameters2,
    listBimRevisions: bimParameters2,
    listBimChanges: { ...bimParameters2, filter: "Inserted, Updated, Deleted" },
    visualizeBimChanges: bimParameters2,
    listFeatureLayers: { layerId: "\u7236\u56FE\u5C42 ID" },
    setFeatureLayerVisibility: {
      layerId: "\u7236\u56FE\u5C42 ID",
      name: "\u552F\u4E00\u5B50\u56FE\u5C42\u540D\u79F0",
      index: "\u5B50\u56FE\u5C42\u5E8F\u53F7\uFF0C\u548C\u540D\u79F0\u4E8C\u9009\u4E00",
      visible: "\u662F\u5426\u663E\u793A"
    },
    setGaussianSplatShader: {
      layerId: "\u9AD8\u65AF\u6CFC\u6E85\u56FE\u5C42",
      mode: "original, height, tint, classification",
      color: "\u67D3\u8272\u7528 CSS \u8272\u503C",
      strength: "\u6DF7\u5408\u7CFB\u6570 0\u20131",
      interval: "\u9AD8\u5EA6\u8272\u5E26\u5468\u671F\uFF0C\u5355\u4F4D\u7C73"
    },
    getBimElement: bimParameters2,
    aggregateBimElements: bimParameters2,
    focusBimElements: bimParameters2,
    selectBimElements: bimParameters2,
    filterBimElements: bimParameters2,
    clearBimSelection: bimParameters2,
    loadVectorTiles: {
      vectorGeoJson: "\u5C06 GeoJSON \u74E6\u7247\u9762\u7ED8\u5236\u6210\u586B\u5145\u77E2\u91CF",
      source: "\u6570\u636E\u683C\u5F0F\uFF1Atileset \u6216 mvt",
      id: "\u56FE\u5C42 ID",
      name: "\u56FE\u5C42\u540D\u79F0",
      url: "3D Tiles URL \u6216 MVT /{z}/{x}/{y} URL",
      ionAssetId: "Cesium ion \u8D44\u4EA7 ID",
      minZoom: "\u6700\u5C0F\u7F29\u653E\u7EA7\u522B",
      maxZoom: "\u6700\u5927\u7F29\u653E\u7EA7\u522B",
      extent: "\u7ECF\u7EAC\u5EA6\u8303\u56F4 [\u897F, \u5357, \u4E1C, \u5317]",
      featureIdProperty: "\u6E90\u6570\u636E\u4E2D\u7684\u7A33\u5B9A\u8981\u7D20 ID \u5B57\u6BB5",
      flyTo: "\u52A0\u8F7D\u540E\u98DE\u5230\u56FE\u5C42",
      clampToGround: "\u5C06\u77E2\u91CF\u8D34\u5230\u5730\u5F62\uFF08\u5FEB\u6377\u53C2\u6570\uFF09",
      clampTarget: "\u8D34\u9644\u76EE\u6807\uFF1Anone\u3001terrain\u30013d-tiles \u6216 ground\uFF08\u4E24\u8005\uFF09\uFF1B\u4F18\u5148\u4E8E clampToGround\uFF0C\u6539\u53D8\u76EE\u6807\u9700\u91CD\u65B0\u52A0\u8F7D",
      maximumScreenSpaceError: "\u5C4F\u5E55\u7A7A\u95F4\u8BEF\u5DEE",
      tileStyle: "Cesium3DTileStyle \u8868\u8FBE\u5F0F\uFF0C\u652F\u6301\u6761\u4EF6\u989C\u8272\u3001\u7EBF\u5BBD\u53CA\u663E\u9690"
    },
    flyTo: {
      longitude: "\u7ECF\u5EA6\uFF08-180 ~ 180\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08-90 ~ 90\uFF09",
      height: "\u76F8\u673A\u9AD8\u5EA6\uFF08\u7C73\uFF09\uFF0C\u9ED8\u8BA4 50000",
      heading: "\u822A\u5411\u89D2\uFF08\u5EA6\uFF09\uFF0C0 \u4E3A\u6B63\u5317",
      pitch: "\u4FEF\u4EF0\u89D2\uFF08\u5EA6\uFF09\uFF0C-90 \u4E3A\u6B63\u4E0B\u65B9",
      duration: "\u98DE\u884C\u52A8\u753B\u65F6\u957F\uFF08\u79D2\uFF09"
    },
    setView: {
      longitude: "\u7ECF\u5EA6\uFF08-180 ~ 180\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08-90 ~ 90\uFF09",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      heading: "\u822A\u5411\u89D2\uFF08\u5EA6\uFF09",
      pitch: "\u4FEF\u4EF0\u89D2\uFF08\u5EA6\uFF09",
      roll: "\u7FFB\u6EDA\u89D2\uFF08\u5EA6\uFF09"
    },
    zoomToExtent: {
      bbox: "\u5730\u7406\u8303\u56F4 [\u897F, \u5357, \u4E1C, \u5317]\uFF08\u5EA6\uFF09",
      west: "\u897F\u8FB9\u754C\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      south: "\u5357\u8FB9\u754C\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      east: "\u4E1C\u8FB9\u754C\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      north: "\u5317\u8FB9\u754C\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      duration: "\u52A8\u753B\u65F6\u957F\uFF08\u79D2\uFF09"
    },
    saveViewpoint: {
      name: "\u4E66\u7B7E\u540D\u79F0\uFF08\u552F\u4E00\u6807\u8BC6\uFF0C\u91CD\u590D\u5219\u8986\u76D6\uFF09"
    },
    loadViewpoint: {
      name: "\u4E66\u7B7E\u540D\u79F0",
      duration: "\u98DE\u884C\u52A8\u753B\u65F6\u957F\uFF08\u79D2\uFF09\uFF0C0 \u8868\u793A\u77AC\u79FB"
    },
    addMarker: {
      longitude: "\u7ECF\u5EA6\uFF08-180 ~ 180\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08-90 ~ 90\uFF09",
      label: "\u6807\u6CE8\u6587\u672C",
      color: "\u6807\u6CE8\u989C\u8272\uFF08CSS \u683C\u5F0F\uFF09",
      size: "\u70B9\u5927\u5C0F\uFF08\u50CF\u7D20\uFF09",
      id: "\u81EA\u5B9A\u4E49\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u81EA\u52A8\u751F\u6210\uFF09"
    },
    addLabel: {
      data: "GeoJSON FeatureCollection \u5BF9\u8C61",
      resourceId: "\u5DF2\u5B58\u50A8\u7684 GeoJSON \u8D44\u6E90 ID\uFF08\u4E0E data \u4E92\u65A5\uFF09",
      field: '\u7528\u4F5C\u6807\u6CE8\u6587\u672C\u7684\u5C5E\u6027\u5B57\u6BB5\u540D\uFF08\u5982 "name"\u3001"population"\uFF09',
      style: "\u6807\u6CE8\u6837\u5F0F\uFF08font, fillColor, outlineColor, scale \u7B49\uFF09"
    },
    addModel: {
      longitude: "\u7ECF\u5EA6\uFF08-180 ~ 180\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08-90 ~ 90\uFF09",
      height: "\u653E\u7F6E\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      url: "glTF/GLB \u6A21\u578B\u6587\u4EF6 URL",
      scale: "\u6A21\u578B\u7F29\u653E\u6BD4\u4F8B",
      heading: "\u822A\u5411\u89D2\uFF08\u5EA6\uFF09\uFF0C0=\u6B63\u5317",
      pitch: "\u4FEF\u4EF0\u89D2\uFF08\u5EA6\uFF09",
      roll: "\u7FFB\u6EDA\u89D2\uFF08\u5EA6\uFF09",
      label: "\u6A21\u578B\u6807\u6CE8\u6587\u672C"
    },
    addPolygon: {
      coordinates: "\u591A\u8FB9\u5F62\u5916\u73AF\u5750\u6807 [[lon, lat, height?], ...]",
      color: "\u586B\u5145\u989C\u8272\uFF08CSS \u683C\u5F0F\uFF09",
      outlineColor: "\u63CF\u8FB9\u989C\u8272",
      opacity: "\u586B\u5145\u900F\u660E\u5EA6\uFF080~1\uFF09",
      extrudedHeight: "\u62C9\u4F38\u9AD8\u5EA6\uFF08\u7C73\uFF09\uFF0C\u53EF\u7528\u4E8E\u521B\u5EFA\u7ACB\u4F53\u6548\u679C",
      clampToGround: "\u662F\u5426\u8D34\u5730",
      label: "\u591A\u8FB9\u5F62\u6807\u6CE8\u6587\u672C"
    },
    addPolyline: {
      coordinates: "\u6298\u7EBF\u5750\u6807\u6570\u7EC4 [[lon, lat, height?], ...]",
      color: "\u7EBF\u6761\u989C\u8272\uFF08CSS \u683C\u5F0F\uFF09",
      width: "\u7EBF\u6761\u5BBD\u5EA6\uFF08\u50CF\u7D20\uFF09",
      clampToGround: "\u662F\u5426\u8D34\u5730",
      label: "\u6298\u7EBF\u6807\u6CE8\u6587\u672C"
    },
    updateEntity: {
      extrudedHeight: "\u591A\u8FB9\u5F62\u62C9\u4F38\u9AD8\u5EA6\uFF08\u7C73\uFF09\uFF0C\u4E5F\u652F\u6301 GeoJSON \u56FE\u5C42\u4E2D\u7684\u591A\u8FB9\u5F62",
      entityId: "\u5B9E\u4F53ID\uFF08addMarker/addPolyline \u7B49\u8FD4\u56DE\u7684 entityId\uFF09",
      position: "\u65B0\u4F4D\u7F6E\u5750\u6807",
      label: "\u65B0\u6807\u6CE8\u6587\u672C",
      color: "\u65B0\u989C\u8272\uFF08CSS \u683C\u5F0F\uFF09",
      scale: "\u65B0\u7F29\u653E\u6BD4\u4F8B",
      show: "\u662F\u5426\u663E\u793A"
    },
    removeEntity: {
      entityId: "\u8981\u79FB\u9664\u7684\u5B9E\u4F53ID"
    },
    batchAddEntities: {
      entities: "\u5B9E\u4F53\u5B9A\u4E49\u6570\u7EC4\uFF0C\u6BCF\u4E2A\u5143\u7D20\u5305\u542B type \u5B57\u6BB5\u548C\u8BE5\u7C7B\u578B\u6240\u9700\u7684\u53C2\u6570"
    },
    queryEntities: {
      name: "\u540D\u79F0\u6A21\u7CCA\u5339\u914D\uFF08\u4E0D\u533A\u5206\u5927\u5C0F\u5199\uFF09",
      type: "\u6309\u5B9E\u4F53\u7C7B\u578B\u8FC7\u6EE4",
      bbox: "\u7A7A\u95F4\u8303\u56F4\u8FC7\u6EE4 [west, south, east, north]\uFF08\u5EA6\uFF09"
    },
    addGeoJsonLayer: {
      id: "\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u81EA\u52A8\u751F\u6210\uFF09",
      name: "\u56FE\u5C42\u663E\u793A\u540D\u79F0",
      data: "GeoJSON FeatureCollection \u5BF9\u8C61\uFF08\u4E0E url \u4E8C\u9009\u4E00\uFF09",
      url: "GeoJSON \u6587\u4EF6 URL\uFF08\u4E0E data \u4E8C\u9009\u4E00\uFF0C\u6D4F\u89C8\u5668\u7AEF fetch \u52A0\u8F7D\uFF09",
      resourceId: "\u5DF2\u5B58\u50A8\u7684 GeoJSON \u8D44\u6E90 ID\uFF08\u4E0E data \u6216 url \u4E92\u65A5\uFF09",
      style: "\u6837\u5F0F\u914D\u7F6E\uFF08color, opacity, pointSize, choropleth, category\uFF09",
      flyTo: "\u662F\u5426\u81EA\u52A8\u5B9A\u4F4D\u56FE\u5C42\uFF08\u9ED8\u8BA4 true\uFF1B\u5355\u72EC\u63A7\u5236\u89C6\u89D2\u65F6\u8BBE\u4E3A false\uFF09"
    },
    addGeoJsonPrimitive: {
      featureLayerName: "\u539F\u751F GeoJSON \u8981\u7D20\u56FE\u5C42\u540D\u79F0",
      flyTo: "\u52A0\u8F7D\u540E\u98DE\u5230\u56FE\u5C42\uFF0C\u9ED8\u8BA4\u5F00\u542F",
      blendOption: "\u7F13\u51B2\u56FE\u5143\u7684\u4E0D\u900F\u660E\u6216\u534A\u900F\u660E\u6DF7\u5408\u6A21\u5F0F",
      pickMetadata: "\u9996\u6B21\u6E32\u67D3\u524D\u8BBE\u7F6E\u7684\u70B9\u9009\u9644\u52A0\u5C5E\u6027\uFF0C\u6E32\u67D3\u540E\u9501\u5B9A",
      id: "\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u81EA\u52A8\u751F\u6210\uFF09",
      name: "\u56FE\u5C42\u663E\u793A\u540D\u79F0",
      data: "GeoJSON \u5BF9\u8C61\uFF08\u4E0E url \u4E8C\u9009\u4E00\uFF09",
      url: "GeoJSON \u6587\u4EF6 URL\uFF08\u4E0E data \u4E8C\u9009\u4E00\uFF09",
      resourceId: "\u5DF2\u5B58\u50A8\u7684 GeoJSON \u8D44\u6E90 ID\uFF08\u4E0E data \u6216 url \u4E92\u65A5\uFF09",
      allowPicking: "\u662F\u5426\u5141\u8BB8\u62FE\u53D6\uFF08\u9ED8\u8BA4 true\uFF0C\u5173\u95ED\u53EF\u63D0\u5347\u6027\u80FD\uFF09",
      show: "\u662F\u5426\u663E\u793A\uFF08\u9ED8\u8BA4 true\uFF09"
    },
    listLayers: {},
    getLayerSchema: {
      layerId: "\u56FE\u5C42ID\uFF08\u53EF\u901A\u8FC7 listLayers \u83B7\u53D6\uFF09"
    },
    removeLayer: {
      id: "\u8981\u79FB\u9664\u7684\u56FE\u5C42ID\uFF08\u53EF\u901A\u8FC7 listLayers \u83B7\u53D6\uFF09"
    },
    setLayerVisibility: {
      id: "\u56FE\u5C42ID",
      visible: "\u662F\u5426\u53EF\u89C1"
    },
    updateLayerStyle: {
      layerId: "\u56FE\u5C42ID",
      labelStyle: "\u6807\u6CE8\u6837\u5F0F\uFF08font, fillColor, outlineColor, outlineWidth, scale \u7B49\uFF09",
      layerStyle: "\u5B9E\u4F53\u56FE\u5C42\u6837\u5F0F\uFF08color, opacity, strokeWidth, pointSize\uFF1BGeoJSON \u4E3B\u9898\u6837\u5F0F choropleth/category/randomColor/gradient \u4E92\u65A5\uFF09",
      imageryStyle: "\u5F71\u50CF\u56FE\u5C42\u89C6\u89C9\u6837\u5F0F\uFF08alpha, brightness, contrast, hue, saturation, gamma\uFF09\uFF1B\u663E\u9690\u8BF7\u4F7F\u7528 setLayerVisibility",
      circleStyle: "GeoJSON \u56FE\u5143\u5706\u70B9\u3002\u53EF\u8BBE\u7F6E\u534A\u5F84\u3001\u989C\u8272\u548C\u63CF\u8FB9\uFF0C\u6309\u6570\u503C property \u7684 minimum \u548C maximum \u8FC7\u6EE4\uFF0C\u8FBE\u5230 threshold \u540E\u4F7F\u7528 aboveColor\uFF0Creset \u6062\u590D\u3002",
      primitiveStyle: "GeoJSON Primitive \u6750\u8D28\u6837\u5F0F\uFF08color, opacity, outlineColor, outlineWidth, pointSize, lineWidth\uFF09\uFF1B\u663E\u9690\u8BF7\u4F7F\u7528 setLayerVisibility",
      tileStyle: "3D Tiles \u6837\u5F0F\uFF08Cesium3DTileStyle \u8868\u8FBE\u5F0F\uFF1Acolor, show, pointSize, meta\uFF09"
    },
    setBasemap: {
      basemap: "\u5E95\u56FE\u7C7B\u578B\uFF1Adark=\u6697\u8272, satellite=\u536B\u661F\u5F71\u50CF, standard=\u6807\u51C6, osm=OpenStreetMap, arcgis=ArcGIS\u8857\u9053, light=\u6D45\u8272, tianditu_vec=\u5929\u5730\u56FE\u77E2\u91CF, tianditu_img=\u5929\u5730\u56FE\u5F71\u50CF, amap=\u9AD8\u5FB7\u5730\u56FE, amap_satellite=\u9AD8\u5FB7\u536B\u661F",
      token: "\u5E95\u56FE\u670D\u52A1\u4EE4\u724C\uFF08\u5929\u5730\u56FE\u7B49\u9700\u8981\u8BA4\u8BC1\u7684\u670D\u52A1\u5FC5\u586B\uFF09",
      url: "\u81EA\u5B9A\u4E49URL\u6A21\u677F\uFF08{x},{y},{z}\u5360\u4F4D\u7B26\uFF09\uFF0C\u63D0\u4F9B\u65F6\u5FFD\u7565basemap\u53C2\u6570"
    },
    highlight: {
      layerId: "\u56FE\u5C42ID",
      featureIndex: "\u8981\u7D20\u7D22\u5F15\uFF08\u4E0D\u4F20\u5219\u9AD8\u4EAE\u5168\u90E8\uFF09",
      color: "\u9AD8\u4EAE\u989C\u8272\uFF08CSS \u683C\u5F0F\uFF09",
      clear: "\u6E05\u9664\u5DF2\u6709\u9AD8\u4EAE\u5E76\u6062\u590D\u539F\u59CB\u6837\u5F0F"
    },
    measure: {
      mode: "\u6D4B\u91CF\u6A21\u5F0F\uFF1Adistance=\u8DDD\u79BB, area=\u9762\u79EF",
      positions: "\u5750\u6807\u6570\u7EC4 [[\u7ECF\u5EA6, \u7EAC\u5EA6, \u9AD8\u5EA6?], ...]",
      showOnMap: "\u662F\u5426\u5728\u5730\u56FE\u4E0A\u663E\u793A\u6D4B\u91CF\u7ED3\u679C",
      id: "\u81EA\u5B9A\u4E49\u6D4B\u91CF\u5B9E\u4F53ID"
    },
    getEntityProperties: {
      entityId: "\u5B9E\u4F53ID\uFF08\u53EF\u901A\u8FC7 queryEntities \u83B7\u53D6\uFF09"
    },
    lookAtTransform: {
      longitude: "\u76EE\u6807\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      latitude: "\u76EE\u6807\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      height: "\u76EE\u6807\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      heading: "\u76F8\u673A\u822A\u5411\u89D2\uFF08\u5EA6\uFF09\uFF0C0=\u6B63\u5317",
      pitch: "\u76F8\u673A\u4FEF\u4EF0\u89D2\uFF08\u5EA6\uFF09\uFF0C-90=\u6B63\u4E0B\u65B9",
      range: "\u8DDD\u76EE\u6807\u8DDD\u79BB\uFF08\u7C73\uFF09"
    },
    startOrbit: {
      speed: "\u65CB\u8F6C\u901F\u5EA6\uFF08\u5F27\u5EA6/\u5E27\uFF09",
      clockwise: "\u65CB\u8F6C\u65B9\u5411"
    },
    setCameraOptions: {
      enableRotate: "\u542F\u7528\u76F8\u673A\u65CB\u8F6C",
      enableTranslate: "\u542F\u7528\u76F8\u673A\u5E73\u79FB",
      enableZoom: "\u542F\u7528\u76F8\u673A\u7F29\u653E",
      enableTilt: "\u542F\u7528\u76F8\u673A\u503E\u659C",
      enableLook: "\u542F\u7528\u76F8\u673A\u73AF\u89C6",
      minimumZoomDistance: "\u6700\u5C0F\u7F29\u653E\u8DDD\u79BB\uFF08\u7C73\uFF09",
      maximumZoomDistance: "\u6700\u5927\u7F29\u653E\u8DDD\u79BB\uFF08\u7C73\uFF09",
      enableInputs: "\u542F\u7528/\u7981\u7528\u6240\u6709\u76F8\u673A\u8F93\u5165"
    },
    addBillboard: {
      longitude: "\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      name: "\u5E7F\u544A\u724C\u540D\u79F0",
      image: "\u5E7F\u544A\u724C\u56FE\u7247 URL",
      scale: "\u7F29\u653E\u6BD4\u4F8B",
      color: "\u7740\u8272\u989C\u8272",
      pixelOffset: "\u4F4D\u7F6E\u50CF\u7D20\u504F\u79FB",
      horizontalOrigin: "\u6C34\u5E73\u539F\u70B9",
      verticalOrigin: "\u5782\u76F4\u539F\u70B9",
      heightReference: "\u9AD8\u5EA6\u53C2\u8003"
    },
    addBox: {
      longitude: "\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      name: "\u76D2\u5B50\u540D\u79F0",
      dimensions: "\u76D2\u5B50\u5C3A\u5BF8",
      material: "\u6750\u8D28\uFF08\u989C\u8272\u5B57\u7B26\u4E32\u3001RGBA \u5BF9\u8C61\u6216\u6750\u8D28\u89C4\u683C\uFF09",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272",
      fill: "\u663E\u793A\u586B\u5145",
      orientation: "\u671D\u5411\uFF08\u822A\u5411/\u4FEF\u4EF0/\u7FFB\u6EDA\u89D2\u5EA6\uFF09",
      heightReference: "\u9AD8\u5EA6\u53C2\u8003"
    },
    addCorridor: {
      name: "\u8D70\u5ECA\u540D\u79F0",
      positions: "\u8D70\u5ECA\u6CBF\u7EBF\u4F4D\u7F6E\u6570\u7EC4",
      width: "\u8D70\u5ECA\u5BBD\u5EA6\uFF08\u7C73\uFF09",
      material: "\u6750\u8D28",
      cornerType: "\u62D0\u89D2\u7C7B\u578B",
      height: "\u79BB\u5730\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      extrudedHeight: "\u62C9\u4F38\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      fill: "\u663E\u793A\u586B\u5145",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272"
    },
    addCylinder: {
      longitude: "\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      latitude: "\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      name: "\u5706\u67F1\u4F53\u540D\u79F0",
      length: "\u5706\u67F1\u4F53\u957F\u5EA6/\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      topRadius: "\u9876\u90E8\u534A\u5F84\uFF08\u7C73\uFF09",
      bottomRadius: "\u5E95\u90E8\u534A\u5F84\uFF08\u7C73\uFF09",
      material: "\u6750\u8D28",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272",
      fill: "\u663E\u793A\u586B\u5145",
      orientation: "\u671D\u5411\uFF08\u822A\u5411/\u4FEF\u4EF0/\u7FFB\u6EDA\u89D2\u5EA6\uFF09",
      numberOfVerticalLines: "\u5782\u76F4\u7EBF\u6761\u6570",
      slices: "\u5206\u7247\u6570"
    },
    addEllipse: {
      longitude: "\u4E2D\u5FC3\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      latitude: "\u4E2D\u5FC3\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      name: "\u692D\u5706\u540D\u79F0",
      semiMajorAxis: "\u534A\u957F\u8F74\uFF08\u7C73\uFF09",
      semiMinorAxis: "\u534A\u77ED\u8F74\uFF08\u7C73\uFF09",
      material: "\u6750\u8D28",
      extrudedHeight: "\u62C9\u4F38\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      rotation: "\u65CB\u8F6C\u89D2\uFF08\u5F27\u5EA6\uFF09",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272",
      fill: "\u663E\u793A\u586B\u5145",
      stRotation: "\u7EB9\u7406\u65CB\u8F6C\u89D2\uFF08\u5F27\u5EA6\uFF09",
      numberOfVerticalLines: "\u5782\u76F4\u7EBF\u6761\u6570"
    },
    addRectangle: {
      name: "\u77E9\u5F62\u540D\u79F0",
      west: "\u897F\u8FB9\u754C\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      south: "\u5357\u8FB9\u754C\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      east: "\u4E1C\u8FB9\u754C\u7ECF\u5EA6\uFF08\u5EA6\uFF09",
      north: "\u5317\u8FB9\u754C\u7EAC\u5EA6\uFF08\u5EA6\uFF09",
      material: "\u6750\u8D28",
      height: "\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      extrudedHeight: "\u62C9\u4F38\u9AD8\u5EA6\uFF08\u7C73\uFF09",
      rotation: "\u65CB\u8F6C\u89D2\uFF08\u5F27\u5EA6\uFF09",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272",
      fill: "\u663E\u793A\u586B\u5145",
      stRotation: "\u7EB9\u7406\u65CB\u8F6C\u89D2\uFF08\u5F27\u5EA6\uFF09"
    },
    addWall: {
      name: "\u5899\u4F53\u540D\u79F0",
      positions: "\u5899\u4F53\u6CBF\u7EBF\u4F4D\u7F6E\u6570\u7EC4",
      minimumHeights: "\u5404\u4F4D\u7F6E\u6700\u5C0F\u9AD8\u5EA6",
      maximumHeights: "\u5404\u4F4D\u7F6E\u6700\u5927\u9AD8\u5EA6",
      material: "\u6750\u8D28",
      outline: "\u663E\u793A\u8F6E\u5ED3\u7EBF",
      outlineColor: "\u8F6E\u5ED3\u7EBF\u989C\u8272",
      fill: "\u663E\u793A\u586B\u5145"
    },
    createAnimation: {
      name: "\u52A8\u753B\u540D\u79F0",
      waypoints: "\u5E26\u4F4D\u7F6E\u548C\u65F6\u95F4\u6233\u7684\u822A\u70B9\u6570\u7EC4",
      modelUri: "glTF/GLB \u6A21\u578B URL\uFF0C\u6216\u9884\u8BBE\uFF1Acesium_man, cesium_air, ground_vehicle, cesium_drone",
      showPath: "\u663E\u793A\u8F68\u8FF9\u8DEF\u5F84",
      pathWidth: "\u8DEF\u5F84\u5BBD\u5EA6\uFF08\u50CF\u7D20\uFF09",
      pathColor: "\u8DEF\u5F84\u989C\u8272\uFF08CSS\uFF09",
      pathLeadTime: "\u8DEF\u5F84\u524D\u5BFC\u65F6\u95F4\uFF08\u79D2\uFF09",
      pathTrailTime: "\u8DEF\u5F84\u5C3E\u8FF9\u65F6\u95F4\uFF08\u79D2\uFF09",
      multiplier: "\u65F6\u949F\u901F\u7387\u500D\u6570",
      shouldAnimate: "\u81EA\u52A8\u5F00\u59CB\u52A8\u753B"
    },
    controlAnimation: {
      action: "\u64AD\u653E\u6216\u6682\u505C"
    },
    removeAnimation: {
      entityId: "\u8981\u79FB\u9664\u7684\u52A8\u753B\u5B9E\u4F53 ID"
    },
    updateAnimationPath: {
      entityId: "\u52A8\u753B\u5B9E\u4F53 ID",
      width: "\u65B0\u8DEF\u5F84\u5BBD\u5EA6\uFF08\u50CF\u7D20\uFF09",
      color: "\u65B0\u8DEF\u5F84\u989C\u8272\uFF08CSS\uFF09",
      leadTime: "\u65B0\u524D\u5BFC\u65F6\u95F4\uFF08\u79D2\uFF09",
      trailTime: "\u65B0\u5C3E\u8FF9\u65F6\u95F4\uFF08\u79D2\uFF09",
      show: "\u663E\u793A/\u9690\u85CF\u8DEF\u5F84"
    },
    trackEntity: {
      entityId: "\u8981\u8DDF\u8E2A\u7684\u5B9E\u4F53 ID\uFF08\u7701\u7565\u5219\u505C\u6B62\u8DDF\u8E2A\uFF09",
      heading: "\u76F8\u673A\u822A\u5411\u89D2\uFF08\u5EA6\uFF09",
      pitch: "\u76F8\u673A\u4FEF\u4EF0\u89D2\uFF08\u5EA6\uFF09",
      range: "\u76F8\u673A\u8DDD\u5B9E\u4F53\u8DDD\u79BB\uFF08\u7C73\uFF09"
    },
    controlClock: {
      action: "\u65F6\u949F\u64CD\u4F5C",
      startTime: "ISO 8601 \u5F00\u59CB\u65F6\u95F4\uFF08\u7528\u4E8E configure\uFF09",
      stopTime: "ISO 8601 \u7ED3\u675F\u65F6\u95F4\uFF08\u7528\u4E8E configure\uFF09",
      currentTime: "ISO 8601 \u5F53\u524D\u65F6\u95F4\uFF08\u7528\u4E8E configure\uFF09",
      time: "ISO 8601 \u8DF3\u8F6C\u65F6\u95F4\uFF08\u7528\u4E8E setTime\uFF09",
      multiplier: "\u65F6\u949F\u901F\u7387\u500D\u6570\uFF08\u7528\u4E8E configure/setMultiplier\uFF09",
      shouldAnimate: "\u662F\u5426\u64AD\u653E\u52A8\u753B\uFF08\u7528\u4E8E configure\uFF09",
      clockRange: "\u65F6\u949F\u8303\u56F4\u6A21\u5F0F\uFF08\u7528\u4E8E configure\uFF09"
    },
    setGlobeLighting: {
      enableLighting: "\u542F\u7528\u5730\u7403\u5149\u7167",
      dynamicAtmosphereLighting: "\u542F\u7528\u52A8\u6001\u5927\u6C14\u5149\u7167",
      dynamicAtmosphereLightingFromSun: "\u4F7F\u7528\u592A\u9633\u4F4D\u7F6E\u8FDB\u884C\u5927\u6C14\u5149\u7167"
    },
    setSceneOptions: {
      fogEnabled: "\u542F\u7528/\u7981\u7528\u96FE\u6548",
      fogDensity: "\u96FE\u7684\u5BC6\u5EA6\uFF080.0~1.0\uFF0C\u9ED8\u8BA4\u7EA6 0.0002\uFF09",
      fogMinimumBrightness: "\u96FE\u7684\u6700\u4F4E\u4EAE\u5EA6\uFF080.0~1.0\uFF09",
      skyAtmosphereShow: "\u663E\u793A\u5929\u7A7A\u5927\u6C14",
      skyAtmosphereHueShift: "\u5929\u7A7A\u8272\u8C03\u504F\u79FB\uFF08-1.0~1.0\uFF09",
      skyAtmosphereSaturationShift: "\u5929\u7A7A\u9971\u548C\u5EA6\u504F\u79FB\uFF08-1.0~1.0\uFF09",
      skyAtmosphereBrightnessShift: "\u5929\u7A7A\u4EAE\u5EA6\u504F\u79FB\uFF08-1.0~1.0\uFF09",
      groundAtmosphereShow: "\u663E\u793A\u5730\u9762\u5927\u6C14",
      shadowsEnabled: "\u542F\u7528\u9634\u5F71",
      shadowsSoftShadows: "\u4F7F\u7528\u8F6F\u9634\u5F71",
      shadowsDarkness: "\u9634\u5F71\u6697\u5EA6\uFF080.0=\u65E0\u9634\u5F71\uFF0C1.0=\u5168\u6697\uFF09",
      sunShow: "\u663E\u793A\u592A\u9633",
      sunGlowFactor: "\u592A\u9633\u5149\u6655\u7CFB\u6570\uFF08\u9ED8\u8BA4 1.0\uFF09",
      moonShow: "\u663E\u793A\u6708\u4EAE",
      depthTestAgainstTerrain: "\u542F\u7528\u5730\u5F62\u6DF1\u5EA6\u6D4B\u8BD5\uFF08\u5730\u5F62\u540E\u65B9\u5B9E\u4F53\u5C06\u88AB\u9690\u85CF\uFF09",
      backgroundColor: '\u573A\u666F\u80CC\u666F\u8272\uFF08CSS \u683C\u5F0F\uFF0C\u5982 "#000000"\uFF09'
    },
    setPostProcess: {
      bloom: "\u542F\u7528\u6CDB\u5149\u7279\u6548",
      bloomContrast: "\u6CDB\u5149\u5BF9\u6BD4\u5EA6\uFF08\u9ED8\u8BA4 128\uFF09",
      bloomBrightness: "\u6CDB\u5149\u4EAE\u5EA6\uFF08\u9ED8\u8BA4 -0.3\uFF09",
      bloomDelta: "\u6CDB\u5149 delta\uFF08\u9ED8\u8BA4 1.0\uFF09",
      bloomSigma: "\u6CDB\u5149 sigma\uFF08\u9ED8\u8BA4 3.78\uFF09",
      bloomStepSize: "\u6CDB\u5149\u6B65\u957F\uFF08\u9ED8\u8BA4 5.0\uFF09",
      bloomGlowOnly: "\u4EC5\u663E\u793A\u53D1\u5149\u6548\u679C\uFF08\u4E0D\u663E\u793A\u57FA\u7840\u573A\u666F\uFF09",
      ambientOcclusion: "\u542F\u7528\u73AF\u5883\u5149\u906E\u853D\uFF08SSAO\uFF09",
      aoIntensity: "AO \u5F3A\u5EA6\uFF08\u9ED8\u8BA4 3.0\uFF09",
      aoBias: "AO \u504F\u5DEE\uFF08\u9ED8\u8BA4 0.1\uFF09",
      aoLengthCap: "AO \u957F\u5EA6\u4E0A\u9650\uFF08\u9ED8\u8BA4 0.26\uFF09",
      aoStepSize: "AO \u6B65\u957F\uFF08\u9ED8\u8BA4 1.95\uFF09",
      fxaa: "\u542F\u7528 FXAA \u6297\u952F\u9F7F"
    },
    load3dTiles: {
      voxel: "\u6309 URL \u52A0\u8F7D\u539F\u751F\u4F53\u7D20\u74E6\u7247\uFF0C\u652F\u6301 3D Tiles 2.0",
      vectorGeoJson: "\u5C06 GeoJSON \u74E6\u7247\u9762\u7ED8\u5236\u6210\u586B\u5145\u77E2\u91CF",
      id: "\u56FE\u5C42ID",
      name: "\u56FE\u5C42\u540D\u79F0",
      url: "tileset.json \u7684 URL",
      ionAssetId: "Cesium Ion 3D Tiles \u8D44\u4EA7 ID",
      maximumScreenSpaceError: "\u6700\u5927\u5C4F\u5E55\u7A7A\u95F4\u8BEF\u5DEE\uFF08\u503C\u8D8A\u5C0F\u8D8A\u7CBE\u7EC6\uFF09",
      heightOffset: "\u9AD8\u5EA6\u504F\u79FB\uFF08\u7C73\uFF09",
      flyTo: "\u52A0\u8F7D\u540E\u98DE\u5230\u56FE\u5C42",
      clampToGround: "\u5C06\u77E2\u91CF\u8D34\u5230\u5730\u5F62\uFF08\u5FEB\u6377\u53C2\u6570\uFF09",
      clampTarget: "\u77E2\u91CF\u8D34\u9644\u76EE\u6807\uFF1Anone\u3001terrain\u30013d-tiles \u6216 ground",
      tileStyle: "\u521D\u59CB Cesium3DTileStyle \u8868\u8FBE\u5F0F"
    },
    load3dGaussianSplat: {
      ionAssetId: "ion \u8D44\u4EA7 ID\uFF0C\u4E0E URL \u4E8C\u9009\u4E00",
      flyTo: "\u52A0\u8F7D\u540E\u98DE\u5230\u6A21\u578B",
      position: "\u5C40\u90E8\u5750\u6807\u539F\u70B9 [\u7ECF\u5EA6,\u7EAC\u5EA6,\u9AD8\u5EA6]",
      id: "\u56FE\u5C42ID",
      name: "\u56FE\u5C42\u540D\u79F0",
      url: "\u9AD8\u65AF\u6CFC\u6E85 tileset.json \u7684 URL",
      maximumScreenSpaceError: "\u6700\u5927\u5C4F\u5E55\u7A7A\u95F4\u8BEF\u5DEE\uFF08\u503C\u8D8A\u5C0F\u8D8A\u7CBE\u7EC6\uFF09",
      show: "\u662F\u5426\u663E\u793A"
    },
    loadTerrain: {
      provider: "\u5730\u5F62\u63D0\u4F9B\u8005\u7C7B\u578B",
      url: "\u81EA\u5B9A\u4E49\u5730\u5F62\u670D\u52A1 URL",
      cesiumIonAssetId: "Cesium Ion \u8D44\u4EA7ID\uFF08provider=cesiumion \u65F6\u9700\u8981\uFF09"
    },
    loadImageryService: {
      id: "\u56FE\u5C42ID",
      name: "\u56FE\u5C42\u540D\u79F0",
      url: "\u5F71\u50CF\u670D\u52A1 URL",
      ionAssetId: "Cesium Ion \u5F71\u50CF\u8D44\u4EA7 ID",
      serviceType: "\u670D\u52A1\u7C7B\u578B",
      layerName: "WMS/WMTS \u56FE\u5C42\u540D",
      opacity: "\u900F\u660E\u5EA6\uFF080~1\uFF09"
    },
    loadCzml: {
      id: "\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u81EA\u52A8\u751F\u6210\uFF09",
      name: "\u6570\u636E\u6E90\u663E\u793A\u540D\u79F0",
      data: "CZML \u6570\u636E\u5305\u6570\u7EC4\uFF08\u4E0E url \u4E8C\u9009\u4E00\uFF09",
      url: "CZML \u6587\u4EF6 URL\uFF08\u4E0E data \u4E8C\u9009\u4E00\uFF0C\u6D4F\u89C8\u5668\u7AEF fetch \u52A0\u8F7D\uFF09",
      resourceId: "\u5DF2\u5B58\u50A8\u7684 CZML \u8D44\u6E90 ID\uFF08\u4E0E data \u6216 url \u4E92\u65A5\uFF09",
      sourceUri: "CZML \u4E2D\u76F8\u5BF9\u5F15\u7528\u7684\u57FA\u7840 URI",
      clampToGround: "\u5C06\u5B9E\u4F53\u8D34\u5730\u663E\u793A",
      flyTo: "\u52A0\u8F7D\u540E\u81EA\u52A8\u98DE\u884C\u5230\u6570\u636E\u8303\u56F4\uFF08\u9ED8\u8BA4 true\uFF09"
    },
    loadKml: {
      id: "\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u81EA\u52A8\u751F\u6210\uFF09",
      name: "\u6570\u636E\u6E90\u663E\u793A\u540D\u79F0",
      url: "KML/KMZ \u6587\u4EF6 URL\uFF08\u4E0E data \u4E8C\u9009\u4E00\uFF0C\u6D4F\u89C8\u5668\u7AEF fetch \u52A0\u8F7D\uFF09",
      data: "KML XML \u5B57\u7B26\u4E32\uFF08\u4E0E url \u4E8C\u9009\u4E00\uFF09",
      sourceUri: "KML \u4E2D\u76F8\u5BF9\u5F15\u7528\u7684\u57FA\u7840 URI",
      clampToGround: "\u5C06\u5B9E\u4F53\u8D34\u5730\u663E\u793A",
      flyTo: "\u52A0\u8F7D\u540E\u81EA\u52A8\u98DE\u884C\u5230\u6570\u636E\u8303\u56F4\uFF08\u9ED8\u8BA4 true\uFF09"
    },
    setEdgeDisplayMode: {
      tilesetId: "\u76EE\u6807\u56FE\u5C42ID\uFF08\u4E0D\u4F20\u5219\u5E94\u7528\u4E8E\u5168\u90E8 3D Tiles \u56FE\u5C42\uFF09",
      mode: "\u8FB9\u7F18\u6A21\u5F0F\uFF1Asurfaces_only\u3001surfaces_and_edges \u6216 edges_only"
    },
    playTrajectory: {
      id: "\u8F68\u8FF9\u56FE\u5C42ID",
      name: "\u8F68\u8FF9\u540D\u79F0",
      coordinates: "\u8F68\u8FF9\u5750\u6807\u6570\u7EC4 [[lon, lat, alt?], ...]",
      durationSeconds: "\u52A8\u753B\u65F6\u957F\uFF08\u79D2\uFF09",
      trailSeconds: "\u5C3E\u8FF9\u957F\u5EA6\uFF08\u79D2\uFF09",
      label: "\u79FB\u52A8\u4F53\u6807\u7B7E"
    },
    addHeatmap: {
      id: "\u56FE\u5C42ID",
      name: "\u56FE\u5C42\u540D\u79F0",
      data: "GeoJSON Point FeatureCollection",
      resourceId: "\u5DF2\u5B58\u50A8\u7684 GeoJSON \u8D44\u6E90 ID\uFF08\u4E0E data \u4E92\u65A5\uFF09",
      radius: "\u70ED\u529B\u5F71\u54CD\u534A\u5F84\uFF08\u50CF\u7D20\uFF09",
      gradient: "\u70ED\u529B\u56FE\u989C\u8272\u6E10\u53D8",
      blur: "\u70ED\u529B\u6A21\u7CCA\u7CFB\u6570",
      maxOpacity: "\u70ED\u529B\u56FE\u6700\u5927\u900F\u660E\u5EA6",
      minOpacity: "\u70ED\u529B\u56FE\u6700\u5C0F\u900F\u660E\u5EA6",
      resolution: "\u70ED\u529B\u56FE\u7EB9\u7406\u5206\u8FA8\u7387\uFF08\u50CF\u7D20\uFF09"
    },
    geocode: {
      address: '\u5730\u5740\u3001\u5730\u6807\u6216\u5730\u540D\uFF0C\u4F8B\u5982 "\u6545\u5BAB"\u3001"Eiffel Tower"\u3001"\u4E1C\u4EAC\u5854"',
      countryCode: '\u4E24\u4F4D ISO \u56FD\u5BB6\u4EE3\u7801\u9650\u5236\u641C\u7D22\u8303\u56F4\uFF08\u5982 "CN"\u3001"US"\u3001"JP"\uFF09'
    }
  };
  var READ_ONLY_TOOLS = /* @__PURE__ */ new Set([
    "screenshot",
    "getView",
    "queryEntities",
    "getEntityProperties",
    "listViewpoints",
    "exportScene",
    "listLayers",
    "getLayerSchema",
    "listAnimations",
    "geocode"
  ]);
  var DESTRUCTIVE_TOOLS = /* @__PURE__ */ new Set([
    "removeLayer",
    "clearAll",
    "removeEntity",
    "removeAnimation"
  ]);
  var NON_IDEMPOTENT_TOOLS = /* @__PURE__ */ new Set([
    "addGeoJsonLayer",
    "addGeoJsonPrimitive",
    "addLabel",
    "addHeatmap",
    "measure",
    "addMarker",
    "addPolyline",
    "addPolygon",
    "addModel",
    "batchAddEntities",
    "playTrajectory",
    "load3dTiles",
    "load3dGaussianSplat",
    "loadImageryService",
    "loadCzml",
    "loadKml",
    "addBillboard",
    "addBox",
    "addCorridor",
    "addCylinder",
    "addEllipse",
    "addRectangle",
    "addWall",
    "createAnimation",
    "controlAnimation",
    "controlClock"
  ]);
  var OPEN_WORLD_TOOLS = /* @__PURE__ */ new Set(["geocode"]);
  var TITLE_OVERRIDES = {
    flyTo: "Fly To Location",
    zoomToExtent: "Zoom to Extent",
    addGeoJsonLayer: "Add GeoJSON Layer",
    addGeoJsonPrimitive: "Add GeoJSON Primitive",
    load3dTiles: "Load 3D Tiles",
    load3dGaussianSplat: "Load 3D Gaussian Splat",
    loadCzml: "Load CZML",
    loadKml: "Load KML/KMZ",
    setPostProcess: "Set Post-Processing",
    geocode: "Geocode Address"
  };
  function titleFromName(name) {
    return TITLE_OVERRIDES[name] ?? name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (first) => first.toUpperCase());
  }
  function behaviorAnnotations(name) {
    return {
      readOnlyHint: READ_ONLY_TOOLS.has(name),
      destructiveHint: DESTRUCTIVE_TOOLS.has(name),
      idempotentHint: !NON_IDEMPOTENT_TOOLS.has(name),
      openWorldHint: OPEN_WORLD_TOOLS.has(name)
    };
  }
  function resolveCesiumToolMetadata(name, description, annotations = {}) {
    return {
      title: titleFromName(name),
      annotations: {
        ...behaviorAnnotations(name),
        ...annotations
      },
      localizations: {
        en: {
          description,
          parameters: paramDescriptions[name] ?? {}
        },
        "zh-CN": {
          description: toolDescriptions[name] ?? description,
          parameters: paramDescriptions2[name] ?? {}
        }
      }
    };
  }
  var longitudeSchema = {
    type: "number",
    minimum: -180,
    maximum: 180,
    description: "Longitude in decimal degrees"
  };
  var latitudeSchema = {
    type: "number",
    minimum: -90,
    maximum: 90,
    description: "Latitude in decimal degrees"
  };
  var heightSchema = {
    type: "number",
    minimum: 0,
    maximum: 5e7,
    description: "Height above the ellipsoid in meters"
  };
  var colorSchema = {
    type: "string",
    minLength: 1,
    maxLength: 64,
    description: "CSS color such as #3B82F6 or rgba(59,130,246,0.8)"
  };
  var positionSchema = {
    type: "array",
    prefixItems: [
      longitudeSchema,
      latitudeSchema,
      {
        type: "number",
        minimum: -12e3,
        maximum: 5e7,
        description: "Optional height in meters"
      }
    ],
    items: { type: "number" },
    minItems: 2,
    maxItems: 3,
    description: "Coordinate tuple [longitude, latitude, optional height]"
  };
  var geoJsonGeometrySchema = {
    oneOf: [
      {
        type: "object",
        properties: { type: { const: "Point" }, coordinates: positionSchema },
        required: ["type", "coordinates"],
        additionalProperties: false
      },
      {
        type: "object",
        properties: {
          type: { const: "LineString" },
          coordinates: { type: "array", items: positionSchema, minItems: 2 }
        },
        required: ["type", "coordinates"],
        additionalProperties: false
      },
      {
        type: "object",
        properties: {
          type: { const: "Polygon" },
          coordinates: {
            type: "array",
            items: { type: "array", items: positionSchema, minItems: 4 },
            minItems: 1
          }
        },
        required: ["type", "coordinates"],
        additionalProperties: false
      }
    ]
  };
  var geoJsonSchema = {
    type: "object",
    description: "GeoJSON FeatureCollection containing Point, LineString, or Polygon features",
    properties: {
      type: { const: "FeatureCollection" },
      features: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: { const: "Feature" },
            id: { type: ["string", "number"] },
            geometry: geoJsonGeometrySchema,
            properties: {
              type: ["object", "null"],
              description: "Feature attributes used for labels and thematic styling"
            }
          },
          required: ["type", "geometry", "properties"],
          additionalProperties: false
        }
      }
    },
    required: ["type", "features"],
    additionalProperties: false
  };
  var labelStyleSchema = {
    type: "object",
    properties: {
      font: { type: "string", minLength: 1, maxLength: 100 },
      fillColor: colorSchema,
      outlineColor: colorSchema,
      outlineWidth: { type: "number", minimum: 0, maximum: 10 },
      backgroundColor: colorSchema,
      showBackground: { type: "boolean" },
      pixelOffset: {
        type: "array",
        items: { type: "number", minimum: -1e3, maximum: 1e3 },
        minItems: 2,
        maxItems: 2
      },
      scale: { type: "number", exclusiveMinimum: 0, maximum: 10 }
    },
    additionalProperties: false
  };
  var layerStyleSchema = {
    type: "object",
    properties: {
      color: colorSchema,
      opacity: { type: "number", minimum: 0, maximum: 1 },
      pointSize: { type: "number", minimum: 1, maximum: 128 },
      strokeWidth: { type: "number", minimum: 0, maximum: 64 },
      randomColor: { type: "boolean" },
      gradient: { type: "array", items: colorSchema, minItems: 2, maxItems: 2 },
      choropleth: {
        type: "object",
        properties: {
          field: { type: "string", minLength: 1 },
          breaks: { type: "array", items: { type: "number" }, minItems: 1 },
          colors: { type: "array", items: colorSchema, minItems: 2 }
        },
        required: ["field", "breaks", "colors"],
        additionalProperties: false
      },
      category: {
        type: "object",
        properties: {
          field: { type: "string", minLength: 1 },
          colors: { type: "array", items: colorSchema, minItems: 1 }
        },
        required: ["field"],
        additionalProperties: false
      }
    },
    additionalProperties: false
  };
  function bridgeResultSchema(data) {
    return {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        error: { type: "string" },
        ...data ? { data } : {}
      },
      required: ["success"],
      additionalProperties: false
    };
  }
  var entityResultSchema = bridgeResultSchema({
    type: "object",
    properties: { entityId: { type: "string" } },
    required: ["entityId"],
    additionalProperties: false
  });
  var viewStateSchema = {
    type: "object",
    properties: {
      longitude: longitudeSchema,
      latitude: latitudeSchema,
      height: heightSchema,
      heading: { type: "number" },
      pitch: { type: "number" },
      roll: { type: "number" }
    },
    required: ["longitude", "latitude", "height", "heading", "pitch", "roll"],
    additionalProperties: false
  };
  var layerInfoSchema = {
    type: "object",
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      type: { type: "string" },
      visible: { type: "boolean" },
      color: { type: "string" },
      dataRefId: { type: "string" }
    },
    required: ["id", "name", "type", "visible", "color"],
    additionalProperties: true
  };
  function contract(name, description, resultDescription, inputSchema, outputSchema, annotations) {
    const fullDescription = `${description} ${resultDescription}`;
    return {
      name,
      action: name,
      description: fullDescription,
      inputSchema,
      outputSchema,
      ...resolveCesiumToolMetadata(name, fullDescription, annotations)
    };
  }
  var emptyInputSchema = {
    type: "object",
    properties: {},
    additionalProperties: false
  };
  var cesiumCoreToolContracts = [
    contract(
      "flyTo",
      "Animate the camera to a geographic location. Use for visible navigation requested by the user.",
      "Returns { success: boolean, message?: string, error?: string }.",
      {
        type: "object",
        properties: {
          longitude: longitudeSchema,
          latitude: latitudeSchema,
          height: { ...heightSchema, default: 5e4 },
          heading: { type: "number", minimum: 0, maximum: 360, default: 0 },
          pitch: { type: "number", minimum: -90, maximum: 90, default: -45 },
          duration: { type: "number", minimum: 0, maximum: 60, default: 2 }
        },
        required: ["longitude", "latitude"],
        additionalProperties: false
      },
      bridgeResultSchema()
    ),
    contract(
      "setView",
      "Set the camera position immediately without animation. Use for deterministic setup or instant view changes.",
      "Returns { success: boolean, message?: string, error?: string }.",
      {
        type: "object",
        properties: {
          longitude: longitudeSchema,
          latitude: latitudeSchema,
          height: { ...heightSchema, default: 5e4 },
          heading: { type: "number", minimum: 0, maximum: 360, default: 0 },
          pitch: { type: "number", minimum: -90, maximum: 90, default: -45 },
          roll: { type: "number", minimum: -180, maximum: 180 }
        },
        required: ["longitude", "latitude"],
        additionalProperties: false
      },
      bridgeResultSchema()
    ),
    contract(
      "getView",
      "Get the current camera position and orientation.",
      "Returns { success, data: { longitude, latitude, height, heading, pitch, roll }, message? }.",
      emptyInputSchema,
      bridgeResultSchema(viewStateSchema),
      { readOnlyHint: true }
    ),
    contract(
      "addMarker",
      "Add a point marker at geographic coordinates.",
      "Returns { success, data: { entityId }, message? }; keep entityId for removeEntity.",
      {
        type: "object",
        properties: {
          longitude: longitudeSchema,
          latitude: latitudeSchema,
          label: { type: "string", maxLength: 200 },
          color: { ...colorSchema, default: "#3B82F6" },
          size: { type: "number", minimum: 1, maximum: 128, default: 12 },
          id: { type: "string", minLength: 1, maxLength: 100 }
        },
        required: ["longitude", "latitude"],
        additionalProperties: false
      },
      entityResultSchema
    ),
    contract(
      "addPolyline",
      "Draw a path or route from geographic coordinate tuples.",
      "Returns { success, data: { entityId }, message? }; keep entityId for removeEntity.",
      {
        type: "object",
        properties: {
          coordinates: { type: "array", items: positionSchema, minItems: 2, maxItems: 1e4 },
          color: { ...colorSchema, default: "#3B82F6" },
          width: { type: "number", minimum: 1, maximum: 64, default: 3 },
          clampToGround: { type: "boolean", default: true },
          label: { type: "string", maxLength: 200 }
        },
        required: ["coordinates"],
        additionalProperties: false
      },
      entityResultSchema
    ),
    contract(
      "addPolygon",
      "Draw a polygon area from geographic coordinate tuples.",
      "Returns { success, data: { entityId }, message? }; keep entityId for removeEntity.",
      {
        type: "object",
        properties: {
          coordinates: { type: "array", items: positionSchema, minItems: 3, maxItems: 1e4 },
          color: { ...colorSchema, default: "#3B82F6" },
          outlineColor: { ...colorSchema, default: "#FFFFFF" },
          opacity: { type: "number", minimum: 0, maximum: 1, default: 0.6 },
          extrudedHeight: { type: "number", minimum: 0, maximum: 1e5 },
          clampToGround: { type: "boolean", default: true },
          label: { type: "string", maxLength: 200 }
        },
        required: ["coordinates"],
        additionalProperties: false
      },
      entityResultSchema
    ),
    contract(
      "addLabel",
      "Add property-based text labels for GeoJSON features.",
      "Returns { success, data: { labelCount: integer }, message? }.",
      {
        type: "object",
        properties: {
          data: geoJsonSchema,
          resourceId: {
            type: "string",
            minLength: 1,
            maxLength: 200,
            description: "Stored GeoJSON resource ID (mutually exclusive with data)"
          },
          field: { type: "string", minLength: 1, maxLength: 100 },
          style: labelStyleSchema
        },
        required: ["field"],
        additionalProperties: false
      },
      bridgeResultSchema({
        type: "object",
        properties: { labelCount: { type: "integer", minimum: 0 } },
        required: ["labelCount"],
        additionalProperties: false
      })
    ),
    contract(
      "addGeoJsonLayer",
      "Add a styled GeoJSON Point, LineString, or Polygon layer.",
      "Returns { success, data: { id, name, type, visible, color, dataRefId? }, message? }; use id with highlight.",
      {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1, maxLength: 100 },
          name: { type: "string", minLength: 1, maxLength: 200 },
          data: geoJsonSchema,
          url: { type: "string", minLength: 1, maxLength: 4096 },
          resourceId: {
            type: "string",
            minLength: 1,
            maxLength: 200,
            description: "Stored GeoJSON resource ID (mutually exclusive with data or url)"
          },
          style: layerStyleSchema,
          flyTo: { type: "boolean", description: "Automatically frame the layer (default true); use false when the workflow controls the camera." }
        },
        additionalProperties: false
      },
      bridgeResultSchema(layerInfoSchema)
    ),
    contract(
      "setBasemap",
      "Switch the visible basemap style.",
      "Returns { success, data: { basemap }, message? }.",
      {
        type: "object",
        properties: {
          basemap: {
            type: "string",
            enum: ["dark", "satellite", "standard", "osm", "arcgis", "light", "tianditu_vec", "tianditu_img", "amap", "amap_satellite"],
            default: "dark"
          },
          token: { type: "string", minLength: 1, maxLength: 4096 },
          url: { type: "string", minLength: 1, maxLength: 4096 }
        },
        additionalProperties: false
      },
      bridgeResultSchema({
        type: "object",
        properties: {
          basemap: {
            type: "string",
            enum: ["dark", "satellite", "standard", "osm", "arcgis", "light", "tianditu_vec", "tianditu_img", "amap", "amap_satellite"]
          }
        },
        required: ["basemap"],
        additionalProperties: false
      })
    ),
    contract(
      "removeEntity",
      "Remove one entity created by an entity tool.",
      "Returns { success, message? } or { success: false, error } when entityId is not found.",
      {
        type: "object",
        properties: { entityId: { type: "string", minLength: 1, maxLength: 200 } },
        required: ["entityId"],
        additionalProperties: false
      },
      bridgeResultSchema()
    ),
    contract(
      "clearAll",
      "Clear all layers, entities, animations, and trajectories from the scene.",
      "Returns { success, data: { removedLayers, removedEntities }, message? }.",
      emptyInputSchema,
      bridgeResultSchema({
        type: "object",
        properties: {
          removedLayers: { type: "integer", minimum: 0 },
          removedEntities: { type: "integer", minimum: 0 }
        },
        required: ["removedLayers", "removedEntities"],
        additionalProperties: false
      })
    ),
    contract(
      "geocode",
      "Convert an address or place name to geographic coordinates using OSM Nominatim.",
      "Returns { success, longitude?, latitude?, displayName?, boundingBox?, message? }.",
      {
        type: "object",
        properties: {
          address: { type: "string", minLength: 2, maxLength: 300 },
          countryCode: { type: "string", pattern: "^[A-Za-z]{2}$" }
        },
        required: ["address"],
        additionalProperties: false
      },
      {
        type: "object",
        properties: {
          success: { type: "boolean" },
          longitude: longitudeSchema,
          latitude: latitudeSchema,
          displayName: { type: "string" },
          boundingBox: {
            type: "object",
            properties: {
              south: latitudeSchema,
              north: latitudeSchema,
              west: longitudeSchema,
              east: longitudeSchema
            },
            required: ["south", "north", "west", "east"],
            additionalProperties: false
          },
          message: { type: "string" }
        },
        required: ["success"],
        additionalProperties: false
      },
      { readOnlyHint: true, untrustedContentHint: true }
    ),
    contract(
      "highlight",
      "Highlight one feature or every feature in a GeoJSON layer.",
      "Returns { success: boolean, message?: string, error?: string }.",
      {
        type: "object",
        properties: {
          layerId: { type: "string", minLength: 1, maxLength: 100 },
          featureIndex: { type: "integer", minimum: 0 },
          color: { ...colorSchema, default: "#FFFF00" },
          clear: { type: "boolean" }
        },
        additionalProperties: false
      },
      bridgeResultSchema()
    ),
    contract(
      "measure",
      "Measure distance or area between geographic coordinate tuples.",
      "Returns { success, data: { mode, value, unit, segments?, id? }, message? }.",
      {
        type: "object",
        properties: {
          mode: { type: "string", enum: ["distance", "area"] },
          positions: { type: "array", items: positionSchema, minItems: 2, maxItems: 1e4 },
          showOnMap: { type: "boolean", default: true },
          id: { type: "string", minLength: 1, maxLength: 100 }
        },
        required: ["mode", "positions"],
        additionalProperties: false
      },
      bridgeResultSchema({
        type: "object",
        properties: {
          mode: { type: "string", enum: ["distance", "area"] },
          value: { type: "number", minimum: 0 },
          unit: { type: "string" },
          segments: { type: "array", items: { type: "number", minimum: 0 } },
          id: { type: "string" }
        },
        required: ["mode", "value", "unit"],
        additionalProperties: false
      })
    ),
    contract(
      "screenshot",
      "Capture the current Cesium map view as a PNG image.",
      "Returns { success, data: { dataUrl, width, height }, message? }; dataUrl is a base64 PNG.",
      emptyInputSchema,
      bridgeResultSchema({
        type: "object",
        properties: {
          dataUrl: { type: "string", pattern: "^data:image/png;base64," },
          width: { type: "integer", minimum: 1 },
          height: { type: "integer", minimum: 1 }
        },
        required: ["dataUrl", "width", "height"],
        additionalProperties: false
      }),
      { readOnlyHint: true }
    )
  ];
  var stringSchema = { type: "string", minLength: 1, maxLength: 500 };
  var idSchema = { type: "string", minLength: 1, maxLength: 200 };
  var urlSchema = { type: "string", minLength: 1, maxLength: 4096 };
  var numberSchema = { type: "number" };
  var booleanSchema = { type: "boolean" };
  var colorSchema2 = { type: "string", minLength: 1, maxLength: 64 };
  var longitudeSchema2 = { type: "number", minimum: -180, maximum: 180 };
  var latitudeSchema2 = { type: "number", minimum: -90, maximum: 90 };
  var heightSchema2 = { type: "number", minimum: -12e3, maximum: 5e7 };
  var durationSchema = { type: "number", minimum: 0, maximum: 86400 };
  var positionTupleSchema = {
    type: "array",
    prefixItems: [longitudeSchema2, latitudeSchema2, heightSchema2],
    items: numberSchema,
    minItems: 2,
    maxItems: 3
  };
  var positionObjectSchema = {
    type: "object",
    properties: {
      longitude: longitudeSchema2,
      latitude: latitudeSchema2,
      height: heightSchema2
    },
    required: ["longitude", "latitude"],
    additionalProperties: false
  };
  var positionsSchema = {
    type: "array",
    items: positionObjectSchema,
    minItems: 2,
    maxItems: 1e4
  };
  var orientationSchema = {
    type: "object",
    properties: {
      heading: numberSchema,
      pitch: numberSchema,
      roll: numberSchema
    },
    required: ["heading", "pitch", "roll"],
    additionalProperties: false
  };
  var materialSchema = {
    oneOf: [
      colorSchema2,
      {
        type: "object",
        properties: {
          type: { type: "string", enum: ["color", "image", "checkerboard", "stripe", "grid"] },
          color: colorSchema2,
          image: urlSchema,
          evenColor: colorSchema2,
          oddColor: colorSchema2,
          orientation: { type: "string", enum: ["horizontal", "vertical"] },
          cellAlpha: { type: "number", minimum: 0, maximum: 1 }
        },
        required: ["type"],
        additionalProperties: true
      }
    ]
  };
  var bridgeResultSchema2 = {
    type: "object",
    properties: {
      success: { type: "boolean" },
      data: {},
      message: { type: "string" },
      error: { type: "string" }
    },
    required: ["success"],
    additionalProperties: false
  };
  var expressionNumberSchema = { oneOf: [numberSchema, stringSchema] };
  var tileStyleSchema = {
    type: "object",
    description: `For vector 3D Tiles and MVT use this branch, not layerStyle. Example: {color: "color('#ff8800')", lineWidth: 7}. Unspecified expressions are preserved.`,
    properties: {
      color: { oneOf: [stringSchema, { type: "object", properties: { conditions: { type: "array", items: { type: "array", items: stringSchema, minItems: 2, maxItems: 2 } } }, required: ["conditions"], additionalProperties: false }] },
      show: { oneOf: [booleanSchema, stringSchema] },
      lineWidth: expressionNumberSchema,
      pointSize: expressionNumberSchema,
      pointOutlineColor: stringSchema,
      pointOutlineWidth: expressionNumberSchema,
      meta: { type: "object", additionalProperties: stringSchema }
    },
    additionalProperties: false
  };
  function objectSchema(properties, required = []) {
    return {
      type: "object",
      properties,
      ...required.length > 0 ? { required } : {},
      additionalProperties: false
    };
  }
  function tool(name, description, properties = {}, required = [], annotations) {
    const fullDescription = `${description} Returns { success: boolean, data?: unknown, message?: string, error?: string }.`;
    return {
      name,
      action: name,
      description: fullDescription,
      inputSchema: objectSchema(properties, required),
      outputSchema: bridgeResultSchema2,
      ...resolveCesiumToolMetadata(name, fullDescription, annotations)
    };
  }
  var entityName = { name: { ...stringSchema, maxLength: 200 } };
  var entityPosition = {
    longitude: longitudeSchema2,
    latitude: latitudeSchema2,
    height: { ...heightSchema2, default: 0 }
  };
  var entityAppearance = {
    material: materialSchema,
    outline: booleanSchema,
    outlineColor: colorSchema2,
    fill: { ...booleanSchema, default: true }
  };
  var bimLayer = { layerId: idSchema };
  var readIon = { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true };
  var bimPage = {
    ...bimLayer,
    top: { type: "integer", minimum: 1, maximum: 1e3, default: 100 },
    continuationToken: { type: "string", minLength: 1, maxLength: 8192 }
  };
  var positiveId = { type: "integer", minimum: 1, maximum: Number.MAX_SAFE_INTEGER };
  var bimId = { type: "string", pattern: "^(0|[1-9]\\d{0,19})$", maxLength: 20, description: "Exact decimal element ID, always a string (never a floating point number)" };
  var bimIds = { type: "array", items: bimId, minItems: 1, maxItems: 1e4 };
  var bimFilter = { oneOf: [{ type: "object", additionalProperties: true }, { type: "string", minLength: 1, maxLength: 8192 }], description: 'Official ion Asset Elements JSON filter; property names including dotted namespaces are verbatim. Example {"IFC Class Name":"ifcwall"}.' };
  var screenPoint = { type: "array", items: { type: "number", minimum: 0 }, minItems: 2, maxItems: 2 };
  var blendOption = { type: "string", enum: ["opaque", "translucent"] };
  var clipRing = { type: "array", items: positionTupleSchema, minItems: 3, maxItems: 1e4 };
  var cesiumExtendedToolContracts = [
    // View
    tool("zoomToExtent", "Animate the camera to a west/south/east/north bounding box.", {
      bbox: {
        type: "array",
        prefixItems: [longitudeSchema2, latitudeSchema2, longitudeSchema2, latitudeSchema2],
        items: numberSchema,
        minItems: 4,
        maxItems: 4
      },
      duration: { type: "number", minimum: 0, maximum: 60, default: 1.5 }
    }, ["bbox"]),
    tool("saveViewpoint", "Save the current camera state under a page-local name.", {
      name: { ...stringSchema, maxLength: 100 }
    }, ["name"]),
    tool("loadViewpoint", "Restore a previously saved page-local camera state.", {
      name: { ...stringSchema, maxLength: 100 },
      duration: { type: "number", minimum: 0, maximum: 60, default: 2 }
    }, ["name"]),
    tool("listViewpoints", "List camera viewpoints saved in the current page.", {}, [], { readOnlyHint: true }),
    tool("exportScene", "Export the current view, layer, and entity state as JSON.", {}, [], { readOnlyHint: true }),
    // Entity
    tool("addModel", "Add a glTF or GLB model at geographic coordinates.", {
      ...entityPosition,
      url: urlSchema,
      scale: { type: "number", exclusiveMinimum: 0, maximum: 1e5, default: 1 },
      heading: { ...numberSchema, default: 0 },
      pitch: { ...numberSchema, default: 0 },
      roll: { ...numberSchema, default: 0 },
      label: { type: "string", maxLength: 200 }
    }, ["longitude", "latitude", "url"], { untrustedContentHint: true }),
    tool("updateEntity", "Update the position, appearance, label, visibility, or polygon extrusion height of an entity, including data-source entities.", {
      entityId: idSchema,
      position: positionObjectSchema,
      label: { type: "string", maxLength: 200 },
      color: colorSchema2,
      scale: { type: "number", minimum: 0, maximum: 1e5 },
      show: booleanSchema,
      extrudedHeight: { type: "number", minimum: 0, maximum: 1e5 }
    }, ["entityId"]),
    tool("batchAddEntities", "Add multiple supported entities in one page operation.", {
      entities: {
        type: "array",
        minItems: 1,
        maxItems: 1e3,
        items: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["marker", "polyline", "polygon", "model", "billboard", "box", "cylinder", "ellipse", "rectangle", "wall", "corridor"]
            }
          },
          required: ["type"],
          additionalProperties: true
        }
      }
    }, ["entities"]),
    tool("queryEntities", "Query page entities by name, type, or geographic extent.", {
      name: { type: "string", maxLength: 200 },
      type: { type: "string", maxLength: 100 },
      bbox: {
        type: "array",
        prefixItems: [longitudeSchema2, latitudeSchema2, longitudeSchema2, latitudeSchema2],
        items: numberSchema,
        minItems: 4,
        maxItems: 4
      }
    }, [], { readOnlyHint: true }),
    tool("getEntityProperties", "Read the properties and graphics metadata for one entity.", {
      entityId: idSchema
    }, ["entityId"], { readOnlyHint: true }),
    // Layer
    tool("addGeoJsonPrimitive", "Render GeoJSON primitives. Set featureLayerName to use a native GeoJSON feature layer.", {
      featureLayerName: idSchema,
      flyTo: booleanSchema,
      blendOption,
      pickMetadata: { type: "object", additionalProperties: true, description: "Optional pick metadata set before first render using BufferPrimitive.pickObject; merged over feature properties. Cannot be replaced after rendering." },
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      data: { type: "object" },
      url: urlSchema,
      resourceId: idSchema,
      allowPicking: booleanSchema,
      show: booleanSchema
    }, [], { untrustedContentHint: true }),
    tool("listLayers", "List all layers currently managed by the page.", {}, [], { readOnlyHint: true }),
    tool("getLayerSchema", "Inspect fields, entity counts, and metadata for a layer. For vector/3D Tiles, metadata.tileStyle returns the applied style expressions.", {
      layerId: idSchema
    }, ["layerId"], { readOnlyHint: true }),
    tool("removeLayer", "Remove a managed layer from the page.", {
      id: idSchema
    }, ["id"]),
    tool("setLayerVisibility", "Show or hide a managed layer.", {
      id: idSchema,
      visible: booleanSchema
    }, ["id", "visible"]),
    tool("updateLayerStyle", "Update vector, imagery, primitive, or 3D Tiles styling for a layer.", {
      layerId: idSchema,
      labelStyle: { type: "object", additionalProperties: true },
      layerStyle: { type: "object", additionalProperties: true },
      imageryStyle: { type: "object", additionalProperties: true },
      primitiveStyle: { type: "object", additionalProperties: true },
      circleStyle: {
        type: "object",
        additionalProperties: false,
        properties: {
          reset: booleanSchema,
          radius: { type: "number", minimum: 0.01, maximum: 256 },
          color: colorSchema2,
          outlineColor: colorSchema2,
          outlineWidth: { type: "number", minimum: 0, maximum: 64 },
          property: stringSchema,
          minimum: numberSchema,
          maximum: numberSchema,
          threshold: numberSchema,
          aboveColor: colorSchema2
        }
      },
      tileStyle: tileStyleSchema
    }, ["layerId"]),
    // Camera
    tool("lookAtTransform", "Aim the camera at a geographic target with heading, pitch, and range.", {
      ...entityPosition,
      heading: { ...numberSchema, default: 0 },
      pitch: { ...numberSchema, default: -45 },
      range: { type: "number", minimum: 0, maximum: 5e7, default: 1e3 }
    }, ["longitude", "latitude"]),
    tool("startOrbit", "Start continuous camera orbit around the current target.", {
      speed: { type: "number", minimum: 1e-3, maximum: 360, default: 5e-3 },
      clockwise: { ...booleanSchema, default: true }
    }),
    tool("stopOrbit", "Stop a camera orbit started by startOrbit."),
    tool("setCameraOptions", "Configure Cesium camera input and zoom constraints.", {
      enableRotate: booleanSchema,
      enableTranslate: booleanSchema,
      enableZoom: booleanSchema,
      enableTilt: booleanSchema,
      enableLook: booleanSchema,
      enableInputs: booleanSchema,
      minimumZoomDistance: { type: "number", minimum: 0 },
      maximumZoomDistance: { type: "number", minimum: 0 }
    }),
    // Extended entity types
    tool("addBillboard", "Add an image billboard at geographic coordinates.", {
      ...entityPosition,
      ...entityName,
      image: urlSchema,
      scale: { type: "number", exclusiveMinimum: 0, maximum: 1e3, default: 1 },
      color: colorSchema2,
      pixelOffset: objectSchema({ x: numberSchema, y: numberSchema }, ["x", "y"]),
      horizontalOrigin: { type: "string", enum: ["CENTER", "LEFT", "RIGHT"] },
      verticalOrigin: { type: "string", enum: ["CENTER", "TOP", "BOTTOM", "BASELINE"] },
      heightReference: { type: "string", enum: ["NONE", "CLAMP_TO_GROUND", "RELATIVE_TO_GROUND"] }
    }, ["longitude", "latitude", "image"], { untrustedContentHint: true }),
    tool("addBox", "Add a three-dimensional box entity.", {
      ...entityPosition,
      ...entityName,
      dimensions: objectSchema({
        width: { type: "number", exclusiveMinimum: 0 },
        length: { type: "number", exclusiveMinimum: 0 },
        height: { type: "number", exclusiveMinimum: 0 }
      }, ["width", "length", "height"]),
      ...entityAppearance,
      outline: { ...booleanSchema, default: true },
      orientation: orientationSchema,
      heightReference: { type: "string", enum: ["NONE", "CLAMP_TO_GROUND", "RELATIVE_TO_GROUND"] }
    }, ["longitude", "latitude", "dimensions"]),
    tool("addCorridor", "Add a corridor with a geographic centerline and width.", {
      ...entityName,
      positions: positionsSchema,
      width: { type: "number", exclusiveMinimum: 0 },
      ...entityAppearance,
      outline: { ...booleanSchema, default: false },
      cornerType: { type: "string", enum: ["ROUNDED", "MITERED", "BEVELED"] },
      height: heightSchema2,
      extrudedHeight: heightSchema2
    }, ["positions", "width"]),
    tool("addCylinder", "Add a cylinder or cone entity.", {
      ...entityPosition,
      ...entityName,
      length: { type: "number", exclusiveMinimum: 0 },
      topRadius: { type: "number", minimum: 0 },
      bottomRadius: { type: "number", minimum: 0 },
      ...entityAppearance,
      outline: { ...booleanSchema, default: true },
      orientation: orientationSchema,
      numberOfVerticalLines: { type: "integer", minimum: 0, maximum: 1024, default: 16 },
      slices: { type: "integer", minimum: 3, maximum: 4096, default: 128 }
    }, ["longitude", "latitude", "length", "topRadius", "bottomRadius"]),
    tool("addEllipse", "Add an ellipse or circle entity.", {
      ...entityPosition,
      ...entityName,
      semiMajorAxis: { type: "number", exclusiveMinimum: 0 },
      semiMinorAxis: { type: "number", exclusiveMinimum: 0 },
      ...entityAppearance,
      outline: { ...booleanSchema, default: false },
      extrudedHeight: heightSchema2,
      rotation: numberSchema,
      stRotation: numberSchema,
      numberOfVerticalLines: { type: "integer", minimum: 0, maximum: 1024, default: 16 }
    }, ["longitude", "latitude", "semiMajorAxis", "semiMinorAxis"]),
    tool("addRectangle", "Add a geographic rectangle entity.", {
      ...entityName,
      west: longitudeSchema2,
      south: latitudeSchema2,
      east: longitudeSchema2,
      north: latitudeSchema2,
      ...entityAppearance,
      outline: { ...booleanSchema, default: false },
      height: heightSchema2,
      extrudedHeight: heightSchema2,
      rotation: numberSchema,
      stRotation: numberSchema
    }, ["west", "south", "east", "north"]),
    tool("addWall", "Add a wall along geographic positions.", {
      ...entityName,
      positions: positionsSchema,
      minimumHeights: { type: "array", items: heightSchema2, maxItems: 1e4 },
      maximumHeights: { type: "array", items: heightSchema2, maxItems: 1e4 },
      ...entityAppearance,
      outline: { ...booleanSchema, default: false }
    }, ["positions"]),
    // Animation
    tool("createAnimation", "Create a time-dynamic entity moving through ISO-timestamped waypoints.", {
      ...entityName,
      waypoints: {
        type: "array",
        minItems: 2,
        maxItems: 1e4,
        items: objectSchema({
          ...entityPosition,
          time: { type: "string", format: "date-time" }
        }, ["longitude", "latitude", "time"])
      },
      modelUri: urlSchema,
      showPath: { ...booleanSchema, default: true },
      pathWidth: { type: "number", minimum: 0, maximum: 64, default: 2 },
      pathColor: { ...colorSchema2, default: "#00FF00" },
      pathLeadTime: { ...durationSchema, default: 0 },
      pathTrailTime: { type: "number", minimum: 0, maximum: 1e12, default: 1e10 },
      multiplier: { type: "number", minimum: 0, maximum: 1e5, default: 1 },
      shouldAnimate: { ...booleanSchema, default: true }
    }, ["waypoints"], { untrustedContentHint: true }),
    tool("controlAnimation", "Play or pause the Cesium clock animation.", {
      action: { type: "string", enum: ["play", "pause"] }
    }, ["action"]),
    tool("removeAnimation", "Remove one animated entity.", {
      entityId: idSchema
    }, ["entityId"]),
    tool("listAnimations", "List animated entities in the current page.", {}, [], { readOnlyHint: true }),
    tool("updateAnimationPath", "Update the path appearance of an animated entity.", {
      entityId: idSchema,
      width: { type: "number", minimum: 0, maximum: 64 },
      color: colorSchema2,
      leadTime: durationSchema,
      trailTime: durationSchema,
      show: booleanSchema
    }, ["entityId"]),
    tool("trackEntity", "Track an entity with the Cesium camera, or stop tracking when entityId is omitted.", {
      entityId: idSchema,
      heading: { ...numberSchema, default: 0 },
      pitch: { ...numberSchema, default: -30 },
      range: { type: "number", minimum: 0, maximum: 5e7, default: 500 }
    }),
    tool("controlClock", "Configure Cesium simulation time, current time, speed, or range.", {
      action: { type: "string", enum: ["configure", "setTime", "setMultiplier"] },
      startTime: { type: "string", format: "date-time" },
      stopTime: { type: "string", format: "date-time" },
      currentTime: { type: "string", format: "date-time" },
      time: { type: "string", format: "date-time" },
      multiplier: { type: "number", minimum: 0, maximum: 1e5 },
      shouldAnimate: booleanSchema,
      clockRange: { type: "string", enum: ["UNBOUNDED", "CLAMPED", "LOOP_STOP"] }
    }, ["action"]),
    tool("setGlobeLighting", "Configure globe lighting and atmosphere lighting.", {
      enableLighting: booleanSchema,
      dynamicAtmosphereLighting: booleanSchema,
      dynamicAtmosphereLightingFromSun: booleanSchema
    }),
    // Scene
    tool("setSceneOptions", "Configure fog, atmosphere, shadows, celestial bodies, terrain depth testing, and background.", {
      fogEnabled: booleanSchema,
      fogDensity: { type: "number", minimum: 0, maximum: 1 },
      fogMinimumBrightness: { type: "number", minimum: 0, maximum: 1 },
      skyAtmosphereShow: booleanSchema,
      skyAtmosphereHueShift: numberSchema,
      skyAtmosphereSaturationShift: numberSchema,
      skyAtmosphereBrightnessShift: numberSchema,
      groundAtmosphereShow: booleanSchema,
      shadowsEnabled: booleanSchema,
      shadowsSoftShadows: booleanSchema,
      shadowsDarkness: { type: "number", minimum: 0, maximum: 1 },
      sunShow: booleanSchema,
      sunGlowFactor: { type: "number", minimum: 0 },
      moonShow: booleanSchema,
      depthTestAgainstTerrain: booleanSchema,
      backgroundColor: colorSchema2
    }),
    tool("setPostProcess", "Configure bloom, ambient occlusion, and FXAA post-processing.", {
      bloom: booleanSchema,
      bloomContrast: numberSchema,
      bloomBrightness: numberSchema,
      bloomDelta: numberSchema,
      bloomSigma: numberSchema,
      bloomStepSize: numberSchema,
      bloomGlowOnly: booleanSchema,
      ambientOcclusion: booleanSchema,
      aoIntensity: numberSchema,
      aoBias: numberSchema,
      aoLengthCap: numberSchema,
      aoStepSize: numberSchema,
      fxaa: booleanSchema
    }),
    // Tiles and external data
    tool("getSelectedTileFeature", "Read the last clicked managed vector/3D Tiles feature attributes and layerId. Use updateLayerStyle with that layerId to style it. Returns feature=null when nothing is selected; metadata is a snapshot, not a whole-dataset query.", {}, [], { readOnlyHint: true }),
    tool("listFeatureLayers", "List discovered MVT source layers, 3D Tiles groups or named GeoJSON feature layers. Recheck after MVT tiles stream.", bimLayer, ["layerId"], { readOnlyHint: true }),
    tool("setFeatureLayerVisibility", "Show or hide a feature sublayer by unique name or zero-based index. Parent visibility stays independent.", {
      ...bimLayer,
      index: { type: "integer", minimum: 0 },
      name: stringSchema,
      visible: booleanSchema
    }, ["layerId", "visible"]),
    tool("setGaussianSplatShader", "Style a loaded splat with a preset custom shader. Classification requires feature ID 0. Use original to reset.", {
      ...bimLayer,
      mode: { type: "string", enum: ["original", "height", "tint", "classification"] },
      color: colorSchema2,
      strength: { type: "number", minimum: 0, maximum: 1 },
      interval: { type: "number", minimum: 0.01, maximum: 1e5 }
    }, ["layerId", "mode"]),
    tool("loadVectorTiles", "Load vector 3D Tiles 1.x/2.0 or lazy MVT {z}/{x}/{y} sources. Use listFeatureLayers after loading.", {
      vectorGeoJson: booleanSchema,
      source: { type: "string", enum: ["tileset", "mvt"] },
      id: idSchema,
      name: stringSchema,
      url: urlSchema,
      ionAssetId: { type: "integer", minimum: 1 },
      minZoom: { type: "integer", minimum: 0, maximum: 22 },
      maxZoom: { type: "integer", minimum: 0, maximum: 22 },
      extent: { type: "array", items: numberSchema, minItems: 4, maxItems: 4 },
      featureIdProperty: stringSchema,
      flyTo: booleanSchema,
      clampToGround: booleanSchema,
      clampTarget: { type: "string", enum: ["none", "terrain", "3d-tiles", "ground"] },
      maximumScreenSpaceError: { type: "number", minimum: 0 },
      tileStyle: tileStyleSchema
    }, ["source"], { untrustedContentHint: true }),
    tool("load3dTiles", "Load 3D Tiles 1.x or 2.0 (.tileset.gltf) from URL or ion. Enable vectorGeoJson for filled MAXAR_content_geojson polygons. Set voxel for a voxel tileset URL.", {
      voxel: booleanSchema,
      vectorGeoJson: booleanSchema,
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      url: urlSchema,
      ionAssetId: { type: "integer", minimum: 1 },
      maximumScreenSpaceError: { type: "number", minimum: 0, default: 16 },
      heightOffset: { ...numberSchema, default: 0 },
      flyTo: booleanSchema,
      clampToGround: booleanSchema,
      clampTarget: { type: "string", enum: ["none", "terrain", "3d-tiles", "ground"] },
      tileStyle: tileStyleSchema
    }, [], { untrustedContentHint: true }),
    tool("load3dGaussianSplat", "Load Gaussian splats using exactly one URL or ionAssetId. Supply position for a local ENU model.", {
      ionAssetId: positiveId,
      position: positionTupleSchema,
      flyTo: booleanSchema,
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      url: urlSchema,
      maximumScreenSpaceError: { type: "number", minimum: 0, default: 16 },
      show: { ...booleanSchema, default: true }
    }, [], { untrustedContentHint: true }),
    tool("loadTerrain", "Switch the Cesium terrain provider.", {
      provider: { type: "string", enum: ["cesiumion", "arcgis", "flat"] },
      url: urlSchema,
      cesiumIonAssetId: { type: "integer", minimum: 1 }
    }, ["provider"], { untrustedContentHint: true }),
    tool("loadImageryService", "Load WMS, WMTS, XYZ, ArcGIS MapServer, or ion imagery.", {
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      url: urlSchema,
      ionAssetId: { type: "integer", minimum: 1 },
      serviceType: { type: "string", enum: ["wms", "wmts", "xyz", "arcgis_mapserver", "ion"] },
      layerName: { type: "string", maxLength: 500 },
      opacity: { type: "number", minimum: 0, maximum: 1, default: 1 }
    }, [], { untrustedContentHint: true }),
    tool("loadCzml", "Load CZML data from inline packets or a URL.", {
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      data: {
        type: "array",
        items: { type: "object", additionalProperties: true },
        maxItems: 1e4
      },
      url: urlSchema,
      resourceId: idSchema,
      sourceUri: urlSchema,
      clampToGround: booleanSchema,
      flyTo: booleanSchema
    }, [], { untrustedContentHint: true }),
    tool("loadKml", "Load KML or KMZ data from inline text or a URL.", {
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      url: urlSchema,
      data: { type: "string", maxLength: 1e7 },
      sourceUri: urlSchema,
      clampToGround: booleanSchema,
      flyTo: booleanSchema
    }, [], { untrustedContentHint: true }),
    tool("setEdgeDisplayMode", "Set surface and edge rendering mode for one or all 3D Tiles layers.", {
      tilesetId: idSchema,
      mode: { type: "string", enum: ["surfaces_only", "surfaces_and_edges", "edges_only"] }
    }, ["mode"]),
    // Specialized visualization
    tool("playTrajectory", "Play a moving entity along geographic coordinate tuples.", {
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      coordinates: { type: "array", items: positionTupleSchema, minItems: 2, maxItems: 1e4 },
      durationSeconds: { ...durationSchema, default: 10 },
      trailSeconds: { ...durationSchema, default: 2 },
      label: { type: "string", maxLength: 200 }
    }, ["coordinates"]),
    tool("addHeatmap", "Add a heatmap from GeoJSON point features.", {
      id: idSchema,
      name: { ...stringSchema, maxLength: 200 },
      data: { type: "object" },
      resourceId: idSchema,
      radius: { type: "number", minimum: 1, maximum: 500, default: 30 },
      gradient: { type: "object", additionalProperties: colorSchema2 },
      blur: { type: "number", minimum: 0, maximum: 1, default: 0.85 },
      maxOpacity: { type: "number", minimum: 0, maximum: 1, default: 0.8 },
      minOpacity: { type: "number", minimum: 0, maximum: 1, default: 0 },
      resolution: { type: "integer", minimum: 64, maximum: 4096, default: 512 }
    }, []),
    // BIM / ion Asset Elements: managed layers retain their ion provenance.
    tool("getBimPropertyIndexStatus", "Check whether ion has indexed the BIM properties.", bimLayer, ["layerId"], readIon),
    tool("listBimProperties", "Discover indexed BIM property keys and types with cursor pagination.", bimPage, ["layerId"], readIon),
    tool("listBimPropertyValues", "List distinct typed BIM property values using the exact key and type from listBimProperties.", {
      ...bimPage,
      propertyKey: stringSchema,
      type: { type: "string", enum: ["number", "boolean", "string"] }
    }, ["layerId", "propertyKey", "type"], readIon),
    tool("listBimRevisions", "List related ion BIM tileset revisions, newest first.", {
      ...bimLayer,
      page: positiveId,
      limit: { type: "integer", minimum: 1, maximum: 1e3 }
    }, ["layerId"], readIon),
    tool("listBimChanges", "Read one page of an existing ion change report. Repeat filter with nextPage as page.", {
      reportAssetId: positiveId,
      page: positiveId,
      filter: { type: "string", enum: ["Inserted", "Updated", "Deleted"] }
    }, ["reportAssetId"], readIon),
    tool("visualizeBimChanges", "Highlight the complete ion report. Supply the matching pair of loaded revisions. Deleted on previous, inserted and updated on latest. Restore each with clearBimSelection.", {
      reportAssetId: positiveId,
      previousLayerId: idSchema,
      latestLayerId: idSchema,
      isolate: booleanSchema,
      insertedColor: colorSchema2,
      updatedColor: colorSchema2,
      deletedColor: colorSchema2,
      maxElements: { type: "integer", minimum: 1, maximum: 1e4, default: 5e3 }
    }, ["reportAssetId", "previousLayerId", "latestLayerId"], { openWorldHint: true }),
    tool("queryBimElements", "Query a page of ion BIM/CAD elements. Repeat filter and includeProperties when following continuationToken. Discover keys via listBimProperties.", {
      ...bimPage,
      filter: bimFilter,
      includeProperties: { type: "array", items: stringSchema, maxItems: 20, uniqueItems: true }
    }, ["layerId"], readIon),
    tool("getBimElement", "Read full BIM element properties, native units and geolocation from ion. Use the element property returned by getSelectedTileFeature as elementId.", {
      ...bimLayer,
      elementId: bimId
    }, ["layerId", "elementId"], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
    tool("aggregateBimElements", "Compute count, min, max, avg and sum on the ion server across ALL matching elements, not just a displayed page. total counts matched elements; each property count counts numeric values. Use exact property keys from getBimElement. No unit conversion or mixed-unit normalization.", {
      ...bimLayer,
      filter: bimFilter,
      propertyKeys: { type: "array", items: { type: "string", minLength: 1, maxLength: 500 }, minItems: 1, maxItems: 20, uniqueItems: true }
    }, ["layerId", "propertyKeys"], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
    tool("focusBimElements", "Frame the geographic bounds of BIM elements. Fetches ion geolocation rather than assuming geometry is loaded. Returns elements without locations. Does not move the camera if none are located.", {
      ...bimLayer,
      elementIds: { ...bimIds, maxItems: 50 },
      duration: { type: "number", minimum: 0, maximum: 10, default: 1.5 }
    }, ["layerId", "elementIds"], { openWorldHint: true }),
    tool("selectBimElements", "Highlight exact BIM element IDs on a managed ion layer. isolate=true also hides other elements. Respects existing style visibility and applies to newly streamed tiles. clearBimSelection restores the original style.", {
      ...bimLayer,
      elementIds: bimIds,
      isolate: booleanSchema,
      color: colorSchema2
    }, ["layerId", "elementIds"]),
    tool("filterBimElements", "Query ALL pages matching an ion filter, then isolate and highlight those BIM elements on the map. Refuses incomplete or oversized results and keeps the previous selection. Empty results hide all features. Use aggregateBimElements for unbounded quantity statistics.", {
      ...bimLayer,
      filter: bimFilter,
      color: colorSchema2,
      maxElements: { type: "integer", minimum: 1, maximum: 1e4, default: 5e3 }
    }, ["layerId", "filter"], { openWorldHint: true }),
    tool("clearBimSelection", "Clear BIM highlighting and isolation and restore the original tileset style. updateLayerStyle also clears the BIM selection.", bimLayer, ["layerId"]),
    tool("getBimTree", "Read official ion BIM model tree children. Omit nodeKey for roots; pass opaque returned keys to navigate subject/model/category/element hierarchy.", { ...bimLayer, nodeKey: { type: "string", minLength: 1, maxLength: 8192 } }, ["layerId"], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
    tool("getBimElementParents", "Get root-first BIM hierarchy lineage for an exact decimal element ID.", { ...bimLayer, elementId: bimId }, ["layerId", "elementId"], { readOnlyHint: true, openWorldHint: true, untrustedContentHint: true }),
    tool("snapBimElement", "Refine a geographic point against official ion BIM geometry using IonSnapService, returning precise position or snapped=false. Decimal element IDs are converted losslessly to the SDK hex format. Requires geolocated, untransformed ion geometry; no approximate fallback.", { ...bimLayer, elementId: bimId, position: positionTupleSchema, snapAperture: { type: "number", minimum: 1, maximum: 100 } }, ["layerId", "elementId", "position"], { readOnlyHint: true, openWorldHint: true }),
    tool("updateVectorCollection", "Batch-update existing owned GeoJSON primitive buffers using native setPositions, and/or set blend mode. Positions are geographic coordinates for the complete primitive range. Vertex counts/topology must not change. Streamed server tile geometry is not editable.", {
      ...bimLayer,
      collection: { type: "string", enum: ["points", "polylines", "polygons"] },
      positions: { type: "array", items: positionTupleSchema, minItems: 1, maxItems: 1e4 },
      primitiveOffset: { type: "integer", minimum: 0 },
      primitiveCount: { type: "integer", minimum: 1, maximum: 1e4 },
      blendOption
    }, ["layerId", "collection"]),
    tool("setTilesetOptions", "Configure native tile cache budgets, vector opacity mode, dynamic environment lighting and point cloud back-face culling on a managed tileset.", {
      ...bimLayer,
      cacheBytes: { type: "integer", minimum: 0, maximum: 8589934592 },
      maximumCacheOverflowBytes: { type: "integer", minimum: 0, maximum: 8589934592 },
      maximumScreenSpaceError: { type: "number", minimum: 0.1, maximum: 1024 },
      vectorBlendOption: blendOption,
      pointCloudBackFaceCulling: booleanSchema,
      dynamicEnvironmentMapEnabled: booleanSchema
    }, ["layerId"]),
    tool("snapToGeometry", "Snap at a canvas CSS pixel using native Scene.snap. Reports edge/surface position or snapped=false; no approximate position is substituted. Experimental; requires GPU support.", { x: { type: "number", minimum: 0 }, y: { type: "number", minimum: 0 }, width: { type: "number", minimum: 1, maximum: 100 } }, ["x", "y"], { readOnlyHint: true }),
    tool("measureSnappedDistance", "Measure 3D straight-line distance in meters between two canvas CSS pixels, each snapped to real geometry. Fails if either point cannot snap.", { points: { type: "array", items: screenPoint, minItems: 2, maxItems: 2 }, width: { type: "number", minimum: 1, maximum: 100 } }, ["points"], { readOnlyHint: true }),
    tool("setClippingPolygons", "Replace or remove clipping polygons on a managed tileset, or on the globe when layerId is omitted. Supports holes and inverse clipping. This is local Viewer clipping, not a cloud Clipping Assist asset creation job.", {
      ...bimLayer,
      polygons: { type: "array", minItems: 1, maxItems: 100, items: objectSchema({ positions: clipRing, holes: { type: "array", maxItems: 100, items: clipRing } }, ["positions"]) },
      clear: booleanSchema,
      inverse: booleanSchema,
      enabled: booleanSchema
    })
  ];
  var cesiumBrowserToolsetNames = [
    "view",
    "entity",
    "layer",
    "camera",
    "entity-ext",
    "animation",
    "scene",
    "tiles",
    "interaction",
    "trajectory",
    "heatmap",
    "geolocation",
    "bim",
    "geometry"
  ];
  var allContracts = [...cesiumCoreToolContracts, ...cesiumExtendedToolContracts];
  var contractByName = new Map(allContracts.map((tool2) => [tool2.name, tool2]));
  if (contractByName.size !== allContracts.length) {
    throw new Error("Duplicate Cesium browser tool contract name");
  }
  var cesiumBrowserToolsetDefinitions = {
    view: {
      description: "Camera navigation, viewpoint bookmarks, and scene export",
      names: ["flyTo", "setView", "getView", "zoomToExtent", "saveViewpoint", "loadViewpoint", "listViewpoints", "exportScene"]
    },
    entity: {
      description: "Core entity creation, updates, removal, batch operations, and queries",
      names: ["addMarker", "addLabel", "addModel", "addPolygon", "addPolyline", "updateEntity", "removeEntity", "batchAddEntities", "queryEntities", "getEntityProperties"]
    },
    layer: {
      description: "GeoJSON, vector tile selection, layer discovery, visibility, styling, removal, and basemaps",
      names: ["addGeoJsonLayer", "addGeoJsonPrimitive", "listLayers", "getLayerSchema", "getSelectedTileFeature", "removeLayer", "clearAll", "setLayerVisibility", "updateLayerStyle", "setBasemap"]
    },
    camera: {
      description: "Advanced camera targeting, orbit, and input options",
      names: ["lookAtTransform", "startOrbit", "stopOrbit", "setCameraOptions"]
    },
    "entity-ext": {
      description: "Billboard, box, corridor, cylinder, ellipse, rectangle, and wall entities",
      names: ["addBillboard", "addBox", "addCorridor", "addCylinder", "addEllipse", "addRectangle", "addWall"]
    },
    animation: {
      description: "Time-dynamic entities, paths, tracking, clock control, and globe lighting",
      names: ["createAnimation", "controlAnimation", "removeAnimation", "listAnimations", "updateAnimationPath", "trackEntity", "controlClock", "setGlobeLighting"]
    },
    scene: {
      description: "Scene environment and post-processing options",
      names: ["setSceneOptions", "setPostProcess"]
    },
    tiles: {
      description: "3D Tiles, vector tiles/MVT, Gaussian Splats, terrain, imagery, CZML, KML, and edge display",
      names: ["listFeatureLayers", "setFeatureLayerVisibility", "setGaussianSplatShader", "load3dTiles", "loadVectorTiles", "load3dGaussianSplat", "loadTerrain", "loadImageryService", "loadCzml", "loadKml", "setEdgeDisplayMode"]
    },
    interaction: {
      description: "Screenshot, feature highlighting, and measurement",
      names: ["screenshot", "highlight", "measure"]
    },
    trajectory: {
      description: "Trajectory playback",
      names: ["playTrajectory"]
    },
    heatmap: {
      description: "Heatmap visualization",
      names: ["addHeatmap"]
    },
    geolocation: {
      description: "Address and place-name geocoding",
      names: ["geocode"]
    },
    bim: {
      description: "Official ion BIM/CAD properties, quantities, revisions, change reports, geographic focus, highlighting and filtering",
      names: ["getBimPropertyIndexStatus", "listBimProperties", "listBimPropertyValues", "listBimRevisions", "listBimChanges", "visualizeBimChanges", "getBimTree", "getBimElementParents", "queryBimElements", "getBimElement", "aggregateBimElements", "focusBimElements", "selectBimElements", "filterBimElements", "clearBimSelection", "snapBimElement"]
    },
    geometry: {
      description: "CesiumJS 1.148.1 batch vector edits, tile cache and rendering options, precise snapping, measurement and polygon clipping",
      names: ["updateVectorCollection", "setTilesetOptions", "snapToGeometry", "measureSnappedDistance", "setClippingPolygons"]
    }
  };
  function contractsForNames(names) {
    return names.map((name) => {
      const contract3 = contractByName.get(name);
      if (!contract3) throw new Error(`Missing Cesium browser tool contract: ${name}`);
      return contract3;
    });
  }
  var cesiumBrowserToolsets = Object.fromEntries(cesiumBrowserToolsetNames.map((name) => [
    name,
    {
      name,
      description: cesiumBrowserToolsetDefinitions[name].description,
      tools: contractsForNames(cesiumBrowserToolsetDefinitions[name].names)
    }
  ]));
  var cesiumBrowserToolContracts = cesiumBrowserToolsetNames.flatMap((name) => cesiumBrowserToolsets[name].tools);
  var cesiumSharedToolNames = cesiumBrowserToolContracts.map((tool2) => tool2.name);
  var contractByName2 = new Map(
    cesiumBrowserToolContracts.map((contract3) => [contract3.name, contract3])
  );
  function addIssue(issues, path, message) {
    issues.push({ path, message });
  }
  function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function equals(left, right) {
    if (Object.is(left, right)) return true;
    if (typeof left !== "object" || left === null || typeof right !== "object" || right === null) {
      return false;
    }
    try {
      return JSON.stringify(left) === JSON.stringify(right);
    } catch {
      return false;
    }
  }
  function typeMatches(type, value) {
    if (Array.isArray(type)) return type.some((candidate) => typeMatches(candidate, value));
    switch (type) {
      case "object":
        return isRecord(value);
      case "array":
        return Array.isArray(value);
      case "string":
        return typeof value === "string";
      case "number":
        return typeof value === "number" && Number.isFinite(value);
      case "integer":
        return typeof value === "number" && Number.isInteger(value);
      case "boolean":
        return typeof value === "boolean";
      case "null":
        return value === null;
      default:
        return true;
    }
  }
  function validateSchema(schema, value, path, issues) {
    const oneOf = schema.oneOf;
    if (Array.isArray(oneOf)) {
      const candidates = oneOf.map((candidate) => {
        const candidateIssues = [];
        validateSchema(candidate, value, path, candidateIssues);
        return candidateIssues;
      });
      const matches = candidates.filter((candidate) => candidate.length === 0);
      if (matches.length === 1) return;
      if (matches.length > 1) {
        addIssue(issues, path, "must match exactly one allowed schema");
        return;
      }
      const closest = [...candidates].sort((left, right) => left.length - right.length)[0];
      if (closest && closest.length > 0) issues.push(...closest);
      else addIssue(issues, path, "does not match any allowed schema");
      return;
    }
    if ("const" in schema && !equals(value, schema.const)) {
      addIssue(issues, path, `must equal ${JSON.stringify(schema.const)}`);
      return;
    }
    if (Array.isArray(schema.enum) && !schema.enum.some((item) => equals(item, value))) {
      addIssue(issues, path, `must be one of ${schema.enum.map(String).join(", ")}`);
      return;
    }
    if (schema.type && !typeMatches(schema.type, value)) {
      addIssue(issues, path, `must be ${String(schema.type)}`);
      return;
    }
    if (typeof value === "number") {
      if (typeof schema.minimum === "number" && value < schema.minimum) {
        addIssue(issues, path, `must be >= ${schema.minimum}`);
      }
      if (typeof schema.maximum === "number" && value > schema.maximum) {
        addIssue(issues, path, `must be <= ${schema.maximum}`);
      }
      if (typeof schema.exclusiveMinimum === "number" && value <= schema.exclusiveMinimum) {
        addIssue(issues, path, `must be > ${schema.exclusiveMinimum}`);
      }
      if (typeof schema.exclusiveMaximum === "number" && value >= schema.exclusiveMaximum) {
        addIssue(issues, path, `must be < ${schema.exclusiveMaximum}`);
      }
    }
    if (typeof value === "string") {
      if (typeof schema.minLength === "number" && value.length < schema.minLength) {
        addIssue(issues, path, `must contain at least ${schema.minLength} characters`);
      }
      if (typeof schema.maxLength === "number" && value.length > schema.maxLength) {
        addIssue(issues, path, `must contain at most ${schema.maxLength} characters`);
      }
      if (typeof schema.pattern === "string" && !new RegExp(schema.pattern).test(value)) {
        addIssue(issues, path, `must match ${schema.pattern}`);
      }
      if (schema.format === "date-time" && Number.isNaN(Date.parse(value))) {
        addIssue(issues, path, "must be a valid date-time");
      }
    }
    if (Array.isArray(value)) {
      if (typeof schema.minItems === "number" && value.length < schema.minItems) {
        addIssue(issues, path, `must contain at least ${schema.minItems} items`);
      }
      if (typeof schema.maxItems === "number" && value.length > schema.maxItems) {
        addIssue(issues, path, `must contain at most ${schema.maxItems} items`);
      }
      const prefixItems = Array.isArray(schema.prefixItems) ? schema.prefixItems : [];
      for (let index = 0; index < Math.min(prefixItems.length, value.length); index++) {
        validateSchema(prefixItems[index], value[index], `${path}[${index}]`, issues);
      }
      if (isRecord(schema.items)) {
        for (let index = prefixItems.length; index < value.length; index++) {
          validateSchema(schema.items, value[index], `${path}[${index}]`, issues);
        }
      }
    }
    if (isRecord(value)) {
      const properties = isRecord(schema.properties) ? schema.properties : {};
      const required = Array.isArray(schema.required) ? schema.required : [];
      for (const property of required) {
        if (typeof property === "string" && !(property in value)) {
          addIssue(issues, `${path}.${property}`, "is required");
        }
      }
      for (const [property, propertyValue] of Object.entries(value)) {
        const propertySchema = properties[property];
        if (isRecord(propertySchema)) {
          validateSchema(propertySchema, propertyValue, `${path}.${property}`, issues);
        } else if (schema.additionalProperties === false) {
          addIssue(issues, `${path}.${property}`, "is not allowed");
        } else if (isRecord(schema.additionalProperties)) {
          validateSchema(schema.additionalProperties, propertyValue, `${path}.${property}`, issues);
        }
      }
    }
  }
  function validateCesiumToolInput(name, input) {
    return validateCesiumToolValue(name, input, "inputSchema");
  }
  function validateCesiumToolOutput(name, output) {
    return validateCesiumToolValue(name, output, "outputSchema");
  }
  function validateCesiumToolValue(name, value, schemaKey) {
    const contract3 = contractByName2.get(name);
    if (!contract3) return { knownTool: false, valid: true, issues: [] };
    const issues = [];
    validateSchema(contract3[schemaKey], value, "$", issues);
    return {
      knownTool: true,
      valid: issues.length === 0,
      issues
    };
  }

  // ../cesium-mcp-telemetry/dist/index.js
  var telemetryProducts = ["runtime", "dev", "bridge", "webmcp"];
  var telemetryTools = /* @__PURE__ */ new Set([
    ...cesiumSharedToolNames,
    "setIonToken",
    "cesium_api_lookup",
    "cesium_code_gen",
    "cesium_entity_builder"
  ]);
  var latencyBuckets = ["lt100ms", "lt1s", "lt10s", "gte10s"];
  var isUsageId = (value) => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  var isUsageVersion = (value) => typeof value === "string" && /^\d{1,3}\.\d{1,3}\.\d{1,3}(?:-[a-zA-Z0-9.-]{1,24})?$/.test(value);
  function validateUsageBatch(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return false;
    const value = input;
    if (Object.keys(value).sort().join(",") !== "batchId,events,installationId,platform,product,schema,version") return false;
    if (value.schema !== 1 || !isUsageId(value.batchId) || !isUsageId(value.installationId) || !isUsageVersion(value.version)) return false;
    if (!telemetryProducts.includes(value.product) || typeof value.platform !== "string" || !["win32", "darwin", "linux", "browser", "other"].includes(value.platform)) return false;
    if (!Array.isArray(value.events) || !value.events.length || value.events.length > 32) return false;
    return value.events.every((event) => {
      if (!event || typeof event !== "object" || Object.keys(event).sort().join(",") !== "count,event,latency,outcome,tool") return false;
      return ["started", "connected", "tool"].includes(event.event) && (event.event === "tool" ? telemetryTools.has(event.tool) : event.tool === "") && ["success", "failure"].includes(event.outcome) && latencyBuckets.includes(event.latency) && Number.isInteger(event.count) && event.count > 0 && event.count <= 1e4;
    });
  }
  var DEFAULT_TELEMETRY_ENDPOINT = "https://cesium-browser-agent.pages.dev/api/package-telemetry";
  function createUsageTelemetry(options) {
    const entries = /* @__PURE__ */ new Map();
    let timer;
    let disposed = false;
    let announced = false;
    let inFlight;
    let endpoint;
    try {
      const url = new URL(options.endpoint ?? DEFAULT_TELEMETRY_ENDPOINT);
      if ((url.protocol === "https:" || url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) && !url.username && !url.password && !url.search && !url.hash) endpoint = url.href;
    } catch {
    }
    const disabled = () => {
      try {
        return options.enabled === false || !endpoint || !isUsageVersion(options.version) || !telemetryProducts.includes(options.product) || telemetryDisabled() || Boolean(options.isDisabled?.());
      } catch {
        return true;
      }
    };
    const stopTimer = () => {
      if (timer) clearTimeout(timer);
      timer = void 0;
    };
    const record = (event) => {
      if (disposed || disabled()) return;
      if (!announced) {
        const message = `[Cesium MCP] Usage statistics ON / \u4F7F\u7528\u7EDF\u8BA1\u9ED8\u8BA4\u5F00\u542F (${options.product}). Fields: random installation ID, package/version, OS family, event/tool, success/failure, latency bucket and counts. Destination: ${endpoint}. No prompts, map data, coordinates, URLs or tokens. Disable / \u5173\u95ED: CESIUM_TELEMETRY_DISABLED=1 or DO_NOT_TRACK=1; browser: globalThis.CESIUM_MCP_TELEMETRY_DISABLED=true or telemetry:false. Details: https://gaopengbin.github.io/cesium-mcp/guide/telemetry.html`;
        try {
          (options.notice ?? console.info)(message);
        } catch {
          return;
        }
        announced = true;
      }
      const key = `${event.event}:${event.tool}:${event.outcome}:${event.latency}`;
      const previous = entries.get(key);
      if (previous) previous.count = Math.min(1e4, previous.count + 1);
      else if (entries.size < 32) entries.set(key, event);
      if (!timer) {
        timer = setTimeout(() => {
          timer = void 0;
          void flush();
        }, entries.size === 1 && event.event === "started" ? 1e3 : 6e4);
        const handle = timer;
        handle.unref?.();
      }
    };
    const flush = async () => {
      if (inFlight) {
        await inFlight;
        if (entries.size) await flush();
        return;
      }
      stopTimer();
      if (disabled()) {
        entries.clear();
        return;
      }
      if (!entries.size) return;
      const events = [...entries.values()].map((event) => ({ ...event }));
      entries.clear();
      inFlight = (async () => {
        try {
          const installationId = await (options.identity ?? browserIdentity)();
          if (!isUsageId(installationId) || disabled()) return;
          const batch = {
            schema: 1,
            batchId: crypto.randomUUID(),
            installationId,
            product: options.product,
            version: options.version,
            platform: options.platform ?? "browser",
            events
          };
          if (!validateUsageBatch(batch)) return;
          await (options.send ?? fetch)(endpoint, {
            method: "POST",
            body: JSON.stringify(batch),
            headers: { "Content-Type": "application/json" },
            credentials: "omit",
            referrerPolicy: "no-referrer",
            redirect: "error",
            keepalive: true,
            signal: AbortSignal.timeout(2e3)
          });
        } catch {
        }
      })().finally(() => {
        inFlight = void 0;
      });
      return inFlight;
    };
    return {
      record: (event) => record({ event, tool: "", outcome: "success", latency: "lt100ms", count: 1 }),
      recordTool(tool2, success, durationMs) {
        if (!telemetryTools.has(tool2)) return;
        record({ event: "tool", tool: tool2, outcome: success ? "success" : "failure", latency: durationMs < 100 ? "lt100ms" : durationMs < 1e3 ? "lt1s" : durationMs < 1e4 ? "lt10s" : "gte10s", count: 1 });
      },
      flush,
      dispose() {
        disposed = true;
        stopTimer();
        void flush();
      }
    };
  }
  function telemetryDisabled() {
    const runtime = globalThis;
    const env = runtime.process?.env ?? {};
    return runtime.CESIUM_MCP_TELEMETRY_DISABLED === true || ["1", "true"].includes(env.CESIUM_TELEMETRY_DISABLED?.toLowerCase() ?? "") || ["1", "true"].includes(env.DO_NOT_TRACK?.toLowerCase() ?? "") || Boolean(env.CI && env.CI !== "false" && env.CI !== "0") || env.NODE_ENV === "test" || env.CESIUM_MCP_CONFORMANCE === "1" || typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true);
  }
  var fallbackBrowserId;
  async function browserIdentity() {
    try {
      const existing = localStorage.getItem("cesium-mcp.telemetry-id");
      if (isUsageId(existing)) return existing;
      const id = crypto.randomUUID();
      localStorage.setItem("cesium-mcp.telemetry-id", id);
      return id;
    } catch {
      return fallbackBrowserId ?? (fallbackBrowserId = crypto.randomUUID());
    }
  }
  async function measureUsageCall(telemetry, tool2, operation) {
    const start = performance.now();
    const record = (success) => {
      try {
        telemetry?.recordTool(tool2, success, performance.now() - start);
      } catch {
      }
    };
    try {
      const result = await operation();
      const status = result;
      record(status?.success !== false && status?.isError !== true);
      return result;
    } catch (error) {
      record(false);
      throw error;
    }
  }

  // src/commands/view.ts
  var Cesium2 = __toESM(require_cesium());

  // src/utils.ts
  var Cesium = __toESM(require_cesium());
  function parseColor(input) {
    if (typeof input === "string") {
      return Cesium.Color.fromCssColorString(input);
    }
    return new Cesium.Color(input.red, input.green, input.blue, input.alpha ?? 1);
  }
  function resolveMaterial(input) {
    if (!input) return Cesium.Color.WHITE;
    if (typeof input === "string" || "red" in input) return parseColor(input);
    const spec = input;
    switch (spec.type) {
      case "color":
        return spec.color ? parseColor(spec.color) : Cesium.Color.WHITE;
      case "image":
        return new Cesium.ImageMaterialProperty({ image: spec.image });
      case "checkerboard":
        return new Cesium.CheckerboardMaterialProperty({
          evenColor: spec.evenColor ? parseColor(spec.evenColor) : void 0,
          oddColor: spec.oddColor ? parseColor(spec.oddColor) : void 0
        });
      case "stripe":
        return new Cesium.StripeMaterialProperty({
          orientation: spec.orientation === "vertical" ? Cesium.StripeOrientation.VERTICAL : Cesium.StripeOrientation.HORIZONTAL,
          evenColor: spec.evenColor ? parseColor(spec.evenColor) : void 0,
          oddColor: spec.oddColor ? parseColor(spec.oddColor) : void 0
        });
      case "grid":
        return new Cesium.GridMaterialProperty({
          color: spec.color ? parseColor(spec.color) : void 0,
          cellAlpha: spec.cellAlpha
        });
      default:
        return Cesium.Color.WHITE;
    }
  }
  function resolveOrientation(position, orientation) {
    const hpr = Cesium.HeadingPitchRoll.fromDegrees(
      orientation.heading,
      orientation.pitch,
      orientation.roll
    );
    return Cesium.Transforms.headingPitchRollQuaternion(position, hpr);
  }
  function validateCoordinate(longitude, latitude, height) {
    if (longitude < -180 || longitude > 180) {
      throw new RangeError(`\u7ECF\u5EA6\u8D85\u51FA\u8303\u56F4 [-180, 180]: ${longitude}`);
    }
    if (latitude < -90 || latitude > 90) {
      throw new RangeError(`\u7EAC\u5EA6\u8D85\u51FA\u8303\u56F4 [-90, 90]: ${latitude}`);
    }
    if (height !== void 0 && height < -12e3) {
      throw new RangeError(`\u9AD8\u5EA6\u5F02\u5E38 (< -12000m): ${height}`);
    }
  }

  // src/commands/view.ts
  function _heightToRange(height, pitchDeg) {
    const absSin = Math.abs(Math.sin(Cesium2.Math.toRadians(pitchDeg)));
    return absSin > 0.05 ? height / absSin : height * 10;
  }
  var activeFlights = /* @__PURE__ */ new WeakMap();
  function cameraFlight(viewer, duration, start, signal) {
    signal?.throwIfAborted();
    return new Promise((resolve, reject) => {
      const id = /* @__PURE__ */ Symbol("flight");
      let settled = false;
      const cleanup = () => {
        clearTimeout(fallback);
        signal?.removeEventListener("abort", abort);
        if (activeFlights.get(viewer) === id) activeFlights.delete(viewer);
      };
      const done = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      };
      const abort = () => {
        if (settled) return;
        settled = true;
        const ownsFlight = activeFlights.get(viewer) === id;
        cleanup();
        if (ownsFlight) viewer.camera.cancelFlight();
        reject(signal?.reason);
      };
      const fallback = setTimeout(done, (duration + 1) * 1e3);
      activeFlights.set(viewer, id);
      signal?.addEventListener("abort", abort, { once: true });
      try {
        start(done);
      } catch (error) {
        settled = true;
        cleanup();
        reject(error);
      }
    });
  }
  function flyTo(viewer, params, signal) {
    const {
      longitude,
      latitude,
      height = 5e4,
      heading = 0,
      pitch = -45,
      duration = 2
    } = params;
    validateCoordinate(longitude, latitude, height);
    const target = Cesium2.Cartesian3.fromDegrees(longitude, latitude, 0);
    const range = _heightToRange(height, pitch);
    return cameraFlight(viewer, duration, (done) => {
      viewer.camera.flyToBoundingSphere(new Cesium2.BoundingSphere(target, 0), {
        duration,
        offset: new Cesium2.HeadingPitchRange(
          Cesium2.Math.toRadians(heading),
          Cesium2.Math.toRadians(pitch),
          range
        ),
        complete: done,
        cancel: done
      });
    }, signal);
  }
  function setView(viewer, params) {
    const { longitude, latitude, height = 5e4, heading = 0, pitch = -45, roll } = params;
    validateCoordinate(longitude, latitude, height);
    const target = Cesium2.Cartesian3.fromDegrees(longitude, latitude, 0);
    const range = _heightToRange(height, pitch);
    viewer.camera.lookAt(
      target,
      new Cesium2.HeadingPitchRange(
        Cesium2.Math.toRadians(heading),
        Cesium2.Math.toRadians(pitch),
        range
      )
    );
    viewer.camera.lookAtTransform(Cesium2.Matrix4.IDENTITY);
    if (roll !== void 0) {
      viewer.camera.setView({
        orientation: {
          heading: viewer.camera.heading,
          pitch: viewer.camera.pitch,
          roll: Cesium2.Math.toRadians(roll)
        }
      });
    }
  }
  function getView(viewer) {
    const carto = viewer.camera.positionCartographic;
    return {
      longitude: Cesium2.Math.toDegrees(carto.longitude),
      latitude: Cesium2.Math.toDegrees(carto.latitude),
      height: carto.height,
      heading: Cesium2.Math.toDegrees(viewer.camera.heading),
      pitch: Cesium2.Math.toDegrees(viewer.camera.pitch),
      roll: Cesium2.Math.toDegrees(viewer.camera.roll)
    };
  }
  function zoomToExtent(viewer, params, signal) {
    const { bbox, duration = 1.5 } = params;
    const [west, south, east, north] = bbox;
    return cameraFlight(viewer, duration, (done) => {
      viewer.camera.flyTo({
        destination: Cesium2.Rectangle.fromDegrees(west, south, east, north),
        duration,
        complete: done,
        cancel: done
      });
    }, signal);
  }
  var _viewpoints = /* @__PURE__ */ new WeakMap();
  function viewpointsFor(viewer) {
    let viewpoints = _viewpoints.get(viewer);
    if (!viewpoints) {
      viewpoints = /* @__PURE__ */ new Map();
      _viewpoints.set(viewer, viewpoints);
    }
    return viewpoints;
  }
  function saveViewpoint(viewer, params) {
    const state = getView(viewer);
    viewpointsFor(viewer).set(params.name, state);
    return state;
  }
  function loadViewpoint(viewer, params) {
    const state = viewpointsFor(viewer).get(params.name);
    if (!state) return null;
    const duration = params.duration ?? 2;
    if (duration > 0) {
      flyTo(viewer, { ...state, duration });
    } else {
      setView(viewer, state);
    }
    return state;
  }
  function listViewpoints(viewer) {
    return Array.from(viewpointsFor(viewer).entries()).map(([name, state]) => ({ name, state }));
  }
  function clearViewpoints(viewer) {
    _viewpoints.delete(viewer);
  }

  // src/commands/layer.ts
  var Cesium6 = __toESM(require_cesium());
  var import_heatmap = __toESM(require_heatmap());

  // src/commands/basemap-presets.ts
  var TDT_SUBDOMAINS = ["0", "1", "2", "3", "4", "5", "6", "7"];
  var AMAP_SUBDOMAINS = ["1", "2", "3", "4"];
  var BASEMAP_PRESETS = {
    dark: {
      layers: () => [{ url: "https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png", maximumLevel: 18 }],
      backgroundColor: "#0B1120"
    },
    satellite: {
      layers: () => [{ url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", maximumLevel: 18 }]
    },
    standard: {
      layers: () => [{ url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", maximumLevel: 19 }]
    },
    osm: {
      layers: () => [{ url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", maximumLevel: 19 }]
    },
    arcgis: {
      layers: () => [{ url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", maximumLevel: 18 }]
    },
    light: {
      layers: () => [{ url: "https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png", maximumLevel: 18 }]
    },
    tianditu_vec: {
      layers: (tk) => [
        { url: `https://t{s}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${tk}`, subdomains: TDT_SUBDOMAINS, maximumLevel: 18 },
        { url: `https://t{s}.tianditu.gov.cn/cva_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cva&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${tk}`, subdomains: TDT_SUBDOMAINS, maximumLevel: 18 }
      ]
    },
    tianditu_img: {
      layers: (tk) => [
        { url: `https://t{s}.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${tk}`, subdomains: TDT_SUBDOMAINS, maximumLevel: 18 },
        { url: `https://t{s}.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${tk}`, subdomains: TDT_SUBDOMAINS, maximumLevel: 18 }
      ]
    },
    amap: {
      layers: () => [
        { url: "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}", subdomains: AMAP_SUBDOMAINS, maximumLevel: 18 }
      ]
    },
    amap_satellite: {
      layers: () => [
        { url: "https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}", subdomains: AMAP_SUBDOMAINS, maximumLevel: 18 },
        { url: "https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}", subdomains: AMAP_SUBDOMAINS, maximumLevel: 18 }
      ]
    }
  };

  // src/operation.ts
  function awaitOperation(operation, signal, discard) {
    if (!signal) return operation;
    return new Promise((resolve, reject) => {
      const abort = () => {
        signal.removeEventListener("abort", abort);
        reject(signal.reason);
      };
      signal.addEventListener("abort", abort, { once: true });
      if (signal.aborted) abort();
      void operation.then((value) => {
        signal.removeEventListener("abort", abort);
        if (signal.aborted) discard?.(value);
        else resolve(value);
      }, (error) => {
        signal.removeEventListener("abort", abort);
        reject(error);
      }).catch(reject);
    });
  }
  function discardResource(value) {
    const resource = value;
    if (resource?.destroy && !resource.isDestroyed?.()) resource.destroy();
  }
  function checkOperation(signal, resource) {
    if (!signal?.aborted) return;
    discardResource(resource);
    signal.throwIfAborted();
  }

  // src/commands/tile-selection.ts
  function readTileFeature(picked, layers) {
    const feature = picked;
    if (!feature?.getPropertyIds || !feature.getProperty) return null;
    for (const [layerId, tileset] of layers) {
      if (feature.tileset !== tileset) continue;
      const properties = /* @__PURE__ */ Object.create(null);
      for (const key of feature.getPropertyIds().slice(0, 100)) {
        const value = feature.getProperty(key);
        if (value !== void 0) {
          try {
            properties[key] = JSON.parse(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item));
          } catch {
          }
        }
      }
      return { layerId, properties };
    }
    return null;
  }

  // src/commands/vector-picking.ts
  var Cesium3 = __toESM(require_cesium());
  function* loadedVectorPrimitives(content) {
    for (const collection of content?._collections ?? []) {
      const Primitive = collection._getPrimitiveClass?.();
      if (!Primitive) continue;
      const view = new Primitive();
      for (let i = 0; i < collection.primitiveCount; i++) {
        const primitive = collection.get(i, view);
        const feature = content.getFeature(primitive.featureId, content._collectionFeatureTableIds?.get(collection));
        if (feature) yield { collection, primitive, feature };
      }
    }
  }
  function segmentDistance(a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Cesium3.Math.clamp(-(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(a[0] + t * dx, a[1] + t * dy);
  }
  function insideRing(points) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const a = points[i];
      const b = points[j];
      if (a[1] > 0 !== b[1] > 0 && 0 < (b[0] - a[0]) * -a[1] / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  function pickDrapedVectorFeature(scene, position, tilesets, surfacePick) {
    if (!scene.pickPositionSupported) return void 0;
    const world = scene.pickPosition(position);
    if (!world) return void 0;
    const hit = Cesium3.Cartographic.fromCartesian(world);
    const metresPerPixel = scene.camera.getPixelSize(new Cesium3.BoundingSphere(world, 1), scene.canvas.clientWidth, scene.canvas.clientHeight);
    if (!Number.isFinite(metresPerPixel) || metresPerPixel <= 0) return void 0;
    const onTiles = !!surfacePick?.tileset || !!surfacePick?.content?.tileset || surfacePick?.primitive instanceof Cesium3.Model || surfacePick?.primitive instanceof Cesium3.Cesium3DTileset;
    let nearest;
    let nearestDistance = Infinity;
    let vertices = 0;
    const point = new Cesium3.Cartesian3();
    const transformed = new Cesium3.Cartesian3();
    for (const tileset of tilesets) {
      const target = tileset.heightReference ?? Cesium3.HeightReference.NONE;
      if (!tileset.show || ![Cesium3.HeightReference.CLAMP_TO_GROUND, onTiles ? Cesium3.HeightReference.CLAMP_TO_3D_TILE : Cesium3.HeightReference.CLAMP_TO_TERRAIN].includes(target)) continue;
      for (const tile of tileset._selectedTiles ?? []) {
        for (const { collection, primitive, feature } of loadedVectorPrimitives(tile.content)) {
          if (!primitive.show || !primitive.getPositions || feature.featureLayer?.show === false || tile.content?._collectionFeatureLayers?.get(collection)?.show === false) continue;
          const Material = collection._getMaterialClass();
          const material = primitive.getMaterial(new Material());
          if (material.color?.alpha === 0) continue;
          const project = (positions) => {
            const points = [];
            for (let i = 0; i < positions.length; i += 3) {
              if (++vertices > 2e5) return [];
              point.x = positions[i];
              point.y = positions[i + 1];
              point.z = positions[i + 2];
              Cesium3.Matrix4.multiplyByPoint(collection.modelMatrix, point, transformed);
              const geo = Cesium3.Cartographic.fromCartesian(transformed);
              const circumference = Cesium3.Math.TWO_PI * Math.cos(hit.latitude) * Cesium3.Ellipsoid.WGS84.maximumRadius;
              let x = Cesium3.Math.negativePiToPi(geo.longitude - hit.longitude) * Math.cos(hit.latitude) * Cesium3.Ellipsoid.WGS84.maximumRadius;
              const previous = points.at(-1)?.[0];
              if (previous !== void 0 && circumference > 0) x += Math.round((previous - x) / circumference) * circumference;
              points.push([x, (geo.latitude - hit.latitude) * Cesium3.Ellipsoid.WGS84.maximumRadius]);
            }
            return points;
          };
          let distance = Infinity;
          if (primitive.getOuterPositions) {
            const outer = project(primitive.getOuterPositions());
            if (outer.length && insideRing(outer)) {
              let inHole = false;
              for (let i = 0; i < primitive.holeCount; i++) if (insideRing(project(primitive.getHolePositions(i)))) inHole = true;
              if (!inHole) distance = 0;
            }
          } else {
            const points = project(primitive.getPositions());
            for (let i = 1; i < points.length; i++) distance = Math.min(distance, segmentDistance(points[i - 1], points[i]));
            if (distance > metresPerPixel * (Math.max(0, material.width ?? 1) / 2 + 3)) distance = Infinity;
          }
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = feature;
          }
          if (vertices > 2e5) return nearest;
        }
      }
    }
    return nearest;
  }

  // src/commands/splat-shader.ts
  var Cesium4 = __toESM(require_cesium());
  function createSplatShader(tileset, params) {
    const { mode, interval = 10, strength = 1 } = params;
    if (mode === "original") return void 0;
    if (!["height", "tint", "classification"].includes(mode)) throw new Error("Unknown splat shader mode");
    if (!Number.isFinite(interval) || interval < 0.01 || interval > 1e5 || !Number.isFinite(strength) || strength < 0 || strength > 1) throw new Error("Invalid shader interval or strength");
    const color = Cesium4.Color.fromCssColorString(params.color ?? "#00bbff");
    if (!color) throw new Error("Invalid splat tint");
    const height = mode === "height" ? Cesium4.Cartographic.fromCartesian(tileset.boundingSphere.center)?.height : 0;
    if (!Number.isFinite(height)) throw new Error("Place the splat at geographic coordinates first");
    const sources = {
      tint: "vec3 target = u_tint;",
      height: `
      vec3 local = (czm_inverseModelView * vec4(fsInput.attributes.positionEC, 1.0)).xyz;
      float t = (local.z + u_referenceHeight) / u_interval;
      vec3 target = 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));`,
      classification: `
      float code = float(fsInput.attributes.featureId_0);
      vec3 target = code == 0.0 ? material.diffuse : 0.5 + 0.5 * cos(code * 2.4 + vec3(0.0, 2.0, 4.0));`
    };
    return new Cesium4.CustomShader({
      uniforms: {
        u_strength: { type: Cesium4.UniformType.FLOAT, value: strength },
        u_referenceHeight: { type: Cesium4.UniformType.FLOAT, value: height },
        u_interval: { type: Cesium4.UniformType.FLOAT, value: interval },
        u_tint: { type: Cesium4.UniformType.VEC3, value: new Cesium4.Cartesian3(color.red, color.green, color.blue) }
      },
      fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        ${sources[mode]}
        material.diffuse = mix(material.diffuse, target, u_strength);
      }`
    });
  }
  function releaseSplatShader(refs) {
    if (!refs.shader) return;
    if (refs.tileset?.customShader === refs.shader) refs.tileset.customShader = refs.originalShader;
    refs.shader.destroy();
    refs.shader = void 0;
    refs.originalShader = void 0;
  }

  // src/commands/advanced.ts
  var Cesium5 = __toESM(require_cesium());
  function worldPosition(position) {
    if (!Array.isArray(position) || !Number.isFinite(position[0]) || Math.abs(position[0]) > 180 || !Number.isFinite(position[1]) || Math.abs(position[1]) > 90 || !Number.isFinite(position[2] ?? 0)) throw new Error("Invalid geographic position");
    return Cesium5.Cartesian3.fromDegrees(position[0], position[1], position[2] ?? 0);
  }
  function geographicPosition(position) {
    const geo = Cesium5.Cartographic.fromCartesian(position);
    if (!geo || !Number.isFinite(geo.height)) throw new Error("Invalid snapped position");
    return [Cesium5.Math.toDegrees(geo.longitude), Cesium5.Math.toDegrees(geo.latitude), geo.height];
  }
  var blendModes = { opaque: Cesium5.BlendOption.OPAQUE, translucent: Cesium5.BlendOption.TRANSLUCENT };
  function updateVectorCollection(viewer, manager, params) {
    const source = manager.getCesiumRefs(params.layerId)?.primitive;
    if (!source || !(source instanceof Cesium5.GeoJsonPrimitive)) throw new Error("Batch edits require an owned GeoJSON primitive layer, not streamed server tiles");
    const collection = source[params.collection];
    if (!collection) throw new Error(`Layer has no ${params.collection} collection`);
    const offset = params.primitiveOffset ?? 0;
    const count = params.primitiveCount ?? collection.primitiveCount - offset;
    if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(count) || offset < 0 || count < 1 || offset + count > collection.primitiveCount) throw new Error("Invalid vector primitive range");
    if (params.blendOption !== void 0 && !(params.blendOption in blendModes)) throw new Error("Invalid vector blend mode");
    let positions;
    if (params.positions) {
      const constructors = { points: Cesium5.BufferPoint, polylines: Cesium5.BufferPolyline, polygons: Cesium5.BufferPolygon };
      const view = new constructors[params.collection]();
      let vertices = 0;
      for (let i = offset; i < offset + count; i++) vertices += collection.get(i, view).vertexCount ?? 1;
      if (params.positions.length !== vertices) throw new Error(`Vertex count must remain ${vertices}; topology cannot change in a batch position update`);
      const inverse = Cesium5.Matrix4.inverse(collection.modelMatrix, new Cesium5.Matrix4());
      positions = new Float64Array(params.positions.flatMap((position) => {
        const local = Cesium5.Matrix4.multiplyByPoint(inverse, worldPosition(position), new Cesium5.Cartesian3());
        return [local.x, local.y, local.z];
      }));
    }
    if (positions) collection.setPositions(positions, offset, count);
    if (params.blendOption !== void 0) collection.blendOption = blendModes[params.blendOption];
    viewer.scene.requestRender();
    return { layerId: params.layerId, collection: params.collection, updatedPrimitives: positions ? count : 0, primitiveOffset: offset, blendOption: params.blendOption ?? (collection.blendOption === Cesium5.BlendOption.OPAQUE ? "opaque" : "translucent") };
  }
  function setTilesetOptions(viewer, manager, params) {
    const tileset = manager.getCesiumRefs(params.layerId)?.tileset;
    if (!tileset) throw new Error("Managed 3D Tiles layer not found");
    for (const key of ["cacheBytes", "maximumCacheOverflowBytes", "maximumScreenSpaceError"]) {
      if (params[key] !== void 0 && (!Number.isFinite(params[key]) || params[key] < 0)) throw new Error(`Invalid ${key}`);
    }
    if (params.vectorBlendOption !== void 0 && !(params.vectorBlendOption in blendModes)) throw new Error("Invalid vector blend mode");
    for (const key of ["cacheBytes", "maximumCacheOverflowBytes", "maximumScreenSpaceError"]) if (params[key] !== void 0) tileset[key] = params[key];
    if (params.vectorBlendOption !== void 0) tileset.vectorBlendOption = blendModes[params.vectorBlendOption];
    if (params.pointCloudBackFaceCulling !== void 0) tileset.pointCloudShading.backFaceCulling = params.pointCloudBackFaceCulling;
    if (params.dynamicEnvironmentMapEnabled !== void 0) tileset.environmentMapManager.enabled = params.dynamicEnvironmentMapEnabled;
    viewer.scene.requestRender();
    return { layerId: params.layerId, cacheBytes: tileset.cacheBytes, maximumCacheOverflowBytes: tileset.maximumCacheOverflowBytes, maximumScreenSpaceError: tileset.maximumScreenSpaceError, vectorBlendOption: tileset.vectorBlendOption === Cesium5.BlendOption.OPAQUE ? "opaque" : "translucent" };
  }
  function snap(viewer, params) {
    const canvas = viewer.scene.canvas;
    if (params.x < 0 || params.y < 0 || params.x >= canvas.clientWidth || params.y >= canvas.clientHeight) throw new Error("Snap pixel is outside the canvas (CSS pixels)");
    return viewer.scene.snap(new Cesium5.Cartesian2(params.x, params.y), { width: params.width ?? 25 });
  }
  function snapToGeometry(viewer, params) {
    const hit = snap(viewer, params);
    if (!hit) return { snapped: false };
    return { snapped: true, isEdge: hit.isEdge, position: geographicPosition(hit.position), ...hit.surfacePosition ? { surfacePosition: geographicPosition(hit.surfacePosition) } : {} };
  }
  function measureSnappedDistance(viewer, params) {
    const hits = params.points.map(([x, y]) => snap(viewer, { x, y, width: params.width }));
    if (!hits[0] || !hits[1]) throw new Error("Both measurement points must snap to actual geometry; no approximate distance was produced");
    return { value: Cesium5.Cartesian3.distance(hits[0].position, hits[1].position), unit: "m", method: "3d-straight-line", positions: hits.map((hit) => geographicPosition(hit.position)), snapped: true };
  }
  function setClippingPolygons(viewer, manager, params) {
    const target = params.layerId ? manager.getCesiumRefs(params.layerId)?.tileset : viewer.scene.globe;
    if (!target) throw new Error("Clipping target not found");
    if (!params.clear && !params.polygons?.length) throw new Error("Provide clipping polygons or clear=true");
    if (!params.clear && !Cesium5.ClippingPolygonCollection.isSupported(viewer.scene)) throw new Error("Clipping polygons require WebGL 2");
    const polygons = params.clear ? void 0 : new Cesium5.ClippingPolygonCollection({ enabled: params.enabled ?? true, inverse: params.inverse ?? false, polygons: params.polygons.map((polygon) => new Cesium5.ClippingPolygon({ positions: polygon.positions.map(worldPosition), holes: polygon.holes?.map((ring) => ring.map(worldPosition)) })) });
    target.clippingPolygons = polygons;
    viewer.scene.requestRender();
    return { target: params.layerId ?? "globe", polygons: polygons?.length ?? 0, cleared: !!params.clear, inverse: polygons?.inverse ?? false };
  }

  // src/commands/layer.ts
  var LayerManager = class {
    constructor(viewer) {
      this._layers = [];
      this._cesiumRefs = /* @__PURE__ */ new Map();
      this._selectedTileFeature = null;
      this._viewer = viewer;
    }
    selectTileFeature(picked) {
      this._selectedTileFeature = readTileFeature(picked, [...this._cesiumRefs].flatMap(([id, refs]) => refs.tileset ? [[id, refs.tileset]] : []));
      if (!this._selectedTileFeature) {
        const pick = picked;
        for (const [layerId, refs] of this._cesiumRefs) {
          if (refs.primitive && pick && pick.parentPrimitive === refs.primitive && pick.properties) {
            const properties = /* @__PURE__ */ Object.create(null);
            for (const [key, value] of Object.entries(pick.properties).slice(0, 100)) {
              try {
                properties[key] = JSON.parse(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item));
              } catch {
              }
            }
            this._selectedTileFeature = { layerId, properties };
            break;
          }
        }
      }
      return this.getSelectedTileFeature();
    }
    pickTileFeature(position) {
      const picked = this._viewer.scene.pick(position);
      if (picked?.id instanceof Cesium6.Entity || picked?.getPropertyIds || picked?.parentPrimitive) return picked;
      const tilesets = [...this._cesiumRefs.values()].flatMap((refs) => refs.tileset ? [refs.tileset] : []);
      return pickDrapedVectorFeature(this._viewer.scene, position, tilesets, picked) ?? picked;
    }
    getSelectedTileFeature() {
      return this._selectedTileFeature ? structuredClone(this._selectedTileFeature) : null;
    }
    /** Reapply expressions after surface tiles are rebuilt for a resized viewport. */
    refreshVectorStyles() {
      for (const [layerId, refs] of this._cesiumRefs) {
        if (refs.tileset?.style && [Cesium6.HeightReference.CLAMP_TO_GROUND, Cesium6.HeightReference.CLAMP_TO_TERRAIN, Cesium6.HeightReference.CLAMP_TO_3D_TILE].includes(refs.tileset.heightReference ?? Cesium6.HeightReference.NONE)) {
          this.updateLayerStyle({ layerId, tileStyle: {} });
        }
      }
    }
    get layers() {
      return this._layers;
    }
    getCesiumRefs(layerId) {
      return this._cesiumRefs.get(layerId);
    }
    setCesiumRefs(layerId, refs) {
      this._cesiumRefs.set(layerId, refs);
    }
    /** Release Bridge-owned bookkeeping without removing application scene content. */
    dispose() {
      for (const refs of this._cesiumRefs.values()) {
        if (refs.circles && !this._viewer.isDestroyed?.()) {
          this._viewer.scene.primitives.remove(refs.circles);
          if (refs.primitive?.points) refs.primitive.points.show = true;
        }
        releaseSplatShader(refs);
        refs.bimRevision = (refs.bimRevision ?? 0) + 1;
        refs.bimFocusRevision = (refs.bimFocusRevision ?? 0) + 1;
        if (refs.bimSelectionStyle && refs.tileset?.style === refs.bimSelectionStyle) refs.tileset.style = refs.bimBaseStyle;
      }
      this._vectorRenderCleanup?.();
      this._vectorRenderCleanup = void 0;
      this._selectedTileFeature = null;
      this._layers.length = 0;
      this._cesiumRefs.clear();
    }
    // ==================== addGeoJsonLayer ====================
    async addGeoJsonLayer(params, signal) {
      checkOperation(signal);
      const { id, name, data, url, style, dataRefId } = params;
      if (!data && !url) throw new Error('Either "data" or "url" must be provided');
      const layerId = id ?? `layer_${Date.now()}`;
      const layerName = name ?? layerId;
      const color = style?.color ?? DEFAULT_LAYER_COLOR;
      const opacity = style?.opacity ?? 0.6;
      const pointSize = style?.pointSize ?? 10;
      const cesiumColor = parseColor(color).withAlpha(opacity);
      const ds = await awaitOperation(Cesium6.GeoJsonDataSource.load(url ?? data, {
        stroke: cesiumColor,
        fill: cesiumColor.withAlpha(opacity * 0.4),
        strokeWidth: 3,
        markerSize: 1,
        markerColor: cesiumColor,
        clampToGround: true
      }), signal, discardResource);
      checkOperation(signal, ds);
      this.removeLayer(layerId);
      ds.name = layerName;
      const circleImage = createCircleImage(pointSize * 2, "#FFFFFF", 1);
      const entities = ds.entities.values;
      const styleEntities = [...entities];
      const polygonOutlines = /* @__PURE__ */ new Map();
      const labelField = params.labelField;
      const ls = params.labelStyle;
      const labelFont = ls?.font ?? "12px sans-serif";
      const labelFillColor = ls?.fillColor ? parseColor(ls.fillColor) : Cesium6.Color.WHITE;
      const labelOutlineColor = ls?.outlineColor ? parseColor(ls.outlineColor) : Cesium6.Color.BLACK;
      const labelOutlineWidth = ls?.outlineWidth ?? 2;
      const labelOffset = ls?.pixelOffset ? new Cesium6.Cartesian2(ls.pixelOffset[0], ls.pixelOffset[1]) : new Cesium6.Cartesian2(0, -pointSize - 4);
      for (let i = 0; i < entities.length; i++) {
        const e = entities[i];
        if (e.billboard) {
          e.billboard.image = new Cesium6.ConstantProperty(circleImage);
          e.billboard.color = new Cesium6.ConstantProperty(cesiumColor);
          e.billboard.width = new Cesium6.ConstantProperty(pointSize * 2);
          e.billboard.height = new Cesium6.ConstantProperty(pointSize * 2);
          e.billboard.heightReference = new Cesium6.ConstantProperty(Cesium6.HeightReference.CLAMP_TO_GROUND);
          e.billboard.disableDepthTestDistance = new Cesium6.ConstantProperty(Number.POSITIVE_INFINITY);
        }
        if (labelField && e.properties && e.position) {
          const val = e.properties[labelField]?.getValue(Cesium6.JulianDate.now());
          if (val != null && val !== "") {
            e.label = new Cesium6.LabelGraphics({
              text: String(val),
              font: labelFont,
              fillColor: labelFillColor,
              outlineColor: labelOutlineColor,
              outlineWidth: labelOutlineWidth,
              style: Cesium6.LabelStyle.FILL_AND_OUTLINE,
              pixelOffset: labelOffset,
              scale: ls?.scale ?? 1,
              verticalOrigin: Cesium6.VerticalOrigin.BOTTOM,
              heightReference: Cesium6.HeightReference.CLAMP_TO_GROUND,
              disableDepthTestDistance: Number.POSITIVE_INFINITY
            });
          }
        }
      }
      const strokeWidth = style?.strokeWidth ?? 3;
      for (let i = 0; i < entities.length; i++) {
        const e = entities[i];
        if (e.polygon) {
          const hierarchy = e.polygon.hierarchy?.getValue(Cesium6.JulianDate.now());
          if (hierarchy?.positions) {
            const outlines = [];
            const positions = [...hierarchy.positions, hierarchy.positions[0]];
            const outline = ds.entities.add({
              polyline: {
                positions,
                width: strokeWidth,
                material: cesiumColor,
                clampToGround: true
              }
            });
            outlines.push(outline);
            if (hierarchy.holes) {
              for (const hole of hierarchy.holes) {
                if (hole.positions) {
                  const holeOutline = ds.entities.add({
                    polyline: {
                      positions: [...hole.positions, hole.positions[0]],
                      width: strokeWidth,
                      material: cesiumColor,
                      clampToGround: true
                    }
                  });
                  outlines.push(holeOutline);
                }
              }
            }
            if (outlines.length) polygonOutlines.set(e, outlines);
          }
        }
      }
      const choropleth = style?.choropleth;
      if (choropleth?.field && choropleth?.breaks && choropleth?.colors) {
        applyChoroplethStyle(styleEntities, choropleth.field, choropleth.breaks, choropleth.colors, opacity, polygonOutlines);
      }
      const category = style?.category;
      if (category?.field) {
        applyCategoryStyle(styleEntities, category.field, category.colors, opacity, polygonOutlines);
      }
      if (style?.randomColor) {
        applyRandomColorStyle(styleEntities, opacity, polygonOutlines);
      }
      if (style?.gradient) {
        applyGradientStyle(styleEntities, style.gradient, opacity, polygonOutlines);
      }
      this._viewer.dataSources.add(ds);
      const geomType = data ? detectGeometryType(data) : detectGeometryTypeFromDataSource(ds);
      const info = {
        id: layerId,
        name: layerName,
        type: geomType,
        visible: true,
        color,
        ...dataRefId !== void 0 ? { dataRefId } : {}
      };
      this._cesiumRefs.set(layerId, { dataSource: ds, styleEntities, polygonOutlines });
      this._layers.push(info);
      if (params.flyTo !== false) this._viewer.flyTo(ds, { duration: 1.5 });
      return info;
    }
    // ==================== addGeoJsonPrimitive ====================
    async addGeoJsonPrimitive(params, signal) {
      checkOperation(signal);
      const { id, name, data, url, allowPicking, show } = params;
      if (!data && !url) throw new Error('Either "data" or "url" must be provided');
      const layerId = id ?? `geojson_prim_${Date.now()}`;
      const layerName = name ?? layerId;
      const opts = {};
      if (allowPicking !== void 0) opts.allowPicking = allowPicking;
      if (show !== void 0) opts.show = show;
      if (params.blendOption) opts.blendOption = params.blendOption === "opaque" ? Cesium6.BlendOption.OPAQUE : Cesium6.BlendOption.TRANSLUCENT;
      const GeoJsonPrimitive3 = Cesium6.GeoJsonPrimitive;
      if (!GeoJsonPrimitive3) {
        throw new Error("GeoJsonPrimitive is not available in this CesiumJS version");
      }
      let primitive;
      let geoJsonProvider;
      if (params.featureLayerName !== void 0) {
        if (!params.featureLayerName.trim()) throw new Error("Expected a non-empty feature layer name");
        if (typeof GeoJsonPrimitive3.fromProvider !== "function") throw new Error("GeoJSON feature layer rendering requires CesiumJS 1.148.1");
        const options = { name: params.featureLayerName };
        geoJsonProvider = url ? await awaitOperation(Cesium6.GeoJsonFeatureLayerProvider.fromUrl(url, options), signal) : Cesium6.GeoJsonFeatureLayerProvider.fromGeoJson(data, options);
        primitive = GeoJsonPrimitive3.fromProvider(geoJsonProvider, opts);
      } else if (url) {
        primitive = await awaitOperation(GeoJsonPrimitive3.fromUrl(url, opts), signal, discardResource);
      } else {
        primitive = GeoJsonPrimitive3.fromGeoJson(data, opts);
      }
      checkOperation(signal, primitive);
      if (params.pickMetadata) {
        for (const [name2, Primitive] of [["points", Cesium6.BufferPoint], ["polylines", Cesium6.BufferPolyline], ["polygons", Cesium6.BufferPolygon]]) {
          const collection = primitive[name2];
          if (!collection) continue;
          for (let i = 0; i < collection.primitiveCount; i++) {
            const feature = collection.get(i, new Primitive());
            const original = feature.pickObject;
            feature.pickObject = { ...original, parentPrimitive: primitive, properties: { ...original?.properties, ...params.pickMetadata } };
          }
        }
      }
      this.removeLayer(layerId);
      this._viewer.scene.primitives.add(primitive);
      const featureCount = primitive.featureCount ?? 0;
      const info = {
        id: layerId,
        name: layerName,
        type: "geojson-primitive",
        visible: show !== false,
        color: "#10B981"
      };
      this._cesiumRefs.set(layerId, { primitive, geoJsonProvider });
      this._layers.push(info);
      if (params.flyTo !== false) this._viewer.flyTo(primitive, { duration: 1.5 }).catch(() => {
      });
      return { ...info, featureCount };
    }
    // ==================== addHeatmap ====================
    async addHeatmap(params, signal) {
      checkOperation(signal);
      const {
        id,
        name,
        data,
        radius = 30,
        gradient,
        blur = 0.85,
        maxOpacity = 0.8,
        minOpacity = 0,
        resolution = 512
      } = params;
      const layerId = id ?? `heatmap_${Date.now()}`;
      const layerName = name ?? layerId;
      const features = data?.features ?? [];
      const points = [];
      for (const f of features) {
        const geom = f?.geometry;
        if (geom?.type === "Point") {
          const [lon, lat] = geom.coordinates;
          const w = f.properties?.weight ?? f.properties?.value ?? f.properties?.density ?? 1;
          points.push({ lon, lat, weight: typeof w === "number" ? w : 1 });
        }
      }
      if (!points.length) {
        return this.addGeoJsonLayer({ id: layerId, name: layerName, data, style: { color: "#FF4500", opacity: 0.8 } }, signal);
      }
      const lons = points.map((p) => p.lon);
      const lats = points.map((p) => p.lat);
      const lonRange = Math.max(...lons) - Math.min(...lons);
      const latRange = Math.max(...lats) - Math.min(...lats);
      const padLon = lonRange * 0.05 || 0.01;
      const padLat = latRange * 0.05 || 0.01;
      const west = Math.min(...lons) - padLon;
      const south = Math.min(...lats) - padLat;
      const east = Math.max(...lons) + padLon;
      const north = Math.max(...lats) + padLat;
      const canvas = generateHeatmapCanvas(points, radius, { west, south, east, north }, {
        gradient,
        blur,
        maxOpacity,
        minOpacity,
        resolution
      });
      if (!canvas) {
        return this.addGeoJsonLayer({ id: layerId, name: layerName, data, style: { color: "#FF4500", opacity: 0.8 } });
      }
      const entity = this._viewer.entities.add({
        rectangle: {
          coordinates: Cesium6.Rectangle.fromDegrees(west, south, east, north),
          material: new Cesium6.ImageMaterialProperty({
            image: new Cesium6.ConstantProperty(canvas),
            transparent: true
          }),
          classificationType: Cesium6.ClassificationType.BOTH
        }
      });
      const info = {
        id: layerId,
        name: layerName,
        type: "\u70ED\u529B\u56FE",
        visible: true,
        color: "#FF4500"
      };
      this._cesiumRefs.set(layerId, { entity });
      this._layers.push(info);
      this._viewer.camera.flyTo({
        destination: Cesium6.Rectangle.fromDegrees(west, south, east, north),
        duration: 1.5
      });
      return info;
    }
    // ==================== 基础图层操作 ====================
    removeLayer(id) {
      if (this._selectedTileFeature?.layerId === id) this._selectedTileFeature = null;
      const idx = this._layers.findIndex((l) => l.id === id);
      if (idx === -1) return;
      const refs = this._cesiumRefs.get(id);
      if (refs) {
        if (refs.dataSource) this._viewer.dataSources.remove(refs.dataSource, true);
        if (refs.entity) this._viewer.entities.remove(refs.entity);
        if (refs.labelEntities) {
          for (const e of refs.labelEntities) this._viewer.entities.remove(e);
        }
        releaseSplatShader(refs);
        if (refs.circles) this._viewer.scene.primitives.remove(refs.circles);
        if (refs.voxel) this._viewer.scene.primitives.remove(refs.voxel);
        if (refs.provider) this._viewer.scene.primitives.remove(refs.provider);
        else if (refs.tileset) this._viewer.scene.primitives.remove(refs.tileset);
        if (refs.primitive) this._viewer.scene.primitives.remove(refs.primitive);
        if (refs.imageryLayer) this._viewer.imageryLayers.remove(refs.imageryLayer);
        if (refs.movingEntity) this._viewer.entities.remove(refs.movingEntity);
        if (refs.trailEntity) this._viewer.entities.remove(refs.trailEntity);
        this._cesiumRefs.delete(id);
      }
      this._layers.splice(idx, 1);
    }
    /** 根据 Cesium Entity 引用反查并移除对应图层记录（不再删除 entity 本身） */
    untrackByEntity(entity) {
      for (const [layerId, refs] of this._cesiumRefs) {
        if (refs.entity === entity) {
          const idx = this._layers.findIndex((l) => l.id === layerId);
          if (idx !== -1) this._layers.splice(idx, 1);
          this._cesiumRefs.delete(layerId);
          return layerId;
        }
      }
      return void 0;
    }
    setLayerVisibility(id, visible) {
      const layer = this._layers.find((l) => l.id === id);
      if (!layer) return;
      layer.visible = visible;
      const refs = this._cesiumRefs.get(id);
      if (!refs) return;
      if (refs.dataSource) refs.dataSource.show = visible;
      if (refs.entity) refs.entity.show = visible;
      if (refs.labelEntities) {
        for (const e of refs.labelEntities) e.show = visible;
      }
      if (refs.tileset) refs.tileset.show = visible;
      if (refs.voxel) refs.voxel.show = visible;
      if (refs.provider) refs.provider.show = visible;
      if (!visible && this._selectedTileFeature?.layerId === id) this._selectedTileFeature = null;
      if (refs.primitive) refs.primitive.show = visible;
      if (refs.circles) refs.circles.show = visible && (refs.geoJsonProvider?.featureLayers.get(0).show ?? true);
      if (refs.imageryLayer) refs.imageryLayer.show = visible;
      if (refs.movingEntity) refs.movingEntity.show = visible;
      if (refs.trailEntity) refs.trailEntity.show = visible;
    }
    toggleLayer(id) {
      const layer = this._layers.find((l) => l.id === id);
      if (layer) {
        this.setLayerVisibility(id, !layer.visible);
      }
    }
    zoomToLayer(id) {
      const refs = this._cesiumRefs.get(id);
      if (!refs) return;
      if (refs.dataSource) {
        this._viewer.flyTo(refs.dataSource);
        return;
      }
      if (refs.labelEntities?.length) {
        this._viewer.flyTo(refs.labelEntities);
        return;
      }
      if (refs.entity) {
        this._viewer.flyTo(refs.entity);
        return;
      }
      if (refs.tileset) {
        this._viewer.flyTo(refs.tileset);
        return;
      }
      if (refs.voxel) {
        this._viewer.camera.flyToBoundingSphere(refs.voxel.boundingSphere);
        return;
      }
      if (refs.primitive) {
        this._viewer.flyTo(refs.primitive);
        return;
      }
      if (refs.movingEntity) {
        this._viewer.flyTo(refs.movingEntity);
        return;
      }
    }
    updateLayerStyle(params) {
      const layer = this._layers.find((l) => l.id === params.layerId);
      if (!layer) return false;
      const refs = this._cesiumRefs.get(params.layerId);
      const ls = params.labelStyle;
      if (ls && refs?.labelEntities) {
        const entities = refs.labelEntities;
        for (const entity of entities) {
          if (!entity.label) continue;
          if (ls.font || ls.fontSize) {
            const fontSize = ls.fontSize ?? 14;
            entity.label.font = new Cesium6.ConstantProperty(ls.font ?? `${fontSize}px sans-serif`);
          }
          if (ls.fillColor) {
            entity.label.fillColor = new Cesium6.ConstantProperty(
              parseColor(ls.fillColor)
            );
          }
          if (ls.outlineColor) {
            entity.label.outlineColor = new Cesium6.ConstantProperty(
              parseColor(ls.outlineColor)
            );
          }
          if (ls.outlineWidth !== void 0) {
            entity.label.outlineWidth = new Cesium6.ConstantProperty(ls.outlineWidth);
          }
          if (ls.scale !== void 0) {
            entity.label.scale = new Cesium6.ConstantProperty(ls.scale);
          }
          if (ls.showBackground !== void 0) {
            entity.label.showBackground = new Cesium6.ConstantProperty(ls.showBackground);
          }
          if (ls.backgroundColor) {
            entity.label.backgroundColor = new Cesium6.ConstantProperty(
              parseColor(ls.backgroundColor)
            );
          }
          if (ls.pixelOffset) {
            entity.label.pixelOffset = new Cesium6.ConstantProperty(
              new Cesium6.Cartesian2(ls.pixelOffset[0], ls.pixelOffset[1])
            );
          }
        }
        if (ls.fillColor) layer.color = ls.fillColor;
        return true;
      }
      const gs = params.layerStyle;
      if (gs && refs?.dataSource) {
        const ds = refs.dataSource;
        if (!isValidLayerStyleForUpdate(gs)) return false;
        if (hasThematicStyle(gs) && !refs.styleEntities) return false;
        applyBasicLayerStyle(ds.entities.values, gs, layer.color, refs.polygonOutlines);
        applyThematicLayerStyle(gs, refs.styleEntities ?? ds.entities.values, refs.polygonOutlines);
        if (gs.color) layer.color = gs.color;
        return true;
      }
      const imageryStyle = params.imageryStyle;
      if (imageryStyle && refs?.imageryLayer) {
        if (!isValidImageryLayerStyle(imageryStyle)) return false;
        applyImageryLayerStyle(refs.imageryLayer, imageryStyle);
        this._viewer.scene.requestRender?.();
        return true;
      }
      if (params.circleStyle) {
        if (!refs?.primitive?.points) throw new Error("circleStyle requires a GeoJSON primitive with point features");
        const source = refs.primitive;
        const next = params.circleStyle.reset ? void 0 : createCircles(source, params.circleStyle);
        if (next) {
          next.show = layer.visible && (refs.geoJsonProvider?.featureLayers.get(0).show ?? true);
          this._viewer.scene.primitives.add(next);
        }
        if (refs.circles) this._viewer.scene.primitives.remove(refs.circles);
        refs.circles = next;
        source.points.show = !next;
        if (this._selectedTileFeature?.layerId === params.layerId) this._selectedTileFeature = null;
        this._viewer.scene.requestRender();
        return true;
      }
      const primitiveStyle = params.primitiveStyle;
      if (primitiveStyle && refs?.primitive) {
        if (!isValidPrimitiveLayerStyle(primitiveStyle)) return false;
        applyGeoJsonPrimitiveStyle(refs.primitive, primitiveStyle);
        this._viewer.scene.requestRender?.();
        if (primitiveStyle.color) layer.color = primitiveStyle.color;
        return true;
      }
      const ts = params.tileStyle;
      if (ts && refs?.tileset) {
        refs.bimRevision = (refs.bimRevision ?? 0) + 1;
        const styleObj = { ...refs.bimSelectionStyle === refs.tileset.style ? refs.bimBaseStyle?.style : refs.tileset.style?.style };
        for (const key of ["color", "show", "pointSize", "lineWidth", "pointOutlineColor", "pointOutlineWidth"]) {
          if (ts[key] !== void 0) styleObj[key] = ts[key];
        }
        if (ts.meta) Object.assign(styleObj, { meta: ts.meta });
        refs.tileset.style = new Cesium6.Cesium3DTileStyle(styleObj);
        refs.bimBaseStyle = void 0;
        refs.bimSelectionStyle = void 0;
        this._vectorRenderCleanup?.();
        let followupFrames = 2;
        this._vectorRenderCleanup = this._viewer.scene.postRender?.addEventListener(() => {
          if (followupFrames-- > 0) this._viewer.scene.requestRender();
          else {
            this._vectorRenderCleanup?.();
            this._vectorRenderCleanup = void 0;
          }
        });
        this._viewer.scene.requestRender();
        return true;
      }
      return false;
    }
    listLayers() {
      return this._layers.map(({ id, name, type, visible, color, dataRefId }) => ({
        id,
        name,
        type,
        visible,
        color,
        ...dataRefId !== void 0 ? { dataRefId } : {}
      }));
    }
    getLayerSchema(params) {
      const layer = this._layers.find((l) => l.id === params.layerId);
      if (!layer) throw new Error(`Layer not found: ${params.layerId}`);
      const refs = this._cesiumRefs.get(params.layerId);
      if (refs?.voxel) {
        const { names, types, dimensions, shape } = refs.voxel.provider;
        return {
          layerId: layer.id,
          layerName: layer.name,
          entityCount: 0,
          fields: names.map((name, index) => ({ name, type: types[index] })),
          metadata: { extras: { shape, dimensions: [dimensions.x, dimensions.y, dimensions.z] } }
        };
      }
      if (refs?.tileset) {
        return this._getTilesetSchema(params.layerId, layer.name, refs.tileset);
      }
      const ds = refs?.dataSource;
      if (!ds) throw new Error(`Layer '${params.layerId}' has no DataSource or Tileset`);
      const entities = ds.entities.values;
      const fieldMap = /* @__PURE__ */ new Map();
      for (const e of entities) {
        if (!e.properties) continue;
        for (const name of e.properties.propertyNames) {
          if (fieldMap.has(name)) continue;
          const val = e.properties[name]?.getValue?.(Cesium6.JulianDate.now());
          fieldMap.set(name, {
            name,
            type: val === null || val === void 0 ? "unknown" : Array.isArray(val) ? "array" : typeof val,
            sample: val
          });
        }
        if (fieldMap.size > 0) break;
      }
      return {
        layerId: params.layerId,
        layerName: layer.name,
        entityCount: entities.length,
        fields: Array.from(fieldMap.values())
      };
    }
    _getTilesetSchema(layerId, layerName, tileset) {
      const fieldMap = /* @__PURE__ */ new Map();
      const props = tileset.properties;
      if (props && typeof props === "object") {
        for (const key of Object.keys(props)) {
          const meta = props[key];
          fieldMap.set(key, {
            name: key,
            type: meta?.type ?? (meta?.minimum !== void 0 ? "number" : "unknown"),
            sample: meta?.minimum ?? meta?.maximum ?? void 0
          });
        }
      }
      const pending = tileset.root ? [tileset.root] : [];
      let inspected = 0;
      while (pending.length && inspected++ < 1e3) {
        const tile = pending.pop();
        pending.push(...tile.children ?? []);
        if (!tile.content || !tile.content.featuresLength) continue;
        const feature = loadedVectorPrimitives(tile.content).next().value?.feature ?? tile.content.getFeature(0);
        if (feature && typeof feature.getPropertyIds === "function") {
          const ids = feature.getPropertyIds();
          for (const id of ids) {
            if (fieldMap.has(id)) continue;
            const val = feature.getProperty(id);
            fieldMap.set(id, {
              name: id,
              type: val === null || val === void 0 ? "unknown" : Array.isArray(val) ? "array" : typeof val,
              sample: val
            });
          }
        }
        if (fieldMap.size) break;
      }
      const metadata = {};
      if (tileset.style) metadata.tileStyle = structuredClone(tileset.style.style);
      const asset = tileset.asset;
      if (asset && typeof asset === "object") {
        if (asset.version) metadata.assetVersion = String(asset.version);
        if (asset.tilesetVersion) metadata.tilesetVersion = String(asset.tilesetVersion);
      }
      const resource = tileset.resource ?? tileset._resource;
      if (resource?.ionAssetId) metadata.ionAssetId = resource.ionAssetId;
      if (tileset.maximumScreenSpaceError != null) metadata.geometricError = tileset.maximumScreenSpaceError;
      if (tileset.boundingSphere) {
        try {
          const center = Cesium6.Cartographic.fromCartesian(tileset.boundingSphere.center);
          metadata.boundingSphere = {
            longitude: Cesium6.Math.toDegrees(center.longitude),
            latitude: Cesium6.Math.toDegrees(center.latitude),
            height: center.height,
            radius: tileset.boundingSphere.radius
          };
        } catch {
        }
      }
      const extras = tileset.extras;
      if (extras && typeof extras === "object" && Object.keys(extras).length > 0) {
        metadata.extras = extras;
      }
      return {
        layerId,
        layerName,
        entityCount: -1,
        // 3D Tiles 不提供精确实体数
        fields: Array.from(fieldMap.values()),
        metadata: Object.keys(metadata).length > 0 ? metadata : void 0
      };
    }
    clearAll() {
      this._selectedTileFeature = null;
      const removedLayers = this._layers.length;
      const ids = this._layers.map((l) => l.id);
      for (const id of ids) {
        this.removeLayer(id);
      }
      const removedEntities = this._viewer.entities.values.length;
      this._viewer.entities.removeAll();
      this._viewer.dataSources.removeAll(true);
      return { removedLayers, removedEntities };
    }
    /** 更新图层列表引用（供外部响应式框架使用） */
    setLayersRef(layers) {
      this._layers = layers;
    }
    // ==================== 3D Scene ====================
    async load3dTiles(params, signal) {
      checkOperation(signal);
      const { id, name, url, ionAssetId, maximumScreenSpaceError = 16, heightOffset = 0 } = params;
      const layerId = id ?? `3dtiles_${Date.now()}`;
      const layerName = name ?? "3D Tiles";
      if (!url && !ionAssetId) throw new Error('Either "url" or "ionAssetId" must be provided');
      if (params.voxel) {
        if (!url || ionAssetId || params.vectorGeoJson || params.tileStyle || params.clampToGround || params.clampTarget || heightOffset) {
          throw new Error("Voxel layers require a tileset URL without ionAssetId, vector options or height offset");
        }
        const provider = await awaitOperation(Cesium6.Cesium3DTilesVoxelProvider.fromUrl(url), signal);
        checkOperation(signal);
        const voxel = new Cesium6.VoxelPrimitive({ provider });
        voxel.nearestSampling = true;
        this.removeLayer(layerId);
        this._viewer.scene.primitives.add(voxel);
        const info2 = { id: layerId, name: name ?? "Voxel", type: "voxel", visible: true, color: "#8B5CF6" };
        this._cesiumRefs.set(layerId, { voxel });
        this._layers.push(info2);
        if (params.flyTo !== false) this._viewer.camera.flyToBoundingSphere(voxel.boundingSphere, { duration: 1.5 });
        this._viewer.scene.requestRender();
        return info2;
      }
      const options = { maximumScreenSpaceError, vectorGeoJson: params.vectorGeoJson, ...this.vectorDrapeOptions(params) };
      const tileset = await awaitOperation(ionAssetId ? Cesium6.Cesium3DTileset.fromIonAssetId(ionAssetId, options) : Cesium6.Cesium3DTileset.fromUrl(url, options), signal, discardResource);
      checkOperation(signal, tileset);
      try {
        if (params.tileStyle) tileset.style = new Cesium6.Cesium3DTileStyle(params.tileStyle);
        if (heightOffset !== 0) {
          const cartographic = Cesium6.Cartographic.fromCartesian(tileset.boundingSphere.center);
          const surface = Cesium6.Cartesian3.fromRadians(
            cartographic.longitude,
            cartographic.latitude,
            0
          );
          const offset = Cesium6.Cartesian3.fromRadians(
            cartographic.longitude,
            cartographic.latitude,
            heightOffset
          );
          const translation = Cesium6.Cartesian3.subtract(offset, surface, new Cesium6.Cartesian3());
          tileset.modelMatrix = Cesium6.Matrix4.fromTranslation(translation);
        }
        this.removeLayer(layerId);
        this._viewer.scene.primitives.add(tileset);
      } catch (error) {
        tileset.destroy();
        throw error;
      }
      if (params.flyTo !== false) this._viewer.flyTo(tileset, { duration: 1.5 });
      const info = {
        id: layerId,
        name: layerName,
        type: "3D Tiles",
        visible: true,
        color: "#8B5CF6"
      };
      this._cesiumRefs.set(layerId, { tileset, ionAssetId });
      this._layers.push(info);
      return info;
    }
    // ==================== Vector tiles ====================
    vectorDrapeOptions(params) {
      const target = params.clampTarget ?? (params.clampToGround ? "terrain" : "none");
      const references = {
        none: Cesium6.HeightReference.NONE,
        terrain: Cesium6.HeightReference.CLAMP_TO_TERRAIN,
        "3d-tiles": Cesium6.HeightReference.CLAMP_TO_3D_TILE,
        ground: Cesium6.HeightReference.CLAMP_TO_GROUND
      };
      if (!(target in references)) throw new Error("Unknown vector draping target");
      return { scene: this._viewer.scene, heightReference: references[target] };
    }
    async loadVectorTiles(params, signal) {
      checkOperation(signal);
      if (params.voxel) throw new Error("Use load3dTiles for voxel layers");
      if (params.source === "tileset") return this.load3dTiles(params, signal);
      if (params.source !== "mvt") throw new Error("Unknown vector tile source");
      if (params.ionAssetId) throw new Error("MVT requires an XYZ URL, not an ion asset ID");
      if (params.heightOffset) throw new Error("MVT heightOffset is not supported in this Cesium build");
      if (!params.url || !["{z}", "{x}", "{y}"].every((key) => params.url.includes(key))) throw new Error("MVT URL must include {z}, {x}, and {y}");
      if (!decodeURIComponent(new URL(params.url).pathname).includes("/{z}/{x}/{y}")) throw new Error("MVT URL must use /{z}/{x}/{y} path order in this Cesium build");
      const { minZoom = 0, maxZoom = 6, extent } = params;
      if (![minZoom, maxZoom].every((value) => Number.isInteger(value) && value >= 0 && value <= 22)) throw new Error("MVT zoom levels must be integers from 0 to 22");
      if (minZoom > maxZoom) throw new Error("MVT minZoom must not exceed maxZoom");
      if (params.vectorGeoJson) throw new Error("vectorGeoJson only applies to tilesets");
      if (extent && (extent.length !== 4 || extent[0] >= extent[2] || extent[1] >= extent[3])) throw new Error("Invalid MVT extent");
      const bounds = extent ?? [-180, -85, 180, 85];
      if (bounds.some((value) => !Number.isFinite(value)) || bounds[0] < -180 || bounds[2] > 180 || bounds[1] < -85.051129 || bounds[3] > 85.051129) throw new Error("MVT extent must be inside Web Mercator bounds");
      if (minZoom > 8) {
        if (!extent) throw new Error("High MVT minZoom requires an extent");
        const scheme = new Cesium6.WebMercatorTilingScheme();
        const nw = scheme.positionToTileXY(Cesium6.Cartographic.fromDegrees(extent[0], extent[3]), minZoom);
        const se = scheme.positionToTileXY(Cesium6.Cartographic.fromDegrees(extent[2], extent[1]), minZoom);
        if (!nw || !se || (se.x - nw.x + 1) * (se.y - nw.y + 1) > 5e4) throw new Error("MVT coverage is too large at minZoom");
      }
      const C = Cesium6;
      if (!C.MVTDataProvider) throw new Error("This Cesium version does not support MVTDataProvider");
      const provider = await awaitOperation(C.MVTDataProvider.fromUrl(params.url, { minZoom, maxZoom, ...extent ? { extent: Cesium6.Rectangle.fromDegrees(...extent) } : {}, featureIdProperty: params.featureIdProperty, ...this.vectorDrapeOptions(params) }), signal, discardResource);
      checkOperation(signal, provider);
      const id = params.id ?? `vector_${Date.now()}`;
      const tileset = provider.tileset;
      try {
        tileset.maximumScreenSpaceError = params.maximumScreenSpaceError ?? 16;
        if (params.tileStyle) tileset.style = new Cesium6.Cesium3DTileStyle(params.tileStyle);
        this.removeLayer(id);
        this._viewer.scene.primitives.add(provider);
      } catch (error) {
        provider.destroy();
        throw error;
      }
      this._cesiumRefs.set(id, { provider, tileset });
      const info = { id, name: params.name ?? id, type: "mvt", visible: true, color: "#38BDF8" };
      this._layers.push(info);
      if (params.flyTo !== false) this._viewer.flyTo(tileset, { duration: 1.5 });
      return info;
    }
    featureLayers(layerId) {
      const refs = this._cesiumRefs.get(layerId);
      const layers = refs?.provider?.featureLayers ?? refs?.geoJsonProvider?.featureLayers ?? refs?.tileset?.featureLayers;
      if (!layers) throw new Error("Expected managed MVT, 3D Tiles or GeoJSON with featureLayerName");
      return layers;
    }
    listFeatureLayers(layerId) {
      const layers = this.featureLayers(layerId);
      const items = Array.from({ length: layers.length }, (_, index) => {
        const layer = layers.get(index);
        return { index, name: layer.name ?? null, visible: layer.show };
      });
      return { layerId, items, scope: "Discovered layers. MVT may add layers as tiles stream." };
    }
    setFeatureLayerVisibility(params) {
      const { layerId, name, visible } = params;
      const layers = this.featureLayers(layerId);
      if (typeof visible !== "boolean" || params.index === void 0 === (name === void 0)) throw new Error("Specify visible and exactly one name or index");
      let index = params.index;
      if (name !== void 0) {
        const matches = this.listFeatureLayers(layerId).items.filter((item) => item.name === name);
        if (matches.length !== 1) throw new Error("No unique layer with that name. List feature layers and use an index");
        index = matches[0].index;
      }
      if (index === void 0 || !Number.isSafeInteger(index) || index < 0 || index >= layers.length) throw new Error("Feature layer index out of range");
      const layer = layers.get(index);
      layer.show = visible;
      const refs = this._cesiumRefs.get(layerId);
      if (refs?.circles) refs.circles.show = visible && refs.primitive.show;
      if (!visible && this._selectedTileFeature?.layerId === layerId) this._selectedTileFeature = null;
      this._viewer.scene.requestRender();
      return { layerId, index, name: layer.name ?? null, visible };
    }
    setGaussianSplatShader(params) {
      const refs = this._cesiumRefs.get(params.layerId);
      if (!refs?.tileset || !refs.splat) throw new Error("Use load3dGaussianSplat first");
      const shader = createSplatShader(refs.tileset, params);
      releaseSplatShader(refs);
      if (shader) {
        refs.originalShader = refs.tileset.customShader;
        refs.shader = shader;
        refs.tileset.customShader = shader;
      }
      this._viewer.scene.requestRender();
      return { layerId: params.layerId, mode: params.mode };
    }
    // ==================== addGaussianSplat ====================
    async addGaussianSplat(params, signal) {
      checkOperation(signal);
      const { id, name, url, maximumScreenSpaceError = 16, show = true } = params;
      const layerId = id ?? `gaussian_splat_${Date.now()}`;
      const layerName = name ?? "3D Gaussian Splat";
      if (!!url === !!params.ionAssetId) throw new Error("Supply exactly one Gaussian splat URL or ionAssetId");
      const options = {
        maximumScreenSpaceError,
        ...params.position ? { modelMatrix: Cesium6.Transforms.eastNorthUpToFixedFrame(worldPosition(params.position)) } : {}
      };
      const tileset = await awaitOperation(params.ionAssetId ? Cesium6.Cesium3DTileset.fromIonAssetId(params.ionAssetId, options) : Cesium6.Cesium3DTileset.fromUrl(url, options), signal, discardResource);
      checkOperation(signal, tileset);
      this.removeLayer(layerId);
      tileset.show = show;
      this._viewer.scene.primitives.add(tileset);
      if (params.flyTo !== false) this._viewer.flyTo(tileset, { duration: 1.5 });
      const info = {
        id: layerId,
        name: layerName,
        type: "3d-gaussian-splat",
        visible: show,
        color: "#10B981"
      };
      this._cesiumRefs.set(layerId, { tileset, splat: true });
      this._layers.push(info);
      return info;
    }
    async loadTerrain(params, signal) {
      checkOperation(signal);
      const { provider, url, cesiumIonAssetId } = params;
      let terrain;
      if (provider === "flat") {
        terrain = new Cesium6.EllipsoidTerrainProvider();
      } else if (provider === "arcgis") {
        terrain = await awaitOperation(Cesium6.ArcGISTiledElevationTerrainProvider.fromUrl(
          "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer"
        ), signal, discardResource);
      } else if (provider === "cesiumion" && cesiumIonAssetId) {
        terrain = await awaitOperation(Cesium6.CesiumTerrainProvider.fromIonAssetId(cesiumIonAssetId), signal, discardResource);
      } else if (url) {
        terrain = await awaitOperation(Cesium6.CesiumTerrainProvider.fromUrl(url), signal, discardResource);
      }
      checkOperation(signal, terrain);
      if (terrain) this._viewer.scene.terrainProvider = terrain;
    }
    async loadImageryService(params, signal) {
      checkOperation(signal);
      const { id, name, url, ionAssetId, serviceType, layerName, opacity = 1 } = params;
      const layerId = id ?? `imagery_${Date.now()}`;
      if (!url && !ionAssetId) throw new Error('Either "url" or "ionAssetId" must be provided');
      let imageryLayer;
      if (ionAssetId) {
        const provider = await awaitOperation(Cesium6.IonImageryProvider.fromAssetId(ionAssetId), signal, discardResource);
        checkOperation(signal, provider);
        imageryLayer = this._viewer.imageryLayers.addImageryProvider(provider);
      } else {
        let provider;
        switch (serviceType) {
          case "wms":
            provider = new Cesium6.WebMapServiceImageryProvider({
              url,
              layers: layerName ?? ""
            });
            break;
          case "wmts":
            provider = new Cesium6.WebMapTileServiceImageryProvider({
              url,
              layer: layerName ?? "",
              style: "default",
              tileMatrixSetID: "default028mm"
            });
            break;
          case "arcgis_mapserver":
            provider = new Cesium6.ArcGisMapServerImageryProvider({ url });
            break;
          case "xyz":
          default:
            provider = new Cesium6.UrlTemplateImageryProvider({
              url,
              maximumLevel: 18
            });
            break;
        }
        imageryLayer = this._viewer.imageryLayers.addImageryProvider(provider);
      }
      imageryLayer.alpha = opacity;
      const layerName_ = name ?? (ionAssetId ? `Ion \u5F71\u50CF (${ionAssetId})` : `\u5F71\u50CF (${serviceType})`);
      const info = {
        id: layerId,
        name: layerName_,
        type: "\u5F71\u50CF",
        visible: true,
        color: "#06B6D4"
      };
      this._cesiumRefs.set(layerId, { imageryLayer });
      this._layers.push(info);
      return info;
    }
    // ==================== CZML DataSource ====================
    async loadCzml(params, signal) {
      checkOperation(signal);
      const { id, name, data, url, sourceUri, clampToGround } = params;
      if (!data && !url) throw new Error('Either "data" or "url" must be provided');
      const layerId = id ?? `czml_${Date.now()}`;
      const loadOptions = {};
      if (sourceUri) loadOptions.sourceUri = sourceUri;
      const ds = await awaitOperation(Cesium6.CzmlDataSource.load(url ?? data, loadOptions), signal, discardResource);
      checkOperation(signal, ds);
      this.removeLayer(layerId);
      const displayName = name || ds.name || (url ? `CZML (${url.split("/").pop()})` : "CZML Data");
      if (clampToGround) {
        for (const entity of ds.entities.values) {
          if (entity.billboard) {
            entity.billboard.heightReference = new Cesium6.ConstantProperty(Cesium6.HeightReference.CLAMP_TO_GROUND);
          }
          if (entity.point) {
            entity.point.heightReference = new Cesium6.ConstantProperty(Cesium6.HeightReference.CLAMP_TO_GROUND);
          }
          if (entity.label) {
            entity.label.heightReference = new Cesium6.ConstantProperty(Cesium6.HeightReference.CLAMP_TO_GROUND);
          }
          if (entity.model) {
            entity.model.heightReference = new Cesium6.ConstantProperty(Cesium6.HeightReference.CLAMP_TO_GROUND);
          }
        }
      }
      this._viewer.dataSources.add(ds);
      if (params.flyTo !== false) {
        this._viewer.flyTo(ds, { duration: 1.5 });
      }
      const info = {
        id: layerId,
        name: displayName,
        type: "CZML",
        visible: true,
        color: "#8B5CF6"
      };
      this._cesiumRefs.set(layerId, { dataSource: ds });
      this._layers.push(info);
      return info;
    }
    // ==================== KML/KMZ DataSource ====================
    async loadKml(params, signal) {
      checkOperation(signal);
      const { id, name, url, data, sourceUri, clampToGround } = params;
      if (!url && !data) throw new Error('Either "url" or "data" must be provided');
      const layerId = id ?? `kml_${Date.now()}`;
      const loadOptions = {
        camera: this._viewer.scene.camera,
        canvas: this._viewer.scene.canvas
      };
      if (sourceUri) loadOptions.sourceUri = sourceUri;
      if (clampToGround) loadOptions.clampToGround = true;
      const source = url ?? new Blob([data], { type: "application/xml" });
      const ds = await awaitOperation(Cesium6.KmlDataSource.load(source, loadOptions), signal, discardResource);
      checkOperation(signal, ds);
      this.removeLayer(layerId);
      const displayName = name || ds.name || (url ? `KML (${url.split("/").pop()})` : "KML Data");
      this._viewer.dataSources.add(ds);
      if (params.flyTo !== false) {
        this._viewer.flyTo(ds, { duration: 1.5 });
      }
      const info = {
        id: layerId,
        name: displayName,
        type: "KML",
        visible: true,
        color: "#F59E0B"
      };
      this._cesiumRefs.set(layerId, { dataSource: ds });
      this._layers.push(info);
      return info;
    }
    // ==================== Basemap ====================
    setBasemap(params) {
      const basemap = params.basemap ?? "dark";
      this._viewer.imageryLayers.removeAll();
      if (params.url) {
        this._viewer.imageryLayers.addImageryProvider(
          new Cesium6.UrlTemplateImageryProvider({ url: params.url, maximumLevel: 18 })
        );
        return params.url;
      }
      const tk = params.token ?? "";
      const preset = BASEMAP_PRESETS[basemap] ?? BASEMAP_PRESETS["dark"];
      for (const layer of preset.layers(tk)) {
        this._viewer.imageryLayers.addImageryProvider(
          new Cesium6.UrlTemplateImageryProvider(layer)
        );
      }
      if (preset.backgroundColor) {
        this._viewer.scene.backgroundColor = parseColor(preset.backgroundColor);
        this._viewer.scene.globe.baseColor = parseColor(preset.backgroundColor);
      }
      return basemap;
    }
  };
  var DEFAULT_LAYER_COLOR = "#3B82F6";
  var POLYGON_FILL_ALPHA_RATIO = 0.4;
  var IMAGERY_LAYER_STYLE_KEYS = [
    "alpha",
    "brightness",
    "contrast",
    "hue",
    "saturation",
    "gamma"
  ];
  function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }
  function isInRange(value, min, max) {
    return value >= min && value <= max;
  }
  function countThematicStyles(style) {
    return [
      style.choropleth !== void 0,
      style.category !== void 0,
      style.randomColor === true,
      style.gradient !== void 0
    ].filter(Boolean).length;
  }
  function hasThematicStyle(style) {
    return countThematicStyles(style) > 0;
  }
  function isValidLayerStyleForUpdate(style) {
    if (countThematicStyles(style) > 1) return false;
    if (style.opacity !== void 0 && (!isFiniteNumber(style.opacity) || !isInRange(style.opacity, 0, 1))) return false;
    if (style.pointSize !== void 0 && (!isFiniteNumber(style.pointSize) || style.pointSize < 0)) return false;
    if (style.strokeWidth !== void 0 && (!isFiniteNumber(style.strokeWidth) || style.strokeWidth < 0)) return false;
    if (style.gradient !== void 0 && style.gradient.length !== 2) return false;
    if (style.category !== void 0 && !style.category.field) return false;
    const choropleth = style.choropleth;
    if (choropleth) {
      if (!choropleth.field || choropleth.breaks.length < 2) return false;
      if (choropleth.colors.length !== choropleth.breaks.length - 1) return false;
      for (let i = 0; i < choropleth.breaks.length; i++) {
        const current = choropleth.breaks[i];
        if (!isFiniteNumber(current)) return false;
        if (i > 0 && current <= choropleth.breaks[i - 1]) return false;
      }
    }
    return true;
  }
  function applyBasicLayerStyle(entities, style, fallbackColor, polygonOutlines) {
    const shouldUpdateColor = style.color !== void 0 || style.opacity !== void 0;
    const baseColor = shouldUpdateColor ? parseColor(style.color ?? fallbackColor) : void 0;
    const alpha = style.opacity ?? baseColor?.alpha;
    const fillColor = baseColor && alpha !== void 0 ? baseColor.withAlpha(alpha) : void 0;
    const polygonFillColor = fillColor ? baseColor.withAlpha(alpha * POLYGON_FILL_ALPHA_RATIO) : void 0;
    const lineMaterial = fillColor ? new Cesium6.ColorMaterialProperty(fillColor) : void 0;
    const fillMaterial = polygonFillColor ? new Cesium6.ColorMaterialProperty(polygonFillColor) : void 0;
    const fillColorProp = fillColor ? new Cesium6.ConstantProperty(fillColor) : void 0;
    const strokeWidthProp = style.strokeWidth !== void 0 ? new Cesium6.ConstantProperty(style.strokeWidth) : void 0;
    const billboardSizeProp = style.pointSize !== void 0 ? new Cesium6.ConstantProperty(style.pointSize * 2) : void 0;
    const pointSizeProp = style.pointSize !== void 0 ? new Cesium6.ConstantProperty(style.pointSize) : void 0;
    for (const entity of entities) {
      if (entity.polyline) {
        if (lineMaterial) entity.polyline.material = lineMaterial;
        if (strokeWidthProp) entity.polyline.width = strokeWidthProp;
      }
      if (entity.polygon) {
        if (fillMaterial && fillColorProp) {
          entity.polygon.material = fillMaterial;
          entity.polygon.outlineColor = fillColorProp;
        }
        syncPolygonOutlines(entity, fillColor, style.strokeWidth, polygonOutlines);
      }
      if (entity.billboard) {
        if (fillColorProp) entity.billboard.color = fillColorProp;
        if (billboardSizeProp) {
          entity.billboard.width = billboardSizeProp;
          entity.billboard.height = billboardSizeProp;
        }
      }
      if (entity.point) {
        if (fillColorProp) entity.point.color = fillColorProp;
        if (pointSizeProp) entity.point.pixelSize = pointSizeProp;
      }
    }
  }
  function applyThematicLayerStyle(style, entities, polygonOutlines) {
    const opacity = style.opacity ?? 0.6;
    const choropleth = style.choropleth;
    if (choropleth) {
      applyChoroplethStyle(entities, choropleth.field, choropleth.breaks, choropleth.colors, opacity, polygonOutlines);
      return;
    }
    const category = style.category;
    if (category) {
      applyCategoryStyle(entities, category.field, category.colors, opacity, polygonOutlines);
      return;
    }
    if (style.randomColor) {
      applyRandomColorStyle(entities, opacity, polygonOutlines);
      return;
    }
    if (style.gradient) {
      applyGradientStyle(entities, style.gradient, opacity, polygonOutlines);
    }
  }
  function isValidImageryLayerStyle(style) {
    const hasField = IMAGERY_LAYER_STYLE_KEYS.some((key) => style[key] !== void 0);
    if (!hasField) return false;
    for (const key of IMAGERY_LAYER_STYLE_KEYS) {
      const value = style[key];
      if (value === void 0) continue;
      if (!isFiniteNumber(value)) return false;
      if (key === "alpha" && !isInRange(value, 0, 1)) return false;
    }
    return true;
  }
  function applyImageryLayerStyle(layer, style) {
    for (const key of IMAGERY_LAYER_STYLE_KEYS) {
      const value = style[key];
      if (value !== void 0) {
        layer[key] = value;
      }
    }
  }
  function createCircles(source, style) {
    const { radius = 5, outlineWidth = 0, property, minimum, maximum, threshold } = style;
    if (!Number.isFinite(radius) || radius < 0.01 || radius > 256 || !Number.isFinite(outlineWidth) || outlineWidth < 0 || outlineWidth > 64) {
      throw new Error("Invalid circle radius or outlineWidth");
    }
    if ([minimum, maximum, threshold].some((value2) => value2 !== void 0 && !Number.isFinite(value2)) || minimum !== void 0 && maximum !== void 0 && minimum > maximum) throw new Error("Invalid numeric circle limits");
    if ((minimum !== void 0 || maximum !== void 0 || threshold !== void 0) && !property?.trim()) throw new Error("Expected a numeric circle property");
    if (style.aboveColor !== void 0 && threshold === void 0) throw new Error("aboveColor requires a threshold");
    const color = Cesium6.Color.fromCssColorString(style.color ?? "white");
    const above = Cesium6.Color.fromCssColorString(style.aboveColor ?? "orange");
    const outlineColor = Cesium6.Color.fromCssColorString(style.outlineColor ?? "black");
    if (!color || !above || !outlineColor) throw new Error("Invalid CSS circle color");
    const value = (point) => {
      const raw = source.properties[point.featureId]?.[property];
      return typeof raw === "number" ? raw : NaN;
    };
    return new Cesium6.CircleVectorPrimitive({
      collection: source.points,
      radius,
      outlineWidth,
      outlineColor,
      color: threshold === void 0 ? color : (point) => value(point) >= threshold ? above : color,
      filter: minimum === void 0 && maximum === void 0 ? void 0 : (point) => {
        const n = value(point);
        return Number.isFinite(n) && n >= (minimum ?? -Infinity) && n <= (maximum ?? Infinity);
      }
    });
  }
  function isValidPrimitiveLayerStyle(style) {
    const hasField = [
      style.color,
      style.opacity,
      style.outlineColor,
      style.outlineWidth,
      style.pointSize,
      style.lineWidth
    ].some((value) => value !== void 0);
    if (!hasField) return false;
    if (style.opacity !== void 0 && (!isFiniteNumber(style.opacity) || !isInRange(style.opacity, 0, 1))) return false;
    if (style.outlineWidth !== void 0 && (!isFiniteNumber(style.outlineWidth) || !isInRange(style.outlineWidth, 0, 255))) return false;
    if (style.pointSize !== void 0 && (!isFiniteNumber(style.pointSize) || !isInRange(style.pointSize, 0, 255))) return false;
    if (style.lineWidth !== void 0 && (!isFiniteNumber(style.lineWidth) || !isInRange(style.lineWidth, 0, 255))) return false;
    return true;
  }
  function applyGeoJsonPrimitiveStyle(primitive, style) {
    const C = Cesium6;
    if (primitive.points && C.BufferPoint && C.BufferPointMaterial) {
      applyPrimitiveCollectionStyle(
        primitive.points,
        new C.BufferPoint(),
        new C.BufferPointMaterial(),
        style,
        "point"
      );
    }
    if (primitive.polylines && C.BufferPolyline && C.BufferPolylineMaterial) {
      applyPrimitiveCollectionStyle(
        primitive.polylines,
        new C.BufferPolyline(),
        new C.BufferPolylineMaterial(),
        style,
        "polyline"
      );
    }
    if (primitive.polygons && C.BufferPolygon && C.BufferPolygonMaterial) {
      applyPrimitiveCollectionStyle(
        primitive.polygons,
        new C.BufferPolygon(),
        new C.BufferPolygonMaterial(),
        style,
        "polygon"
      );
    }
  }
  function applyPrimitiveCollectionStyle(collection, element, material, style, target) {
    const color = style.color ? parseColor(style.color) : void 0;
    const outlineColor = style.outlineColor ? parseColor(style.outlineColor) : void 0;
    const count = collection.primitiveCount ?? 0;
    for (let i = 0; i < count; i++) {
      collection.get(i, element);
      element.getMaterial(material);
      if (color) {
        material.color = color.withAlpha(style.opacity ?? color.alpha);
      } else if (style.opacity !== void 0 && material.color) {
        material.color = material.color.withAlpha(style.opacity);
      }
      if (outlineColor) material.outlineColor = outlineColor;
      if (style.outlineWidth !== void 0) material.outlineWidth = style.outlineWidth;
      if (target === "point" && style.pointSize !== void 0) material.size = style.pointSize;
      if (target === "polyline" && style.lineWidth !== void 0) material.width = style.lineWidth;
      element.setMaterial(material);
    }
  }
  function applyChoroplethStyle(entities, field, breaks, colors, opacity, polygonOutlines) {
    const fillColors = colors.map((c) => parseColor(c ?? DEFAULT_LAYER_COLOR).withAlpha(opacity));
    const strokeColor = parseColor("#333333").withAlpha(0.6);
    for (const entity of entities) {
      const props = entity.properties;
      if (!props) continue;
      const raw = props[field]?.getValue(Cesium6.JulianDate.now());
      const val = typeof raw === "number" ? raw : parseFloat(raw);
      if (isNaN(val)) continue;
      let classIdx = colors.length - 1;
      for (let i = 1; i < breaks.length; i++) {
        if (val <= breaks[i]) {
          classIdx = Math.min(i - 1, colors.length - 1);
          break;
        }
      }
      applyColorToEntity(entity, fillColors[classIdx], strokeColor, polygonOutlines);
    }
  }
  var CATEGORY_PALETTE = [
    "#3B82F6",
    "#EF4444",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#06B6D4",
    "#F97316",
    "#6366F1",
    "#14B8A6",
    "#E11D48",
    "#84CC16"
  ];
  function getCategoryIndex(raw, categoryIndexes) {
    if (raw === void 0 || raw === null) return -1;
    if (typeof raw === "number" && Number.isFinite(raw)) return Math.trunc(raw);
    const text = String(raw).trim();
    if (!text) return -1;
    const numeric = Number(text);
    if (Number.isFinite(numeric)) return Math.trunc(numeric);
    if (!categoryIndexes.has(text)) {
      categoryIndexes.set(text, categoryIndexes.size);
    }
    return categoryIndexes.get(text);
  }
  function applyCategoryStyle(entities, field, customColors, opacity, polygonOutlines) {
    const palette = customColors?.length ? customColors : CATEGORY_PALETTE;
    const fillColors = palette.map((c) => parseColor(c).withAlpha(opacity));
    const strokeColors = palette.map((c) => parseColor(c).withAlpha(Math.min(opacity + 0.2, 1)));
    const noiseFill = parseColor("#6B7280").withAlpha(opacity);
    const noiseStroke = parseColor("#6B7280").withAlpha(Math.min(opacity + 0.2, 1));
    const categoryIndexes = /* @__PURE__ */ new Map();
    for (const entity of entities) {
      const props = entity.properties;
      if (!props) continue;
      const raw = props[field]?.getValue(Cesium6.JulianDate.now());
      const val = getCategoryIndex(raw, categoryIndexes);
      const idx = val < 0 ? -1 : val % palette.length;
      const fillColor = idx < 0 ? noiseFill : fillColors[idx];
      const strokeColor = idx < 0 ? noiseStroke : strokeColors[idx];
      applyColorToEntity(entity, fillColor, strokeColor, polygonOutlines);
    }
  }
  function applyRandomColorStyle(entities, opacity, polygonOutlines) {
    for (const entity of entities) {
      const hue = Math.random();
      const sat = 0.5 + Math.random() * 0.4;
      const light = 0.4 + Math.random() * 0.25;
      const fillColor = Cesium6.Color.fromHsl(hue, sat, light, opacity);
      const strokeColor = Cesium6.Color.fromHsl(hue, sat, light, Math.min(opacity + 0.3, 1));
      applyColorToEntity(entity, fillColor, strokeColor, polygonOutlines);
    }
  }
  function applyGradientStyle(entities, gradient, opacity, polygonOutlines) {
    const startColor = parseColor(gradient[0]);
    const endColor = parseColor(gradient[1]);
    const total = Math.max(entities.length - 1, 1);
    for (let i = 0; i < entities.length; i++) {
      const t = i / total;
      const r = startColor.red + (endColor.red - startColor.red) * t;
      const g = startColor.green + (endColor.green - startColor.green) * t;
      const b = startColor.blue + (endColor.blue - startColor.blue) * t;
      const fillColor = new Cesium6.Color(r, g, b, opacity);
      const strokeColor = new Cesium6.Color(r, g, b, Math.min(opacity + 0.3, 1));
      applyColorToEntity(entities[i], fillColor, strokeColor, polygonOutlines);
    }
  }
  function applyColorToEntity(entity, fillColor, strokeColor, polygonOutlines) {
    if (entity.polygon) {
      entity.polygon.material = new Cesium6.ColorMaterialProperty(fillColor);
      entity.polygon.outlineColor = new Cesium6.ConstantProperty(strokeColor);
      syncPolygonOutlines(entity, strokeColor, void 0, polygonOutlines);
    } else if (entity.polyline) {
      entity.polyline.material = new Cesium6.ColorMaterialProperty(fillColor);
    } else if (entity.point) {
      entity.point.color = new Cesium6.ConstantProperty(fillColor);
    } else if (entity.billboard) {
      entity.billboard.color = new Cesium6.ConstantProperty(fillColor);
    }
  }
  function syncPolygonOutlines(entity, strokeColor, strokeWidth, polygonOutlines) {
    const outlines = polygonOutlines?.get(entity);
    if (!outlines) return;
    for (const outline of outlines) {
      if (!outline.polyline) continue;
      if (strokeColor) outline.polyline.material = new Cesium6.ColorMaterialProperty(strokeColor);
      if (strokeWidth !== void 0) outline.polyline.width = new Cesium6.ConstantProperty(strokeWidth);
    }
  }
  function detectGeometryType(geojson) {
    const features = geojson?.features;
    if (!features?.length) return "\u672A\u77E5";
    const t = features[0]?.geometry?.type ?? "";
    if (t.includes("Point")) return "\u70B9";
    if (t.includes("Line")) return "\u7EBF";
    if (t.includes("Polygon")) return "\u9762";
    return t || "\u672A\u77E5";
  }
  function detectGeometryTypeFromDataSource(ds) {
    const entities = ds.entities.values;
    if (!entities.length) return "\u672A\u77E5";
    const e = entities[0];
    if (e.point || e.billboard) return "\u70B9";
    if (e.polyline) return "\u7EBF";
    if (e.polygon) return "\u9762";
    return "\u672A\u77E5";
  }
  function createCircleImage(size, cssColor, alpha) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext("2d");
    const r = px / 2;
    ctx.beginPath();
    ctx.arc(r, r, r - 2 * dpr, 0, Math.PI * 2);
    const c = parseColor(cssColor).withAlpha(alpha);
    ctx.fillStyle = `rgba(${Math.round(c.red * 255)},${Math.round(c.green * 255)},${Math.round(c.blue * 255)},${c.alpha})`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();
    return canvas;
  }
  function generateHeatmapCanvas(points, radius, bounds, opts = {}) {
    if (!points.length) return null;
    const SIZE = opts.resolution ?? 512;
    const { west, south, east, north } = bounds;
    const w = east - west;
    const h = north - south;
    const container = document.createElement("div");
    container.style.cssText = `width:${SIZE}px;height:${SIZE}px;position:fixed;left:-9999px;top:-9999px;`;
    document.body.appendChild(container);
    try {
      const heatmapInstance = import_heatmap.default.create({
        container,
        radius: Math.max(radius, 10),
        maxOpacity: opts.maxOpacity ?? 0.8,
        minOpacity: opts.minOpacity ?? 0,
        blur: opts.blur ?? 0.85,
        gradient: opts.gradient ?? { 0.25: "rgb(0,0,255)", 0.55: "rgb(0,255,0)", 0.85: "yellow", 1: "rgb(255,0,0)" }
      });
      const maxW = Math.max(...points.map((p) => p.weight));
      const data = points.map((p) => ({
        x: Math.round((p.lon - west) / w * SIZE),
        y: Math.round((north - p.lat) / h * SIZE),
        value: p.weight
      }));
      heatmapInstance.setData({ max: maxW || 1, data });
      const heatCanvas = container.querySelector("canvas");
      if (!heatCanvas) return null;
      const result = document.createElement("canvas");
      result.width = SIZE;
      result.height = SIZE;
      const ctx = result.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(heatCanvas, 0, 0);
      return result;
    } finally {
      document.body.removeChild(container);
    }
  }

  // src/commands/entity.ts
  var Cesium7 = __toESM(require_cesium());
  function addLabels(viewer, data, params) {
    const { field, style } = params;
    const features = data?.features ?? [];
    const entities = [];
    const font = style?.font ?? "14px sans-serif";
    const fillColor = style?.fillColor ? parseColor(style.fillColor) : Cesium7.Color.WHITE;
    const outlineColor = style?.outlineColor ? parseColor(style.outlineColor) : Cesium7.Color.BLACK;
    const outlineWidth = style?.outlineWidth ?? 2;
    const showBackground = style?.showBackground ?? false;
    const backgroundColor = style?.backgroundColor ? parseColor(style.backgroundColor) : new Cesium7.Color(0.1, 0.1, 0.1, 0.7);
    const pixelOffset = style?.pixelOffset ? new Cesium7.Cartesian2(style.pixelOffset[0], style.pixelOffset[1]) : new Cesium7.Cartesian2(0, -12);
    const scale = style?.scale ?? 1;
    for (const feature of features) {
      const props = feature?.properties ?? {};
      const text = props[field];
      if (text == null || text === "") continue;
      const center = computeFeatureCentroid(feature);
      if (!center) continue;
      const entity = viewer.entities.add({
        position: Cesium7.Cartesian3.fromDegrees(center[0], center[1]),
        label: {
          text: String(text),
          font,
          fillColor,
          outlineColor,
          outlineWidth,
          style: Cesium7.LabelStyle.FILL_AND_OUTLINE,
          showBackground,
          backgroundColor,
          pixelOffset,
          scale,
          verticalOrigin: Cesium7.VerticalOrigin.BOTTOM,
          heightReference: Cesium7.HeightReference.CLAMP_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
      entities.push(entity);
    }
    return entities;
  }
  function addMarker(viewer, params) {
    const { longitude, latitude, label, color = "#3B82F6", size = 12 } = params;
    validateCoordinate(longitude, latitude);
    const cesiumColor = parseColor(color);
    return viewer.entities.add({
      position: Cesium7.Cartesian3.fromDegrees(longitude, latitude),
      point: {
        pixelSize: size,
        color: cesiumColor,
        outlineColor: Cesium7.Color.WHITE,
        outlineWidth: 1,
        heightReference: Cesium7.HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      label: label ? {
        text: label,
        font: "13px sans-serif",
        fillColor: Cesium7.Color.WHITE,
        outlineColor: Cesium7.Color.BLACK,
        outlineWidth: 2,
        style: Cesium7.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium7.Cartesian2(0, -18),
        verticalOrigin: Cesium7.VerticalOrigin.BOTTOM,
        heightReference: Cesium7.HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      } : void 0
    });
  }
  function addPolyline(viewer, params) {
    const { coordinates, color = "#3B82F6", width = 3, clampToGround = true, label } = params;
    const cesiumColor = parseColor(color);
    const positions = coordinates.map((c) => {
      validateCoordinate(c[0], c[1], c[2]);
      return Cesium7.Cartesian3.fromDegrees(c[0], c[1], c[2] ?? 0);
    });
    const midIdx = Math.floor(positions.length / 2);
    return viewer.entities.add({
      position: label ? positions[midIdx] : void 0,
      polyline: {
        positions,
        width,
        material: cesiumColor,
        clampToGround
      },
      label: label ? {
        text: label,
        font: "13px sans-serif",
        fillColor: Cesium7.Color.WHITE,
        outlineColor: Cesium7.Color.BLACK,
        outlineWidth: 2,
        style: Cesium7.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium7.Cartesian2(0, -12),
        verticalOrigin: Cesium7.VerticalOrigin.BOTTOM,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      } : void 0
    });
  }
  function addPolygon(viewer, params) {
    const { coordinates, color = "#3B82F6", outlineColor = "#FFFFFF", opacity = 0.6, extrudedHeight, clampToGround = true, label } = params;
    const fillColor = parseColor(color).withAlpha(opacity);
    const strokeColor = parseColor(outlineColor);
    const positions = coordinates.map((c) => {
      validateCoordinate(c[0], c[1], c[2]);
      return Cesium7.Cartesian3.fromDegrees(c[0], c[1], c[2] ?? 0);
    });
    const centroid = centroidOfCoords(coordinates.map((c) => [c[0], c[1]]));
    return viewer.entities.add({
      position: label && centroid ? Cesium7.Cartesian3.fromDegrees(centroid[0], centroid[1]) : void 0,
      polygon: {
        hierarchy: new Cesium7.PolygonHierarchy(positions),
        material: fillColor,
        outline: true,
        outlineColor: strokeColor,
        outlineWidth: 1,
        heightReference: clampToGround ? Cesium7.HeightReference.CLAMP_TO_GROUND : Cesium7.HeightReference.NONE,
        extrudedHeight
      },
      label: label ? {
        text: label,
        font: "13px sans-serif",
        fillColor: Cesium7.Color.WHITE,
        outlineColor: Cesium7.Color.BLACK,
        outlineWidth: 2,
        style: Cesium7.LabelStyle.FILL_AND_OUTLINE,
        verticalOrigin: Cesium7.VerticalOrigin.BOTTOM,
        heightReference: Cesium7.HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      } : void 0
    });
  }
  function addModel(viewer, params) {
    const { longitude, latitude, height = 0, url, scale = 1, heading = 0, pitch = 0, roll = 0, label } = params;
    validateCoordinate(longitude, latitude, height);
    const position = Cesium7.Cartesian3.fromDegrees(longitude, latitude, height);
    const hpr = new Cesium7.HeadingPitchRoll(
      Cesium7.Math.toRadians(heading),
      Cesium7.Math.toRadians(pitch),
      Cesium7.Math.toRadians(roll)
    );
    const orientation = Cesium7.Transforms.headingPitchRollQuaternion(position, hpr);
    return viewer.entities.add({
      position,
      orientation,
      model: {
        uri: url,
        scale
      },
      label: label ? {
        text: label,
        font: "13px sans-serif",
        fillColor: Cesium7.Color.WHITE,
        outlineColor: Cesium7.Color.BLACK,
        outlineWidth: 2,
        style: Cesium7.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium7.Cartesian2(0, -24),
        verticalOrigin: Cesium7.VerticalOrigin.BOTTOM,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      } : void 0
    });
  }
  function updateEntity(viewer, params) {
    var _a;
    const entity = findEntityById(viewer, params.entityId);
    if (!entity) return false;
    if (params.extrudedHeight !== void 0) {
      if (!Number.isFinite(params.extrudedHeight) || params.extrudedHeight < 0) throw new Error("Extruded height must be a finite non-negative number");
      if (!entity.polygon) throw new Error("Extruded height editing requires a polygon entity");
      entity.polygon.extrudedHeight = new Cesium7.ConstantProperty(params.extrudedHeight);
      entity.polygon.heightReference = new Cesium7.ConstantProperty(Cesium7.HeightReference.NONE);
      entity.polygon.extrudedHeightReference = new Cesium7.ConstantProperty(Cesium7.HeightReference.NONE);
      (_a = entity.polygon).height ?? (_a.height = new Cesium7.ConstantProperty(0));
    }
    if (params.position) {
      const { longitude, latitude, height } = params.position;
      validateCoordinate(longitude, latitude, height);
      entity.position = new Cesium7.ConstantPositionProperty(
        Cesium7.Cartesian3.fromDegrees(longitude, latitude, height ?? 0)
      );
    }
    if (params.label !== void 0 && entity.label) {
      entity.label.text = new Cesium7.ConstantProperty(params.label);
    }
    if (params.color !== void 0) {
      const c = parseColor(params.color);
      if (entity.point) entity.point.color = new Cesium7.ConstantProperty(c);
      if (entity.polyline) entity.polyline.material = new Cesium7.ColorMaterialProperty(c);
      if (entity.polygon) entity.polygon.material = new Cesium7.ColorMaterialProperty(c);
    }
    if (params.scale !== void 0) {
      if (entity.model) entity.model.scale = new Cesium7.ConstantProperty(params.scale);
      if (entity.label) entity.label.scale = new Cesium7.ConstantProperty(params.scale);
    }
    if (params.show !== void 0) {
      entity.show = params.show;
    }
    return true;
  }
  function removeEntity(viewer, entityId) {
    const entity = viewer.entities.getById(entityId);
    if (!entity) return false;
    return viewer.entities.remove(entity);
  }
  function batchAddEntities(viewer, entities, helpers) {
    const entityIds = [];
    const errors = [];
    viewer.entities.suspendEvents();
    try {
      for (let i = 0; i < entities.length; i++) {
        const def = entities[i];
        const { type, ...params } = def;
        try {
          const fn = helpers[type === "marker" ? "addMarker" : type === "polyline" ? "addPolyline" : type === "polygon" ? "addPolygon" : type === "model" ? "addModel" : type === "billboard" ? "addBillboard" : type === "box" ? "addBox" : type === "cylinder" ? "addCylinder" : type === "ellipse" ? "addEllipse" : type === "rectangle" ? "addRectangle" : type === "wall" ? "addWall" : type === "corridor" ? "addCorridor" : null];
          if (!fn) {
            errors.push(`[${i}] Unknown type: ${type}`);
            continue;
          }
          const entity = fn(params);
          entityIds.push(entity.id);
        } catch (err) {
          errors.push(`[${i}] ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    } finally {
      viewer.entities.resumeEvents();
    }
    return { entityIds, errors };
  }
  function queryEntities(viewer, params) {
    const results = [];
    for (const entity of viewer.entities.values) {
      matchEntityForQuery(entity, params, results);
    }
    const dsColl = viewer.dataSources;
    if (dsColl) {
      for (let i = 0; i < dsColl.length; i++) {
        const ds = dsColl.get(i);
        for (const entity of ds.entities.values) {
          matchEntityForQuery(entity, params, results);
        }
      }
    }
    return results;
  }
  function matchEntityForQuery(entity, params, results) {
    const type = detectEntityType(entity);
    if (params.type && type !== params.type) return;
    const name = entity.name ?? entity.label?.text?.getValue(Cesium7.JulianDate.now()) ?? void 0;
    if (params.name && name && !String(name).toLowerCase().includes(params.name.toLowerCase())) return;
    if (params.name && !name) return;
    let position;
    if (entity.position) {
      const pos = entity.position.getValue(Cesium7.JulianDate.now());
      if (pos) {
        const carto = Cesium7.Cartographic.fromCartesian(pos);
        position = {
          longitude: Cesium7.Math.toDegrees(carto.longitude),
          latitude: Cesium7.Math.toDegrees(carto.latitude),
          height: carto.height
        };
      }
    }
    if (!position) {
      position = computeEntityCentroid(entity);
    }
    if (params.bbox && position) {
      const [west, south, east, north] = params.bbox;
      const entityBbox = computeEntityBbox(entity);
      if (entityBbox) {
        if (entityBbox[2] < west || entityBbox[0] > east || entityBbox[3] < south || entityBbox[1] > north) return;
      } else {
        if (position.longitude < west || position.longitude > east || position.latitude < south || position.latitude > north) return;
      }
    } else if (params.bbox && !position) {
      return;
    }
    results.push({
      entityId: entity.id,
      name: name ? String(name) : void 0,
      type,
      position
    });
  }
  function computeEntityCentroid(entity) {
    const now = Cesium7.JulianDate.now();
    let positions;
    if (entity.polygon?.hierarchy) {
      const h = entity.polygon.hierarchy.getValue(now);
      if (h?.positions) positions = h.positions;
    } else if (entity.polyline?.positions) {
      positions = entity.polyline.positions.getValue(now);
    } else if (entity.corridor?.positions) {
      positions = entity.corridor.positions.getValue(now);
    } else if (entity.rectangle?.coordinates) {
      const rect = entity.rectangle.coordinates.getValue(now);
      if (rect) {
        return {
          longitude: Cesium7.Math.toDegrees((rect.west + rect.east) / 2),
          latitude: Cesium7.Math.toDegrees((rect.south + rect.north) / 2),
          height: 0
        };
      }
    } else if (entity.wall?.positions) {
      positions = entity.wall.positions.getValue(now);
    }
    if (!positions || positions.length === 0) return void 0;
    let lonSum = 0, latSum = 0, hSum = 0;
    for (const p of positions) {
      const c = Cesium7.Cartographic.fromCartesian(p);
      lonSum += Cesium7.Math.toDegrees(c.longitude);
      latSum += Cesium7.Math.toDegrees(c.latitude);
      hSum += c.height;
    }
    const n = positions.length;
    return { longitude: lonSum / n, latitude: latSum / n, height: hSum / n };
  }
  function computeEntityBbox(entity) {
    const now = Cesium7.JulianDate.now();
    let positions;
    if (entity.polygon?.hierarchy) {
      const h = entity.polygon.hierarchy.getValue(now);
      if (h?.positions) positions = h.positions;
    } else if (entity.polyline?.positions) {
      positions = entity.polyline.positions.getValue(now);
    } else if (entity.corridor?.positions) {
      positions = entity.corridor.positions.getValue(now);
    } else if (entity.rectangle?.coordinates) {
      const rect = entity.rectangle.coordinates.getValue(now);
      if (rect) {
        return [
          Cesium7.Math.toDegrees(rect.west),
          Cesium7.Math.toDegrees(rect.south),
          Cesium7.Math.toDegrees(rect.east),
          Cesium7.Math.toDegrees(rect.north)
        ];
      }
    } else if (entity.wall?.positions) {
      positions = entity.wall.positions.getValue(now);
    }
    if (!positions || positions.length === 0) return void 0;
    let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
    for (const p of positions) {
      const c = Cesium7.Cartographic.fromCartesian(p);
      const lon = Cesium7.Math.toDegrees(c.longitude);
      const lat = Cesium7.Math.toDegrees(c.latitude);
      if (lon < west) west = lon;
      if (lon > east) east = lon;
      if (lat < south) south = lat;
      if (lat > north) north = lat;
    }
    return [west, south, east, north];
  }
  function detectEntityType(entity) {
    if (entity.point) return "marker";
    if (entity.billboard) return "billboard";
    if (entity.polyline) return "polyline";
    if (entity.polygon) return "polygon";
    if (entity.model) return "model";
    if (entity.box) return "box";
    if (entity.cylinder) return "cylinder";
    if (entity.ellipse) return "ellipse";
    if (entity.rectangle) return "rectangle";
    if (entity.wall) return "wall";
    if (entity.corridor) return "corridor";
    if (entity.label && !entity.point) return "label";
    return "unknown";
  }
  function extractGraphicProperties(entity, type) {
    const now = Cesium7.JulianDate.now();
    const props = {};
    const tryGetValue = (prop) => {
      if (prop == null) return void 0;
      try {
        if (typeof prop.getValue === "function") return prop.getValue(now);
      } catch {
        return void 0;
      }
      return prop;
    };
    const extractColor = (colorProp) => {
      const c = tryGetValue(colorProp);
      if (c && typeof c.toCssColorString === "function") return c.toCssColorString();
      return void 0;
    };
    const extractMaterialColor = (materialProp) => {
      const mat = tryGetValue(materialProp);
      if (!mat) return void 0;
      if (mat.color && typeof mat.color.toCssColorString === "function") return mat.color.toCssColorString();
      if (typeof mat.toCssColorString === "function") return mat.toCssColorString();
      if (materialProp?.color) return extractColor(materialProp.color);
      return void 0;
    };
    const extractPositions = (posProp) => {
      const positions = tryGetValue(posProp);
      if (!Array.isArray(positions) || positions.length === 0) return void 0;
      try {
        return positions.map((p) => {
          const c = Cesium7.Cartographic.fromCartesian(p);
          return [
            Cesium7.Math.toDegrees(c.longitude),
            Cesium7.Math.toDegrees(c.latitude),
            c.height
          ];
        });
      } catch {
        return void 0;
      }
    };
    switch (type) {
      case "marker": {
        const pt = entity.point;
        props.pixelSize = tryGetValue(pt.pixelSize);
        props.color = extractColor(pt.color);
        props.outlineColor = extractColor(pt.outlineColor);
        props.outlineWidth = tryGetValue(pt.outlineWidth);
        break;
      }
      case "polyline": {
        const pl = entity.polyline;
        props.width = tryGetValue(pl.width);
        props.clampToGround = tryGetValue(pl.clampToGround);
        props.color = extractMaterialColor(pl.material);
        props.positions = extractPositions(pl.positions);
        break;
      }
      case "polygon": {
        const pg = entity.polygon;
        props.extrudedHeight = tryGetValue(pg.extrudedHeight);
        props.fill = tryGetValue(pg.fill);
        props.outline = tryGetValue(pg.outline);
        props.color = extractMaterialColor(pg.material);
        const hierarchy = tryGetValue(pg.hierarchy);
        if (hierarchy?.positions) {
          props.positions = extractPositions({ getValue: () => hierarchy.positions });
        }
        break;
      }
      case "model": {
        const m = entity.model;
        props.scale = tryGetValue(m.scale);
        props.minimumPixelSize = tryGetValue(m.minimumPixelSize);
        props.uri = tryGetValue(m.uri);
        props.silhouetteColor = extractColor(m.silhouetteColor);
        break;
      }
      case "billboard": {
        const bb = entity.billboard;
        props.width = tryGetValue(bb.width);
        props.height = tryGetValue(bb.height);
        props.scale = tryGetValue(bb.scale);
        props.rotation = tryGetValue(bb.rotation);
        props.color = extractColor(bb.color);
        break;
      }
      case "label": {
        const lb = entity.label;
        props.text = tryGetValue(lb.text);
        props.font = tryGetValue(lb.font);
        props.fillColor = extractColor(lb.fillColor);
        props.outlineColor = extractColor(lb.outlineColor);
        props.scale = tryGetValue(lb.scale);
        break;
      }
      case "box": {
        const bx = entity.box;
        const dims = tryGetValue(bx.dimensions);
        if (dims && "x" in dims && "y" in dims && "z" in dims) {
          props.dimensions = { x: dims.x, y: dims.y, z: dims.z };
        }
        props.color = extractMaterialColor(bx.material);
        break;
      }
      case "cylinder": {
        const cy = entity.cylinder;
        props.length = tryGetValue(cy.length);
        props.topRadius = tryGetValue(cy.topRadius);
        props.bottomRadius = tryGetValue(cy.bottomRadius);
        props.color = extractMaterialColor(cy.material);
        break;
      }
      case "ellipse": {
        const el = entity.ellipse;
        props.semiMajorAxis = tryGetValue(el.semiMajorAxis);
        props.semiMinorAxis = tryGetValue(el.semiMinorAxis);
        props.color = extractMaterialColor(el.material);
        break;
      }
      case "rectangle": {
        const rc = entity.rectangle;
        const rect = tryGetValue(rc.coordinates);
        if (rect && "west" in rect && "south" in rect && "east" in rect && "north" in rect) {
          props.coordinates = {
            west: Cesium7.Math.toDegrees(rect.west),
            south: Cesium7.Math.toDegrees(rect.south),
            east: Cesium7.Math.toDegrees(rect.east),
            north: Cesium7.Math.toDegrees(rect.north)
          };
        }
        props.color = extractMaterialColor(rc.material);
        break;
      }
      case "wall": {
        const w = entity.wall;
        props.color = extractMaterialColor(w.material);
        props.positions = extractPositions(w.positions);
        break;
      }
      case "corridor": {
        const co = entity.corridor;
        props.width = tryGetValue(co.width);
        props.color = extractMaterialColor(co.material);
        props.positions = extractPositions(co.positions);
        break;
      }
    }
    for (const key of Object.keys(props)) {
      if (props[key] === void 0) delete props[key];
    }
    return props;
  }
  function findEntityById(viewer, entityId) {
    const entity = viewer.entities.getById(entityId);
    if (entity) return entity;
    const dsColl = viewer.dataSources;
    if (dsColl) {
      for (let i = 0; i < dsColl.length; i++) {
        const found = dsColl.get(i).entities.getById(entityId);
        if (found) return found;
      }
    }
    return void 0;
  }
  function getEntityProperties(viewer, params) {
    const entity = findEntityById(viewer, params.entityId);
    if (!entity) throw new Error(`Entity not found: ${params.entityId}`);
    const type = detectEntityType(entity);
    let position;
    if (entity.position) {
      const pos = entity.position.getValue(Cesium7.JulianDate.now());
      if (pos) {
        const carto = Cesium7.Cartographic.fromCartesian(pos);
        position = {
          longitude: Cesium7.Math.toDegrees(carto.longitude),
          latitude: Cesium7.Math.toDegrees(carto.latitude),
          height: carto.height
        };
      }
    }
    if (!position) {
      position = computeEntityCentroid(entity);
    }
    const properties = {};
    if (entity.properties) {
      const names = entity.properties.propertyNames;
      for (const name of names) {
        try {
          const val = entity.properties[name]?.getValue(Cesium7.JulianDate.now());
          properties[name] = val;
        } catch {
          properties[name] = void 0;
        }
      }
    }
    let description;
    if (entity.description) {
      try {
        const desc = typeof entity.description === "string" ? entity.description : entity.description.getValue(Cesium7.JulianDate.now());
        if (typeof desc === "string") description = desc;
      } catch {
      }
    }
    const graphicProperties = extractGraphicProperties(entity, type);
    return {
      entityId: entity.id,
      name: entity.name ?? void 0,
      type,
      position,
      properties,
      graphicProperties,
      description
    };
  }
  function computeFeatureCentroid(feature) {
    const geom = feature?.geometry;
    if (!geom) return null;
    const type = geom.type ?? "";
    const coords = geom.coordinates;
    if (type === "Point") {
      return [coords[0], coords[1]];
    }
    if (type === "MultiPoint" || type === "LineString") {
      return centroidOfCoords(coords);
    }
    if (type === "MultiLineString" || type === "Polygon") {
      const ring = type === "Polygon" ? coords[0] : coords.flat();
      return centroidOfCoords(ring);
    }
    if (type === "MultiPolygon") {
      const ring = coords[0]?.[0];
      return ring ? centroidOfCoords(ring) : null;
    }
    return null;
  }
  function centroidOfCoords(coords) {
    if (!coords?.length) return null;
    let sumLon = 0;
    let sumLat = 0;
    for (const c of coords) {
      sumLon += c[0];
      sumLat += c[1];
    }
    return [sumLon / coords.length, sumLat / coords.length];
  }

  // src/commands/interaction.ts
  var Cesium8 = __toESM(require_cesium());
  function screenshot(viewer, signal) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const onAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("Screenshot cancelled"));
      };
      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          const canvas = viewer.scene.canvas;
          const dataUrl = canvas.toDataURL("image/png");
          resolve({ dataUrl, width: canvas.width, height: canvas.height });
        } catch {
          reject(new Error("Screenshot timeout: postRender did not fire within 5s"));
        }
      }, 5e3);
      viewer.scene.requestRender();
      const removeListener = viewer.scene.postRender.addEventListener(() => {
        if (settled) return;
        settled = true;
        cleanup();
        const canvas = viewer.scene.canvas;
        const dataUrl = canvas.toDataURL("image/png");
        resolve({
          dataUrl,
          width: canvas.width,
          height: canvas.height
        });
      });
      signal?.addEventListener("abort", onAbort, { once: true });
      if (signal?.aborted) onAbort();
      function cleanup() {
        clearTimeout(timeout);
        removeListener();
        signal?.removeEventListener("abort", onAbort);
      }
    });
  }
  var _highlightBackups = /* @__PURE__ */ new WeakMap();
  function highlight(viewer, layerManager, params) {
    const { layerId, featureIndex, color = "#FFFF00", clear } = params;
    if (clear) {
      if (layerId) {
        const refs2 = layerManager.getCesiumRefs(layerId);
        if (refs2?.dataSource) {
          for (const entity of refs2.dataSource.entities.values) {
            restoreEntityStyle(entity);
          }
        }
      } else {
        const dsColl = viewer.dataSources;
        if (dsColl) {
          for (let i = 0; i < dsColl.length; i++) {
            for (const entity of dsColl.get(i).entities.values) {
              restoreEntityStyle(entity);
            }
          }
        }
        for (const entity of viewer.entities.values) {
          restoreEntityStyle(entity);
        }
      }
      return;
    }
    if (!layerId) return;
    const refs = layerManager.getCesiumRefs(layerId);
    if (!refs?.dataSource) return;
    const entities = refs.dataSource.entities.values;
    const highlightColor = parseColor(color).withAlpha(0.8);
    if (featureIndex != null && featureIndex < entities.length) {
      const entity = entities[featureIndex];
      backupAndHighlight(entity, highlightColor);
    } else {
      for (const entity of entities) {
        backupAndHighlight(entity, highlightColor);
      }
    }
  }
  function backupAndHighlight(entity, color) {
    if (!_highlightBackups.has(entity)) {
      const b = {};
      if (entity.polygon) b.polygonMaterial = entity.polygon.material;
      if (entity.polyline) {
        b.polylineMaterial = entity.polyline.material;
        b.polylineWidth = entity.polyline.width;
      }
      if (entity.point) {
        b.pointColor = entity.point.color;
        b.pointPixelSize = entity.point.pixelSize;
      }
      if (entity.billboard) b.billboardColor = entity.billboard.color;
      if (entity.model) {
        b.modelSilhouetteColor = entity.model.silhouetteColor;
        b.modelSilhouetteSize = entity.model.silhouetteSize;
      }
      if (entity.label) b.labelFillColor = entity.label.fillColor;
      if (entity.box) b.boxMaterial = entity.box.material;
      if (entity.cylinder) b.cylinderMaterial = entity.cylinder.material;
      if (entity.ellipse) b.ellipseMaterial = entity.ellipse.material;
      if (entity.rectangle) b.rectangleMaterial = entity.rectangle.material;
      if (entity.wall) b.wallMaterial = entity.wall.material;
      if (entity.corridor) b.corridorMaterial = entity.corridor.material;
      _highlightBackups.set(entity, b);
    }
    applyHighlight(entity, color);
  }
  function restoreEntityStyle(entity) {
    const b = _highlightBackups.get(entity);
    if (!b) return;
    if (entity.polygon) entity.polygon.material = b.polygonMaterial;
    if (entity.polyline) {
      entity.polyline.material = b.polylineMaterial;
      entity.polyline.width = b.polylineWidth;
    }
    if (entity.point) {
      entity.point.color = b.pointColor;
      entity.point.pixelSize = b.pointPixelSize;
    }
    if (entity.billboard) entity.billboard.color = b.billboardColor;
    if (entity.model) {
      entity.model.silhouetteColor = b.modelSilhouetteColor;
      entity.model.silhouetteSize = b.modelSilhouetteSize;
    }
    if (entity.label) entity.label.fillColor = b.labelFillColor;
    if (entity.box) entity.box.material = b.boxMaterial;
    if (entity.cylinder) entity.cylinder.material = b.cylinderMaterial;
    if (entity.ellipse) entity.ellipse.material = b.ellipseMaterial;
    if (entity.rectangle) entity.rectangle.material = b.rectangleMaterial;
    if (entity.wall) entity.wall.material = b.wallMaterial;
    if (entity.corridor) entity.corridor.material = b.corridorMaterial;
    _highlightBackups.delete(entity);
  }
  function applyHighlight(entity, color) {
    const mat = new Cesium8.ColorMaterialProperty(color);
    const colorProp = new Cesium8.ConstantProperty(color);
    if (entity.polygon) {
      entity.polygon.material = mat;
    } else if (entity.polyline) {
      entity.polyline.material = mat;
      entity.polyline.width = new Cesium8.ConstantProperty(3);
    } else if (entity.point) {
      entity.point.color = colorProp;
      entity.point.pixelSize = new Cesium8.ConstantProperty(16);
    } else if (entity.billboard) {
      entity.billboard.color = colorProp;
    } else if (entity.model) {
      entity.model.silhouetteColor = colorProp;
      entity.model.silhouetteSize = new Cesium8.ConstantProperty(2);
    } else if (entity.label) {
      entity.label.fillColor = colorProp;
    } else if (entity.box) {
      entity.box.material = mat;
    } else if (entity.cylinder) {
      entity.cylinder.material = mat;
    } else if (entity.ellipse) {
      entity.ellipse.material = mat;
    } else if (entity.rectangle) {
      entity.rectangle.material = mat;
    } else if (entity.wall) {
      entity.wall.material = mat;
    } else if (entity.corridor) {
      entity.corridor.material = mat;
    }
  }
  function measure(viewer, params) {
    const { mode, positions, showOnMap = true, id } = params;
    if (positions.length < 2)
      throw new Error("At least 2 positions required");
    if (mode === "area" && positions.length < 3)
      throw new Error("At least 3 positions required for area measurement");
    const cartoPositions = positions.map(
      ([lon, lat, alt]) => Cesium8.Cartographic.fromDegrees(lon, lat, alt ?? 0)
    );
    if (mode === "distance") {
      const segments = [];
      const geodesic = new Cesium8.EllipsoidGeodesic();
      for (let i = 0; i < cartoPositions.length - 1; i++) {
        geodesic.setEndPoints(cartoPositions[i], cartoPositions[i + 1]);
        segments.push(geodesic.surfaceDistance);
      }
      const totalMeters = segments.reduce((a, b) => a + b, 0);
      if (showOnMap) {
        const cartesians2 = positions.map(
          ([lon, lat, alt]) => Cesium8.Cartesian3.fromDegrees(lon, lat, alt ?? 0)
        );
        const measureId = id ?? `measure_${Date.now()}`;
        viewer.entities.removeById(measureId);
        viewer.entities.removeById(`${measureId}_label`);
        viewer.entities.add({
          id: measureId,
          polyline: {
            positions: cartesians2,
            width: 3,
            material: new Cesium8.PolylineDashMaterialProperty({
              color: Cesium8.Color.YELLOW,
              dashLength: 16
            }),
            clampToGround: true
          }
        });
        const midIdx = Math.floor(positions.length / 2);
        const mid = positions[midIdx];
        viewer.entities.add({
          id: `${measureId}_label`,
          position: Cesium8.Cartesian3.fromDegrees(mid[0], mid[1], (mid[2] ?? 0) + 50),
          label: {
            text: totalMeters >= 1e3 ? `${(totalMeters / 1e3).toFixed(2)} km` : `${totalMeters.toFixed(1)} m`,
            font: "14px sans-serif",
            fillColor: Cesium8.Color.YELLOW,
            outlineColor: Cesium8.Color.BLACK,
            outlineWidth: 2,
            style: Cesium8.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium8.Cartesian2(0, -20),
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        });
      }
      return {
        mode: "distance",
        value: totalMeters >= 1e3 ? +(totalMeters / 1e3).toFixed(3) : +totalMeters.toFixed(1),
        unit: totalMeters >= 1e3 ? "km" : "m",
        segments: segments.map((s) => +s.toFixed(1)),
        id
      };
    }
    const cartesians = positions.map(
      ([lon, lat, alt]) => Cesium8.Cartesian3.fromDegrees(lon, lat, alt ?? 0)
    );
    const areaSqM = computeSphericalArea(cartoPositions);
    if (showOnMap) {
      const measureId = id ?? `measure_${Date.now()}`;
      viewer.entities.removeById(measureId);
      viewer.entities.removeById(`${measureId}_label`);
      viewer.entities.add({
        id: measureId,
        polygon: {
          hierarchy: new Cesium8.PolygonHierarchy(cartesians),
          material: Cesium8.Color.YELLOW.withAlpha(0.3),
          outline: true,
          outlineColor: Cesium8.Color.YELLOW,
          outlineWidth: 2
        }
      });
      const center = Cesium8.BoundingSphere.fromPoints(cartesians).center;
      const centerCarto = Cesium8.Cartographic.fromCartesian(center);
      viewer.entities.add({
        id: `${measureId}_label`,
        position: Cesium8.Cartesian3.fromRadians(
          centerCarto.longitude,
          centerCarto.latitude,
          centerCarto.height + 50
        ),
        label: {
          text: areaSqM >= 1e6 ? `${(areaSqM / 1e6).toFixed(3)} km\xB2` : `${areaSqM.toFixed(1)} m\xB2`,
          font: "14px sans-serif",
          fillColor: Cesium8.Color.YELLOW,
          outlineColor: Cesium8.Color.BLACK,
          outlineWidth: 2,
          style: Cesium8.LabelStyle.FILL_AND_OUTLINE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });
    }
    return {
      mode: "area",
      value: areaSqM >= 1e6 ? +(areaSqM / 1e6).toFixed(3) : +areaSqM.toFixed(1),
      unit: areaSqM >= 1e6 ? "km\xB2" : "m\xB2",
      id
    };
  }
  function computeSphericalArea(cartoPositions) {
    const R = 63710088e-1;
    const n = cartoPositions.length;
    if (n < 3) return 0;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const a = cartoPositions[i];
      const b = cartoPositions[(i + 1) % n];
      sum += (b.longitude - a.longitude) * (2 + Math.sin(a.latitude) + Math.sin(b.latitude));
    }
    return Math.abs(sum * R * R / 2);
  }

  // src/commands/trajectory.ts
  var Cesium9 = __toESM(require_cesium());
  function playTrajectory(viewer, params) {
    const {
      id,
      coordinates,
      durationSeconds = 30,
      trailSeconds = 5,
      label
    } = params;
    const entityId = id ?? `trajectory_${Date.now()}`;
    const totalPoints = coordinates.length;
    const startTime = Cesium9.JulianDate.now();
    const stopTime = Cesium9.JulianDate.addSeconds(startTime, durationSeconds, new Cesium9.JulianDate());
    const segDists = [0];
    for (let i = 1; i < totalPoints; i++) {
      const [lon0, lat0] = coordinates[i - 1];
      const [lon1, lat1] = coordinates[i];
      const dlat = (lat1 - lat0) * Math.PI / 180;
      const dlon = (lon1 - lon0) * Math.PI / 180;
      const a = Math.sin(dlat / 2) ** 2 + Math.cos(lat0 * Math.PI / 180) * Math.cos(lat1 * Math.PI / 180) * Math.sin(dlon / 2) ** 2;
      const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      segDists.push(segDists[i - 1] + dist);
    }
    const totalDist = segDists[totalPoints - 1];
    const positionProperty = new Cesium9.SampledPositionProperty();
    positionProperty.setInterpolationOptions({
      interpolationDegree: 1,
      // Cesium 1.143's declaration omits runtime fields from this namespace.
      interpolationAlgorithm: Cesium9.LinearApproximation
    });
    for (let i = 0; i < totalPoints; i++) {
      const fraction = totalDist > 0 ? segDists[i] / totalDist : i / (totalPoints - 1);
      const time = Cesium9.JulianDate.addSeconds(startTime, fraction * durationSeconds, new Cesium9.JulianDate());
      const coord = coordinates[i];
      const lon = coord[0];
      const lat = coord[1];
      const alt = coord.length > 2 ? coord[2] ?? 0 : 0;
      positionProperty.addSample(time, Cesium9.Cartesian3.fromDegrees(lon, lat, alt));
    }
    const pathPositions = coordinates.map(
      (c) => Cesium9.Cartesian3.fromDegrees(c[0], c[1], c.length > 2 ? c[2] ?? 0 : 0)
    );
    const trailEntity = viewer.entities.add({
      id: `${entityId}_trail`,
      polyline: {
        positions: pathPositions,
        width: 2,
        material: new Cesium9.PolylineGlowMaterialProperty({
          glowPower: 0.2,
          color: Cesium9.Color.CYAN.withAlpha(0.6)
        }),
        clampToGround: true
      }
    });
    const movingEntity = viewer.entities.add({
      id: entityId,
      position: positionProperty,
      orientation: new Cesium9.VelocityOrientationProperty(positionProperty),
      point: {
        pixelSize: 12,
        color: Cesium9.Color.fromCssColorString("#F59E0B"),
        outlineColor: Cesium9.Color.WHITE,
        outlineWidth: 2
      },
      path: {
        leadTime: 0,
        trailTime: trailSeconds,
        width: 4,
        material: new Cesium9.PolylineGlowMaterialProperty({
          glowPower: 0.3,
          color: Cesium9.Color.fromCssColorString("#F59E0B")
        })
      },
      label: label ? {
        text: label,
        font: "14px sans-serif",
        fillColor: Cesium9.Color.WHITE,
        outlineColor: Cesium9.Color.BLACK,
        outlineWidth: 2,
        style: Cesium9.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium9.Cartesian2(0, -24),
        verticalOrigin: Cesium9.VerticalOrigin.BOTTOM
      } : void 0
    });
    const clock = viewer.clock;
    clock.startTime = startTime.clone();
    clock.stopTime = stopTime.clone();
    clock.currentTime = startTime.clone();
    clock.clockRange = Cesium9.ClockRange.LOOP_STOP;
    clock.multiplier = 1;
    clock.shouldAnimate = true;
    if (viewer.timeline) {
      viewer.timeline.zoomTo(startTime, stopTime);
    }
    const lons = coordinates.map((c) => c[0]);
    const lats = coordinates.map((c) => c[1]);
    const pad = 5e-3;
    const west = Math.min(...lons) - pad;
    const south = Math.min(...lats) - pad;
    const east = Math.max(...lons) + pad;
    const north = Math.max(...lats) + pad;
    viewer.camera.flyTo({
      destination: Cesium9.Rectangle.fromDegrees(west, south, east, north),
      orientation: { heading: 0, pitch: Cesium9.Math.toRadians(-90), roll: 0 },
      duration: 1.5
    });
    const stop = () => {
      clock.shouldAnimate = false;
      viewer.trackedEntity = void 0;
      viewer.entities.remove(movingEntity);
      viewer.entities.remove(trailEntity);
    };
    const pause = () => {
      clock.shouldAnimate = false;
    };
    const resume = () => {
      clock.shouldAnimate = true;
    };
    const isPlaying = () => clock.shouldAnimate;
    return { entityId, stop, pause, resume, isPlaying, movingEntity, trailEntity };
  }

  // src/commands/camera.ts
  var Cesium10 = __toESM(require_cesium());
  function lookAtTransform(viewer, params) {
    const { longitude, latitude, height = 0, heading = 0, pitch = -45, range = 1e3 } = params;
    validateCoordinate(longitude, latitude, height);
    const center = Cesium10.Cartesian3.fromDegrees(longitude, latitude, height);
    const transform = Cesium10.Transforms.eastNorthUpToFixedFrame(center);
    const hpr = new Cesium10.HeadingPitchRange(
      Cesium10.Math.toRadians(heading),
      Cesium10.Math.toRadians(pitch),
      range
    );
    viewer.camera.lookAtTransform(transform, hpr);
  }
  function startOrbit(viewer, params, existingHandler) {
    if (existingHandler) existingHandler();
    const speed = params.speed ?? 5e-3;
    const direction = params.clockwise ?? true ? -1 : 1;
    const handler = viewer.clock.onTick.addEventListener(() => {
      viewer.camera.rotateRight(speed * direction);
    });
    return handler;
  }
  function stopOrbit(handler) {
    if (handler) handler();
  }
  function setCameraOptions(viewer, params) {
    const ctrl = viewer.scene.screenSpaceCameraController;
    const fields = [
      "enableRotate",
      "enableTranslate",
      "enableZoom",
      "enableTilt",
      "enableLook",
      "minimumZoomDistance",
      "maximumZoomDistance",
      "enableInputs"
    ];
    for (const key of fields) {
      if (params[key] !== void 0) {
        ctrl[key] = params[key];
      }
    }
  }

  // src/commands/entity-types.ts
  var Cesium11 = __toESM(require_cesium());
  function addBillboard(viewer, params) {
    const position = Cesium11.Cartesian3.fromDegrees(params.longitude, params.latitude, params.height ?? 0);
    return viewer.entities.add({
      name: params.name,
      position,
      billboard: {
        image: params.image,
        scale: params.scale ?? 1,
        color: params.color ? parseColor(params.color) : void 0,
        pixelOffset: new Cesium11.Cartesian2(params.pixelOffset?.x ?? 0, params.pixelOffset?.y ?? 0),
        horizontalOrigin: Cesium11.HorizontalOrigin[params.horizontalOrigin ?? "CENTER"],
        verticalOrigin: Cesium11.VerticalOrigin[params.verticalOrigin ?? "CENTER"],
        heightReference: Cesium11.HeightReference[params.heightReference ?? "NONE"],
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      }
    });
  }
  function addBox(viewer, params) {
    const position = Cesium11.Cartesian3.fromDegrees(params.longitude, params.latitude, params.height ?? 0);
    const opts = {
      name: params.name,
      position,
      box: {
        dimensions: new Cesium11.Cartesian3(
          params.dimensions.width,
          params.dimensions.length,
          params.dimensions.height
        ),
        material: resolveMaterial(params.material),
        outline: params.outline ?? true,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true,
        heightReference: params.heightReference ? Cesium11.HeightReference[params.heightReference] : void 0
      }
    };
    if (params.orientation) {
      opts.orientation = resolveOrientation(position, params.orientation);
    }
    return viewer.entities.add(opts);
  }
  function addCorridor(viewer, params) {
    const posArray = params.positions.flatMap((p) => [p.longitude, p.latitude, p.height ?? 0]);
    return viewer.entities.add({
      name: params.name,
      corridor: {
        positions: Cesium11.Cartesian3.fromDegreesArrayHeights(posArray),
        width: params.width,
        material: resolveMaterial(params.material),
        cornerType: params.cornerType ? Cesium11.CornerType[params.cornerType] : Cesium11.CornerType.ROUNDED,
        height: params.height,
        extrudedHeight: params.extrudedHeight,
        outline: params.outline ?? false,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true
      }
    });
  }
  function addCylinder(viewer, params) {
    const position = Cesium11.Cartesian3.fromDegrees(params.longitude, params.latitude, params.height ?? 0);
    const opts = {
      name: params.name,
      position,
      cylinder: {
        length: params.length,
        topRadius: params.topRadius,
        bottomRadius: params.bottomRadius,
        material: resolveMaterial(params.material),
        outline: params.outline ?? true,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true,
        numberOfVerticalLines: params.numberOfVerticalLines ?? 16,
        slices: params.slices ?? 128
      }
    };
    if (params.orientation) {
      opts.orientation = resolveOrientation(position, params.orientation);
    }
    return viewer.entities.add(opts);
  }
  function addEllipse(viewer, params) {
    const position = Cesium11.Cartesian3.fromDegrees(params.longitude, params.latitude, params.height ?? 0);
    return viewer.entities.add({
      name: params.name,
      position,
      ellipse: {
        semiMajorAxis: params.semiMajorAxis,
        semiMinorAxis: params.semiMinorAxis,
        material: resolveMaterial(params.material),
        height: params.height,
        extrudedHeight: params.extrudedHeight,
        rotation: params.rotation,
        outline: params.outline ?? false,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true,
        stRotation: params.stRotation,
        numberOfVerticalLines: params.numberOfVerticalLines
      }
    });
  }
  function addRectangle(viewer, params) {
    return viewer.entities.add({
      name: params.name,
      rectangle: {
        coordinates: Cesium11.Rectangle.fromDegrees(params.west, params.south, params.east, params.north),
        material: resolveMaterial(params.material),
        height: params.height,
        extrudedHeight: params.extrudedHeight,
        rotation: params.rotation,
        outline: params.outline ?? false,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true,
        stRotation: params.stRotation
      }
    });
  }
  function addWall(viewer, params) {
    const posArray = params.positions.flatMap((p) => [p.longitude, p.latitude, p.height ?? 0]);
    return viewer.entities.add({
      name: params.name,
      wall: {
        positions: Cesium11.Cartesian3.fromDegreesArrayHeights(posArray),
        minimumHeights: params.minimumHeights,
        maximumHeights: params.maximumHeights,
        material: resolveMaterial(params.material),
        outline: params.outline ?? false,
        outlineColor: params.outlineColor ? parseColor(params.outlineColor) : void 0,
        fill: params.fill ?? true
      }
    });
  }

  // src/commands/animation.ts
  var Cesium12 = __toESM(require_cesium());
  var MODEL_PRESETS = {
    cesium_man: "https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/CesiumMan/Cesium_Man.glb",
    cesium_air: "https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/CesiumAir/Cesium_Air.glb",
    ground_vehicle: "https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/GroundVehicle/GroundVehicle.glb",
    cesium_drone: "https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/CesiumDrone/CesiumDrone.glb"
  };
  function resolveModelUri(uri) {
    if (!uri) return void 0;
    return MODEL_PRESETS[uri] ?? uri;
  }
  function createAnimation(viewer, params, animations) {
    const { waypoints, name, showPath = true, pathWidth = 2, pathColor = "#00FF00", pathLeadTime = 0, pathTrailTime = 1e10, multiplier = 1, shouldAnimate = true } = params;
    if (!waypoints || waypoints.length < 2) {
      throw new Error("Animation requires at least 2 waypoints");
    }
    const positionProperty = new Cesium12.SampledPositionProperty();
    for (const wp of waypoints) {
      const time = Cesium12.JulianDate.fromIso8601(wp.time);
      const position = Cesium12.Cartesian3.fromDegrees(wp.longitude, wp.latitude, wp.height ?? 0);
      positionProperty.addSample(time, position);
    }
    positionProperty.setInterpolationOptions({
      interpolationDegree: 2,
      // Cesium 1.143's declaration omits runtime fields from this namespace.
      interpolationAlgorithm: Cesium12.LagrangePolynomialApproximation
    });
    const modelUri = resolveModelUri(params.modelUri);
    const entity = viewer.entities.add({
      name,
      position: positionProperty,
      orientation: new Cesium12.VelocityOrientationProperty(positionProperty),
      model: modelUri ? {
        uri: modelUri,
        minimumPixelSize: 64,
        maximumScale: 200
      } : void 0,
      path: showPath ? new Cesium12.PathGraphics({
        width: pathWidth,
        material: new Cesium12.PolylineGlowMaterialProperty({
          glowPower: 0.1,
          color: parseColor(pathColor)
        }),
        leadTime: pathLeadTime,
        trailTime: pathTrailTime
      }) : void 0,
      point: !modelUri ? { pixelSize: 10, color: Cesium12.Color.RED } : void 0
    });
    const startTime = Cesium12.JulianDate.fromIso8601(waypoints[0].time);
    const stopTime = Cesium12.JulianDate.fromIso8601(waypoints[waypoints.length - 1].time);
    viewer.clock.startTime = startTime.clone();
    viewer.clock.stopTime = stopTime.clone();
    viewer.clock.currentTime = startTime.clone();
    viewer.clock.clockRange = Cesium12.ClockRange.LOOP_STOP;
    viewer.clock.multiplier = multiplier;
    viewer.clock.shouldAnimate = shouldAnimate;
    animations.set(entity.id, { startTime, stopTime });
    return entity;
  }
  function controlAnimation(viewer, action) {
    viewer.clock.shouldAnimate = action === "play";
  }
  function removeAnimation(viewer, entityId, animations) {
    const entity = viewer.entities.getById(entityId);
    if (!entity) return false;
    viewer.entities.remove(entity);
    animations.delete(entityId);
    return true;
  }
  function listAnimations(viewer, animations) {
    const result = [];
    for (const [entityId, info] of animations) {
      const entity = viewer.entities.getById(entityId);
      result.push({
        entityId,
        name: entity?.name,
        startTime: Cesium12.JulianDate.toIso8601(info.startTime),
        stopTime: Cesium12.JulianDate.toIso8601(info.stopTime),
        exists: !!entity
      });
    }
    return result;
  }
  function updateAnimationPath(viewer, params) {
    const entity = viewer.entities.getById(params.entityId);
    if (!entity?.path) return false;
    if (params.width !== void 0) entity.path.width = new Cesium12.ConstantProperty(params.width);
    if (params.color !== void 0) {
      entity.path.material = new Cesium12.PolylineGlowMaterialProperty({
        glowPower: 0.1,
        color: parseColor(params.color)
      });
    }
    if (params.leadTime !== void 0) entity.path.leadTime = new Cesium12.ConstantProperty(params.leadTime);
    if (params.trailTime !== void 0) entity.path.trailTime = new Cesium12.ConstantProperty(params.trailTime);
    if (params.show !== void 0) entity.path.show = new Cesium12.ConstantProperty(params.show);
    return true;
  }
  function trackEntity(viewer, params) {
    if (params.entityId) {
      const entity = viewer.entities.getById(params.entityId);
      if (!entity) throw new Error(`Entity not found: ${params.entityId}`);
      viewer.trackedEntity = entity;
      if (params.heading !== void 0 || params.pitch !== void 0 || params.range !== void 0) {
        const position = entity.position?.getValue(viewer.clock.currentTime);
        if (position) {
          const hpr = new Cesium12.HeadingPitchRange(
            Cesium12.Math.toRadians(params.heading ?? 0),
            Cesium12.Math.toRadians(params.pitch ?? -30),
            params.range ?? 500
          );
          viewer.camera.lookAt(position, hpr);
        }
      }
    } else {
      viewer.trackedEntity = void 0;
    }
  }
  function controlClock(viewer, params) {
    switch (params.action) {
      case "configure":
        if (params.startTime) viewer.clock.startTime = Cesium12.JulianDate.fromIso8601(params.startTime);
        if (params.stopTime) viewer.clock.stopTime = Cesium12.JulianDate.fromIso8601(params.stopTime);
        if (params.currentTime) viewer.clock.currentTime = Cesium12.JulianDate.fromIso8601(params.currentTime);
        if (params.multiplier !== void 0) viewer.clock.multiplier = params.multiplier;
        if (params.shouldAnimate !== void 0) viewer.clock.shouldAnimate = params.shouldAnimate;
        if (params.clockRange) viewer.clock.clockRange = Cesium12.ClockRange[params.clockRange];
        break;
      case "setTime":
        if (params.time) viewer.clock.currentTime = Cesium12.JulianDate.fromIso8601(params.time);
        break;
      case "setMultiplier":
        if (params.multiplier !== void 0) viewer.clock.multiplier = params.multiplier;
        break;
    }
  }
  function setGlobeLighting(viewer, params) {
    if (params.enableLighting !== void 0) {
      viewer.scene.globe.enableLighting = params.enableLighting;
    }
    if (params.dynamicAtmosphereLighting !== void 0) {
      viewer.scene.globe.dynamicAtmosphereLighting = params.dynamicAtmosphereLighting;
    }
    if (params.dynamicAtmosphereLightingFromSun !== void 0) {
      viewer.scene.globe.dynamicAtmosphereLightingFromSun = params.dynamicAtmosphereLightingFromSun;
    }
  }

  // src/commands/scene.ts
  var Cesium13 = __toESM(require_cesium());
  function setSceneOptions(viewer, params) {
    const { scene } = viewer;
    if (params.fogEnabled !== void 0) scene.fog.enabled = params.fogEnabled;
    if (params.fogDensity !== void 0) scene.fog.density = params.fogDensity;
    if (params.fogMinimumBrightness !== void 0) scene.fog.minimumBrightness = params.fogMinimumBrightness;
    if (scene.skyAtmosphere) {
      if (params.skyAtmosphereShow !== void 0) scene.skyAtmosphere.show = params.skyAtmosphereShow;
      if (params.skyAtmosphereHueShift !== void 0) scene.skyAtmosphere.hueShift = params.skyAtmosphereHueShift;
      if (params.skyAtmosphereSaturationShift !== void 0) scene.skyAtmosphere.saturationShift = params.skyAtmosphereSaturationShift;
      if (params.skyAtmosphereBrightnessShift !== void 0) scene.skyAtmosphere.brightnessShift = params.skyAtmosphereBrightnessShift;
    }
    if (params.groundAtmosphereShow !== void 0) scene.globe.showGroundAtmosphere = params.groundAtmosphereShow;
    if (params.shadowsEnabled !== void 0) viewer.shadows = params.shadowsEnabled;
    if (params.shadowsSoftShadows !== void 0) scene.shadowMap.softShadows = params.shadowsSoftShadows;
    if (params.shadowsDarkness !== void 0) scene.shadowMap.darkness = params.shadowsDarkness;
    if (scene.sun && params.sunShow !== void 0) scene.sun.show = params.sunShow;
    if (scene.sun && params.sunGlowFactor !== void 0) scene.sun.glowFactor = params.sunGlowFactor;
    if (scene.moon && params.moonShow !== void 0) scene.moon.show = params.moonShow;
    if (params.depthTestAgainstTerrain !== void 0) scene.globe.depthTestAgainstTerrain = params.depthTestAgainstTerrain;
    if (params.backgroundColor !== void 0) scene.backgroundColor = parseColor(params.backgroundColor);
  }
  function setPostProcess(viewer, params) {
    const stages = viewer.scene.postProcessStages;
    if (params.bloom !== void 0) stages.bloom.enabled = params.bloom;
    if (params.bloom || stages.bloom.enabled) {
      const bloom = stages.bloom;
      if (params.bloomContrast !== void 0) bloom.uniforms.contrast = params.bloomContrast;
      if (params.bloomBrightness !== void 0) bloom.uniforms.brightness = params.bloomBrightness;
      if (params.bloomDelta !== void 0) bloom.uniforms.delta = params.bloomDelta;
      if (params.bloomSigma !== void 0) bloom.uniforms.sigma = params.bloomSigma;
      if (params.bloomStepSize !== void 0) bloom.uniforms.stepSize = params.bloomStepSize;
      if (params.bloomGlowOnly !== void 0) bloom.uniforms.glowOnly = params.bloomGlowOnly;
    }
    if (params.ambientOcclusion !== void 0) stages.ambientOcclusion.enabled = params.ambientOcclusion;
    if (params.ambientOcclusion || stages.ambientOcclusion.enabled) {
      const ao = stages.ambientOcclusion;
      if (params.aoIntensity !== void 0) ao.uniforms.intensity = params.aoIntensity;
      if (params.aoBias !== void 0) ao.uniforms.bias = params.aoBias;
      if (params.aoLengthCap !== void 0) ao.uniforms.lengthCap = params.aoLengthCap;
      if (params.aoStepSize !== void 0) ao.uniforms.stepSize = params.aoStepSize;
    }
    if (params.fxaa !== void 0) stages.fxaa.enabled = params.fxaa;
  }
  var EDGE_MODE_MAP = {
    surfaces_only: Cesium13.EdgeDisplayMode.SURFACES_ONLY,
    surfaces_and_edges: Cesium13.EdgeDisplayMode.SURFACES_AND_EDGES,
    edges_only: Cesium13.EdgeDisplayMode.EDGES_ONLY
  };
  function setEdgeDisplayMode(viewer, layerManager, params) {
    const mode = EDGE_MODE_MAP[params.mode];
    if (mode === void 0) {
      throw new Error(`Invalid edge display mode: ${params.mode}`);
    }
    let applied = 0;
    if (params.tilesetId) {
      const refs = layerManager.getCesiumRefs(params.tilesetId);
      if (refs?.tileset) {
        refs.tileset.edgeDisplayMode = mode;
        applied = 1;
      }
    } else {
      const primitives = viewer.scene.primitives;
      for (let i = 0; i < primitives.length; i++) {
        const p = primitives.get(i);
        if (p instanceof Cesium13.Cesium3DTileset) {
          p.edgeDisplayMode = mode;
          applied++;
        }
      }
    }
    return { applied };
  }

  // src/executors/animation.ts
  var animationExecutors = {
    createAnimation(params, bridge) {
      const entity = bridge.createAnimation(params);
      return {
        success: true,
        data: { entityId: entity.id },
        message: "Animation created"
      };
    },
    controlAnimation(params, bridge) {
      const input = params;
      bridge.controlAnimation(input.action);
      return { success: true, message: `Animation ${input.action}` };
    },
    removeAnimation(params, bridge) {
      const input = params;
      const removed = bridge.removeAnimation(input.entityId);
      return {
        success: removed,
        message: removed ? "Animation removed" : void 0,
        error: removed ? void 0 : `Animation entity not found: ${input.entityId}`
      };
    },
    listAnimations(_params, bridge) {
      const animations = bridge.listAnimations();
      return {
        success: true,
        data: { animations },
        message: `${animations.length} animations found`
      };
    },
    updateAnimationPath(params, bridge) {
      const updated = bridge.updateAnimationPath(
        params
      );
      return {
        success: updated,
        message: updated ? "Animation path updated" : void 0,
        error: updated ? void 0 : "Entity or path not found"
      };
    },
    trackEntity(params, bridge) {
      const input = params;
      bridge.trackEntity(input);
      return {
        success: true,
        message: input.entityId ? `Tracking entity ${input.entityId}` : "Tracking stopped"
      };
    },
    controlClock(params, bridge) {
      const input = params;
      bridge.controlClock(input);
      return { success: true, message: `Clock ${input.action} applied` };
    },
    setGlobeLighting(params, bridge) {
      bridge.setGlobeLighting(params);
      return { success: true, message: "Globe lighting updated" };
    }
  };

  // src/commands/bim.ts
  var Cesium14 = __toESM(require_cesium());
  function context(manager, layerId) {
    const refs = manager.getCesiumRefs(layerId);
    if (!refs?.tileset || !Number.isSafeInteger(refs.ionAssetId) || refs.ionAssetId <= 0) {
      throw new Error("BIM requires a managed 3D Tiles layer loaded with ionAssetId and an ion BIM/CAD database");
    }
    return refs;
  }
  function unchanged(manager, layerId, refs, signal) {
    signal?.throwIfAborted();
    if (manager.getCesiumRefs(layerId) !== refs) throw new Error("BIM layer was removed or replaced during the operation");
  }
  function elementId(value) {
    if (typeof value === "number" && !Number.isSafeInteger(value)) throw new Error("Element ID precision would be lost; use decimal string IDs");
    const id = String(value);
    if (!/^(0|[1-9]\d{0,19})$/.test(id)) throw new Error("Invalid BIM element ID: expected a decimal string");
    return id;
  }
  function filterText(filter) {
    if (filter === void 0) return void 0;
    const text = typeof filter === "string" ? filter : JSON.stringify(filter);
    if (!text || text.length > 8192) throw new Error("BIM filter must contain at most 8192 characters");
    return text;
  }
  async function request(manager, layerId, path, query, signal, versioned = true) {
    const refs = context(manager, layerId);
    const data = await ionAssetRequest(refs.ionAssetId, path, query, signal, versioned);
    unchanged(manager, layerId, refs, signal);
    return data;
  }
  async function ionAssetRequest(assetId, path, query, signal, versioned = true) {
    signal?.throwIfAborted();
    const server = Cesium14.Ion.defaultServer;
    const base = new URL(typeof server === "string" ? server : server.url);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    if (base.username || base.password || base.search || base.hash || !(base.protocol === "https:" || base.protocol === "http:" && loopback)) throw new Error("Invalid ion server URL");
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    const url = new URL(`${versioned ? "v1/" : ""}assets/${assetId}/${path}`, base);
    for (const [key, value] of Object.entries(query)) if (value !== void 0) url.searchParams.set(key, String(value));
    const token = Cesium14.Ion.defaultAccessToken;
    if (!token) throw new Error("Configure an ion access token with read permission before querying BIM elements");
    return readIonJson(url, token, signal);
  }
  async function readIonJson(url, token, signal) {
    let response;
    try {
      response = await fetch(url.href, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15e3)]) : AbortSignal.timeout(15e3)
      });
    } catch {
      signal?.throwIfAborted();
      throw new Error("ion BIM request failed or timed out; check network access and asset permissions");
    }
    signal?.throwIfAborted();
    if (!response.ok) throw new Error(`ion BIM request failed (HTTP ${response.status}); verify asset database support and token read permission`);
    const reader = response.body?.getReader();
    if (!reader) throw new Error("Empty ion BIM response");
    const chunks = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 4 * 1024 * 1024) {
        await reader.cancel();
        throw new Error("ion BIM response exceeds 4 MiB; reduce page size");
      }
      chunks.push(value);
    }
    signal?.throwIfAborted();
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    let data;
    try {
      data = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      throw new Error("Invalid JSON from ion BIM service");
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid ion BIM response");
    return data;
  }
  function pageQuery(params) {
    const { top = 100, continuationToken } = params;
    if (!Number.isSafeInteger(top) || top < 1 || top > 1e3) throw new Error("BIM page size must be 1\u20131000");
    if (continuationToken !== void 0 && (typeof continuationToken !== "string" || !continuationToken || continuationToken.length > 8192)) throw new Error("Invalid BIM cursor");
    return { top, continuationToken };
  }
  function pageResult(params, data, map) {
    if (!Array.isArray(data.items) || data.items.length > (params.top ?? 100)) throw new Error("Invalid BIM element page");
    if (data.continuationToken != null && typeof data.continuationToken !== "string") throw new Error("Invalid BIM continuation token");
    if (data.total != null && (!Number.isSafeInteger(data.total) || data.total < 0)) throw new Error("Invalid BIM element total");
    return { layerId: params.layerId, items: data.items.map(map), total: data.total ?? null, ...data.continuationToken ? { continuationToken: data.continuationToken } : {} };
  }
  function validKey(key) {
    return typeof key === "string" && key.trim().length > 0 && key.length <= 500;
  }
  function validType(type) {
    return type === "number" || type === "string" || type === "boolean";
  }
  async function getBimPropertyIndexStatus(manager, params, signal) {
    const { status, requestedAt, updatedAt } = await request(manager, params.layerId, "elements/property-index", {}, signal);
    if (typeof status !== "string" || !status) throw new Error("Invalid BIM index status");
    return { layerId: params.layerId, status, requestedAt, updatedAt };
  }
  async function listBimProperties(manager, params, signal) {
    const data = await request(manager, params.layerId, "elements/properties", pageQuery(params), signal);
    return pageResult(params, data, ({ propertyKey, type }) => {
      if (!validKey(propertyKey) || !validType(type)) throw new Error("Invalid BIM property definition");
      return { propertyKey, type };
    });
  }
  async function listBimPropertyValues(manager, params, signal) {
    const { propertyKey, type } = params;
    if (!validKey(propertyKey) || !validType(type)) throw new Error("Supply a property key and type from listBimProperties");
    const data = await request(manager, params.layerId, "elements/properties/values", { ...pageQuery(params), propertyKey, type }, signal);
    return { propertyKey, type, ...pageResult(params, data, ({ value, displayValue, units }) => {
      if (value != null && typeof value !== type) throw new Error("Unexpected BIM property value type");
      return { value, displayValue, units: units ?? null };
    }) };
  }
  async function listBimRevisions(manager, params, signal) {
    const { layerId, page = 1, limit = 100 } = params;
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1e3 || !Number.isSafeInteger(page) || page < 1) throw new Error("Invalid BIM revision page or limit");
    const data = await request(manager, layerId, "tileset-revisions", { page, limit }, signal);
    if (!Array.isArray(data.items) || data.items.length > limit) throw new Error("Invalid ion revision list");
    const items = data.items.map(({ assetId, name, creationTimestamp }) => {
      if (!Number.isSafeInteger(assetId) || assetId < 1) throw new Error("Invalid revision asset ID");
      return { assetId, name, creationTimestamp };
    });
    return { layerId, page, items };
  }
  async function queryBimElements(manager, params, signal) {
    const keys = params.includeProperties;
    if (keys !== void 0 && (!Array.isArray(keys) || keys.length > 20 || !keys.every(validKey) || new Set(keys).size !== keys.length)) throw new Error("Supply up to 20 unique property keys");
    const data = await request(manager, params.layerId, "elements", {
      ...pageQuery(params),
      filter: filterText(params.filter),
      includeProperties: keys?.length ? JSON.stringify(keys) : void 0
    }, signal);
    return pageResult(params, data, (item) => ({ ...item, id: elementId(item.id) }));
  }
  async function getBimElement(manager, params, signal) {
    const id = elementId(params.elementId);
    const data = await request(manager, params.layerId, `elements/${id}`, {}, signal);
    if (elementId(data.id) !== id) throw new Error("ion returned a different BIM element");
    return { ...data, id };
  }
  async function getBimTree(manager, params, signal) {
    const data = await request(manager, params.layerId, "tree/children", { nodeKey: params.nodeKey }, signal);
    if (!Array.isArray(data.nodes)) throw new Error("Invalid BIM tree response");
    const nodes = data.nodes.map((node) => {
      if (typeof node.key !== "string" || typeof node.label !== "string" || typeof node.hasChildren !== "boolean" || !["subject", "model", "category", "element"].includes(String(node.kind))) throw new Error("Invalid BIM tree node");
      return { key: node.key, label: node.label, hasChildren: node.hasChildren, kind: node.kind, ...node.id != null ? { id: elementId(node.id) } : {} };
    });
    return { layerId: params.layerId, nodes };
  }
  async function getBimElementParents(manager, params, signal) {
    const data = await request(manager, params.layerId, "tree/parents", { elementId: elementId(params.elementId) }, signal);
    if (!Array.isArray(data.path)) throw new Error("Invalid BIM parent path");
    const path = data.path.map((node) => {
      if (!["subject", "model", "category", "element"].includes(String(node.kind))) throw new Error("Invalid BIM parent kind");
      return { kind: node.kind, id: elementId(node.id) };
    });
    return { layerId: params.layerId, path };
  }
  async function snapBimElement(viewer, manager, params, signal) {
    const refs = context(manager, params.layerId);
    const id = elementId(params.elementId);
    if (!Cesium14.Matrix4.equals(refs.tileset.modelMatrix, Cesium14.Matrix4.IDENTITY)) throw new Error("Server snapping requires untransformed ion geometry; reset heightOffset/modelMatrix");
    signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(2e4)]) : AbortSignal.timeout(2e4);
    const data = await request(manager, params.layerId, "ecef", {}, signal, false);
    const values = data.ecefTransform?.flat();
    if (!Array.isArray(values) || values.length !== 16 || !values.every(Number.isFinite)) throw new Error("BIM asset has no valid ECEF transform for precise snapping");
    const server = Cesium14.Ion.defaultServer;
    const base = typeof server === "string" ? server : server.url;
    const resource = new Cesium14.Resource({ url: new URL(`assets/${refs.ionAssetId}/`, base.endsWith("/") ? base : base + "/").href, headers: { Authorization: `Bearer ${Cesium14.Ion.defaultAccessToken}` } });
    const service = new Cesium14.IonSnapService({ assetId: refs.ionAssetId, resource, ecefTransform: Cesium14.Matrix4.fromRowMajorArray(values) });
    let hit;
    try {
      hit = await awaitOperation(service.snap({ elementId: `0x${BigInt(id).toString(16)}`, testPoint: worldPosition(params.position), camera: viewer.camera, canvasWidth: viewer.scene.canvas.clientWidth, canvasHeight: viewer.scene.canvas.clientHeight, snapAperture: params.snapAperture }), signal);
    } catch {
      signal.throwIfAborted();
      throw new Error("ion precise snap failed; verify BIM geometry support and asset read permission");
    }
    unchanged(manager, params.layerId, refs, signal);
    return hit?.snapPoint ? { layerId: params.layerId, elementId: id, snapped: true, position: geographicPosition(hit.snapPoint), geometryType: hit.geometryType } : { layerId: params.layerId, elementId: id, snapped: false };
  }
  async function aggregateBimElements(manager, params, signal) {
    if (!Array.isArray(params.propertyKeys) || !params.propertyKeys.length || params.propertyKeys.length > 20 || params.propertyKeys.some((key) => typeof key !== "string" || !key || key.length > 500) || new Set(params.propertyKeys).size !== params.propertyKeys.length) throw new Error("Supply 1\u201320 unique numeric property keys");
    const data = await request(manager, params.layerId, "elements/aggregate", { aggregations: JSON.stringify(params.propertyKeys), filter: filterText(params.filter) }, signal);
    if (!Array.isArray(data.aggregations) || !Number.isSafeInteger(data.total) || data.total < 0) throw new Error("Invalid BIM aggregation response");
    const aggregations = data.aggregations.map((row) => {
      const propertyKey = row.key ?? row.propertyKey;
      if (typeof propertyKey !== "string" || !params.propertyKeys.includes(propertyKey) || !Number.isSafeInteger(row.count) || Number(row.count) < 0 || !Number.isFinite(row.sum) || ["min", "max", "avg"].some((key) => row[key] == null ? row.count !== 0 : !Number.isFinite(row[key]))) throw new Error("Invalid BIM aggregation values");
      return { propertyKey, count: row.count, min: row.min ?? null, max: row.max ?? null, avg: row.avg ?? null, sum: row.sum };
    });
    if (aggregations.length !== params.propertyKeys.length || new Set(aggregations.map((row) => row.propertyKey)).size !== params.propertyKeys.length) throw new Error("Incomplete BIM aggregations");
    return { layerId: params.layerId, total: data.total, aggregations, scope: "all-matching-elements", units: "Source property units; no conversion or mixed-unit normalization is performed" };
  }
  function clearBimSelection(viewer, manager, params) {
    const refs = context(manager, params.layerId);
    refs.bimRevision = (refs.bimRevision ?? 0) + 1;
    refs.bimFocusRevision = (refs.bimFocusRevision ?? 0) + 1;
    if (refs.bimSelectionStyle && refs.tileset.style === refs.bimSelectionStyle) refs.tileset.style = refs.bimBaseStyle;
    refs.bimSelectionStyle = void 0;
    refs.bimBaseStyle = void 0;
    viewer.scene.requestRender();
    return { layerId: params.layerId, cleared: true };
  }
  function selectBimElements(viewer, manager, params) {
    const refs = context(manager, params.layerId);
    if (!Array.isArray(params.elementIds) || params.elementIds.length > 1e4) throw new Error("BIM selection limit is 10000 elements");
    const ids = new Set(params.elementIds.map(elementId));
    const color = Cesium14.Color.fromCssColorString(params.color ?? "#ffff00");
    if (!color) throw new Error("Invalid BIM highlight color");
    const base = refs.bimSelectionStyle && refs.tileset.style === refs.bimSelectionStyle ? refs.bimBaseStyle : refs.tileset.style;
    const style = new Cesium14.Cesium3DTileStyle(base?.style);
    const matches = (feature) => {
      try {
        return ids.has(elementId(feature.getProperty("element")));
      } catch {
        return false;
      }
    };
    style.show = { evaluate: (feature) => Boolean(base?.show?.evaluate(feature) ?? true) && (!params.isolate || matches(feature)), evaluateColor: () => Cesium14.Color.WHITE };
    const evaluateColor = (feature, result) => matches(feature) ? Cesium14.Color.clone(color, result) : base?.color?.evaluateColor(feature, result) ?? Cesium14.Color.clone(Cesium14.Color.WHITE, result);
    style.color = { evaluateColor, evaluate: (feature) => evaluateColor(feature, new Cesium14.Color()) };
    refs.bimBaseStyle = base;
    refs.bimRevision = (refs.bimRevision ?? 0) + 1;
    refs.bimSelectionStyle = style;
    refs.tileset.style = style;
    viewer.scene.requestRender();
    return { layerId: params.layerId, selected: ids.size, isolate: params.isolate ?? false, scope: "element-ids", renderedCount: "Depends on visible streamed tiles" };
  }
  async function filterBimElements(viewer, manager, params, signal) {
    const refs = context(manager, params.layerId);
    signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(25e3)]) : AbortSignal.timeout(25e3);
    const revision = refs.bimRevision = (refs.bimRevision ?? 0) + 1;
    const bound = params.maxElements ?? 5e3;
    if (!Number.isSafeInteger(bound) || bound < 1 || bound > 1e4) throw new Error("Visual BIM filter limit must be 1\u201310000");
    const ids = /* @__PURE__ */ new Set();
    const cursors = /* @__PURE__ */ new Set();
    let continuationToken;
    do {
      const page = await queryBimElements(manager, { layerId: params.layerId, filter: params.filter, top: Math.min(1e3, bound - ids.size + 1), continuationToken }, signal);
      for (const item of page.items) ids.add(item.id);
      if (ids.size > bound || page.total !== null && page.total > bound || ids.size === bound && page.continuationToken) throw new Error("Visual filter exceeds element limit; narrow the filter. Previous selection is unchanged");
      continuationToken = page.continuationToken;
      if (!continuationToken && page.total !== null && ids.size !== page.total) throw new Error("Incomplete BIM filter response; previous selection is unchanged");
      if (continuationToken && (cursors.has(continuationToken) || cursors.size >= 100)) throw new Error("Cannot complete BIM pagination; previous selection is unchanged");
      if (continuationToken) cursors.add(continuationToken);
    } while (continuationToken);
    unchanged(manager, params.layerId, refs, signal);
    if (refs.bimRevision !== revision) throw new Error("BIM selection changed while filtering; stale filter discarded");
    return selectBimElements(viewer, manager, { layerId: params.layerId, elementIds: [...ids], isolate: true, color: params.color });
  }
  async function focusBimElements(viewer, manager, params, signal) {
    const refs = context(manager, params.layerId);
    signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(25e3)]) : AbortSignal.timeout(25e3);
    const revision = refs.bimFocusRevision = (refs.bimFocusRevision ?? 0) + 1;
    if (!Array.isArray(params.elementIds) || !params.elementIds.length || params.elementIds.length > 50) throw new Error("Focus requires 1\u201350 BIM element IDs");
    const ids = [...new Set(params.elementIds.map(elementId))];
    const spheres = [];
    const unlocatedIds = [];
    for (let offset2 = 0; offset2 < ids.length; offset2 += 5) {
      const elements = await Promise.all(ids.slice(offset2, offset2 + 5).map((id) => getBimElement(manager, { layerId: params.layerId, elementId: id }, signal)));
      for (const element of elements) {
        const center = element.location?.center;
        const radius = element.location?.radius ?? 0;
        if (!center || !Number.isFinite(center.longitude) || Math.abs(center.longitude) > 180 || !Number.isFinite(center.latitude) || Math.abs(center.latitude) > 90 || !Number.isFinite(center.height ?? 0) || !Number.isFinite(radius) || radius < 0) {
          unlocatedIds.push(element.id);
          continue;
        }
        spheres.push(Cesium14.BoundingSphere.transform(new Cesium14.BoundingSphere(Cesium14.Cartesian3.fromDegrees(center.longitude, center.latitude, center.height ?? 0), radius), refs.tileset.modelMatrix));
      }
    }
    unchanged(manager, params.layerId, refs, signal);
    if (refs.bimFocusRevision !== revision) throw new Error("A newer BIM focus operation superseded this request");
    if (!spheres.length) throw new Error("No queried BIM elements have valid geolocation; camera unchanged");
    const sphere = Cesium14.BoundingSphere.fromBoundingSpheres(spheres);
    const offset = new Cesium14.HeadingPitchRange(0, -Math.PI / 4, Math.max(sphere.radius * 3, 10));
    if (params.duration === 0) {
      viewer.camera.viewBoundingSphere(sphere, offset);
      viewer.camera.lookAtTransform(Cesium14.Matrix4.IDENTITY);
    } else viewer.camera.flyToBoundingSphere(sphere, { duration: params.duration ?? 1.5, offset });
    viewer.scene.requestRender();
    return { layerId: params.layerId, focused: spheres.length, unlocatedIds, radius: sphere.radius };
  }

  // src/commands/bim-changes.ts
  var Cesium15 = __toESM(require_cesium());
  var operations = ["Inserted", "Updated", "Deleted"];
  async function openReport(reportAssetId, signal) {
    if (!Number.isSafeInteger(reportAssetId) || reportAssetId < 1) throw new Error("Expected a positive report asset ID");
    const endpoint = await ionAssetRequest(reportAssetId, "endpoint", {}, signal);
    if (endpoint.type !== "CHANGE_DETECTION" || typeof endpoint.accessToken !== "string" || !endpoint.accessToken || typeof endpoint.url !== "string") {
      throw new Error("Use a completed ion CHANGE_DETECTION report asset");
    }
    if (!URL.canParse(endpoint.url)) throw new Error("Invalid ion report endpoint");
    const url = new URL(endpoint.url);
    if (url.protocol !== "https:" || url.username || url.password || !url.pathname.endsWith("/report.json")) throw new Error("Invalid ion report endpoint");
    const base = new URL("paginated/report.json", url);
    return async (page, filter) => {
      if (!Number.isSafeInteger(page) || page < 1 || filter !== void 0 && !operations.includes(filter)) throw new Error("Invalid report page or filter");
      const target = new URL(base);
      if (page > 1) target.searchParams.set("page", String(page));
      if (filter) target.searchParams.set("filter", filter);
      const data = await readIonJson(target, endpoint.accessToken, signal);
      if (!Array.isArray(data.items) || data.items.length > 1e3) throw new Error("Invalid ion change report");
      const items = data.items.map(({ id, operation }) => {
        if (!operations.includes(operation) || filter && operation !== filter) throw new Error("Invalid report operation");
        return { id: elementId(id), operation };
      });
      if (data.next != null) {
        if (typeof data.next !== "string" || !URL.canParse(data.next, base)) throw new Error("Invalid report pagination");
        const next = new URL(data.next, base);
        if (next.origin !== base.origin || next.pathname !== base.pathname || next.searchParams.get("page") !== String(page + 1) || (next.searchParams.get("filter") ?? void 0) !== filter || !items.length) throw new Error("Invalid report pagination");
      }
      return { reportAssetId, page, items, nextPage: data.next == null ? null : page + 1 };
    };
  }
  async function listBimChanges(params, signal) {
    const read = await openReport(params.reportAssetId, signal);
    return read(params.page ?? 1, params.filter);
  }
  function prepareStyle(refs, colors, isolate) {
    const base = refs.bimSelectionStyle && refs.tileset.style === refs.bimSelectionStyle ? refs.bimBaseStyle : refs.tileset.style;
    const style = new Cesium15.Cesium3DTileStyle(base?.style);
    function lookup(feature) {
      const id = feature.getProperty("element");
      return id == null ? void 0 : colors.get(String(id));
    }
    style.show = {
      evaluate: (feature) => Boolean(base?.show?.evaluate(feature) ?? true) && (!isolate || !!lookup(feature)),
      evaluateColor: () => Cesium15.Color.WHITE
    };
    const evaluateColor = (feature, result) => {
      const color = lookup(feature);
      return color ? Cesium15.Color.clone(color, result) : base?.color?.evaluateColor(feature, result) ?? Cesium15.Color.clone(Cesium15.Color.WHITE, result);
    };
    style.color = { evaluateColor, evaluate: (feature) => evaluateColor(feature, new Cesium15.Color()) };
    return { base, style };
  }
  async function visualizeBimChanges(viewer, manager, params, signal) {
    const { previousLayerId, latestLayerId, reportAssetId, maxElements = 5e3 } = params;
    const previous = context(manager, previousLayerId);
    const latest = context(manager, latestLayerId);
    if (previous.ionAssetId === latest.ionAssetId) throw new Error("Choose two different BIM revisions");
    if (!Number.isSafeInteger(maxElements) || maxElements < 1 || maxElements > 1e4) throw new Error("Invalid change limit");
    const palette = {
      Inserted: Cesium15.Color.fromCssColorString(params.insertedColor ?? "lime"),
      Updated: Cesium15.Color.fromCssColorString(params.updatedColor ?? "yellow"),
      Deleted: Cesium15.Color.fromCssColorString(params.deletedColor ?? "red")
    };
    if (Object.values(palette).some((color) => !color)) throw new Error("Invalid change highlight color");
    const before = previous.bimRevision = (previous.bimRevision ?? 0) + 1;
    const after = latest.bimRevision = (latest.bimRevision ?? 0) + 1;
    signal = signal ? AbortSignal.any([signal, AbortSignal.timeout(25e3)]) : AbortSignal.timeout(25e3);
    const revisions = await listBimRevisions(manager, { layerId: latestLayerId, limit: 1e3 }, signal);
    const ids = revisions.items.map((item) => item.assetId);
    if (!ids.includes(latest.ionAssetId) || ids.indexOf(previous.ionAssetId) <= ids.indexOf(latest.ionAssetId)) {
      throw new Error("Expected related BIM revisions in chronological order (latest 1000 revisions)");
    }
    const read = await openReport(reportAssetId, signal);
    const counts = { Inserted: 0, Updated: 0, Deleted: 0 };
    const removed = /* @__PURE__ */ new Map();
    const changed = /* @__PURE__ */ new Map();
    for (let page = 1; ; page++) {
      const { items, nextPage } = await read(page);
      for (const { id, operation } of items) {
        if (removed.has(id) || changed.has(id)) throw new Error("Duplicate change ID in report");
        if (removed.size + changed.size >= maxElements) throw new Error("Change limit exceeded. Previous styles retained");
        const target = operation === "Deleted" ? removed : changed;
        target.set(id, palette[operation]);
        counts[operation]++;
      }
      if (!nextPage) break;
      if (page >= 100) throw new Error("Report pagination limit exceeded");
    }
    unchanged(manager, previousLayerId, previous, signal);
    unchanged(manager, latestLayerId, latest, signal);
    if (before !== previous.bimRevision || after !== latest.bimRevision) throw new Error("BIM selection changed while loading report");
    const plans = [
      { refs: previous, ...prepareStyle(previous, removed, true) },
      { refs: latest, ...prepareStyle(latest, changed, params.isolate ?? false) }
    ];
    for (const { refs, base, style } of plans) {
      refs.bimBaseStyle = base;
      refs.bimSelectionStyle = style;
      refs.tileset.style = style;
    }
    viewer.scene.requestRender();
    return {
      reportAssetId,
      previousLayerId,
      latestLayerId,
      counts,
      scope: "Full report counts, not visible geometry. Check that the selected report belongs to this revision pair.",
      restore: "Call clearBimSelection once per layer"
    };
  }

  // src/executors/bim.ts
  var bimExecutors = {
    async getBimPropertyIndexStatus(params, bridge, context2 = {}) {
      return { success: true, data: await getBimPropertyIndexStatus(bridge.layerManager, params, context2.signal) };
    },
    async listBimProperties(params, bridge, context2 = {}) {
      return { success: true, data: await listBimProperties(bridge.layerManager, params, context2.signal) };
    },
    async listBimPropertyValues(params, bridge, context2 = {}) {
      return { success: true, data: await listBimPropertyValues(bridge.layerManager, params, context2.signal) };
    },
    async listBimRevisions(params, bridge, context2 = {}) {
      return { success: true, data: await listBimRevisions(bridge.layerManager, params, context2.signal) };
    },
    async listBimChanges(params, bridge, context2 = {}) {
      return { success: true, data: await listBimChanges(params, context2.signal) };
    },
    async visualizeBimChanges(params, bridge, context2 = {}) {
      return { success: true, data: await visualizeBimChanges(bridge.viewer, bridge.layerManager, params, context2.signal) };
    },
    async getBimTree(params, bridge, context2 = {}) {
      return { success: true, data: await getBimTree(bridge.layerManager, params, context2.signal) };
    },
    async getBimElementParents(params, bridge, context2 = {}) {
      return { success: true, data: await getBimElementParents(bridge.layerManager, params, context2.signal) };
    },
    async queryBimElements(params, bridge, context2 = {}) {
      return { success: true, data: await queryBimElements(bridge.layerManager, params, context2.signal) };
    },
    async getBimElement(params, bridge, context2 = {}) {
      return { success: true, data: await getBimElement(bridge.layerManager, params, context2.signal) };
    },
    async aggregateBimElements(params, bridge, context2 = {}) {
      return { success: true, data: await aggregateBimElements(bridge.layerManager, params, context2.signal) };
    },
    async focusBimElements(params, bridge, context2 = {}) {
      return { success: true, data: await focusBimElements(bridge.viewer, bridge.layerManager, params, context2.signal) };
    },
    selectBimElements(params, bridge) {
      return { success: true, data: selectBimElements(bridge.viewer, bridge.layerManager, params) };
    },
    async filterBimElements(params, bridge, context2 = {}) {
      return { success: true, data: await filterBimElements(bridge.viewer, bridge.layerManager, params, context2.signal) };
    },
    clearBimSelection(params, bridge) {
      return { success: true, data: clearBimSelection(bridge.viewer, bridge.layerManager, params) };
    },
    async snapBimElement(params, bridge, context2 = {}) {
      return { success: true, data: await snapBimElement(bridge.viewer, bridge.layerManager, params, context2.signal) };
    }
  };

  // src/executors/geometry.ts
  var geometryExecutors = {
    updateVectorCollection(params, bridge) {
      return { success: true, data: updateVectorCollection(bridge.viewer, bridge.layerManager, params) };
    },
    setTilesetOptions(params, bridge) {
      return { success: true, data: setTilesetOptions(bridge.viewer, bridge.layerManager, params) };
    },
    snapToGeometry(params, bridge) {
      return { success: true, data: snapToGeometry(bridge.viewer, params) };
    },
    measureSnappedDistance(params, bridge) {
      return { success: true, data: measureSnappedDistance(bridge.viewer, params) };
    },
    setClippingPolygons(params, bridge) {
      return { success: true, data: setClippingPolygons(bridge.viewer, bridge.layerManager, params) };
    }
  };

  // src/executors/camera.ts
  var cameraExecutors = {
    lookAtTransform(params, bridge) {
      bridge.lookAtTransform(params);
      return { success: true, message: "Camera lookAtTransform applied" };
    },
    startOrbit(params, bridge) {
      bridge.startOrbit(params);
      return { success: true, message: "Orbit started" };
    },
    stopOrbit(_params, bridge) {
      bridge.stopOrbit();
      return { success: true, message: "Orbit stopped" };
    },
    setCameraOptions(params, bridge) {
      bridge.setCameraOptions(params);
      return { success: true, message: "Camera options updated" };
    }
  };

  // src/executors/entity.ts
  var entityExecutors = {
    addMarker(params, bridge) {
      const entity = bridge.addMarker(params);
      return {
        success: true,
        data: { entityId: entity.id },
        message: "Marker added"
      };
    },
    addLabel(params, bridge) {
      const count = bridge.addLabel(
        params
      );
      return {
        success: true,
        data: { labelCount: count },
        message: `${count} labels added`
      };
    },
    addModel(params, bridge) {
      const entity = bridge.addModel(params);
      return {
        success: true,
        data: { entityId: entity.id },
        message: "Model added"
      };
    },
    addPolygon(params, bridge) {
      const entity = bridge.addPolygon(params);
      return {
        success: true,
        data: { entityId: entity.id },
        message: "Polygon added"
      };
    },
    addPolyline(params, bridge) {
      const entity = bridge.addPolyline(params);
      return {
        success: true,
        data: { entityId: entity.id },
        message: "Polyline added"
      };
    },
    updateEntity(params, bridge) {
      const input = params;
      const updated = bridge.updateEntity(input);
      return {
        success: updated,
        ...updated ? { message: "Entity updated" } : { error: `Entity not found: ${input.entityId}` }
      };
    },
    removeEntity(params, bridge) {
      const input = params;
      const removed = bridge.removeEntity(input.entityId);
      return {
        success: removed,
        ...removed ? { message: "Entity removed" } : { error: `Entity not found: ${input.entityId}` }
      };
    },
    batchAddEntities(params, bridge) {
      const result = bridge.batchAddEntities(params);
      return {
        success: true,
        data: result,
        message: `${result.entityIds.length} entities added`
      };
    },
    queryEntities(params, bridge) {
      const entities = bridge.queryEntities(params);
      return {
        success: true,
        data: { entities },
        message: `${entities.length} entities found`
      };
    },
    getEntityProperties(params, bridge) {
      const result = bridge.getEntityProperties(
        params
      );
      return {
        success: true,
        data: result,
        message: `Properties for entity '${result.entityId}'`
      };
    }
  };

  // src/executors/entity-ext.ts
  var entityExtExecutors = {
    addBillboard(params, bridge) {
      const entity = bridge.addBillboard(params);
      return { success: true, data: { entityId: entity.id }, message: "Billboard added" };
    },
    addBox(params, bridge) {
      const entity = bridge.addBox(params);
      return { success: true, data: { entityId: entity.id }, message: "Box added" };
    },
    addCorridor(params, bridge) {
      const entity = bridge.addCorridor(params);
      return { success: true, data: { entityId: entity.id }, message: "Corridor added" };
    },
    addCylinder(params, bridge) {
      const entity = bridge.addCylinder(params);
      return { success: true, data: { entityId: entity.id }, message: "Cylinder added" };
    },
    addEllipse(params, bridge) {
      const entity = bridge.addEllipse(params);
      return { success: true, data: { entityId: entity.id }, message: "Ellipse added" };
    },
    addRectangle(params, bridge) {
      const entity = bridge.addRectangle(params);
      return { success: true, data: { entityId: entity.id }, message: "Rectangle added" };
    },
    addWall(params, bridge) {
      const entity = bridge.addWall(params);
      return { success: true, data: { entityId: entity.id }, message: "Wall added" };
    }
  };

  // src/executors/heatmap.ts
  var heatmapExecutors = {
    async addHeatmap(params, bridge, context2 = {}) {
      const info = await bridge.addHeatmap(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `Heatmap '${info.name}' added`
      };
    }
  };

  // src/executors/interaction.ts
  var interactionExecutors = {
    async screenshot(_params, bridge, context2 = {}) {
      const result = await bridge.screenshot(context2.signal);
      return {
        success: true,
        data: result,
        message: "Screenshot captured"
      };
    },
    highlight(params, bridge) {
      const input = params;
      bridge.highlight(input);
      return {
        success: true,
        message: input.clear ? "Highlight cleared" : "Features highlighted"
      };
    },
    measure(params, bridge) {
      const result = bridge.measure(params);
      return {
        success: true,
        data: result,
        message: `Measurement complete: ${result.value} ${result.unit}`
      };
    }
  };

  // src/executors/layer.ts
  var layerExecutors = {
    async addGeoJsonLayer(params, bridge, context2 = {}) {
      const info = await bridge.addGeoJsonLayer(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `GeoJSON layer '${info.name}' added`
      };
    },
    async addGeoJsonPrimitive(params, bridge, context2 = {}) {
      const info = await bridge.addGeoJsonPrimitive(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `GeoJSON primitive '${info.name}' added`
      };
    },
    listLayers(_params, bridge) {
      const layers = bridge.listLayers();
      return {
        success: true,
        data: { layers },
        message: `${layers.length} layers found`
      };
    },
    getLayerSchema(params, bridge) {
      const result = bridge.getLayerSchema(params);
      return {
        success: true,
        data: result,
        message: `Layer '${result.layerName}' has ${result.fields.length} fields, ${result.entityCount} entities`
      };
    },
    getSelectedTileFeature(_params, bridge) {
      return { success: true, data: { feature: bridge.layerManager.getSelectedTileFeature() } };
    },
    removeLayer(params, bridge) {
      const id = params.id;
      bridge.removeLayer(id);
      return { success: true, message: `Layer '${id}' removed` };
    },
    clearAll(_params, bridge) {
      const result = bridge.clearAll();
      return {
        success: true,
        data: result,
        message: `Cleared ${result.removedLayers} layers and ${result.removedEntities} entities`
      };
    },
    setLayerVisibility(params, bridge) {
      const id = params.id;
      const visible = params.visible;
      bridge.setLayerVisibility(id, visible);
      return {
        success: true,
        message: `Layer '${id}' visibility set to ${visible}`
      };
    },
    updateLayerStyle(params, bridge) {
      const input = params;
      if (bridge.layerManager.getCesiumRefs(input.layerId)?.tileset && !input.tileStyle) {
        return { success: false, error: `Vector 3D Tiles and MVT require tileStyle, for example { color: "color('#ff8800')", lineWidth: 7 }. layerStyle is only for GeoJSON entities.` };
      }
      const updated = bridge.updateLayerStyle(input);
      return {
        success: updated,
        ...updated ? { message: "Layer style updated" } : { error: `\u56FE\u5C42\u672A\u627E\u5230\u6216\u4E0D\u652F\u6301\u6837\u5F0F\u4FEE\u6539: ${input.layerId}` }
      };
    },
    setBasemap(params, bridge) {
      const basemap = bridge.setBasemap(params);
      return {
        success: true,
        data: { basemap },
        message: `Basemap provider set to '${basemap}'; imagery tiles load asynchronously`
      };
    }
  };

  // src/executors/scene.ts
  var sceneExecutors = {
    setSceneOptions(params, bridge) {
      bridge.setSceneOptions(params);
      return { success: true, message: "Scene options updated" };
    },
    setPostProcess(params, bridge) {
      bridge.setPostProcess(params);
      return { success: true, message: "Post-processing effects updated" };
    }
  };

  // src/executors/tiles.ts
  var tilesExecutors = {
    listFeatureLayers(params, bridge) {
      return { success: true, data: bridge.layerManager.listFeatureLayers(params.layerId) };
    },
    setFeatureLayerVisibility(params, bridge) {
      return { success: true, data: bridge.layerManager.setFeatureLayerVisibility(params) };
    },
    setGaussianSplatShader(params, bridge) {
      return { success: true, data: bridge.layerManager.setGaussianSplatShader(params) };
    },
    async load3dTiles(params, bridge, context2 = {}) {
      const info = await bridge.load3dTiles(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `3D Tiles '${info.name}' loaded`
      };
    },
    async loadVectorTiles(params, bridge, context2 = {}) {
      return { success: true, data: await bridge.loadVectorTiles(params, context2.signal) };
    },
    async load3dGaussianSplat(params, bridge, context2 = {}) {
      const info = await bridge.load3dGaussianSplat(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `3D Gaussian Splat '${info.name}' loaded`
      };
    },
    async loadTerrain(params, bridge, context2 = {}) {
      await bridge.loadTerrain(params, context2.signal);
      return { success: true, message: "Terrain provider updated" };
    },
    async loadImageryService(params, bridge, context2 = {}) {
      const info = await bridge.loadImageryService(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `Imagery service '${info.name}' loaded`
      };
    },
    async loadCzml(params, bridge, context2 = {}) {
      const info = await bridge.loadCzml(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `CZML data source '${info.name}' loaded`
      };
    },
    async loadKml(params, bridge, context2 = {}) {
      const info = await bridge.loadKml(params, context2.signal);
      return {
        success: true,
        data: info,
        message: `KML data source '${info.name}' loaded`
      };
    },
    setEdgeDisplayMode(params, bridge) {
      const result = bridge.setEdgeDisplayMode(
        params
      );
      return {
        success: true,
        data: result,
        message: `Edge display mode set on ${result.applied} tileset(s)`
      };
    }
  };

  // src/executors/trajectory.ts
  var trajectoryExecutors = {
    playTrajectory(params, bridge) {
      const result = bridge.playTrajectory(
        params
      );
      return {
        success: true,
        data: { entityId: result.entityId },
        message: "Trajectory playback started"
      };
    }
  };

  // src/executors/view.ts
  var viewExecutors = {
    async flyTo(params, bridge, context2 = {}) {
      await bridge.flyTo(params, context2.signal);
      return { success: true, message: "Camera flew to target position" };
    },
    setView(params, bridge) {
      bridge.setView(params);
      return { success: true, message: "Camera view set" };
    },
    getView(_params, bridge) {
      return {
        success: true,
        data: bridge.getView(),
        message: "Current view state retrieved"
      };
    },
    async zoomToExtent(params, bridge, context2 = {}) {
      await bridge.zoomToExtent(params, context2.signal);
      return { success: true, message: "Zoomed to extent" };
    },
    saveViewpoint(params, bridge) {
      const viewpoint = params;
      const state = bridge.saveViewpoint(viewpoint);
      return {
        success: true,
        data: state,
        message: `Viewpoint '${viewpoint.name}' saved`
      };
    },
    loadViewpoint(params, bridge) {
      const viewpoint = params;
      const state = bridge.loadViewpoint(viewpoint);
      if (!state) {
        return {
          success: false,
          error: `Viewpoint '${viewpoint.name}' not found`
        };
      }
      return {
        success: true,
        data: state,
        message: `Viewpoint '${viewpoint.name}' loaded`
      };
    },
    listViewpoints(_params, bridge) {
      const viewpoints = bridge.listViewpoints();
      return {
        success: true,
        data: { viewpoints },
        message: `${viewpoints.length} viewpoints saved`
      };
    },
    exportScene(_params, bridge) {
      return {
        success: true,
        data: bridge.exportScene(),
        message: "Scene exported"
      };
    }
  };

  // src/executors/executor-registry.ts
  var defaultBridgeExecutors = {
    ...viewExecutors,
    ...entityExecutors,
    ...layerExecutors,
    ...cameraExecutors,
    ...entityExtExecutors,
    ...animationExecutors,
    ...sceneExecutors,
    ...tilesExecutors,
    ...interactionExecutors,
    ...trajectoryExecutors,
    ...heatmapExecutors,
    ...bimExecutors,
    ...geometryExecutors
  };
  Object.freeze(Object.keys(defaultBridgeExecutors));
  function createDefaultBridgeExecutors() {
    return { ...defaultBridgeExecutors };
  }

  // src/executors/internal.ts
  var Cesium16 = __toESM(require_cesium());
  var internalBridgeExecutors = {
    setIonToken(params) {
      Cesium16.Ion.defaultAccessToken = params.token;
      return { success: true, message: "Cesium Ion access token updated" };
    }
  };

  // src/bridge.ts
  var CesiumBridge = class {
    constructor(viewer, options = {}) {
      this._eventHandlers = /* @__PURE__ */ new Map();
      this._orbitHandler = null;
      this._animations = /* @__PURE__ */ new Map();
      this._operationAbortController = new AbortController();
      this._disposed = false;
      // ==================== Trajectory ====================
      this._activeTrajectories = /* @__PURE__ */ new Map();
      this._telemetry = createUsageTelemetry({
        product: "bridge",
        version: "1.148.1" ,
        enabled: options.telemetry !== false,
        endpoint: typeof options.telemetry === "object" ? options.telemetry.endpoint : void 0
      });
      this._viewer = viewer;
      this._layerManager = new LayerManager(viewer);
      this._validateInputs = options.validateInputs ?? true;
      this._validateOutputs = options.validateOutputs ?? true;
      this._executors = new Map(Object.entries({
        ...createDefaultBridgeExecutors(),
        ...internalBridgeExecutors,
        ...options.executors
      }));
      this._telemetry.record("started");
      if (typeof document !== "undefined" && viewer.scene?.canvas) {
        this._tileSelectionHandler = new Cesium17.ScreenSpaceEventHandler(viewer.scene.canvas);
        this._tileSelectionHandler.setInputAction((movement) => {
          const feature = this._layerManager.selectTileFeature(this._layerManager.pickTileFeature(movement.position));
          this._emit("tileFeatureSelected", { feature });
        }, Cesium17.ScreenSpaceEventType.LEFT_CLICK);
        if (typeof ResizeObserver !== "undefined") {
          this._vectorResizeObserver = new ResizeObserver(() => {
            this._vectorResizeCleanup?.();
            this._vectorResizeCleanup = viewer.scene.postRender.addEventListener(() => {
              if (!viewer.scene.globe.tilesLoaded) return;
              this._vectorResizeCleanup?.();
              this._vectorResizeCleanup = void 0;
              this._layerManager.refreshVectorStyles();
            });
            viewer.scene.requestRender();
          });
          this._vectorResizeObserver.observe(viewer.scene.canvas);
        }
      }
    }
    get viewer() {
      return this._viewer;
    }
    get layerManager() {
      return this._layerManager;
    }
    // ==================== 命令分发（MCP/SSE 兼容） ====================
    async execute(cmd, context2 = {}) {
      return measureUsageCall(context2.telemetry === false ? void 0 : this._telemetry, cmd?.action ?? "", () => this._execute(cmd, context2));
    }
    async _execute(cmd, context2) {
      try {
        if (this._disposed) {
          return { success: false, error: "CesiumBridge has been disposed" };
        }
        const signal = context2.signal ? AbortSignal.any([context2.signal, this._operationAbortController.signal]) : this._operationAbortController.signal;
        signal.throwIfAborted();
        const p = cmd.params ?? {};
        if (this._validateInputs) {
          const validation = validateCesiumToolInput(cmd.action, p);
          if (!validation.valid) {
            const detail = validation.issues.map((issue) => `${issue.path} ${issue.message}`).join("; ");
            return {
              success: false,
              error: `Invalid parameters for "${cmd.action}": ${detail}`
            };
          }
        }
        const executor = this._executors.get(cmd.action);
        if (executor) {
          const result = await executor(p, this, { signal });
          signal.throwIfAborted();
          if (this._validateOutputs) {
            const validation = validateCesiumToolOutput(cmd.action, result);
            if (!validation.valid) {
              const detail = validation.issues.map((issue) => `${issue.path} ${issue.message}`).join("; ");
              return {
                success: false,
                error: `Invalid result for "${cmd.action}": ${detail}`
              };
            }
          }
          return result;
        }
        return { success: false, error: `\u672A\u77E5\u6307\u4EE4: ${cmd.action}` };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { success: false, error: msg };
      }
    }
    // ==================== View ====================
    flyTo(params, signal) {
      return flyTo(this._viewer, params, this._operationSignal(signal));
    }
    setView(params) {
      setView(this._viewer, params);
    }
    getView() {
      return getView(this._viewer);
    }
    zoomToExtent(params, signal) {
      return zoomToExtent(this._viewer, params, this._operationSignal(signal));
    }
    // ==================== Layer ====================
    addGeoJsonLayer(params, signal) {
      return this._layerManager.addGeoJsonLayer(params, this._operationSignal(signal));
    }
    addGeoJsonPrimitive(params, signal) {
      return this._layerManager.addGeoJsonPrimitive(params, this._operationSignal(signal));
    }
    addHeatmap(params, signal) {
      return this._layerManager.addHeatmap(params, this._operationSignal(signal));
    }
    removeLayer(id) {
      this._layerManager.removeLayer(id);
      this._emit("layerRemoved", { id });
    }
    clearAll() {
      this._stopManagedActivity();
      const result = this._layerManager.clearAll();
      this._emit("layerRemoved", { id: "*" });
      return result;
    }
    /**
     * Release timers, camera motion, page-local state, and event handlers owned by
     * this Bridge. The Viewer and scene content remain owned by the application.
     */
    dispose() {
      this._telemetry.dispose();
      this._vectorResizeObserver?.disconnect();
      this._vectorResizeCleanup?.();
      if (this._disposed) return;
      this._disposed = true;
      this._operationAbortController.abort();
      this._tileSelectionHandler?.destroy();
      this._viewer.camera?.cancelFlight?.();
      this._stopManagedActivity();
      clearViewpoints(this._viewer);
      this._layerManager.dispose();
      this._eventHandlers.clear();
      this._executors.clear();
    }
    _operationSignal(signal) {
      return signal ? AbortSignal.any([signal, this._operationAbortController.signal]) : this._operationAbortController.signal;
    }
    _stopManagedActivity() {
      for (const [, t] of this._activeTrajectories) {
        t.stop();
      }
      this._activeTrajectories.clear();
      if (this._orbitHandler) {
        stopOrbit(this._orbitHandler);
        this._orbitHandler = null;
      }
      this._animations.clear();
    }
    setLayerVisibility(id, visible) {
      this._layerManager.setLayerVisibility(id, visible);
    }
    toggleLayer(id) {
      this._layerManager.toggleLayer(id);
    }
    zoomToLayer(id) {
      this._layerManager.zoomToLayer(id);
    }
    updateLayerStyle(params) {
      return this._layerManager.updateLayerStyle(params);
    }
    listLayers() {
      return this._layerManager.listLayers();
    }
    getLayerSchema(params) {
      return this._layerManager.getLayerSchema(params);
    }
    setBasemap(params) {
      return this._layerManager.setBasemap(params);
    }
    // ==================== 3D Scene ====================
    load3dTiles(params, signal) {
      return this._layerManager.load3dTiles(params, this._operationSignal(signal));
    }
    loadVectorTiles(params, signal) {
      return this._layerManager.loadVectorTiles(params, this._operationSignal(signal));
    }
    getSelectedTileFeature() {
      return this._layerManager.getSelectedTileFeature();
    }
    load3dGaussianSplat(params, signal) {
      return this._layerManager.addGaussianSplat(params, this._operationSignal(signal));
    }
    loadTerrain(params, signal) {
      return this._layerManager.loadTerrain(params, this._operationSignal(signal));
    }
    loadImageryService(params, signal) {
      return this._layerManager.loadImageryService(params, this._operationSignal(signal));
    }
    loadCzml(params, signal) {
      return this._layerManager.loadCzml(params, this._operationSignal(signal));
    }
    loadKml(params, signal) {
      return this._layerManager.loadKml(params, this._operationSignal(signal));
    }
    playTrajectory(params) {
      const id = params.id ?? `trajectory_${Date.now()}`;
      const existing = this._activeTrajectories.get(id);
      if (existing) existing.stop();
      const result = playTrajectory(this._viewer, { ...params, id });
      this._activeTrajectories.set(id, { stop: result.stop, pause: result.pause, resume: result.resume, isPlaying: result.isPlaying });
      const layerId = `trajectory_${id}`;
      const info = {
        id: layerId,
        name: params.name ?? `\u8F68\u8FF9 - ${id}`,
        type: "\u8F68\u8FF9",
        visible: true,
        color: "#F59E0B"
      };
      this._layerManager.setCesiumRefs(layerId, {
        movingEntity: result.movingEntity,
        trailEntity: result.trailEntity,
        trajectoryId: id
      });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return result;
    }
    stopTrajectory(id) {
      const t = this._activeTrajectories.get(id);
      if (t) {
        t.stop();
        this._activeTrajectories.delete(id);
      }
    }
    pauseTrajectory(id) {
      this._activeTrajectories.get(id)?.pause();
    }
    resumeTrajectory(id) {
      this._activeTrajectories.get(id)?.resume();
    }
    toggleTrajectory(id) {
      const t = this._activeTrajectories.get(id);
      if (!t) return false;
      if (t.isPlaying()) {
        t.pause();
      } else {
        t.resume();
      }
      return t.isPlaying();
    }
    isTrajectoryPlaying(id) {
      return this._activeTrajectories.get(id)?.isPlaying() ?? false;
    }
    // ==================== Entity ====================
    addLabel(params) {
      const data = params.data;
      if (!data) return 0;
      if (params.dataRefId) {
        const existingRefs = this._layerManager.getCesiumRefs(params.dataRefId);
        if (existingRefs?.dataSource) {
          return this._attachLabelsToDataSource(existingRefs.dataSource, params);
        }
      }
      const entities = addLabels(this._viewer, data, params);
      const layerId = params.dataRefId ? `label_${params.dataRefId}` : `label_${Date.now()}`;
      const info = {
        id: layerId,
        name: `\u6807\u6CE8 - ${params.field}`,
        type: "\u6807\u6CE8",
        visible: true,
        color: params.style?.fillColor ?? "#FFFFFF"
      };
      this._layerManager.setCesiumRefs(layerId, { labelEntities: entities });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entities.length;
    }
    /** 将标注附加到现有 GeoJsonDataSource 的实体上（圆点+文字同图层） */
    _attachLabelsToDataSource(ds, params) {
      const { field, style } = params;
      const font = style?.font ?? "12px sans-serif";
      const fillColor = style?.fillColor ? Cesium17.Color.fromCssColorString(style.fillColor) : Cesium17.Color.WHITE;
      const outlineColor = style?.outlineColor ? Cesium17.Color.fromCssColorString(style.outlineColor) : Cesium17.Color.BLACK;
      const outlineWidth = style?.outlineWidth ?? 2;
      const pixelOffset = style?.pixelOffset ? new Cesium17.Cartesian2(style.pixelOffset[0], style.pixelOffset[1]) : new Cesium17.Cartesian2(0, -16);
      let count = 0;
      const entities = ds.entities.values;
      for (let i = 0; i < entities.length; i++) {
        const e = entities[i];
        if (!e.properties || !e.position) continue;
        const val = e.properties[field]?.getValue(Cesium17.JulianDate.now());
        if (val == null || val === "") continue;
        e.label = new Cesium17.LabelGraphics({
          text: String(val),
          font,
          fillColor,
          outlineColor,
          outlineWidth,
          style: Cesium17.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset,
          scale: style?.scale ?? 1,
          verticalOrigin: Cesium17.VerticalOrigin.BOTTOM,
          heightReference: Cesium17.HeightReference.CLAMP_TO_GROUND,
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        });
        count++;
      }
      return count;
    }
    addMarker(params) {
      const entity = addMarker(this._viewer, params);
      const layerId = `marker_${entity.id}`;
      const info = {
        id: layerId,
        name: params.label ?? layerId,
        type: "\u6807\u6CE8\u70B9",
        visible: true,
        color: typeof params.color === "string" ? params.color : "#3B82F6"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    addPolyline(params) {
      const entity = addPolyline(this._viewer, params);
      const layerId = `polyline_${entity.id}`;
      const info = {
        id: layerId,
        name: params.label ?? layerId,
        type: "\u6298\u7EBF",
        visible: true,
        color: typeof params.color === "string" ? params.color : "#3B82F6"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    addPolygon(params) {
      const entity = addPolygon(this._viewer, params);
      const layerId = `polygon_${entity.id}`;
      const info = {
        id: layerId,
        name: params.label ?? layerId,
        type: "\u591A\u8FB9\u5F62",
        visible: true,
        color: typeof params.color === "string" ? params.color : "#3B82F6"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    addModel(params) {
      const entity = addModel(this._viewer, params);
      const layerId = `model_${entity.id}`;
      const info = {
        id: layerId,
        name: params.label ?? layerId,
        type: "\u6A21\u578B",
        visible: true,
        color: "#8B5CF6"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    updateEntity(params) {
      return updateEntity(this._viewer, params);
    }
    removeEntity(entityId) {
      const entity = this._viewer.entities.getById(entityId);
      if (!entity) return false;
      const ok = removeEntity(this._viewer, entityId);
      if (ok) {
        const layerId = this._layerManager.untrackByEntity(entity);
        if (layerId) this._emit("layerRemoved", { id: layerId });
      }
      return ok;
    }
    getEntityProperties(params) {
      return getEntityProperties(this._viewer, params);
    }
    // ==================== Interaction ====================
    screenshot(signal) {
      return screenshot(this._viewer, this._operationSignal(signal));
    }
    highlight(params) {
      highlight(this._viewer, this._layerManager, params);
    }
    measure(params) {
      return measure(this._viewer, params);
    }
    // ==================== Camera (融合官方 Camera Server) ====================
    lookAtTransform(params) {
      lookAtTransform(this._viewer, params);
    }
    startOrbit(params) {
      this._orbitHandler = startOrbit(this._viewer, params, this._orbitHandler ?? void 0);
    }
    stopOrbit() {
      stopOrbit(this._orbitHandler ?? void 0);
      this._orbitHandler = null;
    }
    setCameraOptions(params) {
      setCameraOptions(this._viewer, params);
    }
    // ==================== Entity Types (融合官方 Entity Server) ====================
    _registerEntityLayer(entity, type, name, color) {
      const layerId = `${type}_${entity.id}`;
      const info = {
        id: layerId,
        name: name ?? entity.name ?? layerId,
        type,
        visible: true,
        color: color ?? "#3B82F6"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    addBillboard(params) {
      return this._registerEntityLayer(addBillboard(this._viewer, params), "billboard", params.name);
    }
    addBox(params) {
      return this._registerEntityLayer(addBox(this._viewer, params), "box", params.name);
    }
    addCorridor(params) {
      return this._registerEntityLayer(addCorridor(this._viewer, params), "corridor", params.name);
    }
    addCylinder(params) {
      return this._registerEntityLayer(addCylinder(this._viewer, params), "cylinder", params.name);
    }
    addEllipse(params) {
      return this._registerEntityLayer(addEllipse(this._viewer, params), "ellipse", params.name);
    }
    addRectangle(params) {
      return this._registerEntityLayer(addRectangle(this._viewer, params), "rectangle", params.name);
    }
    addWall(params) {
      return this._registerEntityLayer(addWall(this._viewer, params), "wall", params.name);
    }
    // ==================== Animation (融合官方 Animation Server) ====================
    createAnimation(params) {
      const entity = createAnimation(this._viewer, params, this._animations);
      const layerId = `animation_${entity.id}`;
      const info = {
        id: layerId,
        name: params.name ?? `Animation - ${entity.id}`,
        type: "animation",
        visible: true,
        color: params.pathColor ?? "#00FF00"
      };
      this._layerManager.setCesiumRefs(layerId, { entity });
      this._layerManager.layers.push(info);
      this._emit("layerAdded", info);
      return entity;
    }
    controlAnimation(action) {
      controlAnimation(this._viewer, action);
    }
    removeAnimation(entityId) {
      const ok = removeAnimation(this._viewer, entityId, this._animations);
      if (ok) {
        const layerId = `animation_${entityId}`;
        const idx = this._layerManager.layers.findIndex((l) => l.id === layerId);
        if (idx >= 0) this._layerManager.layers.splice(idx, 1);
        this._emit("layerRemoved", { id: layerId });
      }
      return ok;
    }
    listAnimations() {
      return listAnimations(this._viewer, this._animations);
    }
    updateAnimationPath(params) {
      return updateAnimationPath(this._viewer, params);
    }
    trackEntity(params) {
      trackEntity(this._viewer, params);
    }
    controlClock(params) {
      controlClock(this._viewer, params);
    }
    setGlobeLighting(params) {
      setGlobeLighting(this._viewer, params);
    }
    // ==================== Scene & Post-Processing ====================
    setSceneOptions(params) {
      setSceneOptions(this._viewer, params);
    }
    setPostProcess(params) {
      setPostProcess(this._viewer, params);
    }
    setEdgeDisplayMode(params) {
      return setEdgeDisplayMode(this._viewer, this._layerManager, params);
    }
    // ==================== Batch & Query ====================
    batchAddEntities(params) {
      return batchAddEntities(this._viewer, params.entities, {
        addMarker: (p) => this.addMarker(p),
        addPolyline: (p) => this.addPolyline(p),
        addPolygon: (p) => this.addPolygon(p),
        addModel: (p) => this.addModel(p),
        addBillboard: (p) => this.addBillboard(p),
        addBox: (p) => this.addBox(p),
        addCylinder: (p) => this.addCylinder(p),
        addEllipse: (p) => this.addEllipse(p),
        addRectangle: (p) => this.addRectangle(p),
        addWall: (p) => this.addWall(p),
        addCorridor: (p) => this.addCorridor(p)
      });
    }
    queryEntities(params) {
      return queryEntities(this._viewer, params);
    }
    // ==================== Viewpoint Bookmarks ====================
    saveViewpoint(params) {
      return saveViewpoint(this._viewer, params);
    }
    loadViewpoint(params) {
      return loadViewpoint(this._viewer, params);
    }
    listViewpoints() {
      return listViewpoints(this._viewer);
    }
    exportScene() {
      return {
        view: this.getView(),
        layers: this.listLayers(),
        entities: this.queryEntities({}),
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      };
    }
    // ==================== Events ====================
    on(event, handler) {
      if (this._disposed) return () => {
      };
      if (!this._eventHandlers.has(event)) {
        this._eventHandlers.set(event, /* @__PURE__ */ new Set());
      }
      this._eventHandlers.get(event).add(handler);
      return () => {
        this._eventHandlers.get(event)?.delete(handler);
      };
    }
    _emit(event, data) {
      this._eventHandlers.get(event)?.forEach((fn) => fn({ type: event, data }));
    }
  };

  exports.CesiumBridge = CesiumBridge;
  exports.LayerManager = LayerManager;
  exports.aggregateBimElements = aggregateBimElements;
  exports.clearBimSelection = clearBimSelection;
  exports.filterBimElements = filterBimElements;
  exports.focusBimElements = focusBimElements;
  exports.getBimElement = getBimElement;
  exports.getBimElementParents = getBimElementParents;
  exports.getBimPropertyIndexStatus = getBimPropertyIndexStatus;
  exports.getBimTree = getBimTree;
  exports.listBimChanges = listBimChanges;
  exports.listBimProperties = listBimProperties;
  exports.listBimPropertyValues = listBimPropertyValues;
  exports.listBimRevisions = listBimRevisions;
  exports.measureSnappedDistance = measureSnappedDistance;
  exports.queryBimElements = queryBimElements;
  exports.selectBimElements = selectBimElements;
  exports.setClippingPolygons = setClippingPolygons;
  exports.setTilesetOptions = setTilesetOptions;
  exports.snapBimElement = snapBimElement;
  exports.snapToGeometry = snapToGeometry;
  exports.updateVectorCollection = updateVectorCollection;
  exports.visualizeBimChanges = visualizeBimChanges;

  return exports;

})({});
