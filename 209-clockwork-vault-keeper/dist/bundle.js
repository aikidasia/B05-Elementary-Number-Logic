// src/main.ts
import * as THREE3 from "three";

// src/scene/VaultScene.ts
import * as THREE2 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVH.js
import { Box3 as Box33 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/Constants.js
var CENTER = 0;
var AVERAGE = 1;
var SAH = 2;
var CONTAINED = 2;
var PRIMITIVE_INTERSECT_COST = 1.25;
var TRAVERSAL_COST = 1;
var BYTES_PER_NODE = 6 * 4 + 4 + 4;
var UINT32_PER_NODE = BYTES_PER_NODE / 4;
var IS_LEAFNODE_FLAG = 65535;
var LEAFNODE_MASK_32 = IS_LEAFNODE_FLAG << 16;
var FLOAT32_EPSILON = Math.pow(2, -24);
var SKIP_GENERATION = /* @__PURE__ */ Symbol("SKIP_GENERATION");
var DEFAULT_OPTIONS = {
  strategy: CENTER,
  maxDepth: 40,
  targetLeafSize: 10,
  useSharedArrayBuffer: false,
  setBoundingBox: true,
  onProgress: null,
  indirect: false,
  verbose: true,
  range: null,
  [SKIP_GENERATION]: false
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ArrayBoxUtilities.js
function arrayToBox(nodeIndex32, array, target) {
  target.min.x = array[nodeIndex32];
  target.min.y = array[nodeIndex32 + 1];
  target.min.z = array[nodeIndex32 + 2];
  target.max.x = array[nodeIndex32 + 3];
  target.max.y = array[nodeIndex32 + 4];
  target.max.z = array[nodeIndex32 + 5];
  return target;
}
function getLongestEdgeIndex(bounds) {
  let splitDimIdx = -1;
  let splitDist = -Infinity;
  for (let i = 0; i < 3; i++) {
    const dist = bounds[i + 3] - bounds[i];
    if (dist > splitDist) {
      splitDist = dist;
      splitDimIdx = i;
    }
  }
  return splitDimIdx;
}
function expandByPrimitiveBounds(startIndex, primitiveBounds, bounds) {
  for (let d = 0; d < 3; d++) {
    const tCenter = primitiveBounds[startIndex + 2 * d];
    const tHalf = primitiveBounds[startIndex + 2 * d + 1];
    const tMin = tCenter - tHalf;
    const tMax = tCenter + tHalf;
    if (tMin < bounds[d]) {
      bounds[d] = tMin;
    }
    if (tMax > bounds[d + 3]) {
      bounds[d + 3] = tMax;
    }
  }
}
function computeSurfaceArea(bounds) {
  const d0 = bounds[3] - bounds[0];
  const d1 = bounds[4] - bounds[1];
  const d2 = bounds[5] - bounds[2];
  return 2 * (d0 * d1 + d1 * d2 + d2 * d0);
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/nodeBufferUtils.js
function IS_LEAF(n16, uint16Array) {
  return uint16Array[n16 + 15] === IS_LEAFNODE_FLAG;
}
function OFFSET(n32, uint32Array) {
  return uint32Array[n32 + 6];
}
function COUNT(n16, uint16Array) {
  return uint16Array[n16 + 14];
}
function LEFT_NODE(n32) {
  return n32 + UINT32_PER_NODE;
}
function RIGHT_NODE(n32, uint32Array) {
  const relativeOffset = uint32Array[n32 + 6];
  return n32 + relativeOffset * UINT32_PER_NODE;
}
function SPLIT_AXIS(n32, uint32Array) {
  return uint32Array[n32 + 7];
}
function BOUNDING_DATA_INDEX(n32) {
  return n32;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/computeBoundsUtils.js
function getBounds(primitiveBounds, offset, count, target, centroidTarget) {
  let minx = Infinity;
  let miny = Infinity;
  let minz = Infinity;
  let maxx = -Infinity;
  let maxy = -Infinity;
  let maxz = -Infinity;
  let cminx = Infinity;
  let cminy = Infinity;
  let cminz = Infinity;
  let cmaxx = -Infinity;
  let cmaxy = -Infinity;
  let cmaxz = -Infinity;
  const boundsOffset = primitiveBounds.offset || 0;
  for (let i = (offset - boundsOffset) * 6, end = (offset + count - boundsOffset) * 6; i < end; i += 6) {
    const cx = primitiveBounds[i + 0];
    const hx = primitiveBounds[i + 1];
    const lx = cx - hx;
    const rx = cx + hx;
    if (lx < minx) minx = lx;
    if (rx > maxx) maxx = rx;
    if (cx < cminx) cminx = cx;
    if (cx > cmaxx) cmaxx = cx;
    const cy = primitiveBounds[i + 2];
    const hy = primitiveBounds[i + 3];
    const ly = cy - hy;
    const ry = cy + hy;
    if (ly < miny) miny = ly;
    if (ry > maxy) maxy = ry;
    if (cy < cminy) cminy = cy;
    if (cy > cmaxy) cmaxy = cy;
    const cz = primitiveBounds[i + 4];
    const hz = primitiveBounds[i + 5];
    const lz = cz - hz;
    const rz = cz + hz;
    if (lz < minz) minz = lz;
    if (rz > maxz) maxz = rz;
    if (cz < cminz) cminz = cz;
    if (cz > cmaxz) cmaxz = cz;
  }
  target[0] = minx;
  target[1] = miny;
  target[2] = minz;
  target[3] = maxx;
  target[4] = maxy;
  target[5] = maxz;
  centroidTarget[0] = cminx;
  centroidTarget[1] = cminy;
  centroidTarget[2] = cminz;
  centroidTarget[3] = cmaxx;
  centroidTarget[4] = cmaxy;
  centroidTarget[5] = cmaxz;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/splitUtils.js
var BIN_COUNT = 8;
var SWEEP_COUNT = 8;
var binCounts = /* @__PURE__ */ new Int32Array(BIN_COUNT);
var binBounds = /* @__PURE__ */ new Float32Array(BIN_COUNT * 6);
var binRightBounds = /* @__PURE__ */ new Float32Array(BIN_COUNT * 6);
var leftBounds = /* @__PURE__ */ new Float32Array(6);
var rightBounds = /* @__PURE__ */ new Float32Array(6);
var sweepOrder = /* @__PURE__ */ new Int32Array(SWEEP_COUNT);
var sweepRightBounds = /* @__PURE__ */ new Float32Array(SWEEP_COUNT * 6);
function expandBoundsAt(startIndex, primitiveBounds, bounds, offset) {
  for (let d = 0; d < 3; d++) {
    const center = primitiveBounds[startIndex + 2 * d];
    const half = primitiveBounds[startIndex + 2 * d + 1];
    const min = center - half;
    const max = center + half;
    if (min < bounds[offset + d]) bounds[offset + d] = min;
    if (max > bounds[offset + d + 3]) bounds[offset + d + 3] = max;
  }
}
function computeSurfaceAreaAt(array, offset) {
  const d0 = array[offset + 3] - array[offset];
  const d1 = array[offset + 4] - array[offset + 1];
  const d2 = array[offset + 5] - array[offset + 2];
  return 2 * (d0 * d1 + d1 * d2 + d2 * d0);
}
function getOptimalSplit(nodeBoundingData, centroidBoundingData, primitiveBounds, offset, count, strategy) {
  let axis = -1;
  let pos = 0;
  if (strategy === CENTER) {
    axis = getLongestEdgeIndex(centroidBoundingData);
    if (axis !== -1) {
      pos = (centroidBoundingData[axis] + centroidBoundingData[axis + 3]) / 2;
    }
  } else if (strategy === AVERAGE) {
    axis = getLongestEdgeIndex(nodeBoundingData);
    if (axis !== -1) {
      pos = getAverage(primitiveBounds, offset, count, axis);
    }
  } else if (strategy === SAH) {
    const rootSurfaceArea = computeSurfaceArea(nodeBoundingData);
    let bestCost = PRIMITIVE_INTERSECT_COST * count;
    const boundsOffset = primitiveBounds.offset || 0;
    const cStart = (offset - boundsOffset) * 6;
    const cEnd = (offset + count - boundsOffset) * 6;
    for (let a = 0; a < 3; a++) {
      const axisLeft = centroidBoundingData[a];
      const axisRight = centroidBoundingData[a + 3];
      const axisLength = axisRight - axisLeft;
      const binWidth = axisLength / BIN_COUNT;
      if (count < SWEEP_COUNT) {
        for (let i = 0; i < count; i++) {
          const c = cStart + i * 6;
          const center = primitiveBounds[c + 2 * a];
          let j = i;
          while (j > 0 && primitiveBounds[sweepOrder[j - 1] + 2 * a] > center) {
            sweepOrder[j] = sweepOrder[j - 1];
            j--;
          }
          sweepOrder[j] = c;
        }
        for (let d = 0; d < 3; d++) {
          leftBounds[d] = Infinity;
          leftBounds[d + 3] = -Infinity;
          rightBounds[d] = Infinity;
          rightBounds[d + 3] = -Infinity;
        }
        for (let i = count - 1; i >= 0; i--) {
          expandByPrimitiveBounds(sweepOrder[i], primitiveBounds, rightBounds);
          sweepRightBounds.set(rightBounds, i * 6);
        }
        for (let i = 0; i < count - 1; i++) {
          expandByPrimitiveBounds(sweepOrder[i], primitiveBounds, leftBounds);
          const candidate = primitiveBounds[sweepOrder[i + 1] + 2 * a];
          if (primitiveBounds[sweepOrder[i] + 2 * a] === candidate) {
            continue;
          }
          const leftCount = i + 1;
          const rightCount = count - leftCount;
          const leftProb = computeSurfaceArea(leftBounds) / rootSurfaceArea;
          const rightProb = computeSurfaceAreaAt(sweepRightBounds, leftCount * 6) / rootSurfaceArea;
          const cost = TRAVERSAL_COST + PRIMITIVE_INTERSECT_COST * (leftProb * leftCount + rightProb * rightCount);
          if (cost < bestCost) {
            axis = a;
            bestCost = cost;
            pos = candidate;
          }
        }
      } else {
        for (let i = 0; i < BIN_COUNT; i++) {
          binCounts[i] = 0;
          for (let d = 0; d < 3; d++) {
            binBounds[i * 6 + d] = Infinity;
            binBounds[i * 6 + d + 3] = -Infinity;
          }
        }
        for (let c = cStart; c < cEnd; c += 6) {
          const triCenter = primitiveBounds[c + 2 * a];
          const relativeCenter = triCenter - axisLeft;
          let binIndex = ~~(relativeCenter / binWidth);
          if (binIndex >= BIN_COUNT) binIndex = BIN_COUNT - 1;
          binCounts[binIndex]++;
          expandBoundsAt(c, primitiveBounds, binBounds, binIndex * 6);
        }
        const last = (BIN_COUNT - 1) * 6;
        for (let d = 0; d < 6; d++) {
          binRightBounds[last + d] = binBounds[last + d];
        }
        for (let i = BIN_COUNT - 2; i >= 0; i--) {
          const o = i * 6;
          const next = o + 6;
          for (let d = 0; d < 3; d++) {
            binRightBounds[o + d] = Math.min(binBounds[o + d], binRightBounds[next + d]);
            binRightBounds[o + d + 3] = Math.max(binBounds[o + d + 3], binRightBounds[next + d + 3]);
          }
        }
        let leftCount = 0;
        for (let i = 0; i < BIN_COUNT - 1; i++) {
          const o = i * 6;
          const binCount = binCounts[i];
          if (binCount !== 0) {
            for (let d = 0; d < 3; d++) {
              if (leftCount === 0) {
                leftBounds[d] = binBounds[o + d];
                leftBounds[d + 3] = binBounds[o + d + 3];
              } else {
                leftBounds[d] = Math.min(leftBounds[d], binBounds[o + d]);
                leftBounds[d + 3] = Math.max(leftBounds[d + 3], binBounds[o + d + 3]);
              }
            }
          }
          leftCount += binCount;
          let leftProb = 0;
          let rightProb = 0;
          if (leftCount !== 0) {
            leftProb = computeSurfaceArea(leftBounds) / rootSurfaceArea;
          }
          const rightCount = count - leftCount;
          if (rightCount !== 0) {
            rightProb = computeSurfaceAreaAt(binRightBounds, o + 6) / rootSurfaceArea;
          }
          const cost = TRAVERSAL_COST + PRIMITIVE_INTERSECT_COST * (leftProb * leftCount + rightProb * rightCount);
          if (cost < bestCost) {
            axis = a;
            bestCost = cost;
            pos = axisLeft + binWidth + i * binWidth;
          }
        }
      }
    }
  } else {
    console.warn(`BVH: Invalid build strategy value ${strategy} used.`);
  }
  return { axis, pos };
}
function getAverage(primitiveBounds, offset, count, axis) {
  let avg = 0;
  const boundsOffset = primitiveBounds.offset;
  for (let i = offset, end = offset + count; i < end; i++) {
    avg += primitiveBounds[(i - boundsOffset) * 6 + axis * 2];
  }
  return avg / count;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/sortUtils.js
function partition(buffer, stride, primitiveBounds, offset, count, split) {
  let left = offset;
  let right = offset + count - 1;
  const pos = split.pos;
  const axisOffset = split.axis * 2;
  const boundsOffset = primitiveBounds.offset || 0;
  while (true) {
    while (left <= right && primitiveBounds[(left - boundsOffset) * 6 + axisOffset] < pos) {
      left++;
    }
    while (left <= right && primitiveBounds[(right - boundsOffset) * 6 + axisOffset] >= pos) {
      right--;
    }
    if (left < right) {
      for (let i = 0; i < stride; i++) {
        let t0 = buffer[left * stride + i];
        buffer[left * stride + i] = buffer[right * stride + i];
        buffer[right * stride + i] = t0;
      }
      for (let i = 0; i < 6; i++) {
        const l = left - boundsOffset;
        const r = right - boundsOffset;
        const tb = primitiveBounds[l * 6 + i];
        primitiveBounds[l * 6 + i] = primitiveBounds[r * 6 + i];
        primitiveBounds[r * 6 + i] = tb;
      }
      left++;
      right--;
    } else {
      return left;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/buildTree.js
var MAX_POINTER = Math.pow(2, 32);
var _nodeBounds = /* @__PURE__ */ new Float32Array(6);
var _centroidBounds = /* @__PURE__ */ new Float32Array(6);
function buildTree(bvh, primitiveBounds, offset, count, options, loadRange) {
  const {
    maxDepth,
    verbose,
    targetLeafSize,
    _strictLeafSize = Infinity,
    strategy,
    onProgress,
    useSharedArrayBuffer = false
  } = options;
  const partitionBuffer = bvh.primitiveBuffer;
  const partitionStride = bvh.primitiveBufferStride;
  const BufferConstructor = useSharedArrayBuffer ? SharedArrayBuffer : ArrayBuffer;
  const buffer = new BufferConstructor(BYTES_PER_NODE * Math.max(1, 2 * Math.ceil(count) - 1));
  const float32Array = new Float32Array(buffer);
  const uint32Array = new Uint32Array(buffer);
  const uint16Array = new Uint16Array(buffer);
  let nodeCount = 0;
  let reachedMaxDepth = false;
  getBounds(primitiveBounds, offset, count, _nodeBounds, _centroidBounds);
  splitNode(offset, count, 0);
  return buffer.slice(0, nodeCount * BYTES_PER_NODE);
  function triggerProgress(primitivesProcessed) {
    if (onProgress) {
      onProgress((primitivesProcessed - loadRange.offset) / loadRange.count);
    }
  }
  function writeLeaf(node32, offset2, count2) {
    const node16 = node32 * 2;
    uint32Array[node32 + 6] = offset2;
    uint16Array[node16 + 14] = count2;
    uint16Array[node16 + 15] = IS_LEAFNODE_FLAG;
    triggerProgress(offset2 + count2);
  }
  function splitNode(offset2, count2, depth) {
    const nodeIndex = nodeCount++;
    const node32 = nodeIndex * UINT32_PER_NODE;
    float32Array.set(_nodeBounds, node32);
    if (!reachedMaxDepth && depth >= maxDepth) {
      reachedMaxDepth = true;
      if (verbose) {
        console.warn(`BVH: Max depth of ${maxDepth} reached when generating BVH. Consider increasing maxDepth.`);
      }
    }
    const mustSplit = count2 > _strictLeafSize;
    if (count2 <= targetLeafSize && !mustSplit || depth >= maxDepth) {
      writeLeaf(node32, offset2, count2);
      return;
    }
    const split = getOptimalSplit(_nodeBounds, _centroidBounds, primitiveBounds, offset2, count2, strategy);
    let splitOffset = split.axis === -1 ? -1 : partition(partitionBuffer, partitionStride, primitiveBounds, offset2, count2, split);
    if (split.axis === -1 || splitOffset === offset2 || splitOffset === offset2 + count2) {
      if (!mustSplit) {
        writeLeaf(node32, offset2, count2);
        return;
      }
      split.axis = Math.max(0, getLongestEdgeIndex(_nodeBounds));
      splitOffset = offset2 + Math.max(1, Math.floor(count2 / 2));
    }
    uint32Array[node32 + 7] = split.axis;
    const leftCount = splitOffset - offset2;
    getBounds(primitiveBounds, offset2, leftCount, _nodeBounds, _centroidBounds);
    splitNode(offset2, leftCount, depth + 1);
    const relativeRightIndex = nodeCount - nodeIndex;
    if (relativeRightIndex > MAX_POINTER) {
      throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");
    }
    uint32Array[node32 + 6] = relativeRightIndex;
    const rightCount = count2 - leftCount;
    getBounds(primitiveBounds, splitOffset, rightCount, _nodeBounds, _centroidBounds);
    splitNode(splitOffset, rightCount, depth + 1);
  }
}
function buildPackedTree(bvh, options) {
  const rootRanges = bvh.getRootRanges(options.range);
  const firstRange = rootRanges[0];
  const lastRange = rootRanges[rootRanges.length - 1];
  const fullRange = {
    offset: firstRange.offset,
    count: lastRange.offset + lastRange.count - firstRange.offset
  };
  const primitiveBounds = new Float32Array(6 * fullRange.count);
  primitiveBounds.offset = fullRange.offset;
  bvh.computePrimitiveBounds(fullRange.offset, fullRange.count, primitiveBounds);
  bvh._roots = rootRanges.map((range) => {
    return buildTree(bvh, primitiveBounds, range.offset, range.count, options, fullRange);
  });
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/shapecast.js
import { Box3 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/PrimitivePool.js
var PrimitivePool = class {
  constructor(getNewPrimitive) {
    this._getNewPrimitive = getNewPrimitive;
    this._primitives = [];
  }
  getPrimitive() {
    const primitives = this._primitives;
    if (primitives.length === 0) {
      return this._getNewPrimitive();
    } else {
      return primitives.pop();
    }
  }
  releasePrimitive(primitive) {
    this._primitives.push(primitive);
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/BufferStack.js
var _BufferStack = class {
  constructor() {
    this.float32Array = null;
    this.uint16Array = null;
    this.uint32Array = null;
    const stack = [];
    let prevBuffer = null;
    this.setBuffer = (buffer) => {
      if (prevBuffer) {
        stack.push(prevBuffer);
      }
      prevBuffer = buffer;
      this.float32Array = new Float32Array(buffer);
      this.uint16Array = new Uint16Array(buffer);
      this.uint32Array = new Uint32Array(buffer);
    };
    this.clearBuffer = () => {
      prevBuffer = null;
      this.float32Array = null;
      this.uint16Array = null;
      this.uint32Array = null;
      if (stack.length !== 0) {
        this.setBuffer(stack.pop());
      }
    };
  }
};
var BufferStack = /* @__PURE__ */ new _BufferStack();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/shapecast.js
var _box1;
var _box2;
var boxStack = [];
var boxPool = /* @__PURE__ */ new PrimitivePool(() => new Box3());
function shapecast(bvh, root, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset) {
  _box1 = boxPool.getPrimitive();
  _box2 = boxPool.getPrimitive();
  boxStack.push(_box1, _box2);
  BufferStack.setBuffer(bvh._roots[root]);
  const result = shapecastTraverse(0, bvh.geometry, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset);
  BufferStack.clearBuffer();
  boxPool.releasePrimitive(_box1);
  boxPool.releasePrimitive(_box2);
  boxStack.pop();
  boxStack.pop();
  const length = boxStack.length;
  if (length > 0) {
    _box2 = boxStack[length - 1];
    _box1 = boxStack[length - 2];
  }
  return result;
}
function shapecastTraverse(nodeIndex32, geometry, intersectsBoundsFunc, intersectsRangeFunc, nodeScoreFunc = null, nodeIndexOffset = 0, depth = 0) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, _box1);
    return intersectsRangeFunc(offset, count, false, depth, nodeIndexOffset + nodeIndex32 / UINT32_PER_NODE, _box1);
  } else {
    let getLeftOffset = function(nodeIndex322) {
      const { uint16Array: uint16Array2, uint32Array: uint32Array2 } = BufferStack;
      let nodeIndex162 = nodeIndex322 * 2;
      while (!IS_LEAF(nodeIndex162, uint16Array2)) {
        nodeIndex322 = LEFT_NODE(nodeIndex322);
        nodeIndex162 = nodeIndex322 * 2;
      }
      return OFFSET(nodeIndex322, uint32Array2);
    }, getRightEndOffset = function(nodeIndex322) {
      const { uint16Array: uint16Array2, uint32Array: uint32Array2 } = BufferStack;
      let nodeIndex162 = nodeIndex322 * 2;
      while (!IS_LEAF(nodeIndex162, uint16Array2)) {
        nodeIndex322 = RIGHT_NODE(nodeIndex322, uint32Array2);
        nodeIndex162 = nodeIndex322 * 2;
      }
      return OFFSET(nodeIndex322, uint32Array2) + COUNT(nodeIndex162, uint16Array2);
    };
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    let c1 = left;
    let c2 = right;
    let score1, score2;
    let box1, box2;
    if (nodeScoreFunc) {
      box1 = _box1;
      box2 = _box2;
      arrayToBox(BOUNDING_DATA_INDEX(c1), float32Array, box1);
      arrayToBox(BOUNDING_DATA_INDEX(c2), float32Array, box2);
      score1 = nodeScoreFunc(box1);
      score2 = nodeScoreFunc(box2);
      if (score2 < score1) {
        c1 = right;
        c2 = left;
        const temp5 = score1;
        score1 = score2;
        score2 = temp5;
        box1 = box2;
      }
    }
    if (!box1) {
      box1 = _box1;
      arrayToBox(BOUNDING_DATA_INDEX(c1), float32Array, box1);
    }
    const isC1Leaf = IS_LEAF(c1 * 2, uint16Array);
    const c1Intersection = intersectsBoundsFunc(box1, isC1Leaf, score1, depth + 1, nodeIndexOffset + c1 / UINT32_PER_NODE);
    let c1StopTraversal;
    if (c1Intersection === CONTAINED) {
      const offset = getLeftOffset(c1);
      const end = getRightEndOffset(c1);
      const count = end - offset;
      c1StopTraversal = intersectsRangeFunc(offset, count, true, depth + 1, nodeIndexOffset + c1 / UINT32_PER_NODE, box1);
    } else {
      c1StopTraversal = c1Intersection && shapecastTraverse(
        c1,
        geometry,
        intersectsBoundsFunc,
        intersectsRangeFunc,
        nodeScoreFunc,
        nodeIndexOffset,
        depth + 1
      );
    }
    if (c1StopTraversal) return true;
    box2 = _box2;
    arrayToBox(BOUNDING_DATA_INDEX(c2), float32Array, box2);
    const isC2Leaf = IS_LEAF(c2 * 2, uint16Array);
    const c2Intersection = intersectsBoundsFunc(box2, isC2Leaf, score2, depth + 1, nodeIndexOffset + c2 / UINT32_PER_NODE);
    let c2StopTraversal;
    if (c2Intersection === CONTAINED) {
      const offset = getLeftOffset(c2);
      const end = getRightEndOffset(c2);
      const count = end - offset;
      c2StopTraversal = intersectsRangeFunc(offset, count, true, depth + 1, nodeIndexOffset + c2 / UINT32_PER_NODE, box2);
    } else {
      c2StopTraversal = c2Intersection && shapecastTraverse(
        c2,
        geometry,
        intersectsBoundsFunc,
        intersectsRangeFunc,
        nodeScoreFunc,
        nodeIndexOffset,
        depth + 1
      );
    }
    if (c2StopTraversal) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/bvhcast.js
import { Box3 as Box32, Matrix4 } from "three";
var _bufferStack1 = /* @__PURE__ */ new BufferStack.constructor();
var _bufferStack2 = /* @__PURE__ */ new BufferStack.constructor();
var _boxPool = /* @__PURE__ */ new PrimitivePool(() => new Box32());
var _leftBox1 = /* @__PURE__ */ new Box32();
var _rightBox1 = /* @__PURE__ */ new Box32();
var _leftBox2 = /* @__PURE__ */ new Box32();
var _rightBox2 = /* @__PURE__ */ new Box32();
var _active = false;
function bvhcast(bvh, otherBvh, matrixToLocal, intersectsRanges) {
  if (_active) {
    throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");
  }
  _active = true;
  const roots = bvh._roots;
  const otherRoots = otherBvh._roots;
  let result;
  let nodeOffset1 = 0;
  let nodeOffset2 = 0;
  const invMat = new Matrix4().copy(matrixToLocal).invert();
  for (let i = 0, il = roots.length; i < il; i++) {
    _bufferStack1.setBuffer(roots[i]);
    nodeOffset2 = 0;
    const localBox = _boxPool.getPrimitive();
    arrayToBox(BOUNDING_DATA_INDEX(0), _bufferStack1.float32Array, localBox);
    localBox.applyMatrix4(invMat);
    for (let j = 0, jl = otherRoots.length; j < jl; j++) {
      _bufferStack2.setBuffer(otherRoots[j]);
      result = _traverse(
        0,
        0,
        matrixToLocal,
        invMat,
        intersectsRanges,
        nodeOffset1,
        nodeOffset2,
        0,
        0,
        localBox
      );
      _bufferStack2.clearBuffer();
      nodeOffset2 += otherRoots[j].byteLength / BYTES_PER_NODE;
      if (result) {
        break;
      }
    }
    _boxPool.releasePrimitive(localBox);
    _bufferStack1.clearBuffer();
    nodeOffset1 += roots[i].byteLength / BYTES_PER_NODE;
    if (result) {
      break;
    }
  }
  _active = false;
  return result;
}
function _traverse(node1Index32, node2Index32, matrix2to1, matrix1to2, intersectsRangesFunc, node1IndexOffset = 0, node2IndexOffset = 0, depth1 = 0, depth2 = 0, currBox = null, reversed = false) {
  let bufferStack1, bufferStack2;
  if (reversed) {
    bufferStack1 = _bufferStack2;
    bufferStack2 = _bufferStack1;
  } else {
    bufferStack1 = _bufferStack1;
    bufferStack2 = _bufferStack2;
  }
  const float32Array1 = bufferStack1.float32Array, uint32Array1 = bufferStack1.uint32Array, uint16Array1 = bufferStack1.uint16Array, float32Array2 = bufferStack2.float32Array, uint32Array2 = bufferStack2.uint32Array, uint16Array2 = bufferStack2.uint16Array;
  const node1Index16 = node1Index32 * 2;
  const node2Index16 = node2Index32 * 2;
  const isLeaf1 = IS_LEAF(node1Index16, uint16Array1);
  const isLeaf2 = IS_LEAF(node2Index16, uint16Array2);
  let result = false;
  if (isLeaf2 && isLeaf1) {
    if (reversed) {
      result = intersectsRangesFunc(
        OFFSET(node2Index32, uint32Array2),
        COUNT(node2Index32 * 2, uint16Array2),
        OFFSET(node1Index32, uint32Array1),
        COUNT(node1Index32 * 2, uint16Array1),
        depth2,
        node2IndexOffset + node2Index32 / UINT32_PER_NODE,
        depth1,
        node1IndexOffset + node1Index32 / UINT32_PER_NODE
      );
    } else {
      result = intersectsRangesFunc(
        OFFSET(node1Index32, uint32Array1),
        COUNT(node1Index32 * 2, uint16Array1),
        OFFSET(node2Index32, uint32Array2),
        COUNT(node2Index32 * 2, uint16Array2),
        depth1,
        node1IndexOffset + node1Index32 / UINT32_PER_NODE,
        depth2,
        node2IndexOffset + node2Index32 / UINT32_PER_NODE
      );
    }
  } else if (isLeaf2) {
    const newBox = _boxPool.getPrimitive();
    arrayToBox(BOUNDING_DATA_INDEX(node2Index32), float32Array2, newBox);
    newBox.applyMatrix4(matrix2to1);
    const cl1 = LEFT_NODE(node1Index32);
    const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
    arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
    arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
    const intersectCl1 = newBox.intersectsBox(_leftBox1);
    const intersectCr1 = newBox.intersectsBox(_rightBox1);
    result = intersectCl1 && _traverse(
      node2Index32,
      cl1,
      matrix1to2,
      matrix2to1,
      intersectsRangesFunc,
      node2IndexOffset,
      node1IndexOffset,
      depth2,
      depth1 + 1,
      newBox,
      !reversed
    ) || intersectCr1 && _traverse(
      node2Index32,
      cr1,
      matrix1to2,
      matrix2to1,
      intersectsRangesFunc,
      node2IndexOffset,
      node1IndexOffset,
      depth2,
      depth1 + 1,
      newBox,
      !reversed
    );
    _boxPool.releasePrimitive(newBox);
  } else {
    const cl2 = LEFT_NODE(node2Index32);
    const cr2 = RIGHT_NODE(node2Index32, uint32Array2);
    arrayToBox(BOUNDING_DATA_INDEX(cl2), float32Array2, _leftBox2);
    arrayToBox(BOUNDING_DATA_INDEX(cr2), float32Array2, _rightBox2);
    const leftIntersects = currBox.intersectsBox(_leftBox2);
    const rightIntersects = currBox.intersectsBox(_rightBox2);
    if (leftIntersects && rightIntersects) {
      result = _traverse(
        node1Index32,
        cl2,
        matrix2to1,
        matrix1to2,
        intersectsRangesFunc,
        node1IndexOffset,
        node2IndexOffset,
        depth1,
        depth2 + 1,
        currBox,
        reversed
      ) || _traverse(
        node1Index32,
        cr2,
        matrix2to1,
        matrix1to2,
        intersectsRangesFunc,
        node1IndexOffset,
        node2IndexOffset,
        depth1,
        depth2 + 1,
        currBox,
        reversed
      );
    } else if (leftIntersects) {
      if (isLeaf1) {
        result = _traverse(
          node1Index32,
          cl2,
          matrix2to1,
          matrix1to2,
          intersectsRangesFunc,
          node1IndexOffset,
          node2IndexOffset,
          depth1,
          depth2 + 1,
          currBox,
          reversed
        );
      } else {
        const newBox = _boxPool.getPrimitive();
        newBox.copy(_leftBox2).applyMatrix4(matrix2to1);
        const cl1 = LEFT_NODE(node1Index32);
        const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
        arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
        arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
        const intersectCl1 = newBox.intersectsBox(_leftBox1);
        const intersectCr1 = newBox.intersectsBox(_rightBox1);
        result = intersectCl1 && _traverse(
          cl2,
          cl1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        ) || intersectCr1 && _traverse(
          cl2,
          cr1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        );
        _boxPool.releasePrimitive(newBox);
      }
    } else if (rightIntersects) {
      if (isLeaf1) {
        result = _traverse(
          node1Index32,
          cr2,
          matrix2to1,
          matrix1to2,
          intersectsRangesFunc,
          node1IndexOffset,
          node2IndexOffset,
          depth1,
          depth2 + 1,
          currBox,
          reversed
        );
      } else {
        const newBox = _boxPool.getPrimitive();
        newBox.copy(_rightBox2).applyMatrix4(matrix2to1);
        const cl1 = LEFT_NODE(node1Index32);
        const cr1 = RIGHT_NODE(node1Index32, uint32Array1);
        arrayToBox(BOUNDING_DATA_INDEX(cl1), float32Array1, _leftBox1);
        arrayToBox(BOUNDING_DATA_INDEX(cr1), float32Array1, _rightBox1);
        const intersectCl1 = newBox.intersectsBox(_leftBox1);
        const intersectCr1 = newBox.intersectsBox(_rightBox1);
        result = intersectCl1 && _traverse(
          cr2,
          cl1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        ) || intersectCr1 && _traverse(
          cr2,
          cr1,
          matrix1to2,
          matrix2to1,
          intersectsRangesFunc,
          node2IndexOffset,
          node1IndexOffset,
          depth2,
          depth1 + 1,
          newBox,
          !reversed
        );
        _boxPool.releasePrimitive(newBox);
      }
    }
  }
  return result;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVHTraversalHelper.js
var BVHTraversalHelper = new class {
  constructor() {
    let buffer = null;
    let uint32Array = null;
    let uint16Array = null;
    let traversing = false;
    this.root = null;
    this.buffer = null;
    this.uint32Array = null;
    this.uint16Array = null;
    this.setBVH = (bvh, root) => {
      if (traversing) {
        throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");
      }
      this.root = root;
      this.buffer = buffer = bvh._roots[root];
      this.uint16Array = uint16Array = new Uint16Array(buffer);
      this.uint32Array = uint32Array = new Uint32Array(buffer);
    };
    this.reset = () => {
      this.root = null;
      this.buffer = buffer = null;
      this.uint16Array = uint16Array = null;
      this.uint32Array = uint32Array = null;
    };
    this.getRangeStart = (node32Index) => {
      let node16Index = node32Index * 2;
      while (!IS_LEAF(node16Index, uint16Array)) {
        node32Index = LEFT_NODE(node32Index);
        node16Index = node32Index * 2;
      }
      return OFFSET(node32Index, uint32Array);
    };
    this.getRangeEnd = (node32Index) => {
      let node16Index = node32Index * 2;
      while (!IS_LEAF(node16Index, uint16Array)) {
        node32Index = RIGHT_NODE(node32Index, uint32Array);
        node16Index = node32Index * 2;
      }
      return OFFSET(node32Index, uint32Array) + COUNT(node16Index, uint16Array);
    };
    const walk = (callback, node32Index, depth) => {
      const node16Index = node32Index * 2;
      const isLeaf = IS_LEAF(node16Index, uint16Array);
      const stopTraversal = callback(depth, isLeaf, node32Index);
      if (!stopTraversal && !isLeaf) {
        const left = LEFT_NODE(node32Index);
        const right = RIGHT_NODE(node32Index, uint32Array);
        walk(callback, left, depth + 1);
        walk(callback, right, depth + 1);
      }
    };
    this.traverseBuffer = (callback) => {
      if (traversing) {
        throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");
      }
      traversing = true;
      try {
        walk(callback, 0, 0);
      } finally {
        traversing = false;
      }
    };
    this.traverse = (callback) => {
      this.traverseBuffer((depth, isLeaf, node32Index) => {
        if (isLeaf) {
          const node16Index = node32Index * 2;
          const offset = uint32Array[node32Index + 6];
          const count = uint16Array[node16Index + 14];
          return callback(depth, isLeaf, new Float32Array(buffer, node32Index * 4, 6), offset, count);
        } else {
          const splitAxis = SPLIT_AXIS(node32Index, uint32Array);
          return callback(depth, isLeaf, new Float32Array(buffer, node32Index * 4, 6), splitAxis);
        }
      });
    };
  }
}();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/BVH.js
var _tempBox = /* @__PURE__ */ new Box33();
var _tempBuffer = /* @__PURE__ */ new Float32Array(6);
var BVH = class {
  constructor() {
    this._roots = null;
    this.primitiveBuffer = null;
    this.primitiveBufferStride = null;
  }
  init(options) {
    options = {
      ...DEFAULT_OPTIONS,
      ...options
    };
    if ("maxLeafSize" in options) {
      console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.');
      options = {
        ...options,
        targetLeafSize: options.maxLeafSize
      };
    }
    buildPackedTree(this, options);
  }
  getRootRanges() {
    throw new Error("BVH: getRootRanges() not implemented");
  }
  // write the i-th primitive bounds in a 6-value min / max format to the buffer
  // starting at the given "writeOffset"
  writePrimitiveBounds() {
    throw new Error("BVH: writePrimitiveBounds() not implemented");
  }
  // writes the union bounds of all primitives in the given range in a min / max format
  // to the buffer
  writePrimitiveRangeBounds(offset, count, targetBuffer, baseIndex) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (let i = offset, end = offset + count; i < end; i++) {
      this.writePrimitiveBounds(i, _tempBuffer, 0);
      const [lx, ly, lz, rx, ry, rz] = _tempBuffer;
      if (lx < minX) minX = lx;
      if (rx > maxX) maxX = rx;
      if (ly < minY) minY = ly;
      if (ry > maxY) maxY = ry;
      if (lz < minZ) minZ = lz;
      if (rz > maxZ) maxZ = rz;
    }
    targetBuffer[baseIndex + 0] = minX;
    targetBuffer[baseIndex + 1] = minY;
    targetBuffer[baseIndex + 2] = minZ;
    targetBuffer[baseIndex + 3] = maxX;
    targetBuffer[baseIndex + 4] = maxY;
    targetBuffer[baseIndex + 5] = maxZ;
    return targetBuffer;
  }
  computePrimitiveBounds(offset, count, targetBuffer) {
    const boundsOffset = targetBuffer.offset || 0;
    for (let i = offset, end = offset + count; i < end; i++) {
      this.writePrimitiveBounds(i, _tempBuffer, 0);
      const [lx, ly, lz, rx, ry, rz] = _tempBuffer;
      const cx = (lx + rx) / 2;
      const cy = (ly + ry) / 2;
      const cz = (lz + rz) / 2;
      const hx = (rx - lx) / 2;
      const hy = (ry - ly) / 2;
      const hz = (rz - lz) / 2;
      const baseIndex = (i - boundsOffset) * 6;
      targetBuffer[baseIndex + 0] = cx;
      targetBuffer[baseIndex + 1] = hx + (Math.abs(cx) + hx) * FLOAT32_EPSILON;
      targetBuffer[baseIndex + 2] = cy;
      targetBuffer[baseIndex + 3] = hy + (Math.abs(cy) + hy) * FLOAT32_EPSILON;
      targetBuffer[baseIndex + 4] = cz;
      targetBuffer[baseIndex + 5] = hz + (Math.abs(cz) + hz) * FLOAT32_EPSILON;
    }
    return targetBuffer;
  }
  /**
   * Adjusts all primitive offsets stored in the BVH leaf nodes by the given value. Useful when
   * geometry buffers have been shifted or compacted (e.g. when merging geometries).
   * @param {number} offset
   */
  shiftPrimitiveOffsets(offset) {
    const indirectBuffer = this._indirectBuffer;
    if (indirectBuffer) {
      for (let i = 0, l = indirectBuffer.length; i < l; i++) {
        indirectBuffer[i] += offset;
      }
    } else {
      const roots = this._roots;
      for (let rootIndex = 0; rootIndex < roots.length; rootIndex++) {
        const root = roots[rootIndex];
        const uint32Array = new Uint32Array(root);
        const uint16Array = new Uint16Array(root);
        const totalNodes = root.byteLength / BYTES_PER_NODE;
        for (let node = 0; node < totalNodes; node++) {
          const node32Index = UINT32_PER_NODE * node;
          const node16Index = 2 * node32Index;
          if (IS_LEAF(node16Index, uint16Array)) {
            uint32Array[node32Index + 6] += offset;
          }
        }
      }
    }
  }
  /**
   * Traverses all nodes of the BVH, invoking a callback for each node.
   *
   * For leaf nodes the callback receives `( depth, isLeaf, boundingData, offset, count )`.
   * For internal nodes it receives `( depth, isLeaf, boundingData, splitAxis )` and may
   * return `true` to stop descending into that node's children.
   *
   * @param {Function} callback
   * @param {number} [rootIndex=0]
   */
  traverse(callback, rootIndex = 0) {
    BVHTraversalHelper.setBVH(this, rootIndex);
    BVHTraversalHelper.traverse(callback);
    BVHTraversalHelper.reset();
  }
  /**
   * Refits all BVH node bounds to reflect the current primitive positions. Faster than
   * rebuilding the BVH but produces a less optimal tree after large vertex deformations.
   */
  refit() {
    const roots = this._roots;
    for (let rootIndex = 0, rootCount = roots.length; rootIndex < rootCount; rootIndex++) {
      const buffer = roots[rootIndex];
      const uint32Array = new Uint32Array(buffer);
      const uint16Array = new Uint16Array(buffer);
      const float32Array = new Float32Array(buffer);
      const totalNodes = buffer.byteLength / BYTES_PER_NODE;
      for (let nodeIndex = totalNodes - 1; nodeIndex >= 0; nodeIndex--) {
        const nodeIndex32 = nodeIndex * UINT32_PER_NODE;
        const nodeIndex16 = nodeIndex32 * 2;
        const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
        if (isLeaf) {
          const offset = OFFSET(nodeIndex32, uint32Array);
          const count = COUNT(nodeIndex16, uint16Array);
          this.writePrimitiveRangeBounds(offset, count, _tempBuffer, 0);
          float32Array.set(_tempBuffer, nodeIndex32);
        } else {
          const left = LEFT_NODE(nodeIndex32);
          const right = RIGHT_NODE(nodeIndex32, uint32Array);
          for (let i = 0; i < 3; i++) {
            const leftMin = float32Array[left + i];
            const leftMax = float32Array[left + i + 3];
            const rightMin = float32Array[right + i];
            const rightMax = float32Array[right + i + 3];
            float32Array[nodeIndex32 + i] = leftMin < rightMin ? leftMin : rightMin;
            float32Array[nodeIndex32 + i + 3] = leftMax > rightMax ? leftMax : rightMax;
          }
        }
      }
    }
  }
  /**
   * Computes the axis-aligned bounding box of all primitives in the BVH.
   * @param {Box3} target - Target box to write the result into.
   * @returns {Box3}
   */
  getBoundingBox(target) {
    target.makeEmpty();
    const roots = this._roots;
    roots.forEach((buffer) => {
      arrayToBox(0, new Float32Array(buffer), _tempBox);
      target.union(_tempBox);
    });
    return target;
  }
  /**
   * A generalized traversal function for performing spatial queries against the BVH. Returns
   * `true` as soon as a primitive has been reported as intersected. The tree is traversed
   * depth-first; `boundsTraverseOrder` controls which child is visited first. Returning
   * `CONTAINED` from `intersectsBounds` skips further child traversal and intersects all
   * primitives in that subtree immediately.
   *
   * @param {Object} callbacks
   * @param {IntersectsBoundsCallback} callbacks.intersectsBounds
   * @param {IntersectsRangeCallback} [callbacks.intersectsRange]
   * @param {BoundsTraverseOrderCallback} [callbacks.boundsTraverseOrder]
   * @returns {boolean}
   */
  // TODO: see if we can get rid of "iterateFunc" here as well as the primitive so the function
  // API aligns with the "shapecast" implementation
  shapecast(callbacks) {
    let {
      boundsTraverseOrder,
      intersectsBounds,
      intersectsRange,
      intersectsPrimitive,
      scratchPrimitive,
      iterate
    } = callbacks;
    if (intersectsRange && intersectsPrimitive) {
      const originalIntersectsRange = intersectsRange;
      intersectsRange = (offset, count, contained, depth, nodeIndex) => {
        if (!originalIntersectsRange(offset, count, contained, depth, nodeIndex)) {
          return iterate(offset, count, this, intersectsPrimitive, contained, depth, scratchPrimitive);
        }
        return true;
      };
    } else if (!intersectsRange) {
      if (intersectsPrimitive) {
        intersectsRange = (offset, count, contained, depth) => {
          return iterate(offset, count, this, intersectsPrimitive, contained, depth, scratchPrimitive);
        };
      } else {
        intersectsRange = (offset, count, contained) => {
          return contained;
        };
      }
    }
    let result = false;
    let nodeOffset = 0;
    const roots = this._roots;
    for (let i = 0, l = roots.length; i < l; i++) {
      const root = roots[i];
      result = shapecast(this, i, intersectsBounds, intersectsRange, boundsTraverseOrder, nodeOffset);
      if (result) {
        break;
      }
      nodeOffset += root.byteLength / BYTES_PER_NODE;
    }
    return result;
  }
  /**
   * Simultaneously traverses two BVH structures to find intersecting primitive pairs. Returns
   * `true` as soon as any intersection is reported. Both trees are traversed depth-first with
   * alternating descent. `matrixToLocal` transforms `otherBvh` into the local space of this BVH.
   *
   * @param {BVH} otherBvh
   * @param {Matrix4} matrixToLocal
   * @param {Object} callbacks
   * @param {IntersectsRangesCallback} callbacks.intersectsRanges
   * @returns {boolean}
   */
  bvhcast(otherBvh, matrixToLocal, callbacks) {
    let { intersectsRanges } = callbacks;
    return bvhcast(this, otherBvh, matrixToLocal, intersectsRanges);
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/GeometryBVH.js
import { Box3 as Box34 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/BufferUtils.js
function isSharedArrayBufferSupported() {
  return typeof SharedArrayBuffer !== "undefined";
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/build/geometryUtils.js
import { BufferAttribute } from "three";
function getVertexCount(geo) {
  return geo.index ? geo.index.count : geo.attributes.position.count;
}
function getTriCount(geo) {
  return getVertexCount(geo) / 3;
}
function getIndexArray(vertexCount, BufferConstructor = ArrayBuffer) {
  if (vertexCount > 65535) {
    return new Uint32Array(new BufferConstructor(4 * vertexCount));
  } else {
    return new Uint16Array(new BufferConstructor(2 * vertexCount));
  }
}
function ensureIndex(geo, options) {
  if (!geo.index) {
    const vertexCount = geo.attributes.position.count;
    const BufferConstructor = options.useSharedArrayBuffer ? SharedArrayBuffer : ArrayBuffer;
    const index = getIndexArray(vertexCount, BufferConstructor);
    geo.setIndex(new BufferAttribute(index, 1));
    for (let i = 0; i < vertexCount; i++) {
      index[i] = i;
    }
  }
}
function getFullPrimitiveRange(geo, range, stride) {
  const primitiveCount = getVertexCount(geo) / stride;
  const drawRange = range ? range : geo.drawRange;
  const start = drawRange.start / stride;
  const end = (drawRange.start + drawRange.count) / stride;
  const offset = Math.max(0, start);
  const count = Math.min(primitiveCount, end) - offset;
  return {
    offset: Math.floor(offset),
    count: Math.floor(count)
  };
}
function getPrimitiveGroupRanges(geo, stride) {
  return geo.groups.map((group) => ({
    offset: group.start / stride,
    count: group.count / stride
  }));
}
function getRootPrimitiveRanges(geo, range, stride) {
  const drawRange = getFullPrimitiveRange(geo, range, stride);
  const primitiveRanges = getPrimitiveGroupRanges(geo, stride);
  if (!primitiveRanges.length) {
    return [drawRange];
  }
  const ranges = [];
  const drawRangeStart = drawRange.offset;
  const drawRangeEnd = drawRange.offset + drawRange.count;
  const primitiveCount = getVertexCount(geo) / stride;
  const events = [];
  for (const group of primitiveRanges) {
    const { offset, count } = group;
    const groupStart = offset;
    const groupCount = isFinite(count) ? count : primitiveCount - offset;
    const groupEnd = offset + groupCount;
    if (groupStart < drawRangeEnd && groupEnd > drawRangeStart) {
      events.push({ pos: Math.max(drawRangeStart, groupStart), isStart: true });
      events.push({ pos: Math.min(drawRangeEnd, groupEnd), isStart: false });
    }
  }
  events.sort((a, b) => {
    if (a.pos !== b.pos) {
      return a.pos - b.pos;
    } else {
      return a.type === "end" ? -1 : 1;
    }
  });
  let activeGroups = 0;
  let lastPos = null;
  for (const event of events) {
    const newPos = event.pos;
    if (activeGroups !== 0 && newPos !== lastPos) {
      ranges.push({
        offset: lastPos,
        count: newPos - lastPos
      });
    }
    activeGroups += event.isStart ? 1 : -1;
    lastPos = newPos;
  }
  return ranges;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/GeometryBVH.js
function generateIndirectBuffer(ranges, useSharedArrayBuffer) {
  const lastRange = ranges[ranges.length - 1];
  const useUint32 = lastRange.offset + lastRange.count > 2 ** 16;
  const length = ranges.reduce((acc, val) => acc + val.count, 0);
  const byteCount = useUint32 ? 4 : 2;
  const buffer = useSharedArrayBuffer ? new SharedArrayBuffer(length * byteCount) : new ArrayBuffer(length * byteCount);
  const indirectBuffer = useUint32 ? new Uint32Array(buffer) : new Uint16Array(buffer);
  let index = 0;
  for (let r = 0; r < ranges.length; r++) {
    const { offset, count } = ranges[r];
    for (let i = 0; i < count; i++) {
      indirectBuffer[index + i] = offset + i;
    }
    index += count;
  }
  return indirectBuffer;
}
var GeometryBVH = class extends BVH {
  /**
   * Whether the BVH was built in indirect mode.
   * @type {boolean}
   * @readonly
   */
  get indirect() {
    return !!this._indirectBuffer;
  }
  get primitiveStride() {
    return null;
  }
  get primitiveBufferStride() {
    return this.indirect ? 1 : this.primitiveStride;
  }
  set primitiveBufferStride(v) {
  }
  get primitiveBuffer() {
    return this.indirect ? this._indirectBuffer : this.geometry.index.array;
  }
  set primitiveBuffer(v) {
  }
  constructor(geometry, options = {}) {
    if (!geometry.isBufferGeometry) {
      throw new Error("BVH: Only BufferGeometries are supported.");
    } else if (geometry.index && geometry.index.isInterleavedBufferAttribute) {
      throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.");
    }
    if (options.useSharedArrayBuffer && !isSharedArrayBufferSupported()) {
      throw new Error("BVH: SharedArrayBuffer is not available.");
    }
    super();
    this.geometry = geometry;
    this.resolvePrimitiveIndex = options.indirect ? (i) => this._indirectBuffer[i] : (i) => i;
    this.primitiveBuffer = null;
    this.primitiveBufferStride = null;
    this._indirectBuffer = null;
    options = {
      ...DEFAULT_OPTIONS,
      ...options
    };
    if (!options[SKIP_GENERATION]) {
      this.init(options);
    }
  }
  init(options) {
    const { geometry, primitiveStride } = this;
    if (options.indirect) {
      const ranges = getRootPrimitiveRanges(geometry, options.range, primitiveStride);
      const indirectBuffer = generateIndirectBuffer(ranges, options.useSharedArrayBuffer);
      this._indirectBuffer = indirectBuffer;
    } else {
      ensureIndex(geometry, options);
    }
    super.init(options);
    if (!geometry.boundingBox && options.setBoundingBox) {
      geometry.boundingBox = this.getBoundingBox(new Box34());
    }
  }
  // Abstract methods to be implemented by subclasses
  getRootRanges(range) {
    if (this.indirect) {
      return [{ offset: 0, count: this._indirectBuffer.length }];
    } else {
      return getRootPrimitiveRanges(this.geometry, range, this.primitiveStride);
    }
  }
  raycastObject3D() {
    throw new Error("BVH: raycastObject3D() not implemented");
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/MeshBVH.js
import { BufferAttribute as BufferAttribute2, FrontSide, Ray, Vector3 as Vector310, Matrix4 as Matrix47 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/OrientedBox.js
import { Vector3 as Vector34, Matrix4 as Matrix42, Line3 as Line33 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/SeparatingAxisBounds.js
import { Vector3 } from "three";
var SeparatingAxisBounds = class {
  constructor() {
    this.min = Infinity;
    this.max = -Infinity;
  }
  setFromPointsField(points, field) {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0, l = points.length; i < l; i++) {
      const p = points[i];
      const val = p[field];
      min = val < min ? val : min;
      max = val > max ? val : max;
    }
    this.min = min;
    this.max = max;
  }
  setFromPoints(axis, points) {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0, l = points.length; i < l; i++) {
      const p = points[i];
      const val = axis.dot(p);
      min = val < min ? val : min;
      max = val > max ? val : max;
    }
    this.min = min;
    this.max = max;
  }
  isSeparated(other) {
    return this.min > other.max || other.min > this.max;
  }
};
SeparatingAxisBounds.prototype.setFromBox = /* @__PURE__ */ (function() {
  const p = /* @__PURE__ */ new Vector3();
  return function setFromBox(axis, box) {
    const boxMin = box.min;
    const boxMax = box.max;
    let min = Infinity;
    let max = -Infinity;
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          p.x = boxMin.x * x + boxMax.x * (1 - x);
          p.y = boxMin.y * y + boxMax.y * (1 - y);
          p.z = boxMin.z * z + boxMax.z * (1 - z);
          const val = axis.dot(p);
          min = Math.min(val, min);
          max = Math.max(val, max);
        }
      }
    }
    this.min = min;
    this.max = max;
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/ExtendedTriangle.js
import { Triangle, Vector3 as Vector33, Vector2 as Vector22, Line3 as Line32, Plane as Plane2 } from "three";

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/MathUtilities.js
import { Vector3 as Vector32, Vector2, Plane, Line3 } from "three";
var closestPointLineToLine = /* @__PURE__ */ (function() {
  const dir1 = /* @__PURE__ */ new Vector32();
  const dir2 = /* @__PURE__ */ new Vector32();
  const v02 = /* @__PURE__ */ new Vector32();
  return function closestPointLineToLine2(l1, l2, result) {
    const v0 = l1.start;
    const v10 = dir1;
    const v2 = l2.start;
    const v32 = dir2;
    v02.subVectors(v0, v2);
    dir1.subVectors(l1.end, l1.start);
    dir2.subVectors(l2.end, l2.start);
    const d0232 = v02.dot(v32);
    const d3210 = v32.dot(v10);
    const d3232 = v32.dot(v32);
    const d0210 = v02.dot(v10);
    const d1010 = v10.dot(v10);
    const denom = d1010 * d3232 - d3210 * d3210;
    let d, d2;
    if (denom !== 0) {
      d = (d0232 * d3210 - d0210 * d3232) / denom;
    } else {
      d = 0;
    }
    d2 = (d0232 + d * d3210) / d3232;
    result.x = d;
    result.y = d2;
  };
})();
var closestPointsSegmentToSegment = /* @__PURE__ */ (function() {
  const paramResult = /* @__PURE__ */ new Vector2();
  const temp14 = /* @__PURE__ */ new Vector32();
  const temp23 = /* @__PURE__ */ new Vector32();
  return function closestPointsSegmentToSegment2(l1, l2, target1, target2) {
    closestPointLineToLine(l1, l2, paramResult);
    let d = paramResult.x;
    let d2 = paramResult.y;
    if (d >= 0 && d <= 1 && d2 >= 0 && d2 <= 1) {
      l1.at(d, target1);
      l2.at(d2, target2);
      return;
    } else if (d >= 0 && d <= 1) {
      if (d2 < 0) {
        l2.at(0, target2);
      } else {
        l2.at(1, target2);
      }
      l1.closestPointToPoint(target2, true, target1);
      return;
    } else if (d2 >= 0 && d2 <= 1) {
      if (d < 0) {
        l1.at(0, target1);
      } else {
        l1.at(1, target1);
      }
      l2.closestPointToPoint(target1, true, target2);
      return;
    } else {
      let p;
      if (d < 0) {
        p = l1.start;
      } else {
        p = l1.end;
      }
      let p2;
      if (d2 < 0) {
        p2 = l2.start;
      } else {
        p2 = l2.end;
      }
      const closestPoint = temp14;
      const closestPoint2 = temp23;
      l1.closestPointToPoint(p2, true, temp14);
      l2.closestPointToPoint(p, true, temp23);
      if (closestPoint.distanceToSquared(p2) <= closestPoint2.distanceToSquared(p)) {
        target1.copy(closestPoint);
        target2.copy(p2);
        return;
      } else {
        target1.copy(p);
        target2.copy(closestPoint2);
        return;
      }
    }
  };
})();
var sphereIntersectTriangle = /* @__PURE__ */ (function() {
  const closestPointTemp = /* @__PURE__ */ new Vector32();
  const projectedPointTemp = /* @__PURE__ */ new Vector32();
  const planeTemp = /* @__PURE__ */ new Plane();
  const lineTemp = /* @__PURE__ */ new Line3();
  return function sphereIntersectTriangle2(sphere, triangle4) {
    const { radius, center } = sphere;
    const { a, b, c } = triangle4;
    lineTemp.start = a;
    lineTemp.end = b;
    const closestPoint1 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint1.distanceTo(center) <= radius) return true;
    lineTemp.start = a;
    lineTemp.end = c;
    const closestPoint2 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint2.distanceTo(center) <= radius) return true;
    lineTemp.start = b;
    lineTemp.end = c;
    const closestPoint3 = lineTemp.closestPointToPoint(center, true, closestPointTemp);
    if (closestPoint3.distanceTo(center) <= radius) return true;
    const plane = triangle4.getPlane(planeTemp);
    const dp = Math.abs(plane.distanceToPoint(center));
    if (dp <= radius) {
      const pp = plane.projectPoint(center, projectedPointTemp);
      const cp = triangle4.containsPoint(pp);
      if (cp) return true;
    }
    return false;
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/ExtendedTriangle.js
var componentKeys = ["x", "y", "z"];
var ZERO_EPSILON = 1e-15;
var ZERO_EPSILON_SQR = ZERO_EPSILON * ZERO_EPSILON;
function isNearZero(value) {
  return Math.abs(value) < ZERO_EPSILON;
}
var ExtendedTriangle = class extends Triangle {
  constructor(...args) {
    super(...args);
    this.isExtendedTriangle = true;
    this.satAxes = new Array(4).fill().map(() => new Vector33());
    this.satBounds = new Array(4).fill().map(() => new SeparatingAxisBounds());
    this.points = [this.a, this.b, this.c];
    this.plane = new Plane2();
    this.isDegenerateIntoSegment = false;
    this.isDegenerateIntoPoint = false;
    this.degenerateSegment = new Line32();
    this.needsUpdate = true;
  }
  /**
   * Returns whether the triangle intersects the given sphere.
   * @param {Sphere} sphere
   * @returns {boolean}
   */
  intersectsSphere(sphere) {
    return sphereIntersectTriangle(sphere, this);
  }
  update() {
    const a = this.a;
    const b = this.b;
    const c = this.c;
    const points = this.points;
    const satAxes = this.satAxes;
    const satBounds = this.satBounds;
    const axis0 = satAxes[0];
    const sab0 = satBounds[0];
    this.getNormal(axis0);
    sab0.setFromPoints(axis0, points);
    const axis1 = satAxes[1];
    const sab1 = satBounds[1];
    axis1.subVectors(a, b);
    sab1.setFromPoints(axis1, points);
    const axis2 = satAxes[2];
    const sab2 = satBounds[2];
    axis2.subVectors(b, c);
    sab2.setFromPoints(axis2, points);
    const axis3 = satAxes[3];
    const sab3 = satBounds[3];
    axis3.subVectors(c, a);
    sab3.setFromPoints(axis3, points);
    const lengthAB = axis1.length();
    const lengthBC = axis2.length();
    const lengthCA = axis3.length();
    this.isDegenerateIntoPoint = false;
    this.isDegenerateIntoSegment = false;
    if (lengthAB < ZERO_EPSILON) {
      if (lengthBC < ZERO_EPSILON || lengthCA < ZERO_EPSILON) {
        this.isDegenerateIntoPoint = true;
      } else {
        this.isDegenerateIntoSegment = true;
        this.degenerateSegment.start.copy(a);
        this.degenerateSegment.end.copy(c);
      }
    } else if (lengthBC < ZERO_EPSILON) {
      if (lengthCA < ZERO_EPSILON) {
        this.isDegenerateIntoPoint = true;
      } else {
        this.isDegenerateIntoSegment = true;
        this.degenerateSegment.start.copy(b);
        this.degenerateSegment.end.copy(a);
      }
    } else if (lengthCA < ZERO_EPSILON) {
      this.isDegenerateIntoSegment = true;
      this.degenerateSegment.start.copy(c);
      this.degenerateSegment.end.copy(b);
    }
    this.plane.setFromNormalAndCoplanarPoint(axis0, a);
    this.needsUpdate = false;
  }
};
ExtendedTriangle.prototype.closestPointToSegment = /* @__PURE__ */ (function() {
  const point1 = /* @__PURE__ */ new Vector33();
  const point2 = /* @__PURE__ */ new Vector33();
  const edge = /* @__PURE__ */ new Line32();
  return function distanceToSegment(segment, target1 = null, target2 = null) {
    if (this.needsUpdate) {
      this.update();
    }
    const { start, end } = segment;
    const points = this.points;
    let distSq;
    let closestDistanceSq = Infinity;
    const startDist = this.plane.distanceToPoint(start);
    const endDist = this.plane.distanceToPoint(end);
    if (startDist * endDist < 0 && this.plane.intersectLine(segment, point1) !== null && this.containsPoint(point1)) {
      if (target1) target1.copy(point1);
      if (target2) target2.copy(point1);
      return 0;
    }
    for (let i = 0; i < 3; i++) {
      const nexti = (i + 1) % 3;
      edge.start.copy(points[i]);
      edge.end.copy(points[nexti]);
      closestPointsSegmentToSegment(edge, segment, point1, point2);
      distSq = point1.distanceToSquared(point2);
      if (distSq < closestDistanceSq) {
        closestDistanceSq = distSq;
        if (target1) target1.copy(point1);
        if (target2) target2.copy(point2);
      }
    }
    this.closestPointToPoint(start, point1);
    distSq = start.distanceToSquared(point1);
    if (distSq < closestDistanceSq) {
      closestDistanceSq = distSq;
      if (target1) target1.copy(point1);
      if (target2) target2.copy(start);
    }
    this.closestPointToPoint(end, point1);
    distSq = end.distanceToSquared(point1);
    if (distSq < closestDistanceSq) {
      closestDistanceSq = distSq;
      if (target1) target1.copy(point1);
      if (target2) target2.copy(end);
    }
    return Math.sqrt(closestDistanceSq);
  };
})();
ExtendedTriangle.prototype.intersectsTriangle = /* @__PURE__ */ (function() {
  const saTri2 = /* @__PURE__ */ new ExtendedTriangle();
  const cachedSatBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedSatBounds2 = /* @__PURE__ */ new SeparatingAxisBounds();
  const tmpVec = /* @__PURE__ */ new Vector33();
  const dir1 = /* @__PURE__ */ new Vector33();
  const dir2 = /* @__PURE__ */ new Vector33();
  const tempDir = /* @__PURE__ */ new Vector33();
  const edge1 = /* @__PURE__ */ new Line32();
  const edge2 = /* @__PURE__ */ new Line32();
  const tempPoint = /* @__PURE__ */ new Vector33();
  const bounds1 = /* @__PURE__ */ new Vector22();
  const bounds2 = /* @__PURE__ */ new Vector22();
  function coplanarIntersectsTriangle(self, other, target, suppressLog) {
    const planeNormal = tmpVec;
    if (!self.isDegenerateIntoPoint && !self.isDegenerateIntoSegment) {
      planeNormal.copy(self.plane.normal);
    } else {
      planeNormal.copy(other.plane.normal);
    }
    const satBounds1 = self.satBounds;
    const satAxes1 = self.satAxes;
    for (let i = 1; i < 4; i++) {
      const sb = satBounds1[i];
      const sa = satAxes1[i];
      cachedSatBounds.setFromPoints(sa, other.points);
      if (sb.isSeparated(cachedSatBounds)) return false;
      tempDir.copy(planeNormal).cross(sa);
      cachedSatBounds.setFromPoints(tempDir, self.points);
      cachedSatBounds2.setFromPoints(tempDir, other.points);
      if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
    }
    const satBounds2 = other.satBounds;
    const satAxes2 = other.satAxes;
    for (let i = 1; i < 4; i++) {
      const sb = satBounds2[i];
      const sa = satAxes2[i];
      cachedSatBounds.setFromPoints(sa, self.points);
      if (sb.isSeparated(cachedSatBounds)) return false;
      tempDir.crossVectors(planeNormal, sa);
      cachedSatBounds.setFromPoints(tempDir, self.points);
      cachedSatBounds2.setFromPoints(tempDir, other.points);
      if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
    }
    if (target) {
      if (!suppressLog) {
        console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0.");
      }
      target.start.set(0, 0, 0);
      target.end.set(0, 0, 0);
    }
    return true;
  }
  function findSingleBounds(a, b, c, aProj, bProj, cProj, aDist, bDist, cDist, bounds, edge) {
    let t = aDist / (aDist - bDist);
    bounds.x = aProj + (bProj - aProj) * t;
    edge.start.subVectors(b, a).multiplyScalar(t).add(a);
    t = aDist / (aDist - cDist);
    bounds.y = aProj + (cProj - aProj) * t;
    edge.end.subVectors(c, a).multiplyScalar(t).add(a);
  }
  function findIntersectionLineBounds(self, aProj, bProj, cProj, abDist, acDist, aDist, bDist, cDist, bounds, edge) {
    if (abDist > 0) {
      findSingleBounds(self.c, self.a, self.b, cProj, aProj, bProj, cDist, aDist, bDist, bounds, edge);
    } else if (acDist > 0) {
      findSingleBounds(self.b, self.a, self.c, bProj, aProj, cProj, bDist, aDist, cDist, bounds, edge);
    } else if (bDist * cDist > 0 || aDist != 0) {
      findSingleBounds(self.a, self.b, self.c, aProj, bProj, cProj, aDist, bDist, cDist, bounds, edge);
    } else if (bDist != 0) {
      findSingleBounds(self.b, self.a, self.c, bProj, aProj, cProj, bDist, aDist, cDist, bounds, edge);
    } else if (cDist != 0) {
      findSingleBounds(self.c, self.a, self.b, cProj, aProj, bProj, cDist, aDist, bDist, bounds, edge);
    } else {
      return true;
    }
    return false;
  }
  function intersectTriangleSegment(triangle4, degenerateTriangle, target, suppressLog) {
    const segment = degenerateTriangle.degenerateSegment;
    const startDist = triangle4.plane.distanceToPoint(segment.start);
    const endDist = triangle4.plane.distanceToPoint(segment.end);
    if (isNearZero(startDist)) {
      if (isNearZero(endDist)) {
        return coplanarIntersectsTriangle(triangle4, degenerateTriangle, target, suppressLog);
      } else {
        if (target) {
          target.start.copy(segment.start);
          target.end.copy(segment.start);
        }
        return triangle4.containsPoint(segment.start);
      }
    } else if (isNearZero(endDist)) {
      if (target) {
        target.start.copy(segment.end);
        target.end.copy(segment.end);
      }
      return triangle4.containsPoint(segment.end);
    } else {
      if (triangle4.plane.intersectLine(segment, tmpVec) != null) {
        if (target) {
          target.start.copy(tmpVec);
          target.end.copy(tmpVec);
        }
        return triangle4.containsPoint(tmpVec);
      } else {
        return false;
      }
    }
  }
  function intersectTrianglePoint(triangle4, degenerateTriangle, target) {
    const point = degenerateTriangle.a;
    if (isNearZero(triangle4.plane.distanceToPoint(point)) && triangle4.containsPoint(point)) {
      if (target) {
        target.start.copy(point);
        target.end.copy(point);
      }
      return true;
    } else {
      return false;
    }
  }
  function intersectSegmentPoint(segmentTri, pointTri, target) {
    const segment = segmentTri.degenerateSegment;
    const point = pointTri.a;
    segment.closestPointToPoint(point, true, tmpVec);
    if (point.distanceToSquared(tmpVec) < ZERO_EPSILON_SQR) {
      if (target) {
        target.start.copy(point);
        target.end.copy(point);
      }
      return true;
    } else {
      return false;
    }
  }
  function handleDegenerateCases(self, other, target, suppressLog) {
    if (self.isDegenerateIntoSegment) {
      if (other.isDegenerateIntoSegment) {
        const segment1 = self.degenerateSegment;
        const segment2 = other.degenerateSegment;
        const delta1 = dir1;
        const delta2 = dir2;
        segment1.delta(delta1);
        segment2.delta(delta2);
        const startDelta = tmpVec.subVectors(segment2.start, segment1.start);
        const denom = delta1.x * delta2.y - delta1.y * delta2.x;
        if (isNearZero(denom)) {
          return false;
        }
        const t = (startDelta.x * delta2.y - startDelta.y * delta2.x) / denom;
        const u = -(delta1.x * startDelta.y - delta1.y * startDelta.x) / denom;
        if (t < 0 || t > 1 || u < 0 || u > 1) {
          return false;
        }
        const z1 = segment1.start.z + delta1.z * t;
        const z2 = segment2.start.z + delta2.z * u;
        if (isNearZero(z1 - z2)) {
          if (target) {
            target.start.copy(segment1.start).addScaledVector(delta1, t);
            target.end.copy(segment1.start).addScaledVector(delta1, t);
          }
          return true;
        } else {
          return false;
        }
      } else if (other.isDegenerateIntoPoint) {
        return intersectSegmentPoint(self, other, target);
      } else {
        return intersectTriangleSegment(other, self, target, suppressLog);
      }
    } else if (self.isDegenerateIntoPoint) {
      if (other.isDegenerateIntoPoint) {
        if (other.a.distanceToSquared(self.a) < ZERO_EPSILON_SQR) {
          if (target) {
            target.start.copy(self.a);
            target.end.copy(self.a);
          }
          return true;
        } else {
          return false;
        }
      } else if (other.isDegenerateIntoSegment) {
        return intersectSegmentPoint(other, self, target);
      } else {
        return intersectTrianglePoint(other, self, target);
      }
    } else {
      if (other.isDegenerateIntoPoint) {
        return intersectTrianglePoint(self, other, target);
      } else if (other.isDegenerateIntoSegment) {
        return intersectTriangleSegment(self, other, target, suppressLog);
      }
    }
  }
  return function intersectsTriangle(other, target = null, suppressLog = false) {
    if (this.needsUpdate) {
      this.update();
    }
    if (!other.isExtendedTriangle) {
      saTri2.copy(other);
      saTri2.update();
      other = saTri2;
    } else if (other.needsUpdate) {
      other.update();
    }
    const res = handleDegenerateCases(this, other, target, suppressLog);
    if (res !== void 0) {
      return res;
    }
    const plane1 = this.plane;
    const plane2 = other.plane;
    let a1Dist = plane2.distanceToPoint(this.a);
    let b1Dist = plane2.distanceToPoint(this.b);
    let c1Dist = plane2.distanceToPoint(this.c);
    if (isNearZero(a1Dist))
      a1Dist = 0;
    if (isNearZero(b1Dist))
      b1Dist = 0;
    if (isNearZero(c1Dist))
      c1Dist = 0;
    const a1b1Dist = a1Dist * b1Dist;
    const a1c1Dist = a1Dist * c1Dist;
    if (a1b1Dist > 0 && a1c1Dist > 0) {
      return false;
    }
    let a2Dist = plane1.distanceToPoint(other.a);
    let b2Dist = plane1.distanceToPoint(other.b);
    let c2Dist = plane1.distanceToPoint(other.c);
    if (isNearZero(a2Dist))
      a2Dist = 0;
    if (isNearZero(b2Dist))
      b2Dist = 0;
    if (isNearZero(c2Dist))
      c2Dist = 0;
    const a2b2Dist = a2Dist * b2Dist;
    const a2c2Dist = a2Dist * c2Dist;
    if (a2b2Dist > 0 && a2c2Dist > 0) {
      return false;
    }
    dir1.copy(plane1.normal);
    dir2.copy(plane2.normal);
    const intersectionLine = dir1.cross(dir2);
    let componentIndex = 0;
    let maxComponent = Math.abs(intersectionLine.x);
    const comp1 = Math.abs(intersectionLine.y);
    if (comp1 > maxComponent) {
      maxComponent = comp1;
      componentIndex = 1;
    }
    const comp2 = Math.abs(intersectionLine.z);
    if (comp2 > maxComponent) {
      componentIndex = 2;
    }
    const key = componentKeys[componentIndex];
    const a1Proj = this.a[key];
    const b1Proj = this.b[key];
    const c1Proj = this.c[key];
    const a2Proj = other.a[key];
    const b2Proj = other.b[key];
    const c2Proj = other.c[key];
    if (findIntersectionLineBounds(this, a1Proj, b1Proj, c1Proj, a1b1Dist, a1c1Dist, a1Dist, b1Dist, c1Dist, bounds1, edge1)) {
      return coplanarIntersectsTriangle(this, other, target, suppressLog);
    }
    if (findIntersectionLineBounds(other, a2Proj, b2Proj, c2Proj, a2b2Dist, a2c2Dist, a2Dist, b2Dist, c2Dist, bounds2, edge2)) {
      return coplanarIntersectsTriangle(this, other, target, suppressLog);
    }
    if (bounds1.y < bounds1.x) {
      const tmp = bounds1.y;
      bounds1.y = bounds1.x;
      bounds1.x = tmp;
      tempPoint.copy(edge1.start);
      edge1.start.copy(edge1.end);
      edge1.end.copy(tempPoint);
    }
    if (bounds2.y < bounds2.x) {
      const tmp = bounds2.y;
      bounds2.y = bounds2.x;
      bounds2.x = tmp;
      tempPoint.copy(edge2.start);
      edge2.start.copy(edge2.end);
      edge2.end.copy(tempPoint);
    }
    if (bounds1.y < bounds2.x || bounds2.y < bounds1.x) {
      return false;
    }
    if (target) {
      if (bounds2.x > bounds1.x) {
        target.start.copy(edge2.start);
      } else {
        target.start.copy(edge1.start);
      }
      if (bounds2.y < bounds1.y) {
        target.end.copy(edge2.end);
      } else {
        target.end.copy(edge1.end);
      }
    }
    return true;
  };
})();
ExtendedTriangle.prototype.distanceToPoint = /* @__PURE__ */ (function() {
  const target = /* @__PURE__ */ new Vector33();
  return function distanceToPoint(point) {
    this.closestPointToPoint(point, target);
    return point.distanceTo(target);
  };
})();
ExtendedTriangle.prototype.distanceToTriangle = /* @__PURE__ */ (function() {
  const point = /* @__PURE__ */ new Vector33();
  const point2 = /* @__PURE__ */ new Vector33();
  const cornerFields = ["a", "b", "c"];
  const line1 = /* @__PURE__ */ new Line32();
  const line2 = /* @__PURE__ */ new Line32();
  return function distanceToTriangle(other, target1 = null, target2 = null) {
    const lineTarget = target1 || target2 ? line1 : null;
    if (this.intersectsTriangle(other, lineTarget, true)) {
      if (target1 || target2) {
        if (target1) lineTarget.getCenter(target1);
        if (target2) lineTarget.getCenter(target2);
      }
      return 0;
    }
    let closestDistanceSq = Infinity;
    for (let i = 0; i < 3; i++) {
      let dist;
      const field = cornerFields[i];
      const otherVec = other[field];
      this.closestPointToPoint(otherVec, point);
      dist = otherVec.distanceToSquared(point);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(point);
        if (target2) target2.copy(otherVec);
      }
      const thisVec = this[field];
      other.closestPointToPoint(thisVec, point);
      dist = thisVec.distanceToSquared(point);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(thisVec);
        if (target2) target2.copy(point);
      }
    }
    for (let i = 0; i < 3; i++) {
      const f11 = cornerFields[i];
      const f12 = cornerFields[(i + 1) % 3];
      line1.set(this[f11], this[f12]);
      for (let i2 = 0; i2 < 3; i2++) {
        const f21 = cornerFields[i2];
        const f22 = cornerFields[(i2 + 1) % 3];
        line2.set(other[f21], other[f22]);
        closestPointsSegmentToSegment(line1, line2, point, point2);
        const dist = point.distanceToSquared(point2);
        if (dist < closestDistanceSq) {
          closestDistanceSq = dist;
          if (target1) target1.copy(point);
          if (target2) target2.copy(point2);
        }
      }
    }
    return Math.sqrt(closestDistanceSq);
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/math/OrientedBox.js
var OrientedBox = class {
  constructor(min, max, matrix) {
    this.isOrientedBox = true;
    this.min = new Vector34();
    this.max = new Vector34();
    this.matrix = new Matrix42();
    this.invMatrix = new Matrix42();
    this.points = new Array(8).fill().map(() => new Vector34());
    this.satAxes = new Array(3).fill().map(() => new Vector34());
    this.satBounds = new Array(3).fill().map(() => new SeparatingAxisBounds());
    this.alignedSatBounds = new Array(3).fill().map(() => new SeparatingAxisBounds());
    this.needsUpdate = false;
    if (min) this.min.copy(min);
    if (max) this.max.copy(max);
    if (matrix) this.matrix.copy(matrix);
  }
  /**
   * Sets the oriented box parameters.
   * @param {Vector3} min
   * @param {Vector3} max
   * @param {Matrix4} matrix
   */
  set(min, max, matrix) {
    this.min.copy(min);
    this.max.copy(max);
    this.matrix.copy(matrix);
    this.needsUpdate = true;
  }
  copy(other) {
    this.min.copy(other.min);
    this.max.copy(other.max);
    this.matrix.copy(other.matrix);
    this.needsUpdate = true;
  }
};
OrientedBox.prototype.update = /* @__PURE__ */ (function() {
  return function update() {
    const matrix = this.matrix;
    const min = this.min;
    const max = this.max;
    const points = this.points;
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          const i = (1 << 0) * x | (1 << 1) * y | (1 << 2) * z;
          const v = points[i];
          v.x = x ? max.x : min.x;
          v.y = y ? max.y : min.y;
          v.z = z ? max.z : min.z;
          v.applyMatrix4(matrix);
        }
      }
    }
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    const minVec = points[0];
    for (let i = 0; i < 3; i++) {
      const axis = satAxes[i];
      const sb = satBounds[i];
      const index = 1 << i;
      const pi = points[index];
      axis.subVectors(minVec, pi);
      sb.setFromPoints(axis, points);
    }
    const alignedSatBounds = this.alignedSatBounds;
    alignedSatBounds[0].setFromPointsField(points, "x");
    alignedSatBounds[1].setFromPointsField(points, "y");
    alignedSatBounds[2].setFromPointsField(points, "z");
    this.invMatrix.copy(this.matrix).invert();
    this.needsUpdate = false;
  };
})();
OrientedBox.prototype.intersectsBox = /* @__PURE__ */ (function() {
  const aabbBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  return function intersectsBox(box) {
    if (this.needsUpdate) {
      this.update();
    }
    const min = box.min;
    const max = box.max;
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    const alignedSatBounds = this.alignedSatBounds;
    aabbBounds.min = min.x;
    aabbBounds.max = max.x;
    if (alignedSatBounds[0].isSeparated(aabbBounds)) return false;
    aabbBounds.min = min.y;
    aabbBounds.max = max.y;
    if (alignedSatBounds[1].isSeparated(aabbBounds)) return false;
    aabbBounds.min = min.z;
    aabbBounds.max = max.z;
    if (alignedSatBounds[2].isSeparated(aabbBounds)) return false;
    for (let i = 0; i < 3; i++) {
      const axis = satAxes[i];
      const sb = satBounds[i];
      aabbBounds.setFromBox(axis, box);
      if (sb.isSeparated(aabbBounds)) return false;
    }
    return true;
  };
})();
OrientedBox.prototype.intersectsTriangle = /* @__PURE__ */ (function() {
  const saTri = /* @__PURE__ */ new ExtendedTriangle();
  const pointsArr = /* @__PURE__ */ new Array(3);
  const cachedSatBounds = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedSatBounds2 = /* @__PURE__ */ new SeparatingAxisBounds();
  const cachedAxis = /* @__PURE__ */ new Vector34();
  return function intersectsTriangle(triangle4) {
    if (this.needsUpdate) {
      this.update();
    }
    if (!triangle4.isExtendedTriangle) {
      saTri.copy(triangle4);
      saTri.update();
      triangle4 = saTri;
    } else if (triangle4.needsUpdate) {
      triangle4.update();
    }
    const satBounds = this.satBounds;
    const satAxes = this.satAxes;
    pointsArr[0] = triangle4.a;
    pointsArr[1] = triangle4.b;
    pointsArr[2] = triangle4.c;
    for (let i = 0; i < 3; i++) {
      const sb = satBounds[i];
      const sa = satAxes[i];
      cachedSatBounds.setFromPoints(sa, pointsArr);
      if (sb.isSeparated(cachedSatBounds)) return false;
    }
    const triSatBounds = triangle4.satBounds;
    const triSatAxes = triangle4.satAxes;
    const points = this.points;
    for (let i = 0; i < 3; i++) {
      const sb = triSatBounds[i];
      const sa = triSatAxes[i];
      cachedSatBounds.setFromPoints(sa, points);
      if (sb.isSeparated(cachedSatBounds)) return false;
    }
    for (let i = 0; i < 3; i++) {
      const sa1 = satAxes[i];
      for (let i2 = 0; i2 < 4; i2++) {
        const sa2 = triSatAxes[i2];
        cachedAxis.crossVectors(sa1, sa2);
        cachedSatBounds.setFromPoints(cachedAxis, pointsArr);
        cachedSatBounds2.setFromPoints(cachedAxis, points);
        if (cachedSatBounds.isSeparated(cachedSatBounds2)) return false;
      }
    }
    return true;
  };
})();
OrientedBox.prototype.closestPointToPoint = /* @__PURE__ */ (function() {
  return function closestPointToPoint2(point, target1) {
    if (this.needsUpdate) {
      this.update();
    }
    target1.copy(point).applyMatrix4(this.invMatrix).clamp(this.min, this.max).applyMatrix4(this.matrix);
    return target1;
  };
})();
OrientedBox.prototype.distanceToPoint = (function() {
  const target = new Vector34();
  return function distanceToPoint(point) {
    this.closestPointToPoint(point, target);
    return point.distanceTo(target);
  };
})();
OrientedBox.prototype.distanceToBox = /* @__PURE__ */ (function() {
  const xyzFields = ["x", "y", "z"];
  const segments1 = /* @__PURE__ */ new Array(12).fill().map(() => new Line33());
  const segments2 = /* @__PURE__ */ new Array(12).fill().map(() => new Line33());
  const point1 = /* @__PURE__ */ new Vector34();
  const point2 = /* @__PURE__ */ new Vector34();
  return function distanceToBox(box, threshold = 0, target1 = null, target2 = null) {
    if (this.needsUpdate) {
      this.update();
    }
    if (this.intersectsBox(box)) {
      if (target1 || target2) {
        box.getCenter(point2);
        this.closestPointToPoint(point2, point1);
        box.closestPointToPoint(point1, point2);
        if (target1) target1.copy(point1);
        if (target2) target2.copy(point2);
      }
      return 0;
    }
    const threshold2 = threshold * threshold;
    const min = box.min;
    const max = box.max;
    const points = this.points;
    let closestDistanceSq = Infinity;
    for (let i = 0; i < 8; i++) {
      const p = points[i];
      point2.copy(p).clamp(min, max);
      const dist = p.distanceToSquared(point2);
      if (dist < closestDistanceSq) {
        closestDistanceSq = dist;
        if (target1) target1.copy(p);
        if (target2) target2.copy(point2);
        if (dist < threshold2) return Math.sqrt(dist);
      }
    }
    let count = 0;
    for (let i = 0; i < 3; i++) {
      for (let i1 = 0; i1 <= 1; i1++) {
        for (let i2 = 0; i2 <= 1; i2++) {
          const nextIndex = (i + 1) % 3;
          const nextIndex2 = (i + 2) % 3;
          const index = i1 << nextIndex | i2 << nextIndex2;
          const index2 = 1 << i | i1 << nextIndex | i2 << nextIndex2;
          const p1 = points[index];
          const p2 = points[index2];
          const line1 = segments1[count];
          line1.set(p1, p2);
          const f1 = xyzFields[i];
          const f2 = xyzFields[nextIndex];
          const f3 = xyzFields[nextIndex2];
          const line2 = segments2[count];
          const start = line2.start;
          const end = line2.end;
          start[f1] = min[f1];
          start[f2] = i1 ? min[f2] : max[f2];
          start[f3] = i2 ? min[f3] : max[f3];
          end[f1] = max[f1];
          end[f2] = i1 ? min[f2] : max[f2];
          end[f3] = i2 ? min[f3] : max[f3];
          count++;
        }
      }
    }
    for (let x = 0; x <= 1; x++) {
      for (let y = 0; y <= 1; y++) {
        for (let z = 0; z <= 1; z++) {
          point2.x = x ? max.x : min.x;
          point2.y = y ? max.y : min.y;
          point2.z = z ? max.z : min.z;
          this.closestPointToPoint(point2, point1);
          const dist = point2.distanceToSquared(point1);
          if (dist < closestDistanceSq) {
            closestDistanceSq = dist;
            if (target1) target1.copy(point1);
            if (target2) target2.copy(point2);
            if (dist < threshold2) return Math.sqrt(dist);
          }
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const l1 = segments1[i];
      for (let i2 = 0; i2 < 12; i2++) {
        const l2 = segments2[i2];
        closestPointsSegmentToSegment(l1, l2, point1, point2);
        const dist = point1.distanceToSquared(point2);
        if (dist < closestDistanceSq) {
          closestDistanceSq = dist;
          if (target1) target1.copy(point1);
          if (target2) target2.copy(point2);
          if (dist < threshold2) return Math.sqrt(dist);
        }
      }
    }
    return Math.sqrt(closestDistanceSq);
  };
})();

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ExtendedTrianglePool.js
var ExtendedTrianglePoolBase = class extends PrimitivePool {
  constructor() {
    super(() => new ExtendedTriangle());
  }
};
var ExtendedTrianglePool = /* @__PURE__ */ new ExtendedTrianglePoolBase();

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToPoint.js
import { Vector3 as Vector35 } from "three";
var temp = /* @__PURE__ */ new Vector35();
var temp1 = /* @__PURE__ */ new Vector35();
function closestPointToPoint(bvh, point, target = {}, minThreshold = 0, maxThreshold = Infinity) {
  const minThresholdSq = minThreshold * minThreshold;
  const maxThresholdSq = maxThreshold * maxThreshold;
  let closestDistanceSq = Infinity;
  let closestDistanceTriIndex = null;
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        temp.copy(point).clamp(box.min, box.max);
        return temp.distanceToSquared(point);
      },
      intersectsBounds: (box, isLeaf, score) => {
        return score < closestDistanceSq && score < maxThresholdSq;
      },
      intersectsTriangle: (tri, triIndex) => {
        tri.closestPointToPoint(point, temp);
        const distSq = point.distanceToSquared(temp);
        if (distSq < closestDistanceSq) {
          temp1.copy(temp);
          closestDistanceSq = distSq;
          closestDistanceTriIndex = triIndex;
        }
        if (distSq < minThresholdSq) {
          return true;
        } else {
          return false;
        }
      }
    }
  );
  if (closestDistanceSq === Infinity) return null;
  const closestDistance = Math.sqrt(closestDistanceSq);
  if (!target.point) target.point = temp1.clone();
  else target.point.copy(temp1);
  target.distance = closestDistance, target.faceIndex = closestDistanceTriIndex;
  return target;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ThreeRayIntersectUtilities.js
import { Vector3 as Vector36, Vector2 as Vector23, Triangle as Triangle2, DoubleSide, BackSide, REVISION } from "three";
var IS_GT_REVISION_169 = parseInt(REVISION) >= 169;
var IS_LT_REVISION_161 = parseInt(REVISION) <= 161;
var _vA = /* @__PURE__ */ new Vector36();
var _vB = /* @__PURE__ */ new Vector36();
var _vC = /* @__PURE__ */ new Vector36();
var _uvA = /* @__PURE__ */ new Vector23();
var _uvB = /* @__PURE__ */ new Vector23();
var _uvC = /* @__PURE__ */ new Vector23();
var _normalA = /* @__PURE__ */ new Vector36();
var _normalB = /* @__PURE__ */ new Vector36();
var _normalC = /* @__PURE__ */ new Vector36();
var _intersectionPoint = /* @__PURE__ */ new Vector36();
function checkIntersection(ray, pA, pB, pC, point, side, near, far) {
  let intersect;
  if (side === BackSide) {
    intersect = ray.intersectTriangle(pC, pB, pA, true, point);
  } else {
    intersect = ray.intersectTriangle(pA, pB, pC, side !== DoubleSide, point);
  }
  if (intersect === null) return null;
  const distance = ray.origin.distanceTo(point);
  if (distance < near || distance > far) return null;
  return {
    distance,
    point: point.clone()
  };
}
function checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far) {
  _vA.fromBufferAttribute(position, a);
  _vB.fromBufferAttribute(position, b);
  _vC.fromBufferAttribute(position, c);
  const intersection = checkIntersection(ray, _vA, _vB, _vC, _intersectionPoint, side, near, far);
  if (intersection) {
    if (uv) {
      _uvA.fromBufferAttribute(uv, a);
      _uvB.fromBufferAttribute(uv, b);
      _uvC.fromBufferAttribute(uv, c);
      intersection.uv = new Vector23();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _uvA, _uvB, _uvC, intersection.uv);
      if (!IS_GT_REVISION_169) {
        intersection.uv = res;
      }
    }
    if (uv1) {
      _uvA.fromBufferAttribute(uv1, a);
      _uvB.fromBufferAttribute(uv1, b);
      _uvC.fromBufferAttribute(uv1, c);
      intersection.uv1 = new Vector23();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _uvA, _uvB, _uvC, intersection.uv1);
      if (!IS_GT_REVISION_169) {
        intersection.uv1 = res;
      }
      if (IS_LT_REVISION_161) {
        intersection.uv2 = intersection.uv1;
      }
    }
    if (normal) {
      _normalA.fromBufferAttribute(normal, a);
      _normalB.fromBufferAttribute(normal, b);
      _normalC.fromBufferAttribute(normal, c);
      intersection.normal = new Vector36();
      const res = Triangle2.getInterpolation(_intersectionPoint, _vA, _vB, _vC, _normalA, _normalB, _normalC, intersection.normal);
      if (intersection.normal.dot(ray.direction) > 0) {
        intersection.normal.multiplyScalar(-1);
      }
      if (!IS_GT_REVISION_169) {
        intersection.normal = res;
      }
    }
    const face = {
      a,
      b,
      c,
      normal: new Vector36(),
      materialIndex: 0
    };
    Triangle2.getNormal(_vA, _vB, _vC, face.normal);
    intersection.face = face;
    intersection.faceIndex = a;
    if (IS_GT_REVISION_169) {
      const barycoord = new Vector36();
      Triangle2.getBarycoord(_intersectionPoint, _vA, _vB, _vC, barycoord);
      intersection.barycoord = barycoord;
    }
  }
  return intersection;
}
function getSide(materialOrSide) {
  return materialOrSide && materialOrSide.isMaterial ? materialOrSide.side : materialOrSide;
}
function intersectTri(geometry, materialOrSide, ray, tri, intersections, near, far) {
  const triOffset = tri * 3;
  let a = triOffset + 0;
  let b = triOffset + 1;
  let c = triOffset + 2;
  const { index, groups } = geometry;
  if (geometry.index) {
    a = index.getX(a);
    b = index.getX(b);
    c = index.getX(c);
  }
  const { position, normal, uv, uv1 } = geometry.attributes;
  if (Array.isArray(materialOrSide)) {
    const firstIndex = tri * 3;
    for (let i = 0, l = groups.length; i < l; i++) {
      const { start, count, materialIndex } = groups[i];
      if (firstIndex >= start && firstIndex < start + count) {
        const side = getSide(materialOrSide[materialIndex]);
        const intersection = checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far);
        if (intersection) {
          intersection.faceIndex = tri;
          intersection.face.materialIndex = materialIndex;
          if (intersections) {
            intersections.push(intersection);
          } else {
            return intersection;
          }
        }
      }
    }
  } else {
    const side = getSide(materialOrSide);
    const intersection = checkBufferGeometryIntersection(ray, position, normal, uv, uv1, a, b, c, side, near, far);
    if (intersection) {
      intersection.faceIndex = tri;
      intersection.face.materialIndex = 0;
      if (intersections) {
        intersections.push(intersection);
      } else {
        return intersection;
      }
    }
  }
  return null;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/TriangleUtilities.js
import { Vector2 as Vector24, Vector3 as Vector37, Triangle as Triangle3 } from "three";
function setTriangle(tri, i, index, pos) {
  const ta = tri.a;
  const tb = tri.b;
  const tc = tri.c;
  let i0 = i;
  let i1 = i + 1;
  let i2 = i + 2;
  if (index) {
    i0 = index.getX(i0);
    i1 = index.getX(i1);
    i2 = index.getX(i2);
  }
  ta.x = pos.getX(i0);
  ta.y = pos.getY(i0);
  ta.z = pos.getZ(i0);
  tb.x = pos.getX(i1);
  tb.y = pos.getY(i1);
  tb.z = pos.getZ(i1);
  tc.x = pos.getX(i2);
  tc.y = pos.getY(i2);
  tc.z = pos.getZ(i2);
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/iterationUtils.generated.js
function intersectTris(bvh, materialOrSide, ray, offset, count, intersections, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  for (let i = offset, end = offset + count; i < end; i++) {
    intersectTri(geometry, materialOrSide, ray, i, intersections, near, far);
  }
}
function intersectClosestTri(bvh, materialOrSide, ray, offset, count, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  let dist = Infinity;
  let res = null;
  for (let i = offset, end = offset + count; i < end; i++) {
    let intersection;
    intersection = intersectTri(geometry, materialOrSide, ray, i, null, near, far);
    if (intersection && intersection.distance < dist) {
      res = intersection;
      dist = intersection.distance;
    }
  }
  return res;
}
function iterateOverTriangles(offset, count, bvh, intersectsTriangleFunc, contained, depth, triangle4) {
  const { geometry } = bvh;
  const { index } = geometry;
  const pos = geometry.attributes.position;
  for (let i = offset, l = count + offset; i < l; i++) {
    let tri;
    tri = i;
    setTriangle(triangle4, tri * 3, index, pos);
    triangle4.needsUpdate = true;
    if (intersectsTriangleFunc(triangle4, tri, contained, depth)) {
      return true;
    }
  }
  return false;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/refit.generated.js
function refit(bvh, nodeIndices = null) {
  if (nodeIndices && Array.isArray(nodeIndices)) {
    nodeIndices = new Set(nodeIndices);
  }
  const geometry = bvh.geometry;
  const indexArr = geometry.index ? geometry.index.array : null;
  const posAttr = geometry.attributes.position;
  let buffer, uint32Array, uint16Array, float32Array;
  let byteOffset = 0;
  const roots = bvh._roots;
  for (let i = 0, l = roots.length; i < l; i++) {
    buffer = roots[i];
    uint32Array = new Uint32Array(buffer);
    uint16Array = new Uint16Array(buffer);
    float32Array = new Float32Array(buffer);
    _traverse2(0, byteOffset);
    byteOffset += buffer.byteLength;
  }
  function _traverse2(nodeIndex32, byteOffset2, force = false) {
    const nodeIndex16 = nodeIndex32 * 2;
    if (IS_LEAF(nodeIndex16, uint16Array)) {
      const offset = OFFSET(nodeIndex32, uint32Array);
      const count = COUNT(nodeIndex16, uint16Array);
      let minx = Infinity;
      let miny = Infinity;
      let minz = Infinity;
      let maxx = -Infinity;
      let maxy = -Infinity;
      let maxz = -Infinity;
      for (let i = 3 * offset, l = 3 * (offset + count); i < l; i++) {
        let index = indexArr[i];
        const x = posAttr.getX(index);
        const y = posAttr.getY(index);
        const z = posAttr.getZ(index);
        if (x < minx) minx = x;
        if (x > maxx) maxx = x;
        if (y < miny) miny = y;
        if (y > maxy) maxy = y;
        if (z < minz) minz = z;
        if (z > maxz) maxz = z;
      }
      if (float32Array[nodeIndex32 + 0] !== minx || float32Array[nodeIndex32 + 1] !== miny || float32Array[nodeIndex32 + 2] !== minz || float32Array[nodeIndex32 + 3] !== maxx || float32Array[nodeIndex32 + 4] !== maxy || float32Array[nodeIndex32 + 5] !== maxz) {
        float32Array[nodeIndex32 + 0] = minx;
        float32Array[nodeIndex32 + 1] = miny;
        float32Array[nodeIndex32 + 2] = minz;
        float32Array[nodeIndex32 + 3] = maxx;
        float32Array[nodeIndex32 + 4] = maxy;
        float32Array[nodeIndex32 + 5] = maxz;
        return true;
      } else {
        return false;
      }
    } else {
      const left = LEFT_NODE(nodeIndex32);
      const right = RIGHT_NODE(nodeIndex32, uint32Array);
      let forceChildren = force;
      let includesLeft = false;
      let includesRight = false;
      if (nodeIndices) {
        if (!forceChildren) {
          const leftNodeId = left / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          const rightNodeId = right / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          includesLeft = nodeIndices.has(leftNodeId);
          includesRight = nodeIndices.has(rightNodeId);
          forceChildren = !includesLeft && !includesRight;
        }
      } else {
        includesLeft = true;
        includesRight = true;
      }
      const traverseLeft = forceChildren || includesLeft;
      const traverseRight = forceChildren || includesRight;
      let leftChange = false;
      if (traverseLeft) {
        leftChange = _traverse2(left, byteOffset2, forceChildren);
      }
      let rightChange = false;
      if (traverseRight) {
        rightChange = _traverse2(right, byteOffset2, forceChildren);
      }
      const didChange = leftChange || rightChange;
      if (didChange) {
        for (let i = 0; i < 3; i++) {
          const left_i = left + i;
          const right_i = right + i;
          const minLeftValue = float32Array[left_i];
          const maxLeftValue = float32Array[left_i + 3];
          const minRightValue = float32Array[right_i];
          const maxRightValue = float32Array[right_i + 3];
          float32Array[nodeIndex32 + i] = minLeftValue < minRightValue ? minLeftValue : minRightValue;
          float32Array[nodeIndex32 + i + 3] = maxLeftValue > maxRightValue ? maxLeftValue : maxRightValue;
        }
      }
      return didChange;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/intersectUtils.js
function intersectsNodeBounds(nodeIndex32, array, ray, near, far) {
  let tmin, tmax, tymin, tymax, tzmin, tzmax;
  const invdirx = 1 / ray.direction.x, invdiry = 1 / ray.direction.y, invdirz = 1 / ray.direction.z;
  const ox = ray.origin.x;
  const oy = ray.origin.y;
  const oz = ray.origin.z;
  let minx = array[nodeIndex32];
  let maxx = array[nodeIndex32 + 3];
  let miny = array[nodeIndex32 + 1];
  let maxy = array[nodeIndex32 + 3 + 1];
  let minz = array[nodeIndex32 + 2];
  let maxz = array[nodeIndex32 + 3 + 2];
  if (invdirx >= 0) {
    tmin = (minx - ox) * invdirx;
    tmax = (maxx - ox) * invdirx;
  } else {
    tmin = (maxx - ox) * invdirx;
    tmax = (minx - ox) * invdirx;
  }
  if (invdiry >= 0) {
    tymin = (miny - oy) * invdiry;
    tymax = (maxy - oy) * invdiry;
  } else {
    tymin = (maxy - oy) * invdiry;
    tymax = (miny - oy) * invdiry;
  }
  if (tmin > tymax || tymin > tmax) return false;
  if (tymin > tmin || isNaN(tmin)) tmin = tymin;
  if (tymax < tmax || isNaN(tmax)) tmax = tymax;
  if (invdirz >= 0) {
    tzmin = (minz - oz) * invdirz;
    tzmax = (maxz - oz) * invdirz;
  } else {
    tzmin = (maxz - oz) * invdirz;
    tzmax = (minz - oz) * invdirz;
  }
  if (tmin > tzmax || tzmin > tmax) return false;
  if (tzmin > tmin || tmin !== tmin) tmin = tzmin;
  if (tzmax < tmax || tmax !== tmax) tmax = tzmax;
  return tmin <= far && tmax >= near;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/utils/iterationUtils_indirect.generated.js
function intersectTris_indirect(bvh, materialOrSide, ray, offset, count, intersections, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  for (let i = offset, end = offset + count; i < end; i++) {
    let vi = _indirectBuffer ? _indirectBuffer[i] : i;
    intersectTri(geometry, materialOrSide, ray, vi, intersections, near, far);
  }
}
function intersectClosestTri_indirect(bvh, materialOrSide, ray, offset, count, near, far) {
  const { geometry, _indirectBuffer } = bvh;
  let dist = Infinity;
  let res = null;
  for (let i = offset, end = offset + count; i < end; i++) {
    let intersection;
    intersection = intersectTri(geometry, materialOrSide, ray, _indirectBuffer ? _indirectBuffer[i] : i, null, near, far);
    if (intersection && intersection.distance < dist) {
      res = intersection;
      dist = intersection.distance;
    }
  }
  return res;
}
function iterateOverTriangles_indirect(offset, count, bvh, intersectsTriangleFunc, contained, depth, triangle4) {
  const { geometry } = bvh;
  const { index } = geometry;
  const pos = geometry.attributes.position;
  for (let i = offset, l = count + offset; i < l; i++) {
    let tri;
    tri = bvh.resolveTriangleIndex(i);
    setTriangle(triangle4, tri * 3, index, pos);
    triangle4.needsUpdate = true;
    if (intersectsTriangleFunc(triangle4, tri, contained, depth)) {
      return true;
    }
  }
  return false;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycast.generated.js
function raycast(bvh, root, materialOrSide, ray, intersects, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    _raycast(0, bvh, materialOrSide, ray, intersects, near, far);
  }
  BufferStack.clearBuffer();
}
function _raycast(nodeIndex32, bvh, materialOrSide, ray, intersects, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  const nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    intersectTris(bvh, materialOrSide, ray, offset, count, intersects, near, far);
  } else {
    const leftIndex = LEFT_NODE(nodeIndex32);
    if (intersectsNodeBounds(leftIndex, float32Array, ray, near, far)) {
      _raycast(leftIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
    const rightIndex = RIGHT_NODE(nodeIndex32, uint32Array);
    if (intersectsNodeBounds(rightIndex, float32Array, ray, near, far)) {
      _raycast(rightIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycastFirst.generated.js
var _xyzFields = ["x", "y", "z"];
function raycastFirst(bvh, root, materialOrSide, ray, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  let result = null;
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    result = _raycastFirst(0, bvh, materialOrSide, ray, near, far);
  }
  BufferStack.clearBuffer();
  return result;
}
function _raycastFirst(nodeIndex32, bvh, materialOrSide, ray, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    return intersectClosestTri(bvh, materialOrSide, ray, offset, count, near, far);
  } else {
    const splitAxis = SPLIT_AXIS(nodeIndex32, uint32Array);
    const xyzAxis = _xyzFields[splitAxis];
    const rayDir = ray.direction[xyzAxis];
    const leftToRight = rayDir >= 0;
    let c1, c2;
    if (leftToRight) {
      c1 = LEFT_NODE(nodeIndex32);
      c2 = RIGHT_NODE(nodeIndex32, uint32Array);
    } else {
      c1 = RIGHT_NODE(nodeIndex32, uint32Array);
      c2 = LEFT_NODE(nodeIndex32);
    }
    const c1Intersection = intersectsNodeBounds(c1, float32Array, ray, near, far);
    const c1Result = c1Intersection ? _raycastFirst(c1, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result) {
      const point = c1Result.point[xyzAxis];
      const isOutside = leftToRight ? point <= float32Array[c2 + splitAxis] : (
        // min bounding data
        point >= float32Array[c2 + splitAxis + 3]
      );
      if (isOutside) {
        return c1Result;
      }
    }
    const c2Intersection = intersectsNodeBounds(c2, float32Array, ray, near, far);
    const c2Result = c2Intersection ? _raycastFirst(c2, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result && c2Result) {
      return c1Result.distance <= c2Result.distance ? c1Result : c2Result;
    } else {
      return c1Result || c2Result || null;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/intersectsGeometry.generated.js
import { Box3 as Box35, Matrix4 as Matrix43 } from "three";
var boundingBox = /* @__PURE__ */ new Box35();
var triangle = /* @__PURE__ */ new ExtendedTriangle();
var triangle2 = /* @__PURE__ */ new ExtendedTriangle();
var invertedMat = /* @__PURE__ */ new Matrix43();
var obb = /* @__PURE__ */ new OrientedBox();
var obb2 = /* @__PURE__ */ new OrientedBox();
function intersectsGeometry(bvh, root, otherGeometry, geometryToBvh) {
  BufferStack.setBuffer(bvh._roots[root]);
  const result = _intersectsGeometry(0, bvh, otherGeometry, geometryToBvh);
  BufferStack.clearBuffer();
  return result;
}
function _intersectsGeometry(nodeIndex32, bvh, otherGeometry, geometryToBvh, cachedObb = null) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  if (cachedObb === null) {
    if (!otherGeometry.boundingBox) {
      otherGeometry.computeBoundingBox();
    }
    obb.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
    cachedObb = obb;
  }
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const thisGeometry = bvh.geometry;
    const thisIndex = thisGeometry.index;
    const thisPos = thisGeometry.attributes.position;
    const otherIndex = otherGeometry.index;
    const otherPos = otherGeometry.attributes.position;
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    invertedMat.copy(geometryToBvh).invert();
    if (otherGeometry.boundsTree) {
      arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, obb2);
      obb2.matrix.copy(invertedMat);
      obb2.needsUpdate = true;
      const res = otherGeometry.boundsTree.shapecast({
        intersectsBounds: (box) => obb2.intersectsBox(box),
        intersectsTriangle: (tri) => {
          tri.a.applyMatrix4(geometryToBvh);
          tri.b.applyMatrix4(geometryToBvh);
          tri.c.applyMatrix4(geometryToBvh);
          tri.needsUpdate = true;
          for (let i = offset * 3, l = (count + offset) * 3; i < l; i += 3) {
            setTriangle(triangle2, i, thisIndex, thisPos);
            triangle2.needsUpdate = true;
            if (tri.intersectsTriangle(triangle2)) {
              return true;
            }
          }
          return false;
        }
      });
      return res;
    } else {
      const otherTriangleCount = getTriCount(otherGeometry);
      for (let i = offset * 3, l = (count + offset) * 3; i < l; i += 3) {
        setTriangle(triangle, i, thisIndex, thisPos);
        triangle.a.applyMatrix4(invertedMat);
        triangle.b.applyMatrix4(invertedMat);
        triangle.c.applyMatrix4(invertedMat);
        triangle.needsUpdate = true;
        for (let i2 = 0, l2 = otherTriangleCount * 3; i2 < l2; i2 += 3) {
          setTriangle(triangle2, i2, otherIndex, otherPos);
          triangle2.needsUpdate = true;
          if (triangle.intersectsTriangle(triangle2)) {
            return true;
          }
        }
      }
    }
  } else {
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    arrayToBox(BOUNDING_DATA_INDEX(left), float32Array, boundingBox);
    const leftIntersection = cachedObb.intersectsBox(boundingBox) && _intersectsGeometry(left, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (leftIntersection) return true;
    arrayToBox(BOUNDING_DATA_INDEX(right), float32Array, boundingBox);
    const rightIntersection = cachedObb.intersectsBox(boundingBox) && _intersectsGeometry(right, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (rightIntersection) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToGeometry.generated.js
import { Matrix4 as Matrix44, Vector3 as Vector38 } from "three";
var tempMatrix = /* @__PURE__ */ new Matrix44();
var obb3 = /* @__PURE__ */ new OrientedBox();
var obb22 = /* @__PURE__ */ new OrientedBox();
var temp12 = /* @__PURE__ */ new Vector38();
var temp2 = /* @__PURE__ */ new Vector38();
var temp3 = /* @__PURE__ */ new Vector38();
var temp4 = /* @__PURE__ */ new Vector38();
function closestPointToGeometry(bvh, otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
  if (!otherGeometry.boundingBox) {
    otherGeometry.computeBoundingBox();
  }
  obb3.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
  obb3.needsUpdate = true;
  const geometry = bvh.geometry;
  const pos = geometry.attributes.position;
  const index = geometry.index;
  const otherPos = otherGeometry.attributes.position;
  const otherIndex = otherGeometry.index;
  const triangle4 = ExtendedTrianglePool.getPrimitive();
  const triangle23 = ExtendedTrianglePool.getPrimitive();
  let tempTarget1 = temp12;
  let tempTargetDest1 = temp2;
  let tempTarget2 = null;
  let tempTargetDest2 = null;
  if (target2) {
    tempTarget2 = temp3;
    tempTargetDest2 = temp4;
  }
  let closestDistance = Infinity;
  let closestDistanceTriIndex = null;
  let closestDistanceOtherTriIndex = null;
  tempMatrix.copy(geometryToBvh).invert();
  obb22.matrix.copy(tempMatrix);
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        return obb3.distanceToBox(box);
      },
      intersectsBounds: (box, isLeaf, score) => {
        if (score < closestDistance && score < maxThreshold) {
          if (isLeaf) {
            obb22.min.copy(box.min);
            obb22.max.copy(box.max);
            obb22.needsUpdate = true;
          }
          return true;
        }
        return false;
      },
      intersectsRange: (offset, count) => {
        if (otherGeometry.boundsTree) {
          const otherBvh = otherGeometry.boundsTree;
          return otherBvh.shapecast({
            boundsTraverseOrder: (box) => {
              return obb22.distanceToBox(box);
            },
            intersectsBounds: (box, isLeaf, score) => {
              return score < closestDistance && score < maxThreshold;
            },
            intersectsRange: (otherOffset, otherCount) => {
              for (let i2 = otherOffset, l2 = otherOffset + otherCount; i2 < l2; i2++) {
                setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
                triangle23.a.applyMatrix4(geometryToBvh);
                triangle23.b.applyMatrix4(geometryToBvh);
                triangle23.c.applyMatrix4(geometryToBvh);
                triangle23.needsUpdate = true;
                for (let i = offset, l = offset + count; i < l; i++) {
                  setTriangle(triangle4, 3 * i, index, pos);
                  triangle4.needsUpdate = true;
                  const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
                  if (dist < closestDistance) {
                    tempTargetDest1.copy(tempTarget1);
                    if (tempTargetDest2) {
                      tempTargetDest2.copy(tempTarget2);
                    }
                    closestDistance = dist;
                    closestDistanceTriIndex = i;
                    closestDistanceOtherTriIndex = i2;
                  }
                  if (dist < minThreshold) {
                    return true;
                  }
                }
              }
            }
          });
        } else {
          const triCount = getTriCount(otherGeometry);
          for (let i2 = 0, l2 = triCount; i2 < l2; i2++) {
            setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
            triangle23.a.applyMatrix4(geometryToBvh);
            triangle23.b.applyMatrix4(geometryToBvh);
            triangle23.c.applyMatrix4(geometryToBvh);
            triangle23.needsUpdate = true;
            for (let i = offset, l = offset + count; i < l; i++) {
              setTriangle(triangle4, 3 * i, index, pos);
              triangle4.needsUpdate = true;
              const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
              if (dist < closestDistance) {
                tempTargetDest1.copy(tempTarget1);
                if (tempTargetDest2) {
                  tempTargetDest2.copy(tempTarget2);
                }
                closestDistance = dist;
                closestDistanceTriIndex = i;
                closestDistanceOtherTriIndex = i2;
              }
              if (dist < minThreshold) {
                return true;
              }
            }
          }
        }
      }
    }
  );
  ExtendedTrianglePool.releasePrimitive(triangle4);
  ExtendedTrianglePool.releasePrimitive(triangle23);
  if (closestDistance === Infinity) {
    return null;
  }
  if (!target1.point) {
    target1.point = tempTargetDest1.clone();
  } else {
    target1.point.copy(tempTargetDest1);
  }
  target1.distance = closestDistance, target1.faceIndex = closestDistanceTriIndex;
  if (target2) {
    if (!target2.point) target2.point = tempTargetDest2.clone();
    else target2.point.copy(tempTargetDest2);
    target2.point.applyMatrix4(tempMatrix);
    tempTargetDest1.applyMatrix4(tempMatrix);
    target2.distance = tempTargetDest1.sub(target2.point).length();
    target2.faceIndex = closestDistanceOtherTriIndex;
  }
  return target1;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/refit_indirect.generated.js
function refit_indirect(bvh, nodeIndices = null) {
  if (nodeIndices && Array.isArray(nodeIndices)) {
    nodeIndices = new Set(nodeIndices);
  }
  const geometry = bvh.geometry;
  const indexArr = geometry.index ? geometry.index.array : null;
  const posAttr = geometry.attributes.position;
  let buffer, uint32Array, uint16Array, float32Array;
  let byteOffset = 0;
  const roots = bvh._roots;
  for (let i = 0, l = roots.length; i < l; i++) {
    buffer = roots[i];
    uint32Array = new Uint32Array(buffer);
    uint16Array = new Uint16Array(buffer);
    float32Array = new Float32Array(buffer);
    _traverse2(0, byteOffset);
    byteOffset += buffer.byteLength;
  }
  function _traverse2(nodeIndex32, byteOffset2, force = false) {
    const nodeIndex16 = nodeIndex32 * 2;
    if (IS_LEAF(nodeIndex16, uint16Array)) {
      const offset = OFFSET(nodeIndex32, uint32Array);
      const count = COUNT(nodeIndex16, uint16Array);
      let minx = Infinity;
      let miny = Infinity;
      let minz = Infinity;
      let maxx = -Infinity;
      let maxy = -Infinity;
      let maxz = -Infinity;
      for (let i = offset, l = offset + count; i < l; i++) {
        const t = 3 * bvh.resolveTriangleIndex(i);
        for (let j = 0; j < 3; j++) {
          let index = t + j;
          index = indexArr ? indexArr[index] : index;
          const x = posAttr.getX(index);
          const y = posAttr.getY(index);
          const z = posAttr.getZ(index);
          if (x < minx) minx = x;
          if (x > maxx) maxx = x;
          if (y < miny) miny = y;
          if (y > maxy) maxy = y;
          if (z < minz) minz = z;
          if (z > maxz) maxz = z;
        }
      }
      if (float32Array[nodeIndex32 + 0] !== minx || float32Array[nodeIndex32 + 1] !== miny || float32Array[nodeIndex32 + 2] !== minz || float32Array[nodeIndex32 + 3] !== maxx || float32Array[nodeIndex32 + 4] !== maxy || float32Array[nodeIndex32 + 5] !== maxz) {
        float32Array[nodeIndex32 + 0] = minx;
        float32Array[nodeIndex32 + 1] = miny;
        float32Array[nodeIndex32 + 2] = minz;
        float32Array[nodeIndex32 + 3] = maxx;
        float32Array[nodeIndex32 + 4] = maxy;
        float32Array[nodeIndex32 + 5] = maxz;
        return true;
      } else {
        return false;
      }
    } else {
      const left = LEFT_NODE(nodeIndex32);
      const right = RIGHT_NODE(nodeIndex32, uint32Array);
      let forceChildren = force;
      let includesLeft = false;
      let includesRight = false;
      if (nodeIndices) {
        if (!forceChildren) {
          const leftNodeId = left / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          const rightNodeId = right / UINT32_PER_NODE + byteOffset2 / BYTES_PER_NODE;
          includesLeft = nodeIndices.has(leftNodeId);
          includesRight = nodeIndices.has(rightNodeId);
          forceChildren = !includesLeft && !includesRight;
        }
      } else {
        includesLeft = true;
        includesRight = true;
      }
      const traverseLeft = forceChildren || includesLeft;
      const traverseRight = forceChildren || includesRight;
      let leftChange = false;
      if (traverseLeft) {
        leftChange = _traverse2(left, byteOffset2, forceChildren);
      }
      let rightChange = false;
      if (traverseRight) {
        rightChange = _traverse2(right, byteOffset2, forceChildren);
      }
      const didChange = leftChange || rightChange;
      if (didChange) {
        for (let i = 0; i < 3; i++) {
          const left_i = left + i;
          const right_i = right + i;
          const minLeftValue = float32Array[left_i];
          const maxLeftValue = float32Array[left_i + 3];
          const minRightValue = float32Array[right_i];
          const maxRightValue = float32Array[right_i + 3];
          float32Array[nodeIndex32 + i] = minLeftValue < minRightValue ? minLeftValue : minRightValue;
          float32Array[nodeIndex32 + i + 3] = maxLeftValue > maxRightValue ? maxLeftValue : maxRightValue;
        }
      }
      return didChange;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycast_indirect.generated.js
function raycast_indirect(bvh, root, materialOrSide, ray, intersects, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    _raycast2(0, bvh, materialOrSide, ray, intersects, near, far);
  }
  BufferStack.clearBuffer();
}
function _raycast2(nodeIndex32, bvh, materialOrSide, ray, intersects, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  const nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    intersectTris_indirect(bvh, materialOrSide, ray, offset, count, intersects, near, far);
  } else {
    const leftIndex = LEFT_NODE(nodeIndex32);
    if (intersectsNodeBounds(leftIndex, float32Array, ray, near, far)) {
      _raycast2(leftIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
    const rightIndex = RIGHT_NODE(nodeIndex32, uint32Array);
    if (intersectsNodeBounds(rightIndex, float32Array, ray, near, far)) {
      _raycast2(rightIndex, bvh, materialOrSide, ray, intersects, near, far);
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/raycastFirst_indirect.generated.js
var _xyzFields2 = ["x", "y", "z"];
function raycastFirst_indirect(bvh, root, materialOrSide, ray, near, far) {
  BufferStack.setBuffer(bvh._roots[root]);
  let result = null;
  if (intersectsNodeBounds(0, BufferStack.float32Array, ray, near, far)) {
    result = _raycastFirst2(0, bvh, materialOrSide, ray, near, far);
  }
  BufferStack.clearBuffer();
  return result;
}
function _raycastFirst2(nodeIndex32, bvh, materialOrSide, ray, near, far) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    return intersectClosestTri_indirect(bvh, materialOrSide, ray, offset, count, near, far);
  } else {
    const splitAxis = SPLIT_AXIS(nodeIndex32, uint32Array);
    const xyzAxis = _xyzFields2[splitAxis];
    const rayDir = ray.direction[xyzAxis];
    const leftToRight = rayDir >= 0;
    let c1, c2;
    if (leftToRight) {
      c1 = LEFT_NODE(nodeIndex32);
      c2 = RIGHT_NODE(nodeIndex32, uint32Array);
    } else {
      c1 = RIGHT_NODE(nodeIndex32, uint32Array);
      c2 = LEFT_NODE(nodeIndex32);
    }
    const c1Intersection = intersectsNodeBounds(c1, float32Array, ray, near, far);
    const c1Result = c1Intersection ? _raycastFirst2(c1, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result) {
      const point = c1Result.point[xyzAxis];
      const isOutside = leftToRight ? point <= float32Array[c2 + splitAxis] : (
        // min bounding data
        point >= float32Array[c2 + splitAxis + 3]
      );
      if (isOutside) {
        return c1Result;
      }
    }
    const c2Intersection = intersectsNodeBounds(c2, float32Array, ray, near, far);
    const c2Result = c2Intersection ? _raycastFirst2(c2, bvh, materialOrSide, ray, near, far) : null;
    if (c1Result && c2Result) {
      return c1Result.distance <= c2Result.distance ? c1Result : c2Result;
    } else {
      return c1Result || c2Result || null;
    }
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/intersectsGeometry_indirect.generated.js
import { Box3 as Box36, Matrix4 as Matrix45 } from "three";
var boundingBox2 = /* @__PURE__ */ new Box36();
var triangle3 = /* @__PURE__ */ new ExtendedTriangle();
var triangle22 = /* @__PURE__ */ new ExtendedTriangle();
var invertedMat2 = /* @__PURE__ */ new Matrix45();
var obb4 = /* @__PURE__ */ new OrientedBox();
var obb23 = /* @__PURE__ */ new OrientedBox();
function intersectsGeometry_indirect(bvh, root, otherGeometry, geometryToBvh) {
  BufferStack.setBuffer(bvh._roots[root]);
  const result = _intersectsGeometry2(0, bvh, otherGeometry, geometryToBvh);
  BufferStack.clearBuffer();
  return result;
}
function _intersectsGeometry2(nodeIndex32, bvh, otherGeometry, geometryToBvh, cachedObb = null) {
  const { float32Array, uint16Array, uint32Array } = BufferStack;
  let nodeIndex16 = nodeIndex32 * 2;
  if (cachedObb === null) {
    if (!otherGeometry.boundingBox) {
      otherGeometry.computeBoundingBox();
    }
    obb4.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
    cachedObb = obb4;
  }
  const isLeaf = IS_LEAF(nodeIndex16, uint16Array);
  if (isLeaf) {
    const thisGeometry = bvh.geometry;
    const thisIndex = thisGeometry.index;
    const thisPos = thisGeometry.attributes.position;
    const otherIndex = otherGeometry.index;
    const otherPos = otherGeometry.attributes.position;
    const offset = OFFSET(nodeIndex32, uint32Array);
    const count = COUNT(nodeIndex16, uint16Array);
    invertedMat2.copy(geometryToBvh).invert();
    if (otherGeometry.boundsTree) {
      arrayToBox(BOUNDING_DATA_INDEX(nodeIndex32), float32Array, obb23);
      obb23.matrix.copy(invertedMat2);
      obb23.needsUpdate = true;
      const res = otherGeometry.boundsTree.shapecast({
        intersectsBounds: (box) => obb23.intersectsBox(box),
        intersectsTriangle: (tri) => {
          tri.a.applyMatrix4(geometryToBvh);
          tri.b.applyMatrix4(geometryToBvh);
          tri.c.applyMatrix4(geometryToBvh);
          tri.needsUpdate = true;
          for (let i = offset, l = count + offset; i < l; i++) {
            setTriangle(triangle22, 3 * bvh.resolveTriangleIndex(i), thisIndex, thisPos);
            triangle22.needsUpdate = true;
            if (tri.intersectsTriangle(triangle22)) {
              return true;
            }
          }
          return false;
        }
      });
      return res;
    } else {
      const otherTriangleCount = getTriCount(otherGeometry);
      for (let i = offset, l = count + offset; i < l; i++) {
        const ti = bvh.resolveTriangleIndex(i);
        setTriangle(triangle3, 3 * ti, thisIndex, thisPos);
        triangle3.a.applyMatrix4(invertedMat2);
        triangle3.b.applyMatrix4(invertedMat2);
        triangle3.c.applyMatrix4(invertedMat2);
        triangle3.needsUpdate = true;
        for (let i2 = 0, l2 = otherTriangleCount * 3; i2 < l2; i2 += 3) {
          setTriangle(triangle22, i2, otherIndex, otherPos);
          triangle22.needsUpdate = true;
          if (triangle3.intersectsTriangle(triangle22)) {
            return true;
          }
        }
      }
    }
  } else {
    const left = LEFT_NODE(nodeIndex32);
    const right = RIGHT_NODE(nodeIndex32, uint32Array);
    arrayToBox(BOUNDING_DATA_INDEX(left), float32Array, boundingBox2);
    const leftIntersection = cachedObb.intersectsBox(boundingBox2) && _intersectsGeometry2(left, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (leftIntersection) return true;
    arrayToBox(BOUNDING_DATA_INDEX(right), float32Array, boundingBox2);
    const rightIntersection = cachedObb.intersectsBox(boundingBox2) && _intersectsGeometry2(right, bvh, otherGeometry, geometryToBvh, cachedObb);
    if (rightIntersection) return true;
    return false;
  }
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/cast/closestPointToGeometry_indirect.generated.js
import { Matrix4 as Matrix46, Vector3 as Vector39 } from "three";
var tempMatrix2 = /* @__PURE__ */ new Matrix46();
var obb5 = /* @__PURE__ */ new OrientedBox();
var obb24 = /* @__PURE__ */ new OrientedBox();
var temp13 = /* @__PURE__ */ new Vector39();
var temp22 = /* @__PURE__ */ new Vector39();
var temp32 = /* @__PURE__ */ new Vector39();
var temp42 = /* @__PURE__ */ new Vector39();
function closestPointToGeometry_indirect(bvh, otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
  if (!otherGeometry.boundingBox) {
    otherGeometry.computeBoundingBox();
  }
  obb5.set(otherGeometry.boundingBox.min, otherGeometry.boundingBox.max, geometryToBvh);
  obb5.needsUpdate = true;
  const geometry = bvh.geometry;
  const pos = geometry.attributes.position;
  const index = geometry.index;
  const otherPos = otherGeometry.attributes.position;
  const otherIndex = otherGeometry.index;
  const triangle4 = ExtendedTrianglePool.getPrimitive();
  const triangle23 = ExtendedTrianglePool.getPrimitive();
  let tempTarget1 = temp13;
  let tempTargetDest1 = temp22;
  let tempTarget2 = null;
  let tempTargetDest2 = null;
  if (target2) {
    tempTarget2 = temp32;
    tempTargetDest2 = temp42;
  }
  let closestDistance = Infinity;
  let closestDistanceTriIndex = null;
  let closestDistanceOtherTriIndex = null;
  tempMatrix2.copy(geometryToBvh).invert();
  obb24.matrix.copy(tempMatrix2);
  bvh.shapecast(
    {
      boundsTraverseOrder: (box) => {
        return obb5.distanceToBox(box);
      },
      intersectsBounds: (box, isLeaf, score) => {
        if (score < closestDistance && score < maxThreshold) {
          if (isLeaf) {
            obb24.min.copy(box.min);
            obb24.max.copy(box.max);
            obb24.needsUpdate = true;
          }
          return true;
        }
        return false;
      },
      intersectsRange: (offset, count) => {
        if (otherGeometry.boundsTree) {
          const otherBvh = otherGeometry.boundsTree;
          return otherBvh.shapecast({
            boundsTraverseOrder: (box) => {
              return obb24.distanceToBox(box);
            },
            intersectsBounds: (box, isLeaf, score) => {
              return score < closestDistance && score < maxThreshold;
            },
            intersectsRange: (otherOffset, otherCount) => {
              for (let i2 = otherOffset, l2 = otherOffset + otherCount; i2 < l2; i2++) {
                const ti2 = otherBvh.resolveTriangleIndex(i2);
                setTriangle(triangle23, 3 * ti2, otherIndex, otherPos);
                triangle23.a.applyMatrix4(geometryToBvh);
                triangle23.b.applyMatrix4(geometryToBvh);
                triangle23.c.applyMatrix4(geometryToBvh);
                triangle23.needsUpdate = true;
                for (let i = offset, l = offset + count; i < l; i++) {
                  const ti = bvh.resolveTriangleIndex(i);
                  setTriangle(triangle4, 3 * ti, index, pos);
                  triangle4.needsUpdate = true;
                  const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
                  if (dist < closestDistance) {
                    tempTargetDest1.copy(tempTarget1);
                    if (tempTargetDest2) {
                      tempTargetDest2.copy(tempTarget2);
                    }
                    closestDistance = dist;
                    closestDistanceTriIndex = i;
                    closestDistanceOtherTriIndex = i2;
                  }
                  if (dist < minThreshold) {
                    return true;
                  }
                }
              }
            }
          });
        } else {
          const triCount = getTriCount(otherGeometry);
          for (let i2 = 0, l2 = triCount; i2 < l2; i2++) {
            setTriangle(triangle23, 3 * i2, otherIndex, otherPos);
            triangle23.a.applyMatrix4(geometryToBvh);
            triangle23.b.applyMatrix4(geometryToBvh);
            triangle23.c.applyMatrix4(geometryToBvh);
            triangle23.needsUpdate = true;
            for (let i = offset, l = offset + count; i < l; i++) {
              const ti = bvh.resolveTriangleIndex(i);
              setTriangle(triangle4, 3 * ti, index, pos);
              triangle4.needsUpdate = true;
              const dist = triangle4.distanceToTriangle(triangle23, tempTarget1, tempTarget2);
              if (dist < closestDistance) {
                tempTargetDest1.copy(tempTarget1);
                if (tempTargetDest2) {
                  tempTargetDest2.copy(tempTarget2);
                }
                closestDistance = dist;
                closestDistanceTriIndex = i;
                closestDistanceOtherTriIndex = i2;
              }
              if (dist < minThreshold) {
                return true;
              }
            }
          }
        }
      }
    }
  );
  ExtendedTrianglePool.releasePrimitive(triangle4);
  ExtendedTrianglePool.releasePrimitive(triangle23);
  if (closestDistance === Infinity) {
    return null;
  }
  if (!target1.point) {
    target1.point = tempTargetDest1.clone();
  } else {
    target1.point.copy(tempTargetDest1);
  }
  target1.distance = closestDistance, target1.faceIndex = closestDistanceTriIndex;
  if (target2) {
    if (!target2.point) target2.point = tempTargetDest2.clone();
    else target2.point.copy(tempTargetDest2);
    target2.point.applyMatrix4(tempMatrix2);
    tempTargetDest1.applyMatrix4(tempMatrix2);
    target2.distance = tempTargetDest1.sub(target2.point).length();
    target2.faceIndex = closestDistanceOtherTriIndex;
  }
  return target1;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/GeometryRayIntersectUtilities.js
function convertRaycastIntersect(hit, object, raycaster) {
  if (hit === null) {
    return null;
  }
  hit.point.applyMatrix4(object.matrixWorld);
  hit.distance = hit.point.distanceTo(raycaster.ray.origin);
  hit.object = object;
  return hit;
}

// ../home/sandbox/node_modules/three-mesh-bvh/src/core/MeshBVH.js
var _obb = /* @__PURE__ */ new OrientedBox();
var _ray = /* @__PURE__ */ new Ray();
var _direction = /* @__PURE__ */ new Vector310();
var _inverseMatrix = /* @__PURE__ */ new Matrix47();
var _worldScale = /* @__PURE__ */ new Vector310();
var _getters = ["getX", "getY", "getZ"];
var MeshBVH = class _MeshBVH extends GeometryBVH {
  /**
   * Generates a representation of the complete bounds tree and the geometry index buffer which
   * can be used to recreate a bounds tree using the `deserialize` function. The `serialize` and
   * `deserialize` functions can be used to generate a MeshBVH asynchronously in a background web
   * worker to prevent the main thread from stuttering. The BVH roots buffer stored in the
   * serialized representation are the same as the ones used by the original BVH so they should
   * not be modified. If `SharedArrayBuffers` are used then the same BVH memory can be used for
   * multiple BVH in multiple WebWorkers.
   *
   * @static
   * @param {MeshBVH} bvh - The BVH to serialize.
   * @param {Object} [options]
   * @param {boolean} [options.cloneBuffers=true] - If `true`, the index and BVH root buffers
   *   are cloned so the serialized data is independent of the live BVH.
   * @returns {SerializedBVH}
   */
  static serialize(bvh, options = {}) {
    options = {
      cloneBuffers: true,
      ...options
    };
    const geometry = bvh.geometry;
    const rootData = bvh._roots;
    const indirectBuffer = bvh._indirectBuffer;
    const indexAttribute = geometry.getIndex();
    const result = {
      version: 1,
      roots: null,
      index: null,
      indirectBuffer: null
    };
    if (options.cloneBuffers) {
      result.roots = rootData.map((root) => root.slice());
      result.index = indexAttribute ? indexAttribute.array.slice() : null;
      result.indirectBuffer = indirectBuffer ? indirectBuffer.slice() : null;
    } else {
      result.roots = rootData;
      result.index = indexAttribute ? indexAttribute.array : null;
      result.indirectBuffer = indirectBuffer;
    }
    return result;
  }
  /**
   * Returns a new MeshBVH instance from the serialized data. `geometry` is the geometry used
   * to generate the original BVH `data` was derived from. The root buffers stored in `data`
   * are set directly on the new BVH so the memory is shared.
   *
   * @static
   * @param {SerializedBVH} data - Serialized BVH data.
   * @param {BufferGeometry} geometry - The geometry the BVH was originally built from.
   * @param {Object} [options]
   * @param {boolean} [options.setIndex=true] - If `true`, sets `geometry.index` from the
   *   serialized index buffer (creating one if none exists).
   * @returns {MeshBVH}
   */
  static deserialize(data, geometry, options = {}) {
    options = {
      setIndex: true,
      indirect: Boolean(data.indirectBuffer),
      ...options
    };
    const { index, roots, indirectBuffer } = data;
    if (!data.version) {
      console.warn(
        "MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."
      );
      fixupVersion0(roots);
    }
    const bvh = new _MeshBVH(geometry, { ...options, [SKIP_GENERATION]: true });
    bvh._roots = roots;
    bvh._indirectBuffer = indirectBuffer || null;
    if (options.setIndex) {
      const indexAttribute = geometry.getIndex();
      if (indexAttribute === null) {
        const newIndex = new BufferAttribute2(data.index, 1, false);
        geometry.setIndex(newIndex);
      } else if (indexAttribute.array !== index) {
        indexAttribute.array.set(index);
        indexAttribute.needsUpdate = true;
      }
    }
    return bvh;
    function fixupVersion0(roots2) {
      for (let rootIndex = 0; rootIndex < roots2.length; rootIndex++) {
        const root = roots2[rootIndex];
        const uint32Array = new Uint32Array(root);
        const uint16Array = new Uint16Array(root);
        for (let node = 0, l = root.byteLength / BYTES_PER_NODE; node < l; node++) {
          const node32Index = UINT32_PER_NODE * node;
          const node16Index = 2 * node32Index;
          if (!IS_LEAF(node16Index, uint16Array)) {
            uint32Array[node32Index + 6] = uint32Array[node32Index + 6] / UINT32_PER_NODE - node;
          }
        }
      }
    }
  }
  get primitiveStride() {
    return 3;
  }
  /**
   * Helper function for use when `indirect` is set to true. This function takes a triangle
   * index in the BVH layout and returns the associated triangle index in the geometry index
   * buffer or position attribute.
   * @type {function(number): number}
   * @readonly
   */
  get resolveTriangleIndex() {
    return this.resolvePrimitiveIndex;
  }
  constructor(geometry, options = {}) {
    if (options.maxLeafTris) {
      console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.');
      options = {
        ...options,
        targetLeafSize: options.maxLeafTris
      };
    }
    super(geometry, options);
  }
  /**
   * Adjusts all triangle offsets stored in the BVH by the given offset. This is useful when the
   * triangle data has been compacted or shifted in the geometry buffers (e.g. in `BatchedMesh`
   * when geometries are compacted using the 'optimize' function or constructing a 'merged' BVH).
   * This function only adjusts the BVH to point to different triangles in the geometry. The
   * geometry's index buffer and/or position attributes must be updated separately to match.
   *
   * @param {number} offset
   * @returns {void}
   */
  // implement abstract methods from BVH base class
  shiftTriangleOffsets(offset) {
    return super.shiftPrimitiveOffsets(offset);
  }
  // write primitive bounds to the buffer - used only for validateBounds at the moment
  writePrimitiveBounds(i, targetBuffer, baseIndex) {
    const geometry = this.geometry;
    const indirectBuffer = this._indirectBuffer;
    const posAttr = geometry.attributes.position;
    const index = geometry.index ? geometry.index.array : null;
    const tri = indirectBuffer ? indirectBuffer[i] : i;
    const tri3 = tri * 3;
    let ai = tri3 + 0;
    let bi = tri3 + 1;
    let ci = tri3 + 2;
    if (index) {
      ai = index[ai];
      bi = index[bi];
      ci = index[ci];
    }
    for (let el = 0; el < 3; el++) {
      const a = posAttr[_getters[el]](ai);
      const b = posAttr[_getters[el]](bi);
      const c = posAttr[_getters[el]](ci);
      let min = a;
      if (b < min) min = b;
      if (c < min) min = c;
      let max = a;
      if (b > max) max = b;
      if (c > max) max = c;
      targetBuffer[baseIndex + el] = min;
      targetBuffer[baseIndex + el + 3] = max;
    }
    return targetBuffer;
  }
  // precomputes the bounding box for each triangle; required for quickly calculating tree splits.
  // result is an array of size count * 6 where triangle i maps to a
  // [x_center, x_delta, y_center, y_delta, z_center, z_delta] tuple starting at index (i - offset) * 6,
  // representing the center and half-extent in each dimension of triangle i
  computePrimitiveBounds(offset, count, targetBuffer) {
    const geometry = this.geometry;
    const indirectBuffer = this._indirectBuffer;
    const posAttr = geometry.attributes.position;
    const index = geometry.index ? geometry.index.array : null;
    const normalized = posAttr.normalized;
    if (offset < 0 || count + offset - targetBuffer.offset > targetBuffer.length / 6) {
      throw new Error("MeshBVH: compute triangle bounds range is invalid.");
    }
    const posArr = posAttr.array;
    const bufferOffset = posAttr.offset || 0;
    let stride = 3;
    if (posAttr.isInterleavedBufferAttribute) {
      stride = posAttr.data.stride;
    }
    const getters = ["getX", "getY", "getZ"];
    const writeOffset = targetBuffer.offset;
    for (let i = offset, l = offset + count; i < l; i++) {
      const tri = indirectBuffer ? indirectBuffer[i] : i;
      const tri3 = tri * 3;
      const boundsIndexOffset = (i - writeOffset) * 6;
      let ai = tri3 + 0;
      let bi = tri3 + 1;
      let ci = tri3 + 2;
      if (index) {
        ai = index[ai];
        bi = index[bi];
        ci = index[ci];
      }
      if (!normalized) {
        ai = ai * stride + bufferOffset;
        bi = bi * stride + bufferOffset;
        ci = ci * stride + bufferOffset;
      }
      for (let el = 0; el < 3; el++) {
        let a, b, c;
        if (normalized) {
          a = posAttr[getters[el]](ai);
          b = posAttr[getters[el]](bi);
          c = posAttr[getters[el]](ci);
        } else {
          a = posArr[ai + el];
          b = posArr[bi + el];
          c = posArr[ci + el];
        }
        let min = a;
        if (b < min) min = b;
        if (c < min) min = c;
        let max = a;
        if (b > max) max = b;
        if (c > max) max = c;
        const halfExtents = (max - min) / 2;
        const el2 = el * 2;
        targetBuffer[boundsIndexOffset + el2 + 0] = min + halfExtents;
        targetBuffer[boundsIndexOffset + el2 + 1] = halfExtents + (Math.abs(min) + halfExtents) * FLOAT32_EPSILON;
      }
    }
    return targetBuffer;
  }
  /**
   * A convenience function for performing a raycast based on a mesh. Results are formed like
   * three.js raycast results in world frame.
   *
   * @param {Object3D} object
   * @param {Raycaster} raycaster
   * @param {Array<Intersection>} [intersects=[]]
   * @returns {Array<Intersection>}
   */
  raycastObject3D(object, raycaster, intersects = []) {
    const { material } = object;
    if (material === void 0) {
      return;
    }
    _inverseMatrix.copy(object.matrixWorld).invert();
    _ray.copy(raycaster.ray).applyMatrix4(_inverseMatrix);
    _worldScale.setFromMatrixScale(object.matrixWorld);
    _direction.copy(_ray.direction).multiply(_worldScale);
    const scaleFactor = _direction.length();
    const near = raycaster.near / scaleFactor;
    const far = raycaster.far / scaleFactor;
    if (raycaster.firstHitOnly === true) {
      let hit = this.raycastFirst(_ray, material, near, far);
      hit = convertRaycastIntersect(hit, object, raycaster);
      if (hit) {
        intersects.push(hit);
      }
    } else {
      const hits = this.raycast(_ray, material, near, far);
      for (let i = 0, l = hits.length; i < l; i++) {
        const hit = convertRaycastIntersect(hits[i], object, raycaster);
        if (hit) {
          intersects.push(hit);
        }
      }
    }
    return intersects;
  }
  /**
   * Refit the node bounds to the current triangle positions. This is quicker than regenerating
   * a new BVH but will not be optimal after significant changes to the vertices. `nodeIndices`
   * is a set of node indices (provided by the `shapecast` function) that need to be refit
   * including all internal nodes.
   *
   * @param {Set<number>|Array<number>|null} [nodeIndices=null]
   */
  refit(nodeIndices = null) {
    const refitFunc = this.indirect ? refit_indirect : refit;
    return refitFunc(this, nodeIndices);
  }
  /* Core Cast Functions */
  /**
   * Returns all raycast triangle hits in unsorted order. It is expected that `ray` is in the
   * frame of the BVH already. Likewise the returned results are also provided in the local
   * frame of the BVH. The `side` identifier is used to determine the side to check when
   * raycasting or a material with the given side field can be passed. If an array of materials
   * is provided then it is expected that the geometry has groups and the appropriate material
   * side is used per group.
   *
   * Note that unlike three.js' Raycaster results the points and distances in the intersections
   * returned from this function are relative to the local frame of the MeshBVH. When using the
   * `acceleratedRaycast` function as an override for `Mesh.raycast` they are transformed into
   * world space to be consistent with three's results.
   *
   * @param {Ray} ray
   * @param {number|Material|Array<Material>} [materialOrSide=FrontSide]
   * @param {number} [near=0]
   * @param {number} [far=Infinity]
   * @returns {Array<Intersection>}
   */
  raycast(ray, materialOrSide = FrontSide, near = 0, far = Infinity) {
    const roots = this._roots;
    const intersects = [];
    const raycastFunc = this.indirect ? raycast_indirect : raycast;
    for (let i = 0, l = roots.length; i < l; i++) {
      raycastFunc(this, i, materialOrSide, ray, intersects, near, far);
    }
    return intersects;
  }
  /**
   * Returns the first raycast hit in the model. This is typically much faster than returning
   * all hits. See `raycast` for information on the side and material options as well as the
   * frame of the returned intersections.
   *
   * @param {Ray} ray
   * @param {number|Material|Array<Material>} [materialOrSide=FrontSide]
   * @param {number} [near=0]
   * @param {number} [far=Infinity]
   * @returns {Intersection|null}
   */
  raycastFirst(ray, materialOrSide = FrontSide, near = 0, far = Infinity) {
    const roots = this._roots;
    let closestResult = null;
    const raycastFirstFunc = this.indirect ? raycastFirst_indirect : raycastFirst;
    for (let i = 0, l = roots.length; i < l; i++) {
      const result = raycastFirstFunc(this, i, materialOrSide, ray, near, far);
      if (result != null && (closestResult == null || result.distance < closestResult.distance)) {
        closestResult = result;
      }
    }
    return closestResult;
  }
  /**
   * Returns whether or not the mesh intersects the given geometry.
   *
   * The `geometryToBvh` parameter is the transform of the geometry in the BVH's local frame.
   *
   * Performance improves considerably if the provided geometry also has a `boundsTree`.
   *
   * @param {BufferGeometry} otherGeometry
   * @param {Matrix4} geometryToBvh - Transform of `otherGeometry` into the local space of
   *   this BVH.
   * @returns {boolean}
   */
  intersectsGeometry(otherGeometry, geomToMesh) {
    let result = false;
    const roots = this._roots;
    const intersectsGeometryFunc = this.indirect ? intersectsGeometry_indirect : intersectsGeometry;
    for (let i = 0, l = roots.length; i < l; i++) {
      result = intersectsGeometryFunc(this, i, otherGeometry, geomToMesh);
      if (result) {
        break;
      }
    }
    return result;
  }
  /**
   * A generalized cast function that can be used to implement intersection logic for custom
   * shapes. This is used internally for `intersectsBox`, `intersectsSphere`, and more. The
   * function returns as soon as a triangle has been reported as intersected and returns `true`
   * if a triangle has been intersected.
   *
   * @param {Object} callbacks
   * @param {IntersectsBoundsCallback} callbacks.intersectsBounds
   * @param {IntersectsTriangleCallback} [callbacks.intersectsTriangle]
   * @param {IntersectsRangeCallback} [callbacks.intersectsRange]
   * @param {BoundsTraverseOrderCallback} [callbacks.boundsTraverseOrder]
   * @returns {boolean}
   */
  shapecast(callbacks) {
    const triangle4 = ExtendedTrianglePool.getPrimitive();
    const result = super.shapecast(
      {
        ...callbacks,
        intersectsPrimitive: callbacks.intersectsTriangle,
        scratchPrimitive: triangle4,
        // TODO: is the performance significant enough for the added complexity here?
        // can we just use one function?
        iterate: this.indirect ? iterateOverTriangles_indirect : iterateOverTriangles
      }
    );
    ExtendedTrianglePool.releasePrimitive(triangle4);
    return result;
  }
  /**
   * A generalized cast function that traverses two BVH structures simultaneously to perform
   * intersection tests between them. This is used internally by `intersectsGeometry`. The
   * function returns `true` as soon as a triangle pair has been reported as intersected by
   * the callbacks.
   *
   * `matrixToLocal` is a Matrix4 that transforms `otherBvh` into the local space of this BVH.
   * The other BVH's triangles are transformed by this matrix before intersection tests.
   *
   * @param {MeshBVH} otherBvh
   * @param {Matrix4} matrixToLocal - Transforms `otherBvh` into the local space of this BVH.
   * @param {Object} callbacks
   * @param {IntersectsRangesCallback} [callbacks.intersectsRanges]
   * @param {IntersectsTrianglesCallback} [callbacks.intersectsTriangles]
   * @returns {boolean}
   */
  bvhcast(otherBvh, matrixToLocal, callbacks) {
    let {
      intersectsRanges,
      intersectsTriangles
    } = callbacks;
    const triangle1 = ExtendedTrianglePool.getPrimitive();
    const indexAttr1 = this.geometry.index;
    const positionAttr1 = this.geometry.attributes.position;
    const assignTriangle1 = this.indirect ? (i1) => {
      const ti = this.resolveTriangleIndex(i1);
      setTriangle(triangle1, ti * 3, indexAttr1, positionAttr1);
    } : (i1) => {
      setTriangle(triangle1, i1 * 3, indexAttr1, positionAttr1);
    };
    const triangle23 = ExtendedTrianglePool.getPrimitive();
    const indexAttr2 = otherBvh.geometry.index;
    const positionAttr2 = otherBvh.geometry.attributes.position;
    const assignTriangle2 = otherBvh.indirect ? (i2) => {
      const ti2 = otherBvh.resolveTriangleIndex(i2);
      setTriangle(triangle23, ti2 * 3, indexAttr2, positionAttr2);
    } : (i2) => {
      setTriangle(triangle23, i2 * 3, indexAttr2, positionAttr2);
    };
    if (intersectsTriangles) {
      if (!(otherBvh instanceof _MeshBVH)) {
        throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');
      }
      const iterateOverDoubleTriangles = (offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2) => {
        for (let i2 = offset2, l2 = offset2 + count2; i2 < l2; i2++) {
          assignTriangle2(i2);
          triangle23.a.applyMatrix4(matrixToLocal);
          triangle23.b.applyMatrix4(matrixToLocal);
          triangle23.c.applyMatrix4(matrixToLocal);
          triangle23.needsUpdate = true;
          for (let i1 = offset1, l1 = offset1 + count1; i1 < l1; i1++) {
            assignTriangle1(i1);
            triangle1.needsUpdate = true;
            if (intersectsTriangles(triangle1, triangle23, i1, i2, depth1, nodeIndex1, depth2, nodeIndex2)) {
              return true;
            }
          }
        }
        return false;
      };
      if (intersectsRanges) {
        const originalIntersectsRanges = intersectsRanges;
        intersectsRanges = function(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2) {
          if (!originalIntersectsRanges(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2)) {
            return iterateOverDoubleTriangles(offset1, count1, offset2, count2, depth1, nodeIndex1, depth2, nodeIndex2);
          }
          return true;
        };
      } else {
        intersectsRanges = iterateOverDoubleTriangles;
      }
    }
    return super.bvhcast(otherBvh, matrixToLocal, { intersectsRanges });
  }
  /* Derived Cast Functions */
  /**
   * Returns whether or not the mesh intersects the given box.
   *
   * The `boxToBvh` parameter is the transform of the box in the meshes frame.
   *
   * @param {Box3} box
   * @param {Matrix4} boxToBvh - Transform of the box in the local space of this BVH.
   * @returns {boolean}
   */
  intersectsBox(box, boxToMesh) {
    _obb.set(box.min, box.max, boxToMesh);
    _obb.needsUpdate = true;
    return this.shapecast(
      {
        intersectsBounds: (box2) => _obb.intersectsBox(box2),
        intersectsTriangle: (tri) => _obb.intersectsTriangle(tri)
      }
    );
  }
  /**
   * Returns whether or not the mesh intersects the given sphere.
   *
   * @param {Sphere} sphere
   * @returns {boolean}
   */
  intersectsSphere(sphere) {
    return this.shapecast(
      {
        intersectsBounds: (box) => sphere.intersectsBox(box),
        intersectsTriangle: (tri) => tri.intersectsSphere(sphere)
      }
    );
  }
  /**
   * Computes the closest distance from the geometry to the mesh and puts the closest point on
   * the mesh in `target1` (in the frame of the BVH) and the closest point on the other
   * geometry in `target2` (in the geometry frame). If `target1` is not provided a new Object
   * is created and returned from the function.
   *
   * The `geometryToBvh` parameter is the transform of the geometry in the BVH's local frame.
   *
   * If a point is found that is closer than `minThreshold` then the function will return that
   * result early. Any triangles or points outside of `maxThreshold` are ignored. If no point
   * is found within the min / max thresholds then `null` is returned and the target objects
   * are not modified.
   *
   * The returned faceIndex in `target1` and `target2` can be used with the standalone function
   * `getTriangleHitPointInfo` to obtain more information like UV coordinates, triangle normal
   * and materialIndex.
   *
   * @note This function can be very slow if `geometry` does not have a `geometry.boundsTree`
   * computed.
   *
   * @param {BufferGeometry} otherGeometry
   * @param {Matrix4} geometryToBvh - Transform of `otherGeometry` into the local space of
   *   this BVH.
   * @param {HitPointInfo} [target1={}]
   * @param {HitPointInfo} [target2={}]
   * @param {number} [minThreshold=0]
   * @param {number} [maxThreshold=Infinity]
   * @returns {HitPointInfo|null}
   */
  closestPointToGeometry(otherGeometry, geometryToBvh, target1 = {}, target2 = {}, minThreshold = 0, maxThreshold = Infinity) {
    const closestPointToGeometryFunc = this.indirect ? closestPointToGeometry_indirect : closestPointToGeometry;
    return closestPointToGeometryFunc(
      this,
      otherGeometry,
      geometryToBvh,
      target1,
      target2,
      minThreshold,
      maxThreshold
    );
  }
  /**
   * Computes the closest distance from the point to the mesh and gives additional information
   * in `target`. The target can be left undefined to default to a new object which is
   * ultimately returned by the function.
   *
   * If a point is found that is closer than `minThreshold` then the function will return that
   * result early. Any triangles or points outside of `maxThreshold` are ignored. If no point
   * is found within the min / max thresholds then `null` is returned and the `target` object
   * is not modified.
   *
   * The returned faceIndex can be used with the standalone function `getTriangleHitPointInfo`
   * to obtain more information like UV coordinates, triangle normal and materialIndex.
   *
   * @param {Vector3} point
   * @param {HitPointInfo} [target={}]
   * @param {number} [minThreshold=0]
   * @param {number} [maxThreshold=Infinity]
   * @returns {HitPointInfo|null}
   */
  closestPointToPoint(point, target = {}, minThreshold = 0, maxThreshold = Infinity) {
    return closestPointToPoint(
      this,
      point,
      target,
      minThreshold,
      maxThreshold
    );
  }
};

// ../home/sandbox/node_modules/three-mesh-bvh/src/utils/ExtensionUtilities.js
import { Mesh, Points, Line, LineLoop, LineSegments, Sphere, BatchedMesh, REVISION as REVISION2 } from "three";
var IS_REVISION_166 = parseInt(REVISION2) >= 166;
var _raycastFunctions = {
  "Mesh": Mesh.prototype.raycast,
  "Line": Line.prototype.raycast,
  "LineSegments": LineSegments.prototype.raycast,
  "LineLoop": LineLoop.prototype.raycast,
  "Points": Points.prototype.raycast,
  "BatchedMesh": BatchedMesh.prototype.raycast
};
var _mesh = /* @__PURE__ */ new Mesh();
var _batchIntersects = [];
function acceleratedRaycast(raycaster, intersects) {
  if (this.isBatchedMesh) {
    acceleratedBatchedMeshRaycast.call(this, raycaster, intersects);
  } else {
    const { geometry } = this;
    if (geometry.boundsTree) {
      geometry.boundsTree.raycastObject3D(this, raycaster, intersects);
    } else {
      let raycastFunction;
      if (this instanceof Mesh) {
        raycastFunction = _raycastFunctions.Mesh;
      } else if (this instanceof LineSegments) {
        raycastFunction = _raycastFunctions.LineSegments;
      } else if (this instanceof LineLoop) {
        raycastFunction = _raycastFunctions.LineLoop;
      } else if (this instanceof Line) {
        raycastFunction = _raycastFunctions.Line;
      } else if (this instanceof Points) {
        raycastFunction = _raycastFunctions.Points;
      } else {
        throw new Error("BVH: Fallback raycast function not found.");
      }
      raycastFunction.call(this, raycaster, intersects);
    }
  }
}
function acceleratedBatchedMeshRaycast(raycaster, intersects) {
  if (this.boundsTrees) {
    const boundsTrees = this.boundsTrees;
    const drawInfo = this._drawInfo || this._instanceInfo;
    const drawRanges = this._drawRanges || this._geometryInfo;
    const matrixWorld = this.matrixWorld;
    _mesh.material = this.material;
    _mesh.geometry = this.geometry;
    const oldBoundsTree = _mesh.geometry.boundsTree;
    const oldDrawRange = _mesh.geometry.drawRange;
    if (_mesh.geometry.boundingSphere === null) {
      _mesh.geometry.boundingSphere = new Sphere();
    }
    for (let i = 0, l = drawInfo.length; i < l; i++) {
      if (!this.getVisibleAt(i)) {
        continue;
      }
      const geometryId = drawInfo[i].geometryIndex;
      _mesh.geometry.boundsTree = boundsTrees[geometryId];
      this.getMatrixAt(i, _mesh.matrixWorld).premultiply(matrixWorld);
      if (!_mesh.geometry.boundsTree) {
        this.getBoundingBoxAt(geometryId, _mesh.geometry.boundingBox);
        this.getBoundingSphereAt(geometryId, _mesh.geometry.boundingSphere);
        const drawRange = drawRanges[geometryId];
        _mesh.geometry.setDrawRange(drawRange.start, drawRange.count);
      }
      _mesh.raycast(raycaster, _batchIntersects);
      for (let j = 0, l2 = _batchIntersects.length; j < l2; j++) {
        const intersect = _batchIntersects[j];
        intersect.object = this;
        intersect.batchId = i;
        intersects.push(intersect);
      }
      _batchIntersects.length = 0;
    }
    _mesh.geometry.boundsTree = oldBoundsTree;
    _mesh.geometry.drawRange = oldDrawRange;
    _mesh.material = null;
    _mesh.geometry = null;
  } else {
    _raycastFunctions.BatchedMesh.call(this, raycaster, intersects);
  }
}
function computeBoundsTree(options = {}) {
  const { type = MeshBVH } = options;
  this.boundsTree = new type(this, options);
  return this.boundsTree;
}
function disposeBoundsTree() {
  this.boundsTree = null;
}

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/scene/VaultScene.ts
THREE2.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE2.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE2.Mesh.prototype.raycast = acceleratedRaycast;
var TABLE_Y = 1.15;
var TABLE_Z = 0.65;
var TRAY_X = {
  hundred: -2.05,
  ten: 0,
  one: 2.05
};
var VaultScene = class {
  canvas;
  renderer;
  scene;
  camera;
  composer;
  bloomPass;
  callbacks;
  // Textures
  textures = [];
  woodMat;
  brassMat;
  darkBronzeMat;
  turqCoreMat;
  tenRodMat;
  hundredTopMat;
  // Dynamic Hero Objects
  vaultDoorRoot = null;
  doorHinge = null;
  lockWheel = null;
  keeperRoot = null;
  keeperHead = null;
  keeperArmL = null;
  keeperArmR = null;
  keeperChestGear = null;
  tongsRoot = null;
  tongsArmL = null;
  tongsArmR = null;
  springRoot = null;
  decorCogs = [];
  // Digit wheels (H, T, O)
  digitWheels = [];
  wheelAngleCurrent = [0, 0, 0];
  wheelAngleTarget = [0, 0, 0];
  // Always-visible lights (modulate intensity, never toggle visible!)
  turquoiseWashLight;
  treasureGlowLight;
  sconceLights = [];
  // Table & Blocks
  trayHitPlanes = [];
  trayHighlightRings = {};
  blockGroups = {
    hundred: new THREE2.Group(),
    ten: new THREE2.Group(),
    one: new THREE2.Group()
  };
  blockPools = { hundred: [], ten: [], one: [] };
  currentCounts = { hundreds: 0, tens: 0, ones: 0 };
  // Pooled VFX
  flyingBlocks = [];
  cogParticles = [];
  steamPuffs = [];
  pulseRing;
  pulseRingTimer = 0;
  // Animation states
  elapsed = 0;
  doorOpenTarget = 0;
  doorOpenCurrent = 0;
  wheelSpinBoost = 0;
  turquoiseWashIntensity = 0;
  springAnimTime = -1;
  keeperActionTimer = 0;
  tongsClampTimer = 0;
  tongsTargetPos = new THREE2.Vector3(0, TABLE_Y + 0.85, TABLE_Z);
  hoveredTray = null;
  selectedTray = null;
  dragFromTray = null;
  dragActive = false;
  dragStartClient = { x: 0, y: 0 };
  dragBeam;
  // Raycaster
  raycaster = new THREE2.Raycaster();
  pointerNdc = new THREE2.Vector2();
  tablePlane = new THREE2.Plane(new THREE2.Vector3(0, 1, 0), -TABLE_Y);
  rayIntersectPt = new THREE2.Vector3();
  // Bound listeners for cleanup
  onResizeBound;
  onPointerMoveBound;
  onPointerDownBound;
  onPointerUpBound;
  onContextLostBound;
  inputEnabled = false;
  disposed = false;
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.renderer = new THREE2.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color("#21150e");
    this.scene.fog = new THREE2.Fog("#21150e", 18, 34);
    this.camera = new THREE2.PerspectiveCamera(31, 16 / 9, 0.2, 60);
    this.updateCameraFraming(window.innerWidth, window.innerHeight);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE2.Vector2(window.innerWidth, window.innerHeight),
      0.3,
      // modest selective bloom
      0.42,
      // tight radius
      0.88
      // high threshold so only emissive turquoise & lamps bloom
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.onResizeBound = this.handleResize.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onContextLostBound = (e) => {
      e.preventDefault();
    };
  }
  async init() {
    this.setupLights();
    this.setupEnvironmentTextures();
    this.buildBankInterior();
    this.buildSortingTable();
    this.buildDigitWheels();
    this.buildBlockPools();
    this.buildVfxPools();
    await this.loadGlbModels();
    this.handleResize();
    window.addEventListener("resize", this.onResizeBound);
    this.canvas.addEventListener("pointermove", this.onPointerMoveBound);
    this.canvas.addEventListener("pointerdown", this.onPointerDownBound);
    window.addEventListener("pointerup", this.onPointerUpBound);
    this.canvas.addEventListener("webglcontextlost", this.onContextLostBound, false);
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: this.textures
    });
  }
  setInputEnabled(enabled) {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.dragActive = false;
      this.dragFromTray = null;
      if (this.dragBeam) this.dragBeam.visible = false;
    }
  }
  getPlayerPosition() {
    return {
      x: Number(this.tongsTargetPos.x.toFixed(2)),
      y: Number(this.tongsTargetPos.y.toFixed(2)),
      z: Number(this.tongsTargetPos.z.toFixed(2)),
      selectedTray: this.selectedTray
    };
  }
  setupLights() {
    const hemi = new THREE2.HemisphereLight("#ffe5b8", "#422818", 1.35);
    this.scene.add(hemi);
    const key = new THREE2.DirectionalLight("#fff0d2", 2.45);
    key.position.set(6.5, 11.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 28;
    key.shadow.camera.left = -7.5;
    key.shadow.camera.right = 7.5;
    key.shadow.camera.top = 7.5;
    key.shadow.camera.bottom = -7.5;
    key.shadow.bias = -5e-4;
    this.scene.add(key);
    const fill = new THREE2.DirectionalLight("#9ad8d8", 0.65);
    fill.position.set(-7, 6, -4);
    this.scene.add(fill);
    const warmLamp = new THREE2.PointLight("#ffba66", 11, 20, 2);
    warmLamp.position.set(0, 4.8, 1.8);
    this.scene.add(warmLamp);
    this.sconceLights.push(warmLamp);
    this.turquoiseWashLight = new THREE2.PointLight("#14f5d6", 0, 18, 2);
    this.turquoiseWashLight.position.set(0, 3.4, -0.8);
    this.scene.add(this.turquoiseWashLight);
  }
  loadTexture(url, repeatX = 1, repeatY = 1) {
    const loader = new THREE2.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.wrapS = THREE2.RepeatWrapping;
    tex.wrapT = THREE2.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    this.textures.push(tex);
    return tex;
  }
  setupEnvironmentTextures() {
    const woodTex = this.loadTexture("assets/textures/wood_mahogany.jpg", 2, 1);
    const brassTex = this.loadTexture("assets/textures/brass_brushed.jpg", 2, 2);
    this.woodMat = new THREE2.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.45,
      metalness: 0.08
    });
    this.brassMat = new THREE2.MeshStandardMaterial({
      map: brassTex,
      color: new THREE2.Color("#f4c96b"),
      roughness: 0.28,
      metalness: 0.86
    });
    this.darkBronzeMat = new THREE2.MeshStandardMaterial({
      map: brassTex,
      color: new THREE2.Color("#6a4a2e"),
      roughness: 0.44,
      metalness: 0.78
    });
    this.turqCoreMat = new THREE2.MeshStandardMaterial({
      color: new THREE2.Color("#14d8be"),
      emissive: new THREE2.Color("#0bb8a2"),
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.18
    });
    const rodTex = this.createTenRodTexture();
    this.tenRodMat = new THREE2.MeshStandardMaterial({
      map: rodTex,
      emissiveMap: rodTex,
      emissive: new THREE2.Color("#0ec2ab"),
      emissiveIntensity: 0.48,
      roughness: 0.26,
      metalness: 0.32
    });
    const hunTex = this.createHundredGridTexture();
    this.hundredTopMat = new THREE2.MeshStandardMaterial({
      map: hunTex,
      emissiveMap: hunTex,
      emissive: new THREE2.Color("#0ec2ab"),
      emissiveIntensity: 0.48,
      roughness: 0.26,
      metalness: 0.3
    });
  }
  createTenRodTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#704914";
    ctx.fillRect(0, 0, 64, 512);
    const segH = 512 / 10;
    for (let i = 0; i < 10; i++) {
      const y = i * segH;
      ctx.fillStyle = "#14dbc2";
      ctx.fillRect(8, y + 5, 48, segH - 10);
      ctx.strokeStyle = "#e8b954";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, y + 5, 48, segH - 10);
    }
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }
  createHundredGridTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#754e16";
    ctx.fillRect(0, 0, 512, 512);
    const pad = 16;
    const inner = 512 - pad * 2;
    const cell = inner / 10;
    for (let r = 0; r < 10; r++) {
      for (let col = 0; col < 10; col++) {
        const x = pad + col * cell;
        const y = pad + r * cell;
        ctx.fillStyle = "#14dbc2";
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.strokeStyle = "#e8b954";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      }
    }
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }
  createPlaqueTexture(title, valueLabel) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#26180f";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#e5b856";
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = "#f2cc6e";
    for (const [rx, ry] of [[24, 24], [488, 24], [24, 104], [488, 104]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe7a8";
    ctx.font = 'bold 42px "Spectral", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 48);
    ctx.fillStyle = "#33f2d6";
    ctx.font = 'bold 34px "SpaceMono", monospace';
    ctx.fillText(valueLabel, 256, 94);
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }
  createDigitDrumTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#9a6d26");
    grad.addColorStop(0.14, "#f8ebd0");
    grad.addColorStop(0.86, "#f8ebd0");
    grad.addColorStop(1, "#9a6d26");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);
    const step = 1024 / 10;
    for (let d = 0; d < 10; d++) {
      const cx = d * step + step * 0.5;
      ctx.strokeStyle = "#7d561d";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(d * step, 14);
      ctx.lineTo(d * step, 242);
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, 128);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#201108";
      ctx.font = 'bold 92px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(d), 0, 4);
      ctx.restore();
    }
    const tex = new THREE2.CanvasTexture(c);
    tex.colorSpace = THREE2.SRGBColorSpace;
    tex.wrapS = THREE2.RepeatWrapping;
    tex.wrapT = THREE2.ClampToEdgeWrapping;
    this.textures.push(tex);
    return tex;
  }
  buildBankInterior() {
    const floorTex = this.loadTexture("assets/textures/bank_floor.jpg", 5, 4);
    const wallTex = this.loadTexture("assets/textures/vault_wall.jpg", 4, 2);
    const floor = new THREE2.Mesh(
      new THREE2.PlaneGeometry(20, 16),
      new THREE2.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.1 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const wallMat = new THREE2.MeshStandardMaterial({ map: wallTex, roughness: 0.55, metalness: 0.12 });
    const leftWallSeg = new THREE2.Mesh(new THREE2.BoxGeometry(7.2, 7.5, 0.5), wallMat);
    leftWallSeg.position.set(-5.3, 3.75, -3.9);
    leftWallSeg.receiveShadow = true;
    this.scene.add(leftWallSeg);
    const rightWallSeg = new THREE2.Mesh(new THREE2.BoxGeometry(7.2, 7.5, 0.5), wallMat);
    rightWallSeg.position.set(5.3, 3.75, -3.9);
    rightWallSeg.receiveShadow = true;
    this.scene.add(rightWallSeg);
    const topWallSeg = new THREE2.Mesh(new THREE2.BoxGeometry(4, 3.8, 0.5), wallMat);
    topWallSeg.position.set(0, 5.65, -3.9);
    topWallSeg.receiveShadow = true;
    this.scene.add(topWallSeg);
    const sideWallL = new THREE2.Mesh(new THREE2.BoxGeometry(0.5, 7.5, 14), wallMat);
    sideWallL.position.set(-8.6, 3.75, 2.5);
    sideWallL.receiveShadow = true;
    this.scene.add(sideWallL);
    const trimL = new THREE2.Mesh(new THREE2.BoxGeometry(6.8, 0.14, 0.62), this.brassMat);
    trimL.position.set(-5.3, 2.4, -3.85);
    this.scene.add(trimL);
    const trimR = trimL.clone();
    trimR.position.x = 5.3;
    this.scene.add(trimR);
    const alcoveBack = new THREE2.Mesh(
      new THREE2.BoxGeometry(4.2, 4.2, 0.3),
      new THREE2.MeshStandardMaterial({
        color: "#4e3315",
        emissive: "#9c6414",
        emissiveIntensity: 0.55,
        roughness: 0.4,
        metalness: 0.7
      })
    );
    alcoveBack.position.set(0, 2.1, -5.6);
    this.scene.add(alcoveBack);
    const goldMat = new THREE2.MeshStandardMaterial({
      color: "#ffd652",
      emissive: "#ffaa18",
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.95
    });
    const barGeo = new THREE2.BoxGeometry(0.65, 0.24, 0.32);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4 - row; col++) {
        const bar = new THREE2.Mesh(barGeo, goldMat);
        bar.position.set((col - (3 - row) * 0.5) * 0.72, 0.32 + row * 0.25, -4.85);
        this.scene.add(bar);
      }
    }
    for (const sx of [-2.45, 2.45]) {
      const pipe = new THREE2.Mesh(new THREE2.CylinderGeometry(0.13, 0.13, 5.2, 16), this.darkBronzeMat);
      pipe.position.set(sx, 2.6, -3.45);
      pipe.castShadow = true;
      this.scene.add(pipe);
      const nozzle = new THREE2.Mesh(new THREE2.CylinderGeometry(0.09, 0.15, 0.38, 16), this.brassMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(sx, 2.35, -3.22);
      this.scene.add(nozzle);
      const collar = new THREE2.Mesh(new THREE2.TorusGeometry(0.17, 0.04, 10, 18), this.brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(sx, 3.2, -3.45);
      this.scene.add(collar);
    }
    const lampGlowMat = new THREE2.MeshStandardMaterial({
      color: "#fff2cc",
      emissive: "#ffb84d",
      emissiveIntensity: 2,
      roughness: 0.15
    });
    for (const sx of [-4.2, 4.2]) {
      const bracket = new THREE2.Mesh(new THREE2.BoxGeometry(0.18, 0.45, 0.35), this.darkBronzeMat);
      bracket.position.set(sx, 3.55, -3.55);
      this.scene.add(bracket);
      const globe = new THREE2.Mesh(new THREE2.SphereGeometry(0.22, 16, 12), lampGlowMat);
      globe.position.set(sx, 3.82, -3.38);
      this.scene.add(globe);
      const cap = new THREE2.Mesh(new THREE2.ConeGeometry(0.26, 0.18, 16), this.brassMat);
      cap.position.set(sx, 4.06, -3.38);
      this.scene.add(cap);
    }
  }
  buildSortingTable() {
    const tableGroup = new THREE2.Group();
    tableGroup.position.set(0, 0, TABLE_Z);
    const topSlab = new THREE2.Mesh(new THREE2.BoxGeometry(6.6, 0.22, 3.2), this.woodMat);
    topSlab.position.set(0, TABLE_Y - 0.11, 0);
    topSlab.castShadow = true;
    topSlab.receiveShadow = true;
    tableGroup.add(topSlab);
    const frontRail = new THREE2.Mesh(new THREE2.BoxGeometry(6.72, 0.26, 0.1), this.brassMat);
    frontRail.position.set(0, TABLE_Y - 0.1, 1.62);
    tableGroup.add(frontRail);
    const backRail = frontRail.clone();
    backRail.position.z = -1.62;
    tableGroup.add(backRail);
    const leftRail = new THREE2.Mesh(new THREE2.BoxGeometry(0.1, 0.26, 3.34), this.brassMat);
    leftRail.position.set(-3.32, TABLE_Y - 0.1, 0);
    tableGroup.add(leftRail);
    const rightRail = leftRail.clone();
    rightRail.position.x = 3.32;
    tableGroup.add(rightRail);
    const legGeo = new THREE2.CylinderGeometry(0.14, 0.11, TABLE_Y - 0.18, 14);
    const footGeo = new THREE2.CylinderGeometry(0.16, 0.18, 0.16, 14);
    for (const [lx, lz] of [[-2.95, -1.25], [2.95, -1.25], [-2.95, 1.25], [2.95, 1.25]]) {
      const leg = new THREE2.Mesh(legGeo, this.woodMat);
      leg.position.set(lx, (TABLE_Y - 0.18) * 0.5, lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      tableGroup.add(leg);
      const foot = new THREE2.Mesh(footGeo, this.brassMat);
      foot.position.set(lx, 0.08, lz);
      tableGroup.add(foot);
    }
    const trayConfigs = [
      { key: "hundred", title: "HUNDREDS", value: "100" },
      { key: "ten", title: "TENS", value: "10" },
      { key: "one", title: "ONES", value: "1" }
    ];
    const trayFeltMat = new THREE2.MeshStandardMaterial({
      color: "#173836",
      roughness: 0.82,
      metalness: 0.05
    });
    for (const cfg of trayConfigs) {
      const tx = TRAY_X[cfg.key];
      const felt = new THREE2.Mesh(new THREE2.BoxGeometry(1.82, 0.03, 2.35), trayFeltMat);
      felt.position.set(tx, TABLE_Y + 0.015, -0.05);
      felt.receiveShadow = true;
      tableGroup.add(felt);
      const bTop = new THREE2.Mesh(new THREE2.BoxGeometry(1.9, 0.06, 0.07), this.brassMat);
      bTop.position.set(tx, TABLE_Y + 0.03, -1.23);
      tableGroup.add(bTop);
      const bBot = bTop.clone();
      bBot.position.z = 1.13;
      tableGroup.add(bBot);
      const bSideL = new THREE2.Mesh(new THREE2.BoxGeometry(0.07, 0.06, 2.42), this.brassMat);
      bSideL.position.set(tx - 0.92, TABLE_Y + 0.03, -0.05);
      tableGroup.add(bSideL);
      const bSideR = bSideL.clone();
      bSideR.position.x = tx + 0.92;
      tableGroup.add(bSideR);
      const plaqueTex = this.createPlaqueTexture(cfg.title, cfg.value);
      const plaque = new THREE2.Mesh(
        new THREE2.PlaneGeometry(1.62, 0.36),
        new THREE2.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.3 })
      );
      plaque.rotation.x = -Math.PI * 0.4;
      plaque.position.set(tx, TABLE_Y + 0.05, 1.38);
      tableGroup.add(plaque);
      const hlMat = new THREE2.MeshBasicMaterial({
        color: "#22ffe0",
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      const hl = new THREE2.Mesh(new THREE2.PlaneGeometry(1.92, 2.44), hlMat);
      hl.rotation.x = -Math.PI / 2;
      hl.position.set(tx, TABLE_Y + 0.035, TABLE_Z - 0.05);
      this.scene.add(hl);
      this.trayHighlightRings[cfg.key] = hl;
      const hitPlane = new THREE2.Mesh(
        new THREE2.PlaneGeometry(1.98, 2.75),
        new THREE2.MeshBasicMaterial({ visible: false })
      );
      hitPlane.rotation.x = -Math.PI / 2;
      hitPlane.position.set(tx, TABLE_Y + 0.05, TABLE_Z);
      this.scene.add(hitPlane);
      this.trayHitPlanes.push({ tray: cfg.key, mesh: hitPlane });
    }
    this.scene.add(tableGroup);
    this.scene.add(this.blockGroups.hundred);
    this.scene.add(this.blockGroups.ten);
    this.scene.add(this.blockGroups.one);
    this.dragBeam = new THREE2.Mesh(
      new THREE2.CylinderGeometry(0.04, 0.04, 1, 10),
      new THREE2.MeshBasicMaterial({ color: "#32ffe6", transparent: true, opacity: 0.7 })
    );
    this.dragBeam.visible = false;
    this.scene.add(this.dragBeam);
  }
  buildDigitWheels() {
    const housing = new THREE2.Group();
    housing.position.set(0, 4.45, -3.28);
    const boxBack = new THREE2.Mesh(new THREE2.BoxGeometry(3.4, 1.25, 0.72), this.darkBronzeMat);
    boxBack.castShadow = true;
    housing.add(boxBack);
    const brassTrimTop = new THREE2.Mesh(new THREE2.BoxGeometry(3.56, 0.14, 0.84), this.brassMat);
    brassTrimTop.position.y = 0.64;
    housing.add(brassTrimTop);
    const brassTrimBot = brassTrimTop.clone();
    brassTrimBot.position.y = -0.64;
    housing.add(brassTrimBot);
    const pointerL = new THREE2.Mesh(new THREE2.ConeGeometry(0.09, 0.22, 8), this.turqCoreMat);
    pointerL.rotation.z = -Math.PI / 2;
    pointerL.position.set(-1.62, 0, 0.44);
    housing.add(pointerL);
    const pointerR = new THREE2.Mesh(new THREE2.ConeGeometry(0.09, 0.22, 8), this.turqCoreMat);
    pointerR.rotation.z = Math.PI / 2;
    pointerR.position.set(1.62, 0, 0.44);
    housing.add(pointerR);
    const drumTex = this.createDigitDrumTexture();
    const drumMat = new THREE2.MeshStandardMaterial({
      map: drumTex,
      roughness: 0.35,
      metalness: 0.15
    });
    const sideCapMat = this.brassMat;
    const wheelGeo = new THREE2.CylinderGeometry(0.5, 0.5, 0.76, 30, 1, false);
    wheelGeo.rotateZ(Math.PI / 2);
    const xs = [-0.96, 0, 0.96];
    for (let i = 0; i < 3; i++) {
      const wheel = new THREE2.Mesh(wheelGeo, [drumMat, sideCapMat, sideCapMat]);
      wheel.position.set(xs[i], 0, 0.12);
      housing.add(wheel);
      this.digitWheels.push(wheel);
      if (i < 2) {
        const div = new THREE2.Mesh(new THREE2.BoxGeometry(0.1, 1.16, 0.82), this.brassMat);
        div.position.set(xs[i] + 0.48, 0, 0.06);
        housing.add(div);
      }
    }
    this.scene.add(housing);
    this.setDigitTarget(0, true);
  }
  createOneBlockMesh() {
    const g = new THREE2.Group();
    const frame = new THREE2.Mesh(new THREE2.BoxGeometry(0.25, 0.25, 0.25), this.brassMat);
    frame.position.y = 0.125;
    frame.castShadow = true;
    frame.receiveShadow = true;
    g.add(frame);
    const core = new THREE2.Mesh(new THREE2.BoxGeometry(0.2, 0.27, 0.2), this.turqCoreMat);
    core.position.y = 0.135;
    g.add(core);
    const coreX = new THREE2.Mesh(new THREE2.BoxGeometry(0.27, 0.2, 0.2), this.turqCoreMat);
    coreX.position.y = 0.125;
    g.add(coreX);
    const coreZ = new THREE2.Mesh(new THREE2.BoxGeometry(0.2, 0.2, 0.27), this.turqCoreMat);
    coreZ.position.y = 0.125;
    g.add(coreZ);
    return g;
  }
  createTenRodMesh() {
    const g = new THREE2.Group();
    const rod = new THREE2.Mesh(
      new THREE2.BoxGeometry(0.17, 0.17, 1.54),
      [this.tenRodMat, this.tenRodMat, this.tenRodMat, this.tenRodMat, this.brassMat, this.brassMat]
    );
    rod.position.y = 0.085;
    rod.castShadow = true;
    rod.receiveShadow = true;
    g.add(rod);
    const capGeo = new THREE2.BoxGeometry(0.19, 0.19, 0.08);
    const capF = new THREE2.Mesh(capGeo, this.brassMat);
    capF.position.set(0, 0.095, 0.78);
    g.add(capF);
    const capB = capF.clone();
    capB.position.z = -0.78;
    g.add(capB);
    return g;
  }
  createHundredFlatMesh() {
    const g = new THREE2.Group();
    const plate = new THREE2.Mesh(
      new THREE2.BoxGeometry(1.42, 0.13, 1.42),
      [this.brassMat, this.brassMat, this.hundredTopMat, this.brassMat, this.brassMat, this.brassMat]
    );
    plate.position.y = 0.065;
    plate.castShadow = true;
    plate.receiveShadow = true;
    g.add(plate);
    return g;
  }
  buildBlockPools() {
    for (let i = 0; i < 12; i++) {
      const m = this.createHundredFlatMesh();
      m.visible = false;
      this.blockGroups.hundred.add(m);
      this.blockPools.hundred.push(m);
    }
    for (let i = 0; i < 24; i++) {
      const m = this.createTenRodMesh();
      m.visible = false;
      this.blockGroups.ten.add(m);
      this.blockPools.ten.push(m);
    }
    for (let i = 0; i < 30; i++) {
      const m = this.createOneBlockMesh();
      m.visible = false;
      this.blockGroups.one.add(m);
      this.blockPools.one.push(m);
    }
  }
  buildVfxPools() {
    const flyGeo = new THREE2.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE2.Mesh(flyGeo, this.turqCoreMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.flyingBlocks.push({
        mesh,
        active: false,
        t: 0,
        duration: 0.45,
        start: new THREE2.Vector3(),
        end: new THREE2.Vector3(),
        arcHeight: 1
      });
    }
    const steamGeo = new THREE2.SphereGeometry(0.22, 10, 8);
    const steamMat = new THREE2.MeshStandardMaterial({
      color: "#f5efe6",
      transparent: true,
      opacity: 0.65,
      roughness: 0.95,
      depthWrite: false
    });
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE2.Mesh(steamGeo, steamMat.clone());
      mesh.visible = false;
      this.scene.add(mesh);
      this.steamPuffs.push({
        mesh,
        active: false,
        vel: new THREE2.Vector3(),
        life: 0,
        maxLife: 1,
        baseScale: 1
      });
    }
    this.pulseRing = new THREE2.Mesh(
      new THREE2.RingGeometry(0.35, 0.55, 32),
      new THREE2.MeshBasicMaterial({
        color: "#20ffe0",
        side: THREE2.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.position.set(0, TABLE_Y + 0.06, TABLE_Z);
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);
  }
  async loadGlbModels() {
    const loader = new GLTFLoader();
    const [doorGltf, keeperGltf, tongsGltf, springGltf, cogGltf] = await Promise.all([
      loader.loadAsync("assets/models/vault_door.glb"),
      loader.loadAsync("assets/models/vault_keeper.glb"),
      loader.loadAsync("assets/models/brass_tongs.glb"),
      loader.loadAsync("assets/models/spring_assistant.glb"),
      loader.loadAsync("assets/models/brass_cog.glb")
    ]);
    const enableShadows = (obj) => {
      obj.traverse((child) => {
        if (child instanceof THREE2.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    };
    this.vaultDoorRoot = doorGltf.scene;
    enableShadows(this.vaultDoorRoot);
    this.vaultDoorRoot.position.set(0, 0.04, -3.55);
    this.doorHinge = this.vaultDoorRoot.getObjectByName("DoorHinge") ?? null;
    this.lockWheel = this.vaultDoorRoot.getObjectByName("LockWheel") ?? null;
    this.scene.add(this.vaultDoorRoot);
    this.keeperRoot = keeperGltf.scene;
    enableShadows(this.keeperRoot);
    this.keeperRoot.scale.setScalar(1.22);
    this.keeperRoot.position.set(-2.55, 0, -1.65);
    this.keeperRoot.rotation.y = 0.28;
    this.keeperHead = this.keeperRoot.getObjectByName("HeadPivot") ?? null;
    this.keeperArmL = this.keeperRoot.getObjectByName("ArmLeftPivot") ?? null;
    this.keeperArmR = this.keeperRoot.getObjectByName("ArmRightPivot") ?? null;
    this.keeperChestGear = this.keeperRoot.getObjectByName("ChestGear") ?? null;
    this.scene.add(this.keeperRoot);
    this.tongsRoot = tongsGltf.scene;
    enableShadows(this.tongsRoot);
    this.tongsRoot.scale.setScalar(0.88);
    this.tongsRoot.position.copy(this.tongsTargetPos);
    this.tongsArmL = this.tongsRoot.getObjectByName("ArmLeftPivot") ?? null;
    this.tongsArmR = this.tongsRoot.getObjectByName("ArmRightPivot") ?? null;
    this.scene.add(this.tongsRoot);
    this.springRoot = springGltf.scene;
    enableShadows(this.springRoot);
    this.springRoot.scale.set(1.15, 0.15, 1.15);
    this.springRoot.position.set(3.45, TABLE_Y - 0.12, TABLE_Z + 0.15);
    this.springRoot.visible = false;
    this.scene.add(this.springRoot);
    const cogBase = cogGltf.scene;
    enableShadows(cogBase);
    const wallCogSpecs = [
      { x: -3.25, y: 4.15, z: -3.55, s: 1.35 },
      { x: -4.15, y: 3.15, z: -3.55, s: 0.95 },
      { x: 3.25, y: 4.15, z: -3.55, s: 1.35 },
      { x: 4.15, y: 3.15, z: -3.55, s: 0.95 }
    ];
    for (const sp of wallCogSpecs) {
      const c = cogBase.clone(true);
      c.rotation.x = Math.PI / 2;
      c.scale.setScalar(sp.s);
      c.position.set(sp.x, sp.y, sp.z);
      this.scene.add(c);
      this.decorCogs.push(c);
    }
    for (let i = 0; i < 36; i++) {
      const c = cogBase.clone(true);
      c.scale.setScalar(0.32 + i % 3 * 0.1);
      c.visible = false;
      this.scene.add(c);
      this.cogParticles.push({
        obj: c,
        active: false,
        vel: new THREE2.Vector3(),
        rotVel: new THREE2.Vector3(),
        life: 0,
        maxLife: 1.8
      });
    }
  }
  // --- Public gameplay visual sync methods ---
  syncBlocks(counts) {
    this.currentCounts = { ...counts };
    const hMax = Math.min(counts.hundreds, this.blockPools.hundred.length);
    for (let i = 0; i < this.blockPools.hundred.length; i++) {
      const m = this.blockPools.hundred[i];
      if (i < hMax) {
        m.visible = true;
        const stackIdx = i;
        const jitterX = stackIdx % 2 === 0 ? -0.02 : 0.02;
        const jitterZ = stackIdx % 3 === 0 ? -0.02 : 0.02;
        m.position.set(
          TRAY_X.hundred + jitterX,
          TABLE_Y + 0.035 + stackIdx * 0.145,
          TABLE_Z - 0.05 + jitterZ
        );
      } else {
        m.visible = false;
      }
    }
    const tMax = Math.min(counts.tens, this.blockPools.ten.length);
    for (let i = 0; i < this.blockPools.ten.length; i++) {
      const m = this.blockPools.ten[i];
      if (i < tMax) {
        m.visible = true;
        const col = i % 5;
        const layer = Math.floor(i / 5);
        const xOff = (col - 2) * 0.31;
        const yOff = TABLE_Y + 0.035 + layer * 0.19;
        const zOff = TABLE_Z - 0.05 + (layer % 2 === 1 ? 0.04 : 0);
        m.position.set(TRAY_X.ten + xOff, yOff, zOff);
      } else {
        m.visible = false;
      }
    }
    const oMax = Math.min(counts.ones, this.blockPools.one.length);
    for (let i = 0; i < this.blockPools.one.length; i++) {
      const m = this.blockPools.one[i];
      if (i < oMax) {
        m.visible = true;
        const col = i % 5;
        const row = Math.floor(i / 5) % 5;
        const layer = Math.floor(i / 25);
        const xOff = (col - 2) * 0.33;
        const zOff = (row - 2) * 0.38;
        const yOff = TABLE_Y + 0.035 + layer * 0.27;
        m.position.set(TRAY_X.one + xOff, yOff, TABLE_Z - 0.05 + zOff);
      } else {
        m.visible = false;
      }
    }
    const total = counts.hundreds * 100 + counts.tens * 10 + counts.ones;
    this.setDigitTarget(total, false);
  }
  setDigitTarget(value, instant = false) {
    const clamped = Math.max(0, Math.min(999, Math.floor(value)));
    const h = Math.floor(clamped / 100);
    const t = Math.floor(clamped % 100 / 10);
    const o = clamped % 10;
    const digits = [h, t, o];
    const step = Math.PI * 2 / 10;
    for (let i = 0; i < 3; i++) {
      const target = (digits[i] + 0.5) * step;
      this.wheelAngleTarget[i] = target;
      if (instant) {
        this.wheelAngleCurrent[i] = target;
        if (this.digitWheels[i]) {
          this.digitWheels[i].rotation.x = target;
        }
      }
    }
  }
  triggerBlockAction(tray) {
    this.tongsTargetPos.set(TRAY_X[tray], TABLE_Y + 0.78, TABLE_Z);
    this.tongsClampTimer = 0.22;
    this.keeperActionTimer = 0.35;
  }
  triggerBundleEffect(from) {
    const to = from === "one" ? "ten" : "hundred";
    const startX = TRAY_X[from];
    const endX = TRAY_X[to];
    let launched = 0;
    for (const fb of this.flyingBlocks) {
      if (launched >= 10) break;
      fb.active = true;
      fb.t = -launched * 0.025;
      fb.duration = 0.38;
      fb.start.set(startX + (launched % 5 - 2) * 0.26, TABLE_Y + 0.18, TABLE_Z + (launched >= 5 ? 0.3 : -0.3));
      fb.end.set(endX, TABLE_Y + 0.25, TABLE_Z);
      fb.arcHeight = 0.95 + launched % 3 * 0.18;
      fb.mesh.scale.setScalar(from === "one" ? 0.9 : 1.3);
      fb.mesh.visible = true;
      launched++;
    }
    this.triggerPulseRing(endX, TABLE_Z);
    this.triggerBlockAction(to);
    this.turquoiseWashIntensity = Math.max(this.turquoiseWashIntensity, 10);
  }
  triggerBreakEffect(from) {
    const to = from === "hundred" ? "ten" : "one";
    const startX = TRAY_X[from];
    const endX = TRAY_X[to];
    let launched = 0;
    for (const fb of this.flyingBlocks) {
      if (launched >= 10) break;
      fb.active = true;
      fb.t = -launched * 0.02;
      fb.duration = 0.36;
      fb.start.set(startX, TABLE_Y + 0.25, TABLE_Z);
      fb.end.set(endX + (launched % 5 - 2) * 0.28, TABLE_Y + 0.18, TABLE_Z + (launched >= 5 ? 0.3 : -0.3));
      fb.arcHeight = 0.85 + launched % 3 * 0.15;
      fb.mesh.scale.setScalar(to === "one" ? 0.85 : 1.25);
      fb.mesh.visible = true;
      launched++;
    }
    this.triggerPulseRing(endX, TABLE_Z);
    this.triggerBlockAction(to);
  }
  triggerVaultUnlock() {
    this.doorOpenTarget = 1;
    this.wheelSpinBoost = 12;
    this.turquoiseWashIntensity = 30;
    this.keeperActionTimer = 1.2;
    this.spawnSteamBurst(14);
    this.spawnCogFireworks();
    this.triggerPulseRing(0, TABLE_Z);
  }
  resetVaultDoor() {
    this.doorOpenTarget = 0;
  }
  triggerMistakeEffects() {
    this.spawnSteamBurst(24);
    this.springAnimTime = 0;
    if (this.springRoot) {
      this.springRoot.visible = true;
    }
  }
  triggerPulseRing(x, z) {
    this.pulseRing.position.set(x, TABLE_Y + 0.06, z);
    this.pulseRing.scale.setScalar(0.5);
    this.pulseRing.visible = true;
    this.pulseRingTimer = 0.55;
  }
  spawnSteamBurst(count) {
    let spawned = 0;
    for (const p of this.steamPuffs) {
      if (spawned >= count) break;
      if (p.active) continue;
      const side = spawned % 2 === 0 ? -1 : 1;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.85 + spawned % 5 * 0.14;
      p.baseScale = 0.65 + spawned % 4 * 0.22;
      p.mesh.position.set(side * 2.45, 2.32, -3.05);
      p.vel.set(
        side * (0.4 + spawned * 37 % 10 * 0.08),
        0.55 + spawned * 19 % 10 * 0.09,
        1.65 + spawned * 23 % 10 * 0.14
      );
      p.mesh.scale.setScalar(0.35);
      p.mesh.visible = true;
      spawned++;
    }
  }
  spawnCogFireworks() {
    for (let i = 0; i < this.cogParticles.length; i++) {
      const cp = this.cogParticles[i];
      cp.active = true;
      cp.life = 0;
      cp.maxLife = 1.6 + i % 5 * 0.22;
      cp.obj.position.set(
        (i % 7 - 3) * 0.35,
        2.1 + i % 4 * 0.25,
        -2.85
      );
      const ang = i / this.cogParticles.length * Math.PI * 2;
      const spd = 2.2 + i % 5 * 0.65;
      cp.vel.set(
        Math.cos(ang) * spd,
        3.8 + i % 6 * 0.75,
        1.8 + Math.sin(ang) * 1.4
      );
      cp.rotVel.set(4 + i % 4 * 2, 5 + i % 3 * 2, 6 + i % 5 * 2);
      cp.obj.visible = true;
    }
  }
  // --- Pointer Interaction ---
  raycastTray(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = (clientX - rect.left) / rect.width * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.trayHitPlanes.map((t) => t.mesh), false);
    const planeHit = this.raycaster.ray.intersectPlane(this.tablePlane, this.rayIntersectPt) ? this.rayIntersectPt.clone() : null;
    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const found = this.trayHitPlanes.find((t) => t.mesh === hitObj);
      return { tray: found ? found.tray : null, point: hits[0].point };
    }
    return { tray: null, point: planeHit };
  }
  handlePointerMove(e) {
    if (!this.inputEnabled) return;
    const { tray, point } = this.raycastTray(e.clientX, e.clientY);
    this.hoveredTray = tray;
    if (point) {
      const cx = THREE2.MathUtils.clamp(point.x, -3.1, 3.1);
      const cz = THREE2.MathUtils.clamp(point.z, TABLE_Z - 1.3, TABLE_Z + 1.3);
      this.tongsTargetPos.set(cx, TABLE_Y + (this.dragActive ? 0.95 : 0.78), cz);
    }
    if (this.dragFromTray) {
      const dx = e.clientX - this.dragStartClient.x;
      const dy = e.clientY - this.dragStartClient.y;
      if (Math.hypot(dx, dy) > 16) {
        this.dragActive = true;
      }
    }
    if (this.dragActive && this.dragFromTray && point) {
      const start = new THREE2.Vector3(TRAY_X[this.dragFromTray], TABLE_Y + 0.35, TABLE_Z);
      const end = new THREE2.Vector3(
        THREE2.MathUtils.clamp(point.x, -3.5, 3.5),
        TABLE_Y + 0.35,
        THREE2.MathUtils.clamp(point.z, TABLE_Z - 1.5, TABLE_Z + 1.8)
      );
      const dir = end.clone().sub(start);
      const len = dir.length();
      if (len > 0.1) {
        this.dragBeam.visible = true;
        this.dragBeam.position.copy(start).addScaledVector(dir, 0.5);
        this.dragBeam.scale.set(1, len, 1);
        this.dragBeam.quaternion.setFromUnitVectors(new THREE2.Vector3(0, 1, 0), dir.normalize());
      }
    } else {
      this.dragBeam.visible = false;
    }
  }
  handlePointerDown(e) {
    if (!this.inputEnabled) return;
    if (e.button !== 0) return;
    const { tray } = this.raycastTray(e.clientX, e.clientY);
    if (tray) {
      this.dragFromTray = tray;
      this.dragActive = false;
      this.dragStartClient = { x: e.clientX, y: e.clientY };
      this.selectedTray = tray;
      this.tongsClampTimer = 0.25;
    }
  }
  handlePointerUp(e) {
    if (!this.inputEnabled || !this.dragFromTray) return;
    const from = this.dragFromTray;
    const wasDrag = this.dragActive;
    this.dragFromTray = null;
    this.dragActive = false;
    this.dragBeam.visible = false;
    const { tray, point } = this.raycastTray(e.clientX, e.clientY);
    if (!wasDrag) {
      this.callbacks.onTrayClick(from);
      return;
    }
    if (tray && tray !== from) {
      this.callbacks.onDragTransfer(from, tray);
    } else if (!tray && point && (Math.abs(point.x) > 3.2 || point.z > TABLE_Z + 1.45)) {
      this.callbacks.onDragTransfer(from, "off");
    }
  }
  // --- Frame Update & Rendering ---
  update(dt) {
    if (this.disposed) return;
    this.elapsed += dt;
    for (let i = 0; i < this.decorCogs.length; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.decorCogs[i].rotation.y += dir * dt * 0.45;
    }
    for (let i = 0; i < 3; i++) {
      const w = this.digitWheels[i];
      if (!w) continue;
      const diff = this.wheelAngleTarget[i] - this.wheelAngleCurrent[i];
      this.wheelAngleCurrent[i] += diff * Math.min(1, dt * 11.5);
      w.rotation.x = this.wheelAngleCurrent[i];
    }
    this.doorOpenCurrent += (this.doorOpenTarget - this.doorOpenCurrent) * Math.min(1, dt * 3.2);
    if (this.doorHinge) {
      this.doorHinge.rotation.y = this.doorOpenCurrent * 1.45;
    }
    if (this.lockWheel) {
      this.wheelSpinBoost = Math.max(0, this.wheelSpinBoost - dt * 6.5);
      this.lockWheel.rotation.z += (0.15 + this.wheelSpinBoost) * dt;
    }
    this.turquoiseWashIntensity = Math.max(0, this.turquoiseWashIntensity - dt * 10.5);
    this.turquoiseWashLight.intensity = this.turquoiseWashIntensity;
    for (let i = 0; i < this.sconceLights.length; i++) {
      this.sconceLights[i].intensity = 11.5 + Math.sin(this.elapsed * 5.2 + i * 2.1) * 0.9;
    }
    if (this.keeperRoot) {
      this.keeperRoot.position.y = Math.sin(this.elapsed * 2.2) * 0.035;
      if (this.keeperChestGear) {
        this.keeperChestGear.rotation.z += dt * (1.2 + (this.keeperActionTimer > 0 ? 4 : 0));
      }
      if (this.keeperHead) {
        const lookYaw = THREE2.MathUtils.clamp((this.tongsTargetPos.x + 2.55) * 0.14 - 0.35, -0.55, 0.55);
        this.keeperHead.rotation.y += (lookYaw - this.keeperHead.rotation.y) * Math.min(1, dt * 6);
      }
      if (this.keeperActionTimer > 0) {
        this.keeperActionTimer = Math.max(0, this.keeperActionTimer - dt);
        const wave = Math.sin(this.keeperActionTimer * 18) * 0.25;
        if (this.keeperArmL) this.keeperArmL.rotation.x = -0.35 + wave;
        if (this.keeperArmR) this.keeperArmR.rotation.x = -0.35 - wave;
      } else {
        if (this.keeperArmL) this.keeperArmL.rotation.x *= 0.9;
        if (this.keeperArmR) this.keeperArmR.rotation.x *= 0.9;
      }
    }
    if (this.tongsRoot) {
      this.tongsRoot.position.lerp(this.tongsTargetPos, Math.min(1, dt * 14));
      this.tongsRoot.position.y += Math.sin(this.elapsed * 3.4) * 0.012;
      this.tongsClampTimer = Math.max(0, this.tongsClampTimer - dt);
      const clamp = this.tongsClampTimer > 0 || this.dragActive ? 0.22 : 0;
      if (this.tongsArmL) this.tongsArmL.rotation.z = -clamp;
      if (this.tongsArmR) this.tongsArmR.rotation.z = clamp;
    }
    for (const key of ["hundred", "ten", "one"]) {
      const ring = this.trayHighlightRings[key];
      const mat = ring.material;
      const isActive = this.hoveredTray === key || this.selectedTray === key;
      const targetOp = isActive ? 0.18 : 0;
      mat.opacity += (targetOp - mat.opacity) * Math.min(1, dt * 10);
    }
    if (this.springAnimTime >= 0 && this.springRoot) {
      this.springAnimTime += dt;
      const t = this.springAnimTime;
      if (t < 2.8) {
        const pop = Math.min(1, t * 4.5);
        const bounce = 1 + Math.sin(t * 18) * Math.exp(-t * 2.5) * 0.28;
        this.springRoot.scale.set(1.15, Math.max(0.15, pop * bounce * 1.15), 1.15);
        this.springRoot.rotation.y = Math.sin(t * 7.5) * 0.65;
      } else if (t < 3.15) {
        const retract = Math.max(0.12, 1 - (t - 2.8) / 0.35);
        this.springRoot.scale.set(1.15, retract * 1.15, 1.15);
        this.springRoot.rotation.y *= 0.85;
      } else {
        this.springAnimTime = -1;
        this.springRoot.visible = false;
      }
    }
    for (const fb of this.flyingBlocks) {
      if (!fb.active) continue;
      fb.t += dt;
      if (fb.t < 0) continue;
      const u = Math.min(1, fb.t / fb.duration);
      fb.mesh.position.lerpVectors(fb.start, fb.end, u);
      fb.mesh.position.y += Math.sin(u * Math.PI) * fb.arcHeight;
      fb.mesh.rotation.y += dt * 8;
      if (u >= 1) {
        fb.active = false;
        fb.mesh.visible = false;
      }
    }
    for (const cp of this.cogParticles) {
      if (!cp.active) continue;
      cp.life += dt;
      cp.vel.y -= 7.8 * dt;
      cp.obj.position.addScaledVector(cp.vel, dt);
      cp.obj.rotation.x += cp.rotVel.x * dt;
      cp.obj.rotation.y += cp.rotVel.y * dt;
      cp.obj.rotation.z += cp.rotVel.z * dt;
      if (cp.life >= cp.maxLife || cp.obj.position.y < 0.05) {
        cp.active = false;
        cp.obj.visible = false;
      }
    }
    for (const p of this.steamPuffs) {
      if (!p.active) continue;
      p.life += dt;
      const u = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.96);
      const sc = p.baseScale * (0.45 + u * 1.9);
      p.mesh.scale.setScalar(sc);
      const mat = p.mesh.material;
      mat.opacity = Math.max(0, (1 - u) * 0.62);
      if (u >= 1) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
    if (this.pulseRingTimer > 0) {
      this.pulseRingTimer = Math.max(0, this.pulseRingTimer - dt);
      const u = 1 - this.pulseRingTimer / 0.55;
      this.pulseRing.scale.setScalar(0.6 + u * 2.6);
      this.pulseRing.material.opacity = (1 - u) * 0.75;
      if (this.pulseRingTimer <= 0) {
        this.pulseRing.visible = false;
      }
    }
  }
  render() {
    if (this.disposed) return;
    this.composer.render();
  }
  updateCameraFraming(width, height) {
    const aspect = Math.max(0.5, width / Math.max(1, height));
    this.camera.aspect = aspect;
    const pull = aspect < 1.35 ? 1.35 / aspect : 1;
    const dist = Math.min(1.55, pull);
    this.camera.position.set(0, 6.9 * dist, 11.6 * dist);
    this.camera.lookAt(0, 1.75, -0.55);
    this.camera.updateProjectionMatrix();
  }
  handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.updateCameraFraming(w, h);
  }
  dispose() {
    this.disposed = true;
    window.removeEventListener("resize", this.onResizeBound);
    this.canvas.removeEventListener("pointermove", this.onPointerMoveBound);
    this.canvas.removeEventListener("pointerdown", this.onPointerDownBound);
    window.removeEventListener("pointerup", this.onPointerUpBound);
    this.canvas.removeEventListener("webglcontextlost", this.onContextLostBound);
    this.renderer.dispose();
  }
};

// ../opt/pillowfort/web-kit/platform.ts
var HOST_STORAGE_TIMEOUT_MS = 2e3;
var timedOutStorages = /* @__PURE__ */ new WeakSet();
function getPillowfort() {
  return globalThis.pillowfort;
}
function callHostStorage(storage, fn) {
  if (timedOutStorages.has(storage)) {
    return Promise.reject(new Error("Host storage timed out"));
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      timedOutStorages.add(storage);
      console.warn(
        "[web-kit] host storage timed out; falling back to localStorage for this session."
      );
      reject(new Error("Host storage timed out"));
    }, HOST_STORAGE_TIMEOUT_MS);
    Promise.resolve().then(fn).then(
      (value) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve(value);
        }
      },
      (err) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(err);
        }
      }
    );
  });
}
function readLocalStorage(key, defaultValue) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw === null || raw === void 0) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}
function writeLocalStorage(key, value) {
  try {
    if (value === void 0) {
      globalThis.localStorage?.removeItem(key);
      return;
    }
    const serialized = JSON.stringify(value);
    if (serialized !== void 0) {
      globalThis.localStorage?.setItem(key, serialized);
    }
  } catch {
  }
}
async function loadState(key, defaultValue) {
  const storage = getPillowfort()?.storage;
  if (storage?.get) {
    try {
      const value = await callHostStorage(
        storage,
        () => storage.get(key, defaultValue)
      );
      return value === null || value === void 0 ? defaultValue : value;
    } catch {
    }
  }
  return readLocalStorage(key, defaultValue);
}
async function saveState(key, value) {
  const storage = getPillowfort()?.storage;
  if (storage?.set) {
    try {
      return await callHostStorage(storage, () => storage.set(key, value));
    } catch {
    }
  }
  writeLocalStorage(key, value);
  return value;
}

// ../opt/pillowfort/web-kit/audio.ts
function clamp01(v) {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
}
async function readSavedMute(key) {
  const val = await loadState(key, null);
  return typeof val === "boolean" ? val : null;
}
function writeSavedMute(key, muted) {
  void saveState(key, muted);
}
function createAudio(options = {}) {
  let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
  let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
  let muted = Boolean(options.muted ?? false);
  const muteStorageKey = options.muteStorageKey;
  const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
  const now = options.now ?? (() => performance.now());
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let disposed = false;
  let muteExplicitlySet = false;
  const rawBytes = /* @__PURE__ */ new Map();
  const decoded = /* @__PURE__ */ new Map();
  const pendingLoads = /* @__PURE__ */ new Map();
  const registeredKeys = /* @__PURE__ */ new Set();
  const pendingDecodes = /* @__PURE__ */ new Map();
  const lastSfxAt = /* @__PURE__ */ new Map();
  let currentBgm = null;
  let pendingBgm = null;
  let loadingBgmKey = null;
  let bgmGeneration = 0;
  if (muteStorageKey) {
    void readSavedMute(muteStorageKey).then((saved) => {
      if (!disposed && !muteExplicitlySet && saved !== null) {
        muted = saved;
        syncGains();
      }
    });
  }
  function syncGains() {
    if (masterGain) masterGain.gain.value = muted ? 0 : 1;
    if (bgmGain) bgmGain.gain.value = bgmVolume;
    if (sfxGain) sfxGain.gain.value = sfxVolume;
  }
  function ensureContext() {
    if (disposed) return null;
    if (ctx) return ctx;
    const ctor = options.createContext ?? (() => {
      const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AudioCtx) throw new Error("AudioContext unavailable");
      return new AudioCtx();
    });
    try {
      ctx = ctor();
      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      syncGains();
      return ctx;
    } catch {
      ctx = null;
      return null;
    }
  }
  async function fetchBytes(url) {
    try {
      const res = await fetch(String(url));
      if (!res.ok) return null;
      return await res.arrayBuffer();
    } catch {
      return null;
    }
  }
  async function resolveBuffer(keyOrUrl) {
    if (disposed) return null;
    const cached = decoded.get(keyOrUrl);
    if (cached) return cached;
    const inflight = pendingDecodes.get(keyOrUrl);
    if (inflight) return inflight;
    const task = (async () => {
      try {
        const pendingLoad = pendingLoads.get(keyOrUrl);
        if (pendingLoad) {
          await pendingLoad;
          if (disposed) return null;
          const afterLoad = decoded.get(keyOrUrl);
          if (afterLoad) return afterLoad;
        }
        const audioCtx = ensureContext();
        if (!audioCtx) return null;
        let bytes = rawBytes.get(keyOrUrl);
        if (!bytes) {
          if (registeredKeys.has(keyOrUrl)) return null;
          const fetched = await fetchBytes(keyOrUrl);
          if (!fetched || disposed) return null;
          bytes = fetched;
        }
        const buf = await audioCtx.decodeAudioData(bytes.slice(0));
        if (disposed) return null;
        rawBytes.delete(keyOrUrl);
        decoded.set(keyOrUrl, buf);
        return buf;
      } catch {
        rawBytes.delete(keyOrUrl);
        return null;
      } finally {
        pendingDecodes.delete(keyOrUrl);
      }
    })();
    pendingDecodes.set(keyOrUrl, task);
    return task;
  }
  function stopBgm(fadeMs = 0) {
    bgmGeneration++;
    pendingBgm = null;
    loadingBgmKey = null;
    if (!currentBgm) return;
    const active = currentBgm;
    currentBgm = null;
    try {
      if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
        const t = ctx.currentTime;
        active.gain.gain.cancelScheduledValues?.(t);
        active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
        active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
        active.source.stop(t + fadeMs / 1e3);
      } else {
        active.source.stop();
      }
    } catch {
    }
  }
  function startBgmNow(key, opts, gen) {
    loadingBgmKey = key;
    void resolveBuffer(key).then((buffer) => {
      if (gen === bgmGeneration && loadingBgmKey === key) {
        loadingBgmKey = null;
      }
      if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
        return;
      }
      if (ctx.state === "suspended") {
        pendingBgm = { key, opts };
        return;
      }
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      const targetVol = clamp01(opts.volume ?? 1);
      source.buffer = buffer;
      source.loop = opts.loop ?? true;
      source.connect(gain);
      gain.connect(bgmGain);
      const fadeMs = Math.max(0, opts.fadeMs ?? 0);
      if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
        const t = ctx.currentTime;
        gain.gain.setValueAtTime?.(0, t);
        gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
      } else {
        gain.gain.value = targetVol;
      }
      source.onended = () => {
        if (currentBgm?.source === source) {
          currentBgm = null;
        }
      };
      source.start();
      currentBgm = { key, source, gain };
    });
  }
  function playBgm(keyOrUrl, opts = {}) {
    if (disposed) return;
    if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
    stopBgm(opts.fadeMs ?? 0);
    const gen = ++bgmGeneration;
    const audioCtx = ensureContext();
    if (!audioCtx || audioCtx.state === "suspended") {
      pendingBgm = { key: keyOrUrl, opts };
      return;
    }
    startBgmNow(keyOrUrl, opts, gen);
  }
  async function unlock() {
    if (disposed) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        return;
      }
    }
    if (audioCtx.state === "running") {
      abort.abort();
      if (pendingBgm && !disposed) {
        const { key, opts } = pendingBgm;
        pendingBgm = null;
        startBgmNow(key, opts, bgmGeneration);
      }
    }
  }
  const abort = new AbortController();
  const win = globalThis.window;
  if (win?.addEventListener) {
    const onGesture = () => {
      void unlock();
    };
    win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
    win.addEventListener("keydown", onGesture, { signal: abort.signal });
  }
  return {
    get context() {
      return ctx;
    },
    get bgmGain() {
      return bgmGain;
    },
    get sfxGain() {
      return sfxGain;
    },
    unlock,
    async load(tracks) {
      if (disposed) return { loaded: [], failed: Object.keys(tracks) };
      const loaded = [];
      const failed = [];
      await Promise.all(
        Object.entries(tracks).map(([key, url]) => {
          registeredKeys.add(key);
          const task = (async () => {
            const bytes = await fetchBytes(url);
            if (!bytes || disposed) {
              failed.push(key);
              return;
            }
            if (ctx) {
              try {
                const buf = await ctx.decodeAudioData(bytes.slice(0));
                if (disposed) {
                  failed.push(key);
                  return;
                }
                decoded.set(key, buf);
                loaded.push(key);
                return;
              } catch {
                failed.push(key);
                return;
              }
            }
            rawBytes.set(key, bytes);
            loaded.push(key);
          })();
          const tracked = task.finally(() => {
            if (pendingLoads.get(key) === tracked) {
              pendingLoads.delete(key);
            }
          });
          pendingLoads.set(key, tracked);
          return tracked;
        })
      );
      return { loaded, failed };
    },
    playBgm,
    stopBgm,
    playSfx(keyOrUrl, opts = {}) {
      if (disposed || muted) return;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
      const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
      const t = now();
      const prev = lastSfxAt.get(keyOrUrl);
      if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
      lastSfxAt.set(keyOrUrl, t);
      void resolveBuffer(keyOrUrl).then((buffer) => {
        if (disposed || muted || !buffer || !ctx || !sfxGain) return;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        const baseRate = opts.rate ?? 1;
        const jitter = opts.jitter ?? 0;
        if (source.playbackRate) {
          source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
        }
        gain.gain.value = clamp01(opts.volume ?? 1);
        source.connect(gain);
        gain.connect(sfxGain);
        source.start();
      });
    },
    setMuted(next) {
      muteExplicitlySet = true;
      muted = Boolean(next);
      syncGains();
      if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
    },
    toggleMute() {
      muteExplicitlySet = true;
      muted = !muted;
      syncGains();
      if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      return muted;
    },
    isMuted: () => muted,
    setBgmVolume(volume) {
      bgmVolume = clamp01(volume);
      syncGains();
    },
    setSfxVolume(volume) {
      sfxVolume = clamp01(volume);
      syncGains();
    },
    dispose() {
      disposed = true;
      stopBgm();
      abort.abort();
      const toClose = ctx;
      ctx = null;
      masterGain = null;
      bgmGain = null;
      sfxGain = null;
      void toClose?.close?.().catch(() => {
      });
    }
  };
}

// src/audio.ts
var VaultAudio = class {
  mgr;
  loaded = false;
  bgmStarted = false;
  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: "clockwork_vault_keeper_muted",
      defaultSfxMinGapMs: 40
    });
  }
  async preload() {
    if (this.loaded) return;
    await this.mgr.load({
      bgm: "assets/audio/bgm_clockwork.mp3",
      click: "assets/audio/sfx_click.wav",
      place: "assets/audio/sfx_place.wav",
      bundle: "assets/audio/sfx_bundle.wav",
      break: "assets/audio/sfx_break.wav",
      steam: "assets/audio/sfx_steam.wav",
      boing: "assets/audio/sfx_boing.wav",
      unlock: "assets/audio/sfx_unlock.wav",
      fireworks: "assets/audio/sfx_fireworks.wav"
    });
    this.loaded = true;
  }
  unlockAndStartBgm() {
    this.mgr.unlock();
    if (!this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }
  play(key, opts) {
    if (!this.loaded) return;
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04
    });
  }
  toggleMute() {
    return this.mgr.toggleMute();
  }
  isMuted() {
    return this.mgr.isMuted();
  }
  dispose() {
    this.mgr.dispose();
  }
};

// src/orders.ts
var CAMPAIGN_ORDERS = [
  {
    id: 1,
    type: "deposit",
    target: 24,
    customerName: "Lady Clara",
    customerTitle: "Clockmaker",
    prompt: "Deposit 24",
    subHint: "Place 2 Tens and 4 Ones on the table.",
    initialBlocks: { hundreds: 0, tens: 0, ones: 0 },
    requireCanonical: true
  },
  {
    id: 2,
    type: "deposit",
    target: 32,
    customerName: "Prof. Barnaby",
    customerTitle: "Airship Captain",
    prompt: "Pack Deposit: 32",
    subHint: "Bundle 10 Ones into 1 Ten to pack neatly!",
    initialBlocks: { hundreds: 0, tens: 2, ones: 12 },
    requireCanonical: true
  },
  {
    id: 3,
    type: "withdrawal",
    target: 26,
    customerName: "Miss Pippa",
    customerTitle: "Gearwright",
    prompt: "Withdraw 26",
    subHint: "Break 1 Ten into 10 Ones, then remove extras!",
    initialBlocks: { hundreds: 0, tens: 4, ones: 0 },
    requireCanonical: true
  },
  {
    id: 4,
    type: "deposit",
    target: 145,
    customerName: "Baron Finch",
    customerTitle: "Brass Merchant",
    prompt: "Deposit 145",
    subHint: "Place 1 Hundred, 4 Tens, and 5 Ones.",
    initialBlocks: { hundreds: 0, tens: 0, ones: 0 },
    requireCanonical: true
  },
  {
    id: 5,
    type: "deposit",
    target: 234,
    customerName: "Dr. Aurelia",
    customerTitle: "Steam Chemist",
    prompt: "Pack Deposit: 234",
    subHint: "Bundle 10 Tens into 1 Hundred!",
    initialBlocks: { hundreds: 1, tens: 13, ones: 4 },
    requireCanonical: true
  },
  {
    id: 6,
    type: "deposit",
    target: 213,
    customerName: "Capt. Sterling",
    customerTitle: "Train Conductor",
    prompt: "Pack Deposit: 213",
    subHint: "Bundle 10 Ones first, then bundle 10 Tens!",
    initialBlocks: { hundreds: 1, tens: 10, ones: 13 },
    requireCanonical: true
  },
  {
    id: 7,
    type: "withdrawal",
    target: 135,
    customerName: "Duchess Opal",
    customerTitle: "Jeweler",
    prompt: "Withdraw 135",
    subHint: "Break 1 Hundred and 1 Ten, then leave 135!",
    initialBlocks: { hundreds: 2, tens: 0, ones: 0 },
    requireCanonical: true
  },
  {
    id: 8,
    type: "deposit",
    target: 352,
    customerName: "Mayor Cogsworth",
    customerTitle: "Vault Director",
    prompt: "Pack Deposit: 352",
    subHint: "Regroup Ones and Tens into clean base-10!",
    initialBlocks: { hundreds: 2, tens: 14, ones: 12 },
    requireCanonical: true
  }
];
var ENDLESS_CUSTOMERS = [
  { name: "Lady Clara", title: "Clockmaker" },
  { name: "Prof. Barnaby", title: "Airship Captain" },
  { name: "Miss Pippa", title: "Gearwright" },
  { name: "Baron Finch", title: "Brass Merchant" },
  { name: "Dr. Aurelia", title: "Steam Chemist" },
  { name: "Duchess Opal", title: "Jeweler" }
];
function getOrderForRound(roundIndex) {
  if (roundIndex < CAMPAIGN_ORDERS.length) {
    const base = CAMPAIGN_ORDERS[roundIndex];
    return {
      ...base,
      initialBlocks: { ...base.initialBlocks }
    };
  }
  const seed = (roundIndex + 1) * 7919;
  const cust = ENDLESS_CUSTOMERS[roundIndex % ENDLESS_CUSTOMERS.length];
  const isWithdrawal = roundIndex % 3 === 0;
  const h = 1 + (seed >> 2) % 4;
  const t = 1 + (seed >> 5) % 8;
  const o = 1 + (seed >> 8) % 8;
  const target = h * 100 + t * 10 + o;
  if (isWithdrawal) {
    return {
      id: roundIndex + 1,
      type: "withdrawal",
      target,
      customerName: cust.name,
      customerTitle: cust.title,
      prompt: `Withdraw ${target}`,
      subHint: "Break apart larger blocks and leave the exact amount!",
      initialBlocks: { hundreds: h + 1, tens: 0, ones: 0 },
      requireCanonical: true
    };
  }
  return {
    id: roundIndex + 1,
    type: "deposit",
    target,
    customerName: cust.name,
    customerTitle: cust.title,
    prompt: `Pack Deposit: ${target}`,
    subHint: "Bundle every group of 10 into the next place value!",
    initialBlocks: {
      hundreds: Math.max(0, h - 1),
      tens: t + 9,
      ones: o + 10
    },
    requireCanonical: true
  };
}
function computeTotal(counts) {
  return counts.hundreds * 100 + counts.tens * 10 + counts.ones;
}
function isCanonicalBaseTen(counts) {
  return counts.ones < 10 && counts.tens < 10 && counts.hundreds < 10;
}
function evaluateOrder(order, counts) {
  const total = computeTotal(counts);
  const canonical = isCanonicalBaseTen(counts);
  if (total < order.target) {
    const diff = order.target - total;
    return {
      valid: false,
      total,
      isCanonical: canonical,
      reason: "wrong_total_low",
      hint: `Need ${diff} more! Table has ${total}, need ${order.target}.`
    };
  }
  if (total > order.target) {
    const diff = total - order.target;
    return {
      valid: false,
      total,
      isCanonical: canonical,
      reason: "wrong_total_high",
      hint: `Too high by ${diff}! Remove ${diff} to reach ${order.target}.`
    };
  }
  if (order.requireCanonical && counts.ones >= 10) {
    return {
      valid: false,
      total,
      isCanonical: false,
      reason: "not_canonical_ones",
      hint: `Total is ${total}, but bundle 10 Ones into 1 Ten first!`
    };
  }
  if (order.requireCanonical && counts.tens >= 10) {
    return {
      valid: false,
      total,
      isCanonical: false,
      reason: "not_canonical_tens",
      hint: `Total is ${total}, but bundle 10 Tens into 1 Hundred first!`
    };
  }
  return {
    valid: true,
    total,
    isCanonical: true,
    reason: "ok",
    hint: `Vault Unlocked! ${order.target} packed cleanly!`
  };
}

// src/main.ts
var MAX_HUNDREDS = 9;
var MAX_TENS = 22;
var MAX_ONES = 28;
var MISTAKE_LOCK_SECONDS = 3;
var CELEBRATE_SECONDS = 2.4;
var ClockworkVaultGame = class {
  scene;
  audio;
  timer = new THREE3.Timer();
  paused = false;
  rafId = 0;
  // Game state
  screen = "title";
  roundIndex = 0;
  endlessMode = false;
  score = 0;
  lives = 3;
  streak = 0;
  order = getOrderForRound(0);
  counts = { hundreds: 0, tens: 0, ones: 0 };
  lockedTimer = 0;
  celebrateTimer = 0;
  impatientCustomer = false;
  feedbackText = "";
  feedbackKind = "neutral";
  feedbackTimer = 0;
  // DOM refs
  titleOverlay = document.getElementById("title-overlay");
  gameoverOverlay = document.getElementById("gameover-overlay");
  gameoverSummary = document.getElementById("gameover-summary");
  uiRoot = document.getElementById("ui-root");
  btnStart = document.getElementById("btn-start");
  btnReplay = document.getElementById("btn-replay");
  btnEndless = document.getElementById("btn-endless");
  btnMute = document.getElementById("btn-mute");
  slipType = document.getElementById("slip-type");
  slipCustomer = document.getElementById("slip-customer");
  slipPrompt = document.getElementById("slip-prompt");
  slipHint = document.getElementById("slip-hint");
  statRound = document.getElementById("stat-round");
  statTotal = document.getElementById("stat-total");
  statScore = document.getElementById("stat-score");
  customerBadge = document.getElementById("customer-badge");
  customerWaitText = document.getElementById("customer-wait-text");
  feedbackBanner = document.getElementById("feedback-banner");
  count100El = document.getElementById("count-100");
  count10El = document.getElementById("count-10");
  count1El = document.getElementById("count-1");
  btnAdd100 = document.getElementById("btn-add-100");
  btnSub100 = document.getElementById("btn-sub-100");
  btnAdd10 = document.getElementById("btn-add-10");
  btnSub10 = document.getElementById("btn-sub-10");
  btnAdd1 = document.getElementById("btn-add-1");
  btnSub1 = document.getElementById("btn-sub-1");
  btnBundle10 = document.getElementById("btn-bundle-10");
  btnBundle1 = document.getElementById("btn-bundle-1");
  btnBreak100 = document.getElementById("btn-break-100");
  btnBreak10 = document.getElementById("btn-break-10");
  btnUnlock = document.getElementById("btn-unlock");
  constructor() {
    const canvas = document.getElementById("game-canvas");
    this.audio = new VaultAudio();
    this.scene = new VaultScene(canvas, {
      onTrayClick: (tray) => this.handleTrayClick(tray),
      onDragTransfer: (from, to) => this.handleDragTransfer(from, to)
    });
  }
  async boot() {
    await Promise.all([
      document.fonts.ready,
      this.audio.preload(),
      this.scene.init()
    ]);
    this.scene.syncBlocks({ hundreds: 1, tens: 2, ones: 4 });
    this.bindUiEvents();
    this.registerWindowHandle();
    this.titleOverlay.setAttribute("data-gate", "ready");
    this.btnStart.disabled = false;
    this.btnStart.textContent = "Play";
    this.timer.reset();
    this.loop(performance.now());
  }
  bindUiEvents() {
    const unlockAudio = () => this.audio.unlockAndStartBgm();
    const triggerStart = () => {
      if (this.screen !== "title" || this.btnStart.disabled) return;
      unlockAudio();
      this.audio.play("click");
      this.startGame(false);
    };
    this.btnStart.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerStart();
    });
    this.titleOverlay.addEventListener("click", triggerStart);
    this.btnReplay.addEventListener("click", () => {
      unlockAudio();
      this.audio.play("click");
      this.startGame(false);
    });
    this.btnEndless.addEventListener("click", () => {
      unlockAudio();
      this.audio.play("click");
      this.endlessMode = true;
      this.gameoverOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.screen = "playing";
      this.scene.setInputEnabled(true);
      this.loadRound(this.roundIndex);
    });
    this.btnMute.addEventListener("click", () => {
      unlockAudio();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
    });
    this.btnAdd100.addEventListener("click", () => {
      unlockAudio();
      this.addBlock("hundred");
    });
    this.btnSub100.addEventListener("click", () => {
      unlockAudio();
      this.removeBlock("hundred");
    });
    this.btnAdd10.addEventListener("click", () => {
      unlockAudio();
      this.addBlock("ten");
    });
    this.btnSub10.addEventListener("click", () => {
      unlockAudio();
      this.removeBlock("ten");
    });
    this.btnAdd1.addEventListener("click", () => {
      unlockAudio();
      this.addBlock("one");
    });
    this.btnSub1.addEventListener("click", () => {
      unlockAudio();
      this.removeBlock("one");
    });
    this.btnBundle10.addEventListener("click", () => {
      unlockAudio();
      this.bundle("ten");
    });
    this.btnBundle1.addEventListener("click", () => {
      unlockAudio();
      this.bundle("one");
    });
    this.btnBreak100.addEventListener("click", () => {
      unlockAudio();
      this.breakApart("hundred");
    });
    this.btnBreak10.addEventListener("click", () => {
      unlockAudio();
      this.breakApart("ten");
    });
    this.btnUnlock.addEventListener("click", () => {
      unlockAudio();
      this.submitOrder();
    });
    window.addEventListener("keydown", (e) => {
      if (this.screen !== "playing" || this.paused) return;
      if (e.key === "1") this.addBlock("one");
      else if (e.key === "2") this.addBlock("ten");
      else if (e.key === "3") this.addBlock("hundred");
      else if (e.key === "b" || e.key === "B") {
        if (this.counts.ones >= 10) this.bundle("one");
        else if (this.counts.tens >= 10) this.bundle("ten");
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.submitOrder();
      }
    });
  }
  handleTrayClick(tray) {
    if (!this.canInteract()) return;
    this.audio.unlockAndStartBgm();
    this.addBlock(tray);
  }
  handleDragTransfer(from, to) {
    if (!this.canInteract()) return;
    this.audio.unlockAndStartBgm();
    if (to === "off") {
      this.removeBlock(from);
      return;
    }
    if (from === "one" && to === "ten") {
      if (!this.bundle("one")) {
        this.showFeedback("Need 10 Ones to bundle into 1 Ten!", "neutral", 2);
      }
    } else if (from === "ten" && to === "hundred") {
      if (!this.bundle("ten")) {
        this.showFeedback("Need 10 Tens to bundle into 1 Hundred!", "neutral", 2);
      }
    } else if (from === "hundred" && to === "ten") {
      this.breakApart("hundred");
    } else if (from === "ten" && to === "one") {
      this.breakApart("ten");
    }
  }
  canInteract() {
    return this.screen === "playing" && !this.paused && this.lockedTimer <= 0 && this.celebrateTimer <= 0;
  }
  startGame(endless = false) {
    this.endlessMode = endless;
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.lockedTimer = 0;
    this.celebrateTimer = 0;
    this.impatientCustomer = false;
    this.screen = "playing";
    this.titleOverlay.classList.add("hidden");
    this.gameoverOverlay.classList.add("hidden");
    this.uiRoot.classList.remove("hidden");
    this.scene.setInputEnabled(true);
    this.loadRound(0);
  }
  loadRound(index) {
    this.roundIndex = index;
    this.order = getOrderForRound(index);
    this.counts = { ...this.order.initialBlocks };
    this.lockedTimer = 0;
    this.celebrateTimer = 0;
    this.impatientCustomer = false;
    this.feedbackText = "";
    this.feedbackTimer = 0;
    this.scene.resetVaultDoor();
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }
  addBlock(type) {
    if (!this.canInteract()) return;
    if (type === "hundred" && this.counts.hundreds >= MAX_HUNDREDS) return;
    if (type === "ten" && this.counts.tens >= MAX_TENS) return;
    if (type === "one" && this.counts.ones >= MAX_ONES) return;
    if (type === "hundred") this.counts.hundreds++;
    else if (type === "ten") this.counts.tens++;
    else this.counts.ones++;
    this.audio.play("place");
    this.scene.triggerBlockAction(type);
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }
  removeBlock(type) {
    if (!this.canInteract()) return;
    if (type === "hundred" && this.counts.hundreds <= 0) return;
    if (type === "ten" && this.counts.tens <= 0) return;
    if (type === "one" && this.counts.ones <= 0) return;
    if (type === "hundred") this.counts.hundreds--;
    else if (type === "ten") this.counts.tens--;
    else this.counts.ones--;
    this.audio.play("click", { rate: 0.9 });
    this.scene.triggerBlockAction(type);
    this.scene.syncBlocks(this.counts);
    this.refreshHud();
  }
  bundle(from) {
    if (!this.canInteract()) return false;
    if (from === "one") {
      if (this.counts.ones < 10 || this.counts.tens >= MAX_TENS) return false;
      this.counts.ones -= 10;
      this.counts.tens += 1;
      this.audio.play("bundle");
      this.scene.triggerBundleEffect("one");
      this.scene.syncBlocks(this.counts);
      this.showFeedback("Bundled 10 Ones into 1 Ten!", "success", 1.8);
      this.refreshHud();
      return true;
    } else {
      if (this.counts.tens < 10 || this.counts.hundreds >= MAX_HUNDREDS) return false;
      this.counts.tens -= 10;
      this.counts.hundreds += 1;
      this.audio.play("bundle", { rate: 1.08 });
      this.scene.triggerBundleEffect("ten");
      this.scene.syncBlocks(this.counts);
      this.showFeedback("Bundled 10 Tens into 1 Hundred!", "success", 1.8);
      this.refreshHud();
      return true;
    }
  }
  breakApart(from) {
    if (!this.canInteract()) return false;
    if (from === "hundred") {
      if (this.counts.hundreds < 1 || this.counts.tens + 10 > MAX_TENS) return false;
      this.counts.hundreds -= 1;
      this.counts.tens += 10;
      this.audio.play("break");
      this.scene.triggerBreakEffect("hundred");
      this.scene.syncBlocks(this.counts);
      this.showFeedback("Broke 1 Hundred into 10 Tens!", "neutral", 1.8);
      this.refreshHud();
      return true;
    } else {
      if (this.counts.tens < 1 || this.counts.ones + 10 > MAX_ONES) return false;
      this.counts.tens -= 1;
      this.counts.ones += 10;
      this.audio.play("break", { rate: 1.08 });
      this.scene.triggerBreakEffect("ten");
      this.scene.syncBlocks(this.counts);
      this.showFeedback("Broke 1 Ten into 10 Ones!", "neutral", 1.8);
      this.refreshHud();
      return true;
    }
  }
  submitOrder() {
    if (!this.canInteract()) return false;
    const evalRes = evaluateOrder(this.order, this.counts);
    if (evalRes.valid) {
      this.streak += 1;
      const bonus = this.impatientCustomer ? 100 : 150;
      this.score += bonus;
      this.celebrateTimer = CELEBRATE_SECONDS;
      this.impatientCustomer = false;
      this.audio.play("unlock");
      this.audio.play("steam", { volume: 0.45 });
      this.audio.play("fireworks", { volume: 0.65 });
      this.scene.triggerVaultUnlock();
      this.showFeedback(`${evalRes.hint} (+${bonus})`, "success", CELEBRATE_SECONDS);
      this.refreshHud();
      return true;
    }
    this.streak = 0;
    this.lockedTimer = MISTAKE_LOCK_SECONDS;
    this.impatientCustomer = true;
    this.audio.play("steam", { volume: 0.78 });
    this.audio.play("boing", { volume: 0.75 });
    this.scene.triggerMistakeEffects();
    this.showFeedback(evalRes.hint, "mistake", MISTAKE_LOCK_SECONDS + 1.5);
    this.refreshHud();
    return false;
  }
  nextRound() {
    const nextIdx = this.roundIndex + 1;
    if (!this.endlessMode && nextIdx >= CAMPAIGN_ORDERS.length) {
      this.roundIndex = nextIdx;
      this.screen = "gameover";
      this.scene.setInputEnabled(false);
      this.uiRoot.classList.add("hidden");
      this.gameoverSummary.textContent = `You unlocked all ${CAMPAIGN_ORDERS.length} vaults and scored ${this.score} points!`;
      this.gameoverOverlay.classList.remove("hidden");
      return;
    }
    this.loadRound(nextIdx);
  }
  showFeedback(text, kind, duration) {
    this.feedbackText = text;
    this.feedbackKind = kind;
    this.feedbackTimer = duration;
  }
  refreshHud() {
    const total = computeTotal(this.counts);
    const locked = this.lockedTimer > 0 || this.celebrateTimer > 0;
    this.slipType.textContent = this.order.type === "deposit" ? "DEPOSIT" : "WITHDRAW";
    this.slipType.classList.toggle("withdrawal", this.order.type === "withdrawal");
    this.slipCustomer.textContent = this.order.customerName;
    this.slipPrompt.textContent = this.order.prompt;
    this.slipHint.textContent = this.order.subHint;
    this.statRound.textContent = this.endlessMode ? `#${this.roundIndex + 1}` : `${Math.min(this.roundIndex + 1, CAMPAIGN_ORDERS.length)}/${CAMPAIGN_ORDERS.length}`;
    this.statTotal.textContent = String(total);
    this.statScore.textContent = String(this.score);
    this.count100El.textContent = String(this.counts.hundreds);
    this.count10El.textContent = String(this.counts.tens);
    this.count1El.textContent = String(this.counts.ones);
    this.count10El.classList.toggle("needs-bundle", this.counts.tens >= 10);
    this.count1El.classList.toggle("needs-bundle", this.counts.ones >= 10);
    this.btnAdd100.disabled = locked || this.counts.hundreds >= MAX_HUNDREDS;
    this.btnSub100.disabled = locked || this.counts.hundreds <= 0;
    this.btnAdd10.disabled = locked || this.counts.tens >= MAX_TENS;
    this.btnSub10.disabled = locked || this.counts.tens <= 0;
    this.btnAdd1.disabled = locked || this.counts.ones >= MAX_ONES;
    this.btnSub1.disabled = locked || this.counts.ones <= 0;
    const canBundle10 = !locked && this.counts.tens >= 10 && this.counts.hundreds < MAX_HUNDREDS;
    const canBundle1 = !locked && this.counts.ones >= 10 && this.counts.tens < MAX_TENS;
    this.btnBundle10.disabled = !canBundle10;
    this.btnBundle10.classList.toggle("glow-ready", canBundle10);
    this.btnBundle1.disabled = !canBundle1;
    this.btnBundle1.classList.toggle("glow-ready", canBundle1);
    this.btnBreak100.disabled = locked || this.counts.hundreds < 1 || this.counts.tens + 10 > MAX_TENS;
    this.btnBreak10.disabled = locked || this.counts.tens < 1 || this.counts.ones + 10 > MAX_ONES;
    this.btnUnlock.disabled = locked;
    if (this.impatientCustomer && this.screen === "playing") {
      this.customerBadge.classList.remove("hidden");
      this.customerWaitText.textContent = this.lockedTimer > 0 ? `${this.order.customerName} waiting... (${Math.ceil(this.lockedTimer)}s)` : `${this.order.customerName} tapping watch \u2014 recount!`;
    } else {
      this.customerBadge.classList.add("hidden");
    }
    if (this.lockedTimer > 0) {
      this.feedbackBanner.classList.remove("hidden", "success");
      this.feedbackBanner.classList.add("mistake");
      this.feedbackBanner.textContent = `Steam Venting (${Math.ceil(this.lockedTimer)}s) \xB7 ${this.feedbackText}`;
    } else if (this.feedbackTimer > 0 && this.feedbackText) {
      this.feedbackBanner.classList.remove("hidden", "success", "mistake");
      if (this.feedbackKind === "success") this.feedbackBanner.classList.add("success");
      if (this.feedbackKind === "mistake") this.feedbackBanner.classList.add("mistake");
      this.feedbackBanner.textContent = this.feedbackText;
    } else {
      this.feedbackBanner.classList.add("hidden");
    }
  }
  stepSimulation(dt) {
    let hudDirty = false;
    if (this.lockedTimer > 0) {
      const prevSec = Math.ceil(this.lockedTimer);
      this.lockedTimer = Math.max(0, this.lockedTimer - dt);
      if (Math.ceil(this.lockedTimer) !== prevSec || this.lockedTimer === 0) {
        hudDirty = true;
      }
    }
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      if (this.celebrateTimer === 0) {
        this.nextRound();
        hudDirty = false;
      }
    }
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        hudDirty = true;
      }
    }
    this.scene.update(dt);
    if (hudDirty && this.screen === "playing") {
      this.refreshHud();
    }
  }
  loop(now) {
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.scene.render();
  }
  getSnapshot() {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      round: this.roundIndex + 1,
      totalRounds: CAMPAIGN_ORDERS.length,
      streak: this.streak,
      order: { ...this.order, initialBlocks: { ...this.order.initialBlocks } },
      counts: { ...this.counts },
      tableTotal: computeTotal(this.counts),
      isCanonical: isCanonicalBaseTen(this.counts),
      lockedTimer: Number(this.lockedTimer.toFixed(2)),
      celebrateTimer: Number(this.celebrateTimer.toFixed(2)),
      impatientCustomer: this.impatientCustomer,
      feedbackText: this.feedbackText,
      player: this.scene.getPlayerPosition()
    };
  }
  registerWindowHandle() {
    const self = this;
    const handle = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.scene.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame(false);
      },
      addBlock(type) {
        self.addBlock(type);
      },
      removeBlock(type) {
        self.removeBlock(type);
      },
      bundle(from) {
        return self.bundle(from);
      },
      breakApart(from) {
        return self.breakApart(from);
      },
      submitOrder() {
        return self.submitOrder();
      },
      nextRound() {
        self.nextRound();
      }
    };
    window.game = handle;
  }
};
var game = new ClockworkVaultGame();
game.boot().catch((err) => {
  console.error("Failed to boot Clockwork Vault Keeper:", err);
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3NjZW5lL1ZhdWx0U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9CVkguanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9Db25zdGFudHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9idWlsZC9jb21wdXRlQm91bmRzVXRpbHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9idWlsZC9zcGxpdFV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvYnVpbGQvc29ydFV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvYnVpbGQvYnVpbGRUcmVlLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9zaGFwZWNhc3QuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvUHJpbWl0aXZlUG9vbC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL3V0aWxzL0J1ZmZlclN0YWNrLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9idmhjYXN0LmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvQlZIVHJhdmVyc2FsSGVscGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvR2VvbWV0cnlCVkguanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvQnVmZmVyVXRpbHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9idWlsZC9nZW9tZXRyeVV0aWxzLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvTWVzaEJWSC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9tYXRoL09yaWVudGVkQm94LmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL21hdGgvU2VwYXJhdGluZ0F4aXNCb3VuZHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvbWF0aC9FeHRlbmRlZFRyaWFuZ2xlLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL21hdGgvTWF0aFV0aWxpdGllcy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy91dGlscy9FeHRlbmRlZFRyaWFuZ2xlUG9vbC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvY2xvc2VzdFBvaW50VG9Qb2ludC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy91dGlscy9UaHJlZVJheUludGVyc2VjdFV0aWxpdGllcy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy91dGlscy9UcmlhbmdsZVV0aWxpdGllcy5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL3V0aWxzL2l0ZXJhdGlvblV0aWxzLmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvcmVmaXQuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvdXRpbHMvaW50ZXJzZWN0VXRpbHMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvY29yZS9jYXN0L3JheWNhc3QuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9yYXljYXN0Rmlyc3QuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9pbnRlcnNlY3RzR2VvbWV0cnkuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9jbG9zZXN0UG9pbnRUb0dlb21ldHJ5LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvcmVmaXRfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvdGhyZWUtbWVzaC1idmgvc3JjL2NvcmUvY2FzdC9yYXljYXN0X2luZGlyZWN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvcmF5Y2FzdEZpcnN0X2luZGlyZWN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0LmdlbmVyYXRlZC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL3RocmVlLW1lc2gtYnZoL3NyYy9jb3JlL2Nhc3QvY2xvc2VzdFBvaW50VG9HZW9tZXRyeV9pbmRpcmVjdC5nZW5lcmF0ZWQuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvR2VvbWV0cnlSYXlJbnRlcnNlY3RVdGlsaXRpZXMuanMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy90aHJlZS1tZXNoLWJ2aC9zcmMvdXRpbHMvRXh0ZW5zaW9uVXRpbGl0aWVzLmpzIiwgIi4uL3NyYy9zaGFkZXJXYXJtdXAudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvb3JkZXJzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBWYXVsdFNjZW5lIH0gZnJvbSAnLi9zY2VuZS9WYXVsdFNjZW5lJztcbmltcG9ydCB7IFZhdWx0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7XG4gIENBTVBBSUdOX09SREVSUyxcbiAgY29tcHV0ZVRvdGFsLFxuICBldmFsdWF0ZU9yZGVyLFxuICBnZXRPcmRlckZvclJvdW5kLFxuICBpc0Nhbm9uaWNhbEJhc2VUZW4sXG59IGZyb20gJy4vb3JkZXJzJztcbmltcG9ydCB0eXBlIHtcbiAgQmxvY2tDb3VudHMsXG4gIEJsb2NrVHlwZSxcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE9yZGVyLFxuICBTY3JlZW5TdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IE1BWF9IVU5EUkVEUyA9IDk7XG5jb25zdCBNQVhfVEVOUyA9IDIyO1xuY29uc3QgTUFYX09ORVMgPSAyODtcbmNvbnN0IE1JU1RBS0VfTE9DS19TRUNPTkRTID0gMy4wO1xuY29uc3QgQ0VMRUJSQVRFX1NFQ09ORFMgPSAyLjQ7XG5cbmNsYXNzIENsb2Nrd29ya1ZhdWx0R2FtZSB7XG4gIHByaXZhdGUgc2NlbmU6IFZhdWx0U2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IFZhdWx0QXVkaW87XG4gIHByaXZhdGUgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHJvdW5kSW5kZXggPSAwO1xuICBwcml2YXRlIGVuZGxlc3NNb2RlID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIG9yZGVyOiBPcmRlciA9IGdldE9yZGVyRm9yUm91bmQoMCk7XG4gIHByaXZhdGUgY291bnRzOiBCbG9ja0NvdW50cyA9IHsgaHVuZHJlZHM6IDAsIHRlbnM6IDAsIG9uZXM6IDAgfTtcbiAgcHJpdmF0ZSBsb2NrZWRUaW1lciA9IDA7XG4gIHByaXZhdGUgY2VsZWJyYXRlVGltZXIgPSAwO1xuICBwcml2YXRlIGltcGF0aWVudEN1c3RvbWVyID0gZmFsc2U7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ID0gJyc7XG4gIHByaXZhdGUgZmVlZGJhY2tLaW5kOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnbWlzdGFrZScgPSAnbmV1dHJhbCc7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItc3VtbWFyeScpITtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkVuZGxlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZGxlc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlwVHlwZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlwLXR5cGUnKSE7XG4gIHByaXZhdGUgc2xpcEN1c3RvbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaXAtY3VzdG9tZXInKSE7XG4gIHByaXZhdGUgc2xpcFByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlwLXByb21wdCcpITtcbiAgcHJpdmF0ZSBzbGlwSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlwLWhpbnQnKSE7XG4gIHByaXZhdGUgc3RhdFJvdW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtcm91bmQnKSE7XG4gIHByaXZhdGUgc3RhdFRvdGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdG90YWwnKSE7XG4gIHByaXZhdGUgc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIHByaXZhdGUgY3VzdG9tZXJCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdXN0b21lci1iYWRnZScpITtcbiAgcHJpdmF0ZSBjdXN0b21lcldhaXRUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1c3RvbWVyLXdhaXQtdGV4dCcpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBjb3VudDEwMEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LTEwMCcpITtcbiAgcHJpdmF0ZSBjb3VudDEwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtMTAnKSE7XG4gIHByaXZhdGUgY291bnQxRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtMScpITtcblxuICBwcml2YXRlIGJ0bkFkZDEwMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYWRkLTEwMCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN1YjEwMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3ViLTEwMCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkFkZDEwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZGQtMTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdWIxMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3ViLTEwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQWRkMSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYWRkLTEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdWIxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdWItMScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJ1bmRsZTEwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1idW5kbGUtMTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5CdW5kbGUxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1idW5kbGUtMScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJyZWFrMTAwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1icmVhay0xMDAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5CcmVhazEwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1icmVhay0xMCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blVubG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdW5sb2NrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBWYXVsdEF1ZGlvKCk7XG4gICAgdGhpcy5zY2VuZSA9IG5ldyBWYXVsdFNjZW5lKGNhbnZhcywge1xuICAgICAgb25UcmF5Q2xpY2s6ICh0cmF5KSA9PiB0aGlzLmhhbmRsZVRyYXlDbGljayh0cmF5KSxcbiAgICAgIG9uRHJhZ1RyYW5zZmVyOiAoZnJvbSwgdG8pID0+IHRoaXMuaGFuZGxlRHJhZ1RyYW5zZmVyKGZyb20sIHRvKSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gTG9hZCBmb250cywgYXVkaW8sIGFuZCAzRCBzY2VuZSBpbiBwYXJhbGxlbFxuICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgdGhpcy5hdWRpby5wcmVsb2FkKCksXG4gICAgICB0aGlzLnNjZW5lLmluaXQoKSxcbiAgICBdKTtcblxuICAgIC8vIERpc3BsYXkgYSBsaXZlbHkgcHJldmlldyBhcnJhbmdlbWVudCBvbiB0aGUgdGl0bGUgc2NyZWVuIHRhYmxlICgxMjQpXG4gICAgdGhpcy5zY2VuZS5zeW5jQmxvY2tzKHsgaHVuZHJlZHM6IDEsIHRlbnM6IDIsIG9uZXM6IDQgfSk7XG4gICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBGbGlwIHRpdGxlIGdhdGUgdG8gcmVhZHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRBdHRyaWJ1dGUoJ2RhdGEtZ2F0ZScsICdyZWFkeScpO1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1BsYXknO1xuXG4gICAgdGhpcy50aW1lci5yZXNldCgpO1xuICAgIHRoaXMubG9vcChwZXJmb3JtYW5jZS5ub3coKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVaUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tBdWRpbyA9ICgpID0+IHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IHRyaWdnZXJTdGFydCA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJyB8fCB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoZmFsc2UpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0cmlnZ2VyU3RhcnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTdGFydCk7XG5cbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkVuZGxlc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNjZW5lLnNldElucHV0RW5hYmxlZCh0cnVlKTtcbiAgICAgIHRoaXMubG9hZFJvdW5kKHRoaXMucm91bmRJbmRleCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tBdWRpbygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFkZDEwMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5hZGRCbG9jaygnaHVuZHJlZCcpOyB9KTtcbiAgICB0aGlzLmJ0blN1YjEwMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5yZW1vdmVCbG9jaygnaHVuZHJlZCcpOyB9KTtcbiAgICB0aGlzLmJ0bkFkZDEwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4geyB1bmxvY2tBdWRpbygpOyB0aGlzLmFkZEJsb2NrKCd0ZW4nKTsgfSk7XG4gICAgdGhpcy5idG5TdWIxMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5yZW1vdmVCbG9jaygndGVuJyk7IH0pO1xuICAgIHRoaXMuYnRuQWRkMS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5hZGRCbG9jaygnb25lJyk7IH0pO1xuICAgIHRoaXMuYnRuU3ViMS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5yZW1vdmVCbG9jaygnb25lJyk7IH0pO1xuXG4gICAgdGhpcy5idG5CdW5kbGUxMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5idW5kbGUoJ3RlbicpOyB9KTtcbiAgICB0aGlzLmJ0bkJ1bmRsZTEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7IHVubG9ja0F1ZGlvKCk7IHRoaXMuYnVuZGxlKCdvbmUnKTsgfSk7XG4gICAgdGhpcy5idG5CcmVhazEwMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5icmVha0FwYXJ0KCdodW5kcmVkJyk7IH0pO1xuICAgIHRoaXMuYnRuQnJlYWsxMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHsgdW5sb2NrQXVkaW8oKTsgdGhpcy5icmVha0FwYXJ0KCd0ZW4nKTsgfSk7XG4gICAgdGhpcy5idG5VbmxvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7IHVubG9ja0F1ZGlvKCk7IHRoaXMuc3VibWl0T3JkZXIoKTsgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuYWRkQmxvY2soJ29uZScpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5hZGRCbG9jaygndGVuJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLmFkZEJsb2NrKCdodW5kcmVkJyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2InIHx8IGUua2V5ID09PSAnQicpIHtcbiAgICAgICAgaWYgKHRoaXMuY291bnRzLm9uZXMgPj0gMTApIHRoaXMuYnVuZGxlKCdvbmUnKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5jb3VudHMudGVucyA+PSAxMCkgdGhpcy5idW5kbGUoJ3RlbicpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdWJtaXRPcmRlcigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUcmF5Q2xpY2sodHJheTogQmxvY2tUeXBlKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgLy8gQ2xpY2tpbmcgYSB0cmF5IGFkZHMgMSBibG9jayBvZiB0aGF0IGRlbm9taW5hdGlvbiBmb3IgdGFjdGlsZSBkaXJlY3QgcGxheVxuICAgIHRoaXMuYWRkQmxvY2sodHJheSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURyYWdUcmFuc2Zlcihmcm9tOiBCbG9ja1R5cGUsIHRvOiBCbG9ja1R5cGUgfCAnb2ZmJyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW5JbnRlcmFjdCgpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgaWYgKHRvID09PSAnb2ZmJykge1xuICAgICAgdGhpcy5yZW1vdmVCbG9jayhmcm9tKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGZyb20gPT09ICdvbmUnICYmIHRvID09PSAndGVuJykge1xuICAgICAgaWYgKCF0aGlzLmJ1bmRsZSgnb25lJykpIHtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ05lZWQgMTAgT25lcyB0byBidW5kbGUgaW50byAxIFRlbiEnLCAnbmV1dHJhbCcsIDIuMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChmcm9tID09PSAndGVuJyAmJiB0byA9PT0gJ2h1bmRyZWQnKSB7XG4gICAgICBpZiAoIXRoaXMuYnVuZGxlKCd0ZW4nKSkge1xuICAgICAgICB0aGlzLnNob3dGZWVkYmFjaygnTmVlZCAxMCBUZW5zIHRvIGJ1bmRsZSBpbnRvIDEgSHVuZHJlZCEnLCAnbmV1dHJhbCcsIDIuMCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChmcm9tID09PSAnaHVuZHJlZCcgJiYgdG8gPT09ICd0ZW4nKSB7XG4gICAgICB0aGlzLmJyZWFrQXBhcnQoJ2h1bmRyZWQnKTtcbiAgICB9IGVsc2UgaWYgKGZyb20gPT09ICd0ZW4nICYmIHRvID09PSAnb25lJykge1xuICAgICAgdGhpcy5icmVha0FwYXJ0KCd0ZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNhbkludGVyYWN0KCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAhdGhpcy5wYXVzZWQgJiZcbiAgICAgIHRoaXMubG9ja2VkVGltZXIgPD0gMCAmJlxuICAgICAgdGhpcy5jZWxlYnJhdGVUaW1lciA8PSAwXG4gICAgKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZShlbmRsZXNzID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZW5kbGVzcztcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxvY2tlZFRpbWVyID0gMDtcbiAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gMDtcbiAgICB0aGlzLmltcGF0aWVudEN1c3RvbWVyID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjZW5lLnNldElucHV0RW5hYmxlZCh0cnVlKTtcblxuICAgIHRoaXMubG9hZFJvdW5kKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUm91bmQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMub3JkZXIgPSBnZXRPcmRlckZvclJvdW5kKGluZGV4KTtcbiAgICB0aGlzLmNvdW50cyA9IHsgLi4udGhpcy5vcmRlci5pbml0aWFsQmxvY2tzIH07XG4gICAgdGhpcy5sb2NrZWRUaW1lciA9IDA7XG4gICAgdGhpcy5jZWxlYnJhdGVUaW1lciA9IDA7XG4gICAgdGhpcy5pbXBhdGllbnRDdXN0b21lciA9IGZhbHNlO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJyc7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gMDtcblxuICAgIHRoaXMuc2NlbmUucmVzZXRWYXVsdERvb3IoKTtcbiAgICB0aGlzLnNjZW5lLnN5bmNCbG9ja3ModGhpcy5jb3VudHMpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgYWRkQmxvY2sodHlwZTogQmxvY2tUeXBlKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICBpZiAodHlwZSA9PT0gJ2h1bmRyZWQnICYmIHRoaXMuY291bnRzLmh1bmRyZWRzID49IE1BWF9IVU5EUkVEUykgcmV0dXJuO1xuICAgIGlmICh0eXBlID09PSAndGVuJyAmJiB0aGlzLmNvdW50cy50ZW5zID49IE1BWF9URU5TKSByZXR1cm47XG4gICAgaWYgKHR5cGUgPT09ICdvbmUnICYmIHRoaXMuY291bnRzLm9uZXMgPj0gTUFYX09ORVMpIHJldHVybjtcblxuICAgIGlmICh0eXBlID09PSAnaHVuZHJlZCcpIHRoaXMuY291bnRzLmh1bmRyZWRzKys7XG4gICAgZWxzZSBpZiAodHlwZSA9PT0gJ3RlbicpIHRoaXMuY291bnRzLnRlbnMrKztcbiAgICBlbHNlIHRoaXMuY291bnRzLm9uZXMrKztcblxuICAgIHRoaXMuYXVkaW8ucGxheSgncGxhY2UnKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJCbG9ja0FjdGlvbih0eXBlKTtcbiAgICB0aGlzLnNjZW5lLnN5bmNCbG9ja3ModGhpcy5jb3VudHMpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcmVtb3ZlQmxvY2sodHlwZTogQmxvY2tUeXBlKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICBpZiAodHlwZSA9PT0gJ2h1bmRyZWQnICYmIHRoaXMuY291bnRzLmh1bmRyZWRzIDw9IDApIHJldHVybjtcbiAgICBpZiAodHlwZSA9PT0gJ3RlbicgJiYgdGhpcy5jb3VudHMudGVucyA8PSAwKSByZXR1cm47XG4gICAgaWYgKHR5cGUgPT09ICdvbmUnICYmIHRoaXMuY291bnRzLm9uZXMgPD0gMCkgcmV0dXJuO1xuXG4gICAgaWYgKHR5cGUgPT09ICdodW5kcmVkJykgdGhpcy5jb3VudHMuaHVuZHJlZHMtLTtcbiAgICBlbHNlIGlmICh0eXBlID09PSAndGVuJykgdGhpcy5jb3VudHMudGVucy0tO1xuICAgIGVsc2UgdGhpcy5jb3VudHMub25lcy0tO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIHsgcmF0ZTogMC45IH0pO1xuICAgIHRoaXMuc2NlbmUudHJpZ2dlckJsb2NrQWN0aW9uKHR5cGUpO1xuICAgIHRoaXMuc2NlbmUuc3luY0Jsb2Nrcyh0aGlzLmNvdW50cyk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBidW5kbGUoZnJvbTogJ29uZScgfCAndGVuJyk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jYW5JbnRlcmFjdCgpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGZyb20gPT09ICdvbmUnKSB7XG4gICAgICBpZiAodGhpcy5jb3VudHMub25lcyA8IDEwIHx8IHRoaXMuY291bnRzLnRlbnMgPj0gTUFYX1RFTlMpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuY291bnRzLm9uZXMgLT0gMTA7XG4gICAgICB0aGlzLmNvdW50cy50ZW5zICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2J1bmRsZScpO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyQnVuZGxlRWZmZWN0KCdvbmUnKTtcbiAgICAgIHRoaXMuc2NlbmUuc3luY0Jsb2Nrcyh0aGlzLmNvdW50cyk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnQnVuZGxlZCAxMCBPbmVzIGludG8gMSBUZW4hJywgJ3N1Y2Nlc3MnLCAxLjgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuY291bnRzLnRlbnMgPCAxMCB8fCB0aGlzLmNvdW50cy5odW5kcmVkcyA+PSBNQVhfSFVORFJFRFMpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuY291bnRzLnRlbnMgLT0gMTA7XG4gICAgICB0aGlzLmNvdW50cy5odW5kcmVkcyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdidW5kbGUnLCB7IHJhdGU6IDEuMDggfSk7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJCdW5kbGVFZmZlY3QoJ3RlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zeW5jQmxvY2tzKHRoaXMuY291bnRzKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdCdW5kbGVkIDEwIFRlbnMgaW50byAxIEh1bmRyZWQhJywgJ3N1Y2Nlc3MnLCAxLjgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBicmVha0FwYXJ0KGZyb206ICd0ZW4nIHwgJ2h1bmRyZWQnKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoZnJvbSA9PT0gJ2h1bmRyZWQnKSB7XG4gICAgICBpZiAodGhpcy5jb3VudHMuaHVuZHJlZHMgPCAxIHx8IHRoaXMuY291bnRzLnRlbnMgKyAxMCA+IE1BWF9URU5TKSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmNvdW50cy5odW5kcmVkcyAtPSAxO1xuICAgICAgdGhpcy5jb3VudHMudGVucyArPSAxMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnJlYWsnKTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckJyZWFrRWZmZWN0KCdodW5kcmVkJyk7XG4gICAgICB0aGlzLnNjZW5lLnN5bmNCbG9ja3ModGhpcy5jb3VudHMpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0Jyb2tlIDEgSHVuZHJlZCBpbnRvIDEwIFRlbnMhJywgJ25ldXRyYWwnLCAxLjgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuY291bnRzLnRlbnMgPCAxIHx8IHRoaXMuY291bnRzLm9uZXMgKyAxMCA+IE1BWF9PTkVTKSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLmNvdW50cy50ZW5zIC09IDE7XG4gICAgICB0aGlzLmNvdW50cy5vbmVzICs9IDEwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdicmVhaycsIHsgcmF0ZTogMS4wOCB9KTtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlckJyZWFrRWZmZWN0KCd0ZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc3luY0Jsb2Nrcyh0aGlzLmNvdW50cyk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnQnJva2UgMSBUZW4gaW50byAxMCBPbmVzIScsICduZXV0cmFsJywgMS44KTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICB9XG5cbiAgc3VibWl0T3JkZXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVPcmRlcih0aGlzLm9yZGVyLCB0aGlzLmNvdW50cyk7XG5cbiAgICBpZiAoZXZhbFJlcy52YWxpZCkge1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gdGhpcy5pbXBhdGllbnRDdXN0b21lciA/IDEwMCA6IDE1MDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gQ0VMRUJSQVRFX1NFQ09ORFM7XG4gICAgICB0aGlzLmltcGF0aWVudEN1c3RvbWVyID0gZmFsc2U7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndW5sb2NrJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0ZWFtJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2ZpcmV3b3JrcycsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyVmF1bHRVbmxvY2soKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGAke2V2YWxSZXMuaGludH0gKCske2JvbnVzfSlgLCAnc3VjY2VzcycsIENFTEVCUkFURV9TRUNPTkRTKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gTWlzdGFrZSBzZXF1ZW5jZTogMy1zZWNvbmQgc3RlYW0gbG9ja291dCArIHNwcmluZyBhc3Npc3RhbnQgKyBpbXBhdGllbnQgY3VzdG9tZXJcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5sb2NrZWRUaW1lciA9IE1JU1RBS0VfTE9DS19TRUNPTkRTO1xuICAgIHRoaXMuaW1wYXRpZW50Q3VzdG9tZXIgPSB0cnVlO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdGVhbScsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnYm9pbmcnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJNaXN0YWtlRWZmZWN0cygpO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGV2YWxSZXMuaGludCwgJ21pc3Rha2UnLCBNSVNUQUtFX0xPQ0tfU0VDT05EUyArIDEuNSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgbmV4dFJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLnJvdW5kSW5kZXggKyAxO1xuICAgIGlmICghdGhpcy5lbmRsZXNzTW9kZSAmJiBuZXh0SWR4ID49IENBTVBBSUdOX09SREVSUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMucm91bmRJbmRleCA9IG5leHRJZHg7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNjZW5lLnNldElucHV0RW5hYmxlZChmYWxzZSk7XG4gICAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJTdW1tYXJ5LnRleHRDb250ZW50ID0gYFlvdSB1bmxvY2tlZCBhbGwgJHtDQU1QQUlHTl9PUkRFUlMubGVuZ3RofSB2YXVsdHMgYW5kIHNjb3JlZCAke3RoaXMuc2NvcmV9IHBvaW50cyFgO1xuICAgICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubG9hZFJvdW5kKG5leHRJZHgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sodGV4dDogc3RyaW5nLCBraW5kOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnbWlzdGFrZScsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IHRleHQ7XG4gICAgdGhpcy5mZWVkYmFja0tpbmQgPSBraW5kO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gY29tcHV0ZVRvdGFsKHRoaXMuY291bnRzKTtcbiAgICBjb25zdCBsb2NrZWQgPSB0aGlzLmxvY2tlZFRpbWVyID4gMCB8fCB0aGlzLmNlbGVicmF0ZVRpbWVyID4gMDtcblxuICAgIHRoaXMuc2xpcFR5cGUudGV4dENvbnRlbnQgPSB0aGlzLm9yZGVyLnR5cGUgPT09ICdkZXBvc2l0JyA/ICdERVBPU0lUJyA6ICdXSVRIRFJBVyc7XG4gICAgdGhpcy5zbGlwVHlwZS5jbGFzc0xpc3QudG9nZ2xlKCd3aXRoZHJhd2FsJywgdGhpcy5vcmRlci50eXBlID09PSAnd2l0aGRyYXdhbCcpO1xuICAgIHRoaXMuc2xpcEN1c3RvbWVyLnRleHRDb250ZW50ID0gdGhpcy5vcmRlci5jdXN0b21lck5hbWU7XG4gICAgdGhpcy5zbGlwUHJvbXB0LnRleHRDb250ZW50ID0gdGhpcy5vcmRlci5wcm9tcHQ7XG4gICAgdGhpcy5zbGlwSGludC50ZXh0Q29udGVudCA9IHRoaXMub3JkZXIuc3ViSGludDtcblxuICAgIHRoaXMuc3RhdFJvdW5kLnRleHRDb250ZW50ID0gdGhpcy5lbmRsZXNzTW9kZVxuICAgICAgPyBgIyR7dGhpcy5yb3VuZEluZGV4ICsgMX1gXG4gICAgICA6IGAke01hdGgubWluKHRoaXMucm91bmRJbmRleCArIDEsIENBTVBBSUdOX09SREVSUy5sZW5ndGgpfS8ke0NBTVBBSUdOX09SREVSUy5sZW5ndGh9YDtcbiAgICB0aGlzLnN0YXRUb3RhbC50ZXh0Q29udGVudCA9IFN0cmluZyh0b3RhbCk7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG5cbiAgICB0aGlzLmNvdW50MTAwRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5jb3VudHMuaHVuZHJlZHMpO1xuICAgIHRoaXMuY291bnQxMEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuY291bnRzLnRlbnMpO1xuICAgIHRoaXMuY291bnQxRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5jb3VudHMub25lcyk7XG5cbiAgICB0aGlzLmNvdW50MTBFbC5jbGFzc0xpc3QudG9nZ2xlKCduZWVkcy1idW5kbGUnLCB0aGlzLmNvdW50cy50ZW5zID49IDEwKTtcbiAgICB0aGlzLmNvdW50MUVsLmNsYXNzTGlzdC50b2dnbGUoJ25lZWRzLWJ1bmRsZScsIHRoaXMuY291bnRzLm9uZXMgPj0gMTApO1xuXG4gICAgdGhpcy5idG5BZGQxMDAuZGlzYWJsZWQgPSBsb2NrZWQgfHwgdGhpcy5jb3VudHMuaHVuZHJlZHMgPj0gTUFYX0hVTkRSRURTO1xuICAgIHRoaXMuYnRuU3ViMTAwLmRpc2FibGVkID0gbG9ja2VkIHx8IHRoaXMuY291bnRzLmh1bmRyZWRzIDw9IDA7XG4gICAgdGhpcy5idG5BZGQxMC5kaXNhYmxlZCA9IGxvY2tlZCB8fCB0aGlzLmNvdW50cy50ZW5zID49IE1BWF9URU5TO1xuICAgIHRoaXMuYnRuU3ViMTAuZGlzYWJsZWQgPSBsb2NrZWQgfHwgdGhpcy5jb3VudHMudGVucyA8PSAwO1xuICAgIHRoaXMuYnRuQWRkMS5kaXNhYmxlZCA9IGxvY2tlZCB8fCB0aGlzLmNvdW50cy5vbmVzID49IE1BWF9PTkVTO1xuICAgIHRoaXMuYnRuU3ViMS5kaXNhYmxlZCA9IGxvY2tlZCB8fCB0aGlzLmNvdW50cy5vbmVzIDw9IDA7XG5cbiAgICBjb25zdCBjYW5CdW5kbGUxMCA9ICFsb2NrZWQgJiYgdGhpcy5jb3VudHMudGVucyA+PSAxMCAmJiB0aGlzLmNvdW50cy5odW5kcmVkcyA8IE1BWF9IVU5EUkVEUztcbiAgICBjb25zdCBjYW5CdW5kbGUxID0gIWxvY2tlZCAmJiB0aGlzLmNvdW50cy5vbmVzID49IDEwICYmIHRoaXMuY291bnRzLnRlbnMgPCBNQVhfVEVOUztcbiAgICB0aGlzLmJ0bkJ1bmRsZTEwLmRpc2FibGVkID0gIWNhbkJ1bmRsZTEwO1xuICAgIHRoaXMuYnRuQnVuZGxlMTAuY2xhc3NMaXN0LnRvZ2dsZSgnZ2xvdy1yZWFkeScsIGNhbkJ1bmRsZTEwKTtcbiAgICB0aGlzLmJ0bkJ1bmRsZTEuZGlzYWJsZWQgPSAhY2FuQnVuZGxlMTtcbiAgICB0aGlzLmJ0bkJ1bmRsZTEuY2xhc3NMaXN0LnRvZ2dsZSgnZ2xvdy1yZWFkeScsIGNhbkJ1bmRsZTEpO1xuXG4gICAgdGhpcy5idG5CcmVhazEwMC5kaXNhYmxlZCA9IGxvY2tlZCB8fCB0aGlzLmNvdW50cy5odW5kcmVkcyA8IDEgfHwgdGhpcy5jb3VudHMudGVucyArIDEwID4gTUFYX1RFTlM7XG4gICAgdGhpcy5idG5CcmVhazEwLmRpc2FibGVkID0gbG9ja2VkIHx8IHRoaXMuY291bnRzLnRlbnMgPCAxIHx8IHRoaXMuY291bnRzLm9uZXMgKyAxMCA+IE1BWF9PTkVTO1xuICAgIHRoaXMuYnRuVW5sb2NrLmRpc2FibGVkID0gbG9ja2VkO1xuXG4gICAgLy8gSW1wYXRpZW50IGN1c3RvbWVyIGluZGljYXRvclxuICAgIGlmICh0aGlzLmltcGF0aWVudEN1c3RvbWVyICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuY3VzdG9tZXJCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY3VzdG9tZXJXYWl0VGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgIHRoaXMubG9ja2VkVGltZXIgPiAwXG4gICAgICAgICAgPyBgJHt0aGlzLm9yZGVyLmN1c3RvbWVyTmFtZX0gd2FpdGluZy4uLiAoJHtNYXRoLmNlaWwodGhpcy5sb2NrZWRUaW1lcil9cylgXG4gICAgICAgICAgOiBgJHt0aGlzLm9yZGVyLmN1c3RvbWVyTmFtZX0gdGFwcGluZyB3YXRjaCBcdTIwMTQgcmVjb3VudCFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmN1c3RvbWVyQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRmVlZGJhY2sgYmFubmVyXG4gICAgaWYgKHRoaXMubG9ja2VkVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ21pc3Rha2UnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSBgU3RlYW0gVmVudGluZyAoJHtNYXRoLmNlaWwodGhpcy5sb2NrZWRUaW1lcil9cykgXHUwMEI3ICR7dGhpcy5mZWVkYmFja1RleHR9YDtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA+IDAgJiYgdGhpcy5mZWVkYmFja1RleHQpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3N1Y2Nlc3MnLCAnbWlzdGFrZScpO1xuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tLaW5kID09PSAnc3VjY2VzcycpIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnc3VjY2VzcycpO1xuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tLaW5kID09PSAnbWlzdGFrZScpIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnbWlzdGFrZScpO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IHRoaXMuZmVlZGJhY2tUZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBodWREaXJ0eSA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMubG9ja2VkVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwcmV2U2VjID0gTWF0aC5jZWlsKHRoaXMubG9ja2VkVGltZXIpO1xuICAgICAgdGhpcy5sb2NrZWRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubG9ja2VkVGltZXIgLSBkdCk7XG4gICAgICBpZiAoTWF0aC5jZWlsKHRoaXMubG9ja2VkVGltZXIpICE9PSBwcmV2U2VjIHx8IHRoaXMubG9ja2VkVGltZXIgPT09IDApIHtcbiAgICAgICAgaHVkRGlydHkgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2VsZWJyYXRlVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5jZWxlYnJhdGVUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLm5leHRSb3VuZCgpO1xuICAgICAgICBodWREaXJ0eSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmZlZWRiYWNrVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyID09PSAwKSB7XG4gICAgICAgIGh1ZERpcnR5ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLnVwZGF0ZShkdCk7XG4gICAgaWYgKGh1ZERpcnR5ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gICAgdGhpcy50aW1lci51cGRhdGUobm93KTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRoaXMudGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgdGhpcy5zY2VuZS5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kSW5kZXggKyAxLFxuICAgICAgdG90YWxSb3VuZHM6IENBTVBBSUdOX09SREVSUy5sZW5ndGgsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgb3JkZXI6IHsgLi4udGhpcy5vcmRlciwgaW5pdGlhbEJsb2NrczogeyAuLi50aGlzLm9yZGVyLmluaXRpYWxCbG9ja3MgfSB9LFxuICAgICAgY291bnRzOiB7IC4uLnRoaXMuY291bnRzIH0sXG4gICAgICB0YWJsZVRvdGFsOiBjb21wdXRlVG90YWwodGhpcy5jb3VudHMpLFxuICAgICAgaXNDYW5vbmljYWw6IGlzQ2Fub25pY2FsQmFzZVRlbih0aGlzLmNvdW50cyksXG4gICAgICBsb2NrZWRUaW1lcjogTnVtYmVyKHRoaXMubG9ja2VkVGltZXIudG9GaXhlZCgyKSksXG4gICAgICBjZWxlYnJhdGVUaW1lcjogTnVtYmVyKHRoaXMuY2VsZWJyYXRlVGltZXIudG9GaXhlZCgyKSksXG4gICAgICBpbXBhdGllbnRDdXN0b21lcjogdGhpcy5pbXBhdGllbnRDdXN0b21lcixcbiAgICAgIGZlZWRiYWNrVGV4dDogdGhpcy5mZWVkYmFja1RleHQsXG4gICAgICBwbGF5ZXI6IHRoaXMuc2NlbmUuZ2V0UGxheWVyUG9zaXRpb24oKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYuc2NlbmUucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZShmYWxzZSk7XG4gICAgICB9LFxuICAgICAgYWRkQmxvY2sodHlwZTogQmxvY2tUeXBlKSB7XG4gICAgICAgIHNlbGYuYWRkQmxvY2sodHlwZSk7XG4gICAgICB9LFxuICAgICAgcmVtb3ZlQmxvY2sodHlwZTogQmxvY2tUeXBlKSB7XG4gICAgICAgIHNlbGYucmVtb3ZlQmxvY2sodHlwZSk7XG4gICAgICB9LFxuICAgICAgYnVuZGxlKGZyb206ICdvbmUnIHwgJ3RlbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnVuZGxlKGZyb20pO1xuICAgICAgfSxcbiAgICAgIGJyZWFrQXBhcnQoZnJvbTogJ3RlbicgfCAnaHVuZHJlZCcpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnJlYWtBcGFydChmcm9tKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRPcmRlcigpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc3VibWl0T3JkZXIoKTtcbiAgICAgIH0sXG4gICAgICBuZXh0Um91bmQoKSB7XG4gICAgICAgIHNlbGYubmV4dFJvdW5kKCk7XG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBDbG9ja3dvcmtWYXVsdEdhbWUoKTtcbmdhbWUuYm9vdCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignRmFpbGVkIHRvIGJvb3QgQ2xvY2t3b3JrIFZhdWx0IEtlZXBlcjonLCBlcnIpO1xufSk7XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHsgRWZmZWN0Q29tcG9zZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvcG9zdHByb2Nlc3NpbmcvRWZmZWN0Q29tcG9zZXIuanMnO1xuaW1wb3J0IHsgUmVuZGVyUGFzcyB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9SZW5kZXJQYXNzLmpzJztcbmltcG9ydCB7IFVucmVhbEJsb29tUGFzcyB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9VbnJlYWxCbG9vbVBhc3MuanMnO1xuaW1wb3J0IHsgT3V0cHV0UGFzcyB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9PdXRwdXRQYXNzLmpzJztcbmltcG9ydCB7IGNvbXB1dGVCb3VuZHNUcmVlLCBkaXNwb3NlQm91bmRzVHJlZSwgYWNjZWxlcmF0ZWRSYXljYXN0IH0gZnJvbSAndGhyZWUtbWVzaC1idmgnO1xuaW1wb3J0IHR5cGUgeyBCbG9ja0NvdW50cywgQmxvY2tUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgd2FybXVwU2hhZGVycyB9IGZyb20gJy4uL3NoYWRlcldhcm11cCc7XG5cblRIUkVFLkJ1ZmZlckdlb21ldHJ5LnByb3RvdHlwZS5jb21wdXRlQm91bmRzVHJlZSA9IGNvbXB1dGVCb3VuZHNUcmVlO1xuVEhSRUUuQnVmZmVyR2VvbWV0cnkucHJvdG90eXBlLmRpc3Bvc2VCb3VuZHNUcmVlID0gZGlzcG9zZUJvdW5kc1RyZWU7XG5USFJFRS5NZXNoLnByb3RvdHlwZS5yYXljYXN0ID0gYWNjZWxlcmF0ZWRSYXljYXN0O1xuXG5leHBvcnQgaW50ZXJmYWNlIFZhdWx0U2NlbmVDYWxsYmFja3Mge1xuICBvblRyYXlDbGljazogKHRyYXk6IEJsb2NrVHlwZSkgPT4gdm9pZDtcbiAgb25EcmFnVHJhbnNmZXI6IChmcm9tOiBCbG9ja1R5cGUsIHRvOiBCbG9ja1R5cGUgfCAnb2ZmJykgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEZseWluZ0Jsb2NrIHtcbiAgbWVzaDogVEhSRUUuTWVzaDtcbiAgYWN0aXZlOiBib29sZWFuO1xuICB0OiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIHN0YXJ0OiBUSFJFRS5WZWN0b3IzO1xuICBlbmQ6IFRIUkVFLlZlY3RvcjM7XG4gIGFyY0hlaWdodDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29nUGFydGljbGUge1xuICBvYmo6IFRIUkVFLk9iamVjdDNEO1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgcm90VmVsOiBUSFJFRS5WZWN0b3IzO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0ZWFtUHVmZiB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgdmVsOiBUSFJFRS5WZWN0b3IzO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmNvbnN0IFRBQkxFX1kgPSAxLjE1O1xuY29uc3QgVEFCTEVfWiA9IDAuNjU7XG5jb25zdCBUUkFZX1g6IFJlY29yZDxCbG9ja1R5cGUsIG51bWJlcj4gPSB7XG4gIGh1bmRyZWQ6IC0yLjA1LFxuICB0ZW46IDAuMCxcbiAgb25lOiAyLjA1LFxufTtcblxuZXhwb3J0IGNsYXNzIFZhdWx0U2NlbmUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHByaXZhdGUgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwcml2YXRlIGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHByaXZhdGUgY29tcG9zZXI6IEVmZmVjdENvbXBvc2VyO1xuICBwcml2YXRlIGJsb29tUGFzczogVW5yZWFsQmxvb21QYXNzO1xuICBwcml2YXRlIGNhbGxiYWNrczogVmF1bHRTY2VuZUNhbGxiYWNrcztcblxuICAvLyBUZXh0dXJlc1xuICBwcml2YXRlIHRleHR1cmVzOiBUSFJFRS5UZXh0dXJlW10gPSBbXTtcbiAgcHJpdmF0ZSB3b29kTWF0ITogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIHByaXZhdGUgYnJhc3NNYXQhOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgcHJpdmF0ZSBkYXJrQnJvbnplTWF0ITogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gIHByaXZhdGUgdHVycUNvcmVNYXQhOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgcHJpdmF0ZSB0ZW5Sb2RNYXQhOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgcHJpdmF0ZSBodW5kcmVkVG9wTWF0ITogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG5cbiAgLy8gRHluYW1pYyBIZXJvIE9iamVjdHNcbiAgcHJpdmF0ZSB2YXVsdERvb3JSb290OiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRvb3JIaW5nZTogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsb2NrV2hlZWw6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUga2VlcGVyUm9vdDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBrZWVwZXJIZWFkOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGtlZXBlckFybUw6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUga2VlcGVyQXJtUjogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBrZWVwZXJDaGVzdEdlYXI6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9uZ3NSb290OiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRvbmdzQXJtTDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0b25nc0FybVI6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3ByaW5nUm9vdDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkZWNvckNvZ3M6IFRIUkVFLk9iamVjdDNEW10gPSBbXTtcblxuICAvLyBEaWdpdCB3aGVlbHMgKEgsIFQsIE8pXG4gIHByaXZhdGUgZGlnaXRXaGVlbHM6IFRIUkVFLk1lc2hbXSA9IFtdO1xuICBwcml2YXRlIHdoZWVsQW5nbGVDdXJyZW50ID0gWzAsIDAsIDBdO1xuICBwcml2YXRlIHdoZWVsQW5nbGVUYXJnZXQgPSBbMCwgMCwgMF07XG5cbiAgLy8gQWx3YXlzLXZpc2libGUgbGlnaHRzIChtb2R1bGF0ZSBpbnRlbnNpdHksIG5ldmVyIHRvZ2dsZSB2aXNpYmxlISlcbiAgcHJpdmF0ZSB0dXJxdW9pc2VXYXNoTGlnaHQhOiBUSFJFRS5Qb2ludExpZ2h0O1xuICBwcml2YXRlIHRyZWFzdXJlR2xvd0xpZ2h0ITogVEhSRUUuUG9pbnRMaWdodDtcbiAgcHJpdmF0ZSBzY29uY2VMaWdodHM6IFRIUkVFLlBvaW50TGlnaHRbXSA9IFtdO1xuXG4gIC8vIFRhYmxlICYgQmxvY2tzXG4gIHByaXZhdGUgdHJheUhpdFBsYW5lczogQXJyYXk8eyB0cmF5OiBCbG9ja1R5cGU7IG1lc2g6IFRIUkVFLk1lc2ggfT4gPSBbXTtcbiAgcHJpdmF0ZSB0cmF5SGlnaGxpZ2h0UmluZ3M6IFJlY29yZDxCbG9ja1R5cGUsIFRIUkVFLk1lc2g+ID0ge30gYXMgUmVjb3JkPEJsb2NrVHlwZSwgVEhSRUUuTWVzaD47XG4gIHByaXZhdGUgYmxvY2tHcm91cHM6IFJlY29yZDxCbG9ja1R5cGUsIFRIUkVFLkdyb3VwPiA9IHtcbiAgICBodW5kcmVkOiBuZXcgVEhSRUUuR3JvdXAoKSxcbiAgICB0ZW46IG5ldyBUSFJFRS5Hcm91cCgpLFxuICAgIG9uZTogbmV3IFRIUkVFLkdyb3VwKCksXG4gIH07XG4gIHByaXZhdGUgYmxvY2tQb29sczoge1xuICAgIGh1bmRyZWQ6IFRIUkVFLkdyb3VwW107XG4gICAgdGVuOiBUSFJFRS5Hcm91cFtdO1xuICAgIG9uZTogVEhSRUUuR3JvdXBbXTtcbiAgfSA9IHsgaHVuZHJlZDogW10sIHRlbjogW10sIG9uZTogW10gfTtcbiAgcHJpdmF0ZSBjdXJyZW50Q291bnRzOiBCbG9ja0NvdW50cyA9IHsgaHVuZHJlZHM6IDAsIHRlbnM6IDAsIG9uZXM6IDAgfTtcblxuICAvLyBQb29sZWQgVkZYXG4gIHByaXZhdGUgZmx5aW5nQmxvY2tzOiBGbHlpbmdCbG9ja1tdID0gW107XG4gIHByaXZhdGUgY29nUGFydGljbGVzOiBDb2dQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3RlYW1QdWZmczogU3RlYW1QdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZVJpbmchOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIHB1bHNlUmluZ1RpbWVyID0gMDtcblxuICAvLyBBbmltYXRpb24gc3RhdGVzXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgZG9vck9wZW5UYXJnZXQgPSAwO1xuICBwcml2YXRlIGRvb3JPcGVuQ3VycmVudCA9IDA7XG4gIHByaXZhdGUgd2hlZWxTcGluQm9vc3QgPSAwO1xuICBwcml2YXRlIHR1cnF1b2lzZVdhc2hJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHNwcmluZ0FuaW1UaW1lID0gLTE7XG4gIHByaXZhdGUga2VlcGVyQWN0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIHRvbmdzQ2xhbXBUaW1lciA9IDA7XG4gIHByaXZhdGUgdG9uZ3NUYXJnZXRQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCBUQUJMRV9ZICsgMC44NSwgVEFCTEVfWik7XG4gIHByaXZhdGUgaG92ZXJlZFRyYXk6IEJsb2NrVHlwZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkVHJheTogQmxvY2tUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0Zyb21UcmF5OiBCbG9ja1R5cGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0Q2xpZW50ID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZHJhZ0JlYW0hOiBUSFJFRS5NZXNoO1xuXG4gIC8vIFJheWNhc3RlclxuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyTmRjID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSB0YWJsZVBsYW5lID0gbmV3IFRIUkVFLlBsYW5lKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDEsIDApLCAtVEFCTEVfWSk7XG4gIHByaXZhdGUgcmF5SW50ZXJzZWN0UHQgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuXG4gIC8vIEJvdW5kIGxpc3RlbmVycyBmb3IgY2xlYW51cFxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ6ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZUJvdW5kOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUG9pbnRlckRvd25Cb3VuZDogKGU6IFBvaW50ZXJFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblBvaW50ZXJVcEJvdW5kOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uQ29udGV4dExvc3RCb3VuZDogKGU6IEV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIGlucHV0RW5hYmxlZCA9IGZhbHNlO1xuICBwcml2YXRlIGRpc3Bvc2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgY2FsbGJhY2tzOiBWYXVsdFNjZW5lQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoe1xuICAgICAgY2FudmFzLFxuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDEuMDg7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoJyMyMTE1MGUnKTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2coJyMyMTE1MGUnLCAxOCwgMzQpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoMzEsIDE2IC8gOSwgMC4yLCA2MCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFGcmFtaW5nKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuXG4gICAgdGhpcy5jb21wb3NlciA9IG5ldyBFZmZlY3RDb21wb3Nlcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3MobmV3IFJlbmRlclBhc3ModGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpKTtcbiAgICB0aGlzLmJsb29tUGFzcyA9IG5ldyBVbnJlYWxCbG9vbVBhc3MoXG4gICAgICBuZXcgVEhSRUUuVmVjdG9yMih3aW5kb3cuaW5uZXJXaWR0aCwgd2luZG93LmlubmVySGVpZ2h0KSxcbiAgICAgIDAuMzAsIC8vIG1vZGVzdCBzZWxlY3RpdmUgYmxvb21cbiAgICAgIDAuNDIsIC8vIHRpZ2h0IHJhZGl1c1xuICAgICAgMC44OCAgLy8gaGlnaCB0aHJlc2hvbGQgc28gb25seSBlbWlzc2l2ZSB0dXJxdW9pc2UgJiBsYW1wcyBibG9vbVxuICAgICk7XG4gICAgdGhpcy5jb21wb3Nlci5hZGRQYXNzKHRoaXMuYmxvb21QYXNzKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3MobmV3IE91dHB1dFBhc3MoKSk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSB0aGlzLmhhbmRsZVJlc2l6ZS5iaW5kKHRoaXMpO1xuICAgIHRoaXMub25Qb2ludGVyTW92ZUJvdW5kID0gdGhpcy5oYW5kbGVQb2ludGVyTW92ZS5iaW5kKHRoaXMpO1xuICAgIHRoaXMub25Qb2ludGVyRG93bkJvdW5kID0gdGhpcy5oYW5kbGVQb2ludGVyRG93bi5iaW5kKHRoaXMpO1xuICAgIHRoaXMub25Qb2ludGVyVXBCb3VuZCA9IHRoaXMuaGFuZGxlUG9pbnRlclVwLmJpbmQodGhpcyk7XG4gICAgdGhpcy5vbkNvbnRleHRMb3N0Qm91bmQgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9O1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnNldHVwTGlnaHRzKCk7XG4gICAgdGhpcy5zZXR1cEVudmlyb25tZW50VGV4dHVyZXMoKTtcbiAgICB0aGlzLmJ1aWxkQmFua0ludGVyaW9yKCk7XG4gICAgdGhpcy5idWlsZFNvcnRpbmdUYWJsZSgpO1xuICAgIHRoaXMuYnVpbGREaWdpdFdoZWVscygpO1xuICAgIHRoaXMuYnVpbGRCbG9ja1Bvb2xzKCk7XG4gICAgdGhpcy5idWlsZFZmeFBvb2xzKCk7XG4gICAgYXdhaXQgdGhpcy5sb2FkR2xiTW9kZWxzKCk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlQm91bmQpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duQm91bmQpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwQm91bmQpO1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCB0aGlzLm9uQ29udGV4dExvc3RCb3VuZCwgZmFsc2UpO1xuXG4gICAgLy8gUHJlLWNvbXBpbGUgV2ViR0wyIHNoYWRlcnMgYXN5bmNocm9ub3VzbHkgYmVmb3JlIGdhbWVwbGF5XG4gICAgYXdhaXQgd2FybXVwU2hhZGVycyh7XG4gICAgICByZW5kZXJlcjogdGhpcy5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lLFxuICAgICAgY2FtZXJhOiB0aGlzLmNhbWVyYSxcbiAgICAgIGNvbXBvc2VyOiB0aGlzLmNvbXBvc2VyLFxuICAgICAgdGV4dHVyZXM6IHRoaXMudGV4dHVyZXMsXG4gICAgfSk7XG4gIH1cblxuICBzZXRJbnB1dEVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaW5wdXRFbmFibGVkID0gZW5hYmxlZDtcbiAgICBpZiAoIWVuYWJsZWQpIHtcbiAgICAgIHRoaXMuZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnRnJvbVRyYXkgPSBudWxsO1xuICAgICAgaWYgKHRoaXMuZHJhZ0JlYW0pIHRoaXMuZHJhZ0JlYW0udmlzaWJsZSA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIGdldFBsYXllclBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHo6IG51bWJlcjsgc2VsZWN0ZWRUcmF5OiBCbG9ja1R5cGUgfCBudWxsIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiBOdW1iZXIodGhpcy50b25nc1RhcmdldFBvcy54LnRvRml4ZWQoMikpLFxuICAgICAgeTogTnVtYmVyKHRoaXMudG9uZ3NUYXJnZXRQb3MueS50b0ZpeGVkKDIpKSxcbiAgICAgIHo6IE51bWJlcih0aGlzLnRvbmdzVGFyZ2V0UG9zLnoudG9GaXhlZCgyKSksXG4gICAgICBzZWxlY3RlZFRyYXk6IHRoaXMuc2VsZWN0ZWRUcmF5LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRzKCk6IHZvaWQge1xuICAgIC8vIFdhcm0gYmFuayBpbnRlcmlvciBoZW1pc3BoZXJlIGZpbGxcbiAgICBjb25zdCBoZW1pID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgnI2ZmZTViOCcsICcjNDIyODE4JywgMS4zNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICAvLyBXYXJtIGtleSBkaXJlY3Rpb25hbCBsaWdodCBjYXN0aW5nIGNyaXNwIGlzb21ldHJpYyBzaGFkb3dzXG4gICAgY29uc3Qga2V5ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyNmZmYwZDInLCAyLjQ1KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDYuNSwgMTEuNSwgNy41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAyODtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLTcuNTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5yaWdodCA9IDcuNTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS50b3AgPSA3LjU7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLTcuNTtcbiAgICBrZXkuc2hhZG93LmJpYXMgPSAtMC4wMDA1O1xuICAgIHRoaXMuc2NlbmUuYWRkKGtleSk7XG5cbiAgICAvLyBDb29sLXdhcm0gcmltL2ZpbGwgZnJvbSBsZWZ0LWJhY2sgc28gYnJhc3MgY2F0Y2hlcyByaWNoIHNwZWN1bGFyIGhpZ2hsaWdodHNcbiAgICBjb25zdCBmaWxsID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoJyM5YWQ4ZDgnLCAwLjY1KTtcbiAgICBmaWxsLnBvc2l0aW9uLnNldCgtNywgNiwgLTQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGZpbGwpO1xuXG4gICAgLy8gV2FybSBvdmVyaGVhZCBiYW5rIGNoYW5kZWxpZXIgUG9pbnRMaWdodCAoa2VlcHMgdG90YWwgdmlzaWJsZSBQb2ludExpZ2h0cyA8PSAyIGZvciBtb2JpbGUhKVxuICAgIGNvbnN0IHdhcm1MYW1wID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoJyNmZmJhNjYnLCAxMSwgMjAsIDIpO1xuICAgIHdhcm1MYW1wLnBvc2l0aW9uLnNldCgwLCA0LjgsIDEuOCk7XG4gICAgdGhpcy5zY2VuZS5hZGQod2FybUxhbXApO1xuICAgIHRoaXMuc2NvbmNlTGlnaHRzLnB1c2god2FybUxhbXApO1xuXG4gICAgLy8gQWx3YXlzLXZpc2libGUgdHVycXVvaXNlIGNlbGVicmF0aW9uIHdhc2ggbGlnaHQgKGludGVuc2l0eSBkcml2ZW4gZnJvbSAwIC0+IDI4KVxuICAgIHRoaXMudHVycXVvaXNlV2FzaExpZ2h0ID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoJyMxNGY1ZDYnLCAwLCAxOCwgMik7XG4gICAgdGhpcy50dXJxdW9pc2VXYXNoTGlnaHQucG9zaXRpb24uc2V0KDAsIDMuNCwgLTAuOCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy50dXJxdW9pc2VXYXNoTGlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkVGV4dHVyZSh1cmw6IHN0cmluZywgcmVwZWF0WCA9IDEsIHJlcGVhdFkgPSAxKTogVEhSRUUuVGV4dHVyZSB7XG4gICAgY29uc3QgbG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbiAgICBjb25zdCB0ZXggPSBsb2FkZXIubG9hZCh1cmwpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGV4LnJlcGVhdC5zZXQocmVwZWF0WCwgcmVwZWF0WSk7XG4gICAgdGV4LmFuaXNvdHJvcHkgPSA0O1xuICAgIHRoaXMudGV4dHVyZXMucHVzaCh0ZXgpO1xuICAgIHJldHVybiB0ZXg7XG4gIH1cblxuICBwcml2YXRlIHNldHVwRW52aXJvbm1lbnRUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBjb25zdCB3b29kVGV4ID0gdGhpcy5sb2FkVGV4dHVyZSgnYXNzZXRzL3RleHR1cmVzL3dvb2RfbWFob2dhbnkuanBnJywgMiwgMSk7XG4gICAgY29uc3QgYnJhc3NUZXggPSB0aGlzLmxvYWRUZXh0dXJlKCdhc3NldHMvdGV4dHVyZXMvYnJhc3NfYnJ1c2hlZC5qcGcnLCAyLCAyKTtcblxuICAgIHRoaXMud29vZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHdvb2RUZXgsXG4gICAgICByb3VnaG5lc3M6IDAuNDUsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJyYXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogYnJhc3NUZXgsXG4gICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKCcjZjRjOTZiJyksXG4gICAgICByb3VnaG5lc3M6IDAuMjgsXG4gICAgICBtZXRhbG5lc3M6IDAuODYsXG4gICAgfSk7XG5cbiAgICB0aGlzLmRhcmtCcm9uemVNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBicmFzc1RleCxcbiAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IoJyM2YTRhMmUnKSxcbiAgICAgIHJvdWdobmVzczogMC40NCxcbiAgICAgIG1ldGFsbmVzczogMC43OCxcbiAgICB9KTtcblxuICAgIHRoaXMudHVycUNvcmVNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcignIzE0ZDhiZScpLFxuICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcignIzBiYjhhMicpLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNjUsXG4gICAgICByb3VnaG5lc3M6IDAuMjQsXG4gICAgICBtZXRhbG5lc3M6IDAuMTgsXG4gICAgfSk7XG5cbiAgICAvLyBQcm9jZWR1cmFsIGNyaXNwIDEwLXNlZ21lbnQgdGV4dHVyZSBmb3IgVGVuLXJvZHNcbiAgICBjb25zdCByb2RUZXggPSB0aGlzLmNyZWF0ZVRlblJvZFRleHR1cmUoKTtcbiAgICB0aGlzLnRlblJvZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHJvZFRleCxcbiAgICAgIGVtaXNzaXZlTWFwOiByb2RUZXgsXG4gICAgICBlbWlzc2l2ZTogbmV3IFRIUkVFLkNvbG9yKCcjMGVjMmFiJyksXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC40OCxcbiAgICAgIHJvdWdobmVzczogMC4yNixcbiAgICAgIG1ldGFsbmVzczogMC4zMixcbiAgICB9KTtcblxuICAgIC8vIFByb2NlZHVyYWwgY3Jpc3AgMTB4MTAgZ3JpZCB0ZXh0dXJlIGZvciBIdW5kcmVkLWZsYXRzXG4gICAgY29uc3QgaHVuVGV4ID0gdGhpcy5jcmVhdGVIdW5kcmVkR3JpZFRleHR1cmUoKTtcbiAgICB0aGlzLmh1bmRyZWRUb3BNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBodW5UZXgsXG4gICAgICBlbWlzc2l2ZU1hcDogaHVuVGV4LFxuICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcignIzBlYzJhYicpLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNDgsXG4gICAgICByb3VnaG5lc3M6IDAuMjYsXG4gICAgICBtZXRhbG5lc3M6IDAuMzAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRlblJvZFRleHR1cmUoKTogVEhSRUUuQ2FudmFzVGV4dHVyZSB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSA2NDtcbiAgICBjLmhlaWdodCA9IDUxMjtcbiAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoJzJkJykhO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzcwNDkxNCc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIDY0LCA1MTIpO1xuICAgIGNvbnN0IHNlZ0ggPSA1MTIgLyAxMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHkgPSBpICogc2VnSDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzE0ZGJjMic7XG4gICAgICBjdHguZmlsbFJlY3QoOCwgeSArIDUsIDQ4LCBzZWdIIC0gMTApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlOGI5NTQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg4LCB5ICsgNSwgNDgsIHNlZ0ggLSAxMCk7XG4gICAgfVxuICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy50ZXh0dXJlcy5wdXNoKHRleCk7XG4gICAgcmV0dXJuIHRleDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVuZHJlZEdyaWRUZXh0dXJlKCk6IFRIUkVFLkNhbnZhc1RleHR1cmUge1xuICAgIGNvbnN0IGMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjLndpZHRoID0gNTEyO1xuICAgIGMuaGVpZ2h0ID0gNTEyO1xuICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgnMmQnKSE7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNzU0ZTE2JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgNTEyLCA1MTIpO1xuICAgIGNvbnN0IHBhZCA9IDE2O1xuICAgIGNvbnN0IGlubmVyID0gNTEyIC0gcGFkICogMjtcbiAgICBjb25zdCBjZWxsID0gaW5uZXIgLyAxMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDEwOyByKyspIHtcbiAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDEwOyBjb2wrKykge1xuICAgICAgICBjb25zdCB4ID0gcGFkICsgY29sICogY2VsbDtcbiAgICAgICAgY29uc3QgeSA9IHBhZCArIHIgKiBjZWxsO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMxNGRiYzInO1xuICAgICAgICBjdHguZmlsbFJlY3QoeCArIDQsIHkgKyA0LCBjZWxsIC0gOCwgY2VsbCAtIDgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U4Yjk1NCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdCh4ICsgNCwgeSArIDQsIGNlbGwgLSA4LCBjZWxsIC0gOCk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy50ZXh0dXJlcy5wdXNoKHRleCk7XG4gICAgcmV0dXJuIHRleDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxhcXVlVGV4dHVyZSh0aXRsZTogc3RyaW5nLCB2YWx1ZUxhYmVsOiBzdHJpbmcpOiBUSFJFRS5DYW52YXNUZXh0dXJlIHtcbiAgICBjb25zdCBjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgYy53aWR0aCA9IDUxMjtcbiAgICBjLmhlaWdodCA9IDEyODtcbiAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoJzJkJykhO1xuICAgIC8vIERhcmsgYnJvbnplIGJhY2tncm91bmQgd2l0aCBicmFzcyBib3JkZXJcbiAgICBjdHguZmlsbFN0eWxlID0gJyMyNjE4MGYnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCA1MTIsIDEyOCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlNWI4NTYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICBjdHguc3Ryb2tlUmVjdCg2LCA2LCA1MDAsIDExNik7XG4gICAgLy8gQ29ybmVyIHJpdmV0c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YyY2M2ZSc7XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBbWzI0LCAyNF0sIFs0ODgsIDI0XSwgWzI0LCAxMDRdLCBbNDg4LCAxMDRdXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyeCwgcnksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTdhOCc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCA0MnB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRpdGxlLCAyNTYsIDQ4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzM2YyZDYnO1xuICAgIGN0eC5mb250ID0gJ2JvbGQgMzRweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCh2YWx1ZUxhYmVsLCAyNTYsIDk0KTtcblxuICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGMpO1xuICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy50ZXh0dXJlcy5wdXNoKHRleCk7XG4gICAgcmV0dXJuIHRleDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRGlnaXREcnVtVGV4dHVyZSgpOiBUSFJFRS5DYW52YXNUZXh0dXJlIHtcbiAgICAvLyBDeWxpbmRlckdlb21ldHJ5IHdyYXBzIFUgKGhvcml6b250YWwgWCkgYXJvdW5kIGNpcmN1bWZlcmVuY2UgYW5kIFYgKHZlcnRpY2FsIFkpIGFsb25nIGF4aXMuXG4gICAgLy8gQWZ0ZXIgcm90YXRlWihQSS8yKSwgYXhpcyBpcyArWCAtPiAtWCwgc28gZHJhd2luZyBkaWdpdHMgaG9yaXpvbnRhbGx5IGFsb25nIFUgcm90YXRlZCArOTAgZGVnXG4gICAgLy8gbWFrZXMgZXZlcnkgZGlnaXQgc3RhbmQgdXByaWdodCBmYWNpbmcgK1ogdG93YXJkIHRoZSBwbGF5ZXIhXG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIGMud2lkdGggPSAxMDI0O1xuICAgIGMuaGVpZ2h0ID0gMjU2O1xuICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgnMmQnKSE7XG5cbiAgICAvLyBXYXJtIGl2b3J5IGJhbmQgd2l0aCBicmFzcyBlZGdlIHRyaW0gYWxvbmcgViAodG9wICYgYm90dG9tIG9mIGNhbnZhcyA9IGxlZnQgJiByaWdodCByaW0gb2Ygd2hlZWwpXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCAyNTYpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjOWE2ZDI2Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4xNCwgJyNmOGViZDAnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjg2LCAnI2Y4ZWJkMCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjOWE2ZDI2Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIDEwMjQsIDI1Nik7XG5cbiAgICBjb25zdCBzdGVwID0gMTAyNCAvIDEwO1xuICAgIGZvciAobGV0IGQgPSAwOyBkIDwgMTA7IGQrKykge1xuICAgICAgY29uc3QgY3ggPSBkICogc3RlcCArIHN0ZXAgKiAwLjU7XG4gICAgICAvLyBCcmFzcyBkaXZpZGVyIGxpbmUgYmV0d2VlbiBkaWdpdHNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjN2Q1NjFkJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhkICogc3RlcCwgMTQpO1xuICAgICAgY3R4LmxpbmVUbyhkICogc3RlcCwgMjQyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gRHJhdyB1cHJpZ2h0IGRpZ2l0IHJvdGF0ZWQgc28gaXQgcmVhZHMgY2xlYW5seSBmYWNpbmcgK1ogb24gdGhlIGhvcml6b250YWwgd2hlZWxcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGN4LCAxMjgpO1xuICAgICAgY3R4LnJvdGF0ZShNYXRoLlBJIC8gMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMDExMDgnO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCA5MnB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoU3RyaW5nKGQpLCAwLCA0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoYyk7XG4gICAgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0ZXgud3JhcFMgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0ZXgud3JhcFQgPSBUSFJFRS5DbGFtcFRvRWRnZVdyYXBwaW5nO1xuICAgIHRoaXMudGV4dHVyZXMucHVzaCh0ZXgpO1xuICAgIHJldHVybiB0ZXg7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFua0ludGVyaW9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGZsb29yVGV4ID0gdGhpcy5sb2FkVGV4dHVyZSgnYXNzZXRzL3RleHR1cmVzL2JhbmtfZmxvb3IuanBnJywgNSwgNCk7XG4gICAgY29uc3Qgd2FsbFRleCA9IHRoaXMubG9hZFRleHR1cmUoJ2Fzc2V0cy90ZXh0dXJlcy92YXVsdF93YWxsLmpwZycsIDQsIDIpO1xuXG4gICAgLy8gRmxvb3JcbiAgICBjb25zdCBmbG9vciA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMjAsIDE2KSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IG1hcDogZmxvb3JUZXgsIHJvdWdobmVzczogMC40MiwgbWV0YWxuZXNzOiAwLjEgfSlcbiAgICApO1xuICAgIGZsb29yLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgZmxvb3IucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQoZmxvb3IpO1xuXG4gICAgLy8gQmFjayB3YWxsICh3aXRoIGRhcmsgdmF1bHQgYWxjb3ZlIGJlaGluZCBkb29yKVxuICAgIGNvbnN0IHdhbGxNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBtYXA6IHdhbGxUZXgsIHJvdWdobmVzczogMC41NSwgbWV0YWxuZXNzOiAwLjEyIH0pO1xuICAgIGNvbnN0IGxlZnRXYWxsU2VnID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDcuMiwgNy41LCAwLjUpLCB3YWxsTWF0KTtcbiAgICBsZWZ0V2FsbFNlZy5wb3NpdGlvbi5zZXQoLTUuMywgMy43NSwgLTMuOSk7XG4gICAgbGVmdFdhbGxTZWcucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQobGVmdFdhbGxTZWcpO1xuXG4gICAgY29uc3QgcmlnaHRXYWxsU2VnID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDcuMiwgNy41LCAwLjUpLCB3YWxsTWF0KTtcbiAgICByaWdodFdhbGxTZWcucG9zaXRpb24uc2V0KDUuMywgMy43NSwgLTMuOSk7XG4gICAgcmlnaHRXYWxsU2VnLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHJpZ2h0V2FsbFNlZyk7XG5cbiAgICBjb25zdCB0b3BXYWxsU2VnID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDQuMCwgMy44LCAwLjUpLCB3YWxsTWF0KTtcbiAgICB0b3BXYWxsU2VnLnBvc2l0aW9uLnNldCgwLCA1LjY1LCAtMy45KTtcbiAgICB0b3BXYWxsU2VnLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRvcFdhbGxTZWcpO1xuXG4gICAgLy8gU2lkZSB3YWxscyBmb3Igd2FybSBlbmNsb3NlZCBpc29tZXRyaWMgcm9vbVxuICAgIGNvbnN0IHNpZGVXYWxsTCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjUsIDcuNSwgMTQpLCB3YWxsTWF0KTtcbiAgICBzaWRlV2FsbEwucG9zaXRpb24uc2V0KC04LjYsIDMuNzUsIDIuNSk7XG4gICAgc2lkZVdhbGxMLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHNpZGVXYWxsTCk7XG5cbiAgICAvLyBCcmFzcyBjaGFpci1yYWlsIG1vbGRpbmdzXG4gICAgY29uc3QgdHJpbUwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoNi44LCAwLjE0LCAwLjYyKSwgdGhpcy5icmFzc01hdCk7XG4gICAgdHJpbUwucG9zaXRpb24uc2V0KC01LjMsIDIuNCwgLTMuODUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRyaW1MKTtcbiAgICBjb25zdCB0cmltUiA9IHRyaW1MLmNsb25lKCk7XG4gICAgdHJpbVIucG9zaXRpb24ueCA9IDUuMztcbiAgICB0aGlzLnNjZW5lLmFkZCh0cmltUik7XG5cbiAgICAvLyBSZWNlc3NlZCBHb2xkZW4gVHJlYXN1cmUgQ2hhbWJlciBiZWhpbmQgVmF1bHQgRG9vclxuICAgIGNvbnN0IGFsY292ZUJhY2sgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgIG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg0LjIsIDQuMiwgMC4zKSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnIzRlMzMxNScsXG4gICAgICAgIGVtaXNzaXZlOiAnIzljNjQxNCcsXG4gICAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjU1LFxuICAgICAgICByb3VnaG5lc3M6IDAuNCxcbiAgICAgICAgbWV0YWxuZXNzOiAwLjcsXG4gICAgICB9KVxuICAgICk7XG4gICAgYWxjb3ZlQmFjay5wb3NpdGlvbi5zZXQoMCwgMi4xLCAtNS42KTtcbiAgICB0aGlzLnNjZW5lLmFkZChhbGNvdmVCYWNrKTtcblxuICAgIC8vIFN0YWNrZWQgZ29sZCBidWxsaW9uIGJhcnMgaW5zaWRlIHRoZSB2YXVsdCBjaGFtYmVyXG4gICAgY29uc3QgZ29sZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyNmZmQ2NTInLFxuICAgICAgZW1pc3NpdmU6ICcjZmZhYTE4JyxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjQ1LFxuICAgICAgcm91Z2huZXNzOiAwLjIsXG4gICAgICBtZXRhbG5lc3M6IDAuOTUsXG4gICAgfSk7XG4gICAgY29uc3QgYmFyR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuNjUsIDAuMjQsIDAuMzIpO1xuICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IDQ7IHJvdysrKSB7XG4gICAgICBmb3IgKGxldCBjb2wgPSAwOyBjb2wgPCA0IC0gcm93OyBjb2wrKykge1xuICAgICAgICBjb25zdCBiYXIgPSBuZXcgVEhSRUUuTWVzaChiYXJHZW8sIGdvbGRNYXQpO1xuICAgICAgICBiYXIucG9zaXRpb24uc2V0KChjb2wgLSAoMyAtIHJvdykgKiAwLjUpICogMC43MiwgMC4zMiArIHJvdyAqIDAuMjUsIC00Ljg1KTtcbiAgICAgICAgdGhpcy5zY2VuZS5hZGQoYmFyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdGVhbSBwaXBlcyBmbGFua2luZyB0aGUgdmF1bHQgZG9vciAodmVudCBzdGVhbSBvbiBtaXN0YWtlIC8gdW5sb2NrKVxuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0yLjQ1LCAyLjQ1XSkge1xuICAgICAgY29uc3QgcGlwZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMTMsIDAuMTMsIDUuMiwgMTYpLCB0aGlzLmRhcmtCcm9uemVNYXQpO1xuICAgICAgcGlwZS5wb3NpdGlvbi5zZXQoc3gsIDIuNiwgLTMuNDUpO1xuICAgICAgcGlwZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHBpcGUpO1xuXG4gICAgICAvLyBOb3p6bGUgcG9pbnRpbmcgZm9yd2FyZC1kb3dud2FyZFxuICAgICAgY29uc3Qgbm96emxlID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkN5bGluZGVyR2VvbWV0cnkoMC4wOSwgMC4xNSwgMC4zOCwgMTYpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICAgIG5venpsZS5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgICBub3p6bGUucG9zaXRpb24uc2V0KHN4LCAyLjM1LCAtMy4yMik7XG4gICAgICB0aGlzLnNjZW5lLmFkZChub3p6bGUpO1xuXG4gICAgICAvLyBCcmFzcyBwcmVzc3VyZSBnYXVnZSByaW5nXG4gICAgICBjb25zdCBjb2xsYXIgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuVG9ydXNHZW9tZXRyeSgwLjE3LCAwLjA0LCAxMCwgMTgpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICAgIGNvbGxhci5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgICBjb2xsYXIucG9zaXRpb24uc2V0KHN4LCAzLjIsIC0zLjQ1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGNvbGxhcik7XG4gICAgfVxuXG4gICAgLy8gV2FybSB3YWxsIGdhcyBsYW1wc1xuICAgIGNvbnN0IGxhbXBHbG93TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAnI2ZmZjJjYycsXG4gICAgICBlbWlzc2l2ZTogJyNmZmI4NGQnLFxuICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDIuMCxcbiAgICAgIHJvdWdobmVzczogMC4xNSxcbiAgICB9KTtcbiAgICBmb3IgKGNvbnN0IHN4IG9mIFstNC4yLCA0LjJdKSB7XG4gICAgICBjb25zdCBicmFja2V0ID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMTgsIDAuNDUsIDAuMzUpLCB0aGlzLmRhcmtCcm9uemVNYXQpO1xuICAgICAgYnJhY2tldC5wb3NpdGlvbi5zZXQoc3gsIDMuNTUsIC0zLjU1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGJyYWNrZXQpO1xuXG4gICAgICBjb25zdCBnbG9iZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjIyLCAxNiwgMTIpLCBsYW1wR2xvd01hdCk7XG4gICAgICBnbG9iZS5wb3NpdGlvbi5zZXQoc3gsIDMuODIsIC0zLjM4KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGdsb2JlKTtcblxuICAgICAgY29uc3QgY2FwID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkNvbmVHZW9tZXRyeSgwLjI2LCAwLjE4LCAxNiksIHRoaXMuYnJhc3NNYXQpO1xuICAgICAgY2FwLnBvc2l0aW9uLnNldChzeCwgNC4wNiwgLTMuMzgpO1xuICAgICAgdGhpcy5zY2VuZS5hZGQoY2FwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU29ydGluZ1RhYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhYmxlR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICB0YWJsZUdyb3VwLnBvc2l0aW9uLnNldCgwLCAwLCBUQUJMRV9aKTtcblxuICAgIC8vIE1haW4gbWFob2dhbnkgdGFibGV0b3Agc2xhYlxuICAgIGNvbnN0IHRvcFNsYWIgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoNi42LCAwLjIyLCAzLjIpLCB0aGlzLndvb2RNYXQpO1xuICAgIHRvcFNsYWIucG9zaXRpb24uc2V0KDAsIFRBQkxFX1kgLSAwLjExLCAwKTtcbiAgICB0b3BTbGFiLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRvcFNsYWIucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGFibGVHcm91cC5hZGQodG9wU2xhYik7XG5cbiAgICAvLyBCcmFzcyBwZXJpbWV0ZXIgZWRnZSByYWlsc1xuICAgIGNvbnN0IGZyb250UmFpbCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg2LjcyLCAwLjI2LCAwLjEwKSwgdGhpcy5icmFzc01hdCk7XG4gICAgZnJvbnRSYWlsLnBvc2l0aW9uLnNldCgwLCBUQUJMRV9ZIC0gMC4xMCwgMS42Mik7XG4gICAgdGFibGVHcm91cC5hZGQoZnJvbnRSYWlsKTtcblxuICAgIGNvbnN0IGJhY2tSYWlsID0gZnJvbnRSYWlsLmNsb25lKCk7XG4gICAgYmFja1JhaWwucG9zaXRpb24ueiA9IC0xLjYyO1xuICAgIHRhYmxlR3JvdXAuYWRkKGJhY2tSYWlsKTtcblxuICAgIGNvbnN0IGxlZnRSYWlsID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMTAsIDAuMjYsIDMuMzQpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICBsZWZ0UmFpbC5wb3NpdGlvbi5zZXQoLTMuMzIsIFRBQkxFX1kgLSAwLjEwLCAwKTtcbiAgICB0YWJsZUdyb3VwLmFkZChsZWZ0UmFpbCk7XG5cbiAgICBjb25zdCByaWdodFJhaWwgPSBsZWZ0UmFpbC5jbG9uZSgpO1xuICAgIHJpZ2h0UmFpbC5wb3NpdGlvbi54ID0gMy4zMjtcbiAgICB0YWJsZUdyb3VwLmFkZChyaWdodFJhaWwpO1xuXG4gICAgLy8gNCBTdHVyZHkgTGVncyB3aXRoIGJyYXNzIGZlZXRcbiAgICBjb25zdCBsZWdHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjE0LCAwLjExLCBUQUJMRV9ZIC0gMC4xOCwgMTQpO1xuICAgIGNvbnN0IGZvb3RHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjE2LCAwLjE4LCAwLjE2LCAxNCk7XG4gICAgZm9yIChjb25zdCBbbHgsIGx6XSBvZiBbWy0yLjk1LCAtMS4yNV0sIFsyLjk1LCAtMS4yNV0sIFstMi45NSwgMS4yNV0sIFsyLjk1LCAxLjI1XV0pIHtcbiAgICAgIGNvbnN0IGxlZyA9IG5ldyBUSFJFRS5NZXNoKGxlZ0dlbywgdGhpcy53b29kTWF0KTtcbiAgICAgIGxlZy5wb3NpdGlvbi5zZXQobHgsIChUQUJMRV9ZIC0gMC4xOCkgKiAwLjUsIGx6KTtcbiAgICAgIGxlZy5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIGxlZy5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRhYmxlR3JvdXAuYWRkKGxlZyk7XG5cbiAgICAgIGNvbnN0IGZvb3QgPSBuZXcgVEhSRUUuTWVzaChmb290R2VvLCB0aGlzLmJyYXNzTWF0KTtcbiAgICAgIGZvb3QucG9zaXRpb24uc2V0KGx4LCAwLjA4LCBseik7XG4gICAgICB0YWJsZUdyb3VwLmFkZChmb290KTtcbiAgICB9XG5cbiAgICAvLyBUaHJlZSBwbGFjZS12YWx1ZSBzb3J0aW5nIHRyYXlzIChIdW5kcmVkcywgVGVucywgT25lcylcbiAgICBjb25zdCB0cmF5Q29uZmlnczogQXJyYXk8eyBrZXk6IEJsb2NrVHlwZTsgdGl0bGU6IHN0cmluZzsgdmFsdWU6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsga2V5OiAnaHVuZHJlZCcsIHRpdGxlOiAnSFVORFJFRFMnLCB2YWx1ZTogJzEwMCcgfSxcbiAgICAgIHsga2V5OiAndGVuJywgdGl0bGU6ICdURU5TJywgdmFsdWU6ICcxMCcgfSxcbiAgICAgIHsga2V5OiAnb25lJywgdGl0bGU6ICdPTkVTJywgdmFsdWU6ICcxJyB9LFxuICAgIF07XG5cbiAgICBjb25zdCB0cmF5RmVsdE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogJyMxNzM4MzYnLFxuICAgICAgcm91Z2huZXNzOiAwLjgyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBjZmcgb2YgdHJheUNvbmZpZ3MpIHtcbiAgICAgIGNvbnN0IHR4ID0gVFJBWV9YW2NmZy5rZXldO1xuXG4gICAgICAvLyBJbnNldCBkYXJrIHRlYWwgdmVsdmV0L2ZlbHQgbWF0IGZvciBoaWdoIGNvbnRyYXN0IHVuZGVyIGdsb3dpbmcgdHVycXVvaXNlIGJsb2Nrc1xuICAgICAgY29uc3QgZmVsdCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgxLjgyLCAwLjAzLCAyLjM1KSwgdHJheUZlbHRNYXQpO1xuICAgICAgZmVsdC5wb3NpdGlvbi5zZXQodHgsIFRBQkxFX1kgKyAwLjAxNSwgLTAuMDUpO1xuICAgICAgZmVsdC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRhYmxlR3JvdXAuYWRkKGZlbHQpO1xuXG4gICAgICAvLyBCcmFzcyB0cmF5IGJvcmRlciBiYXJzXG4gICAgICBjb25zdCBiVG9wID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDEuOTAsIDAuMDYsIDAuMDcpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICAgIGJUb3AucG9zaXRpb24uc2V0KHR4LCBUQUJMRV9ZICsgMC4wMywgLTEuMjMpO1xuICAgICAgdGFibGVHcm91cC5hZGQoYlRvcCk7XG4gICAgICBjb25zdCBiQm90ID0gYlRvcC5jbG9uZSgpO1xuICAgICAgYkJvdC5wb3NpdGlvbi56ID0gMS4xMztcbiAgICAgIHRhYmxlR3JvdXAuYWRkKGJCb3QpO1xuXG4gICAgICBjb25zdCBiU2lkZUwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4wNywgMC4wNiwgMi40MiksIHRoaXMuYnJhc3NNYXQpO1xuICAgICAgYlNpZGVMLnBvc2l0aW9uLnNldCh0eCAtIDAuOTIsIFRBQkxFX1kgKyAwLjAzLCAtMC4wNSk7XG4gICAgICB0YWJsZUdyb3VwLmFkZChiU2lkZUwpO1xuICAgICAgY29uc3QgYlNpZGVSID0gYlNpZGVMLmNsb25lKCk7XG4gICAgICBiU2lkZVIucG9zaXRpb24ueCA9IHR4ICsgMC45MjtcbiAgICAgIHRhYmxlR3JvdXAuYWRkKGJTaWRlUik7XG5cbiAgICAgIC8vIEZyb250IGJyYXNzIGxhYmVsIHBsYXF1ZVxuICAgICAgY29uc3QgcGxhcXVlVGV4ID0gdGhpcy5jcmVhdGVQbGFxdWVUZXh0dXJlKGNmZy50aXRsZSwgY2ZnLnZhbHVlKTtcbiAgICAgIGNvbnN0IHBsYXF1ZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgICBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgxLjYyLCAwLjM2KSxcbiAgICAgICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgbWFwOiBwbGFxdWVUZXgsIHJvdWdobmVzczogMC4zNSwgbWV0YWxuZXNzOiAwLjMgfSlcbiAgICAgICk7XG4gICAgICBwbGFxdWUucm90YXRpb24ueCA9IC1NYXRoLlBJICogMC40MDtcbiAgICAgIHBsYXF1ZS5wb3NpdGlvbi5zZXQodHgsIFRBQkxFX1kgKyAwLjA1LCAxLjM4KTtcbiAgICAgIHRhYmxlR3JvdXAuYWRkKHBsYXF1ZSk7XG5cbiAgICAgIC8vIFN1YnRsZSBnbG93aW5nIHR1cnF1b2lzZSBob3Zlci9zZWxlY3Rpb24gaGlnaGxpZ2h0IGZyYW1lXG4gICAgICBjb25zdCBobE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnIzIyZmZlMCcsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBobCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDEuOTIsIDIuNDQpLCBobE1hdCk7XG4gICAgICBobC5yb3RhdGlvbi54ID0gLU1hdGguUEkgLyAyO1xuICAgICAgaGwucG9zaXRpb24uc2V0KHR4LCBUQUJMRV9ZICsgMC4wMzUsIFRBQkxFX1ogLSAwLjA1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKGhsKTtcbiAgICAgIHRoaXMudHJheUhpZ2hsaWdodFJpbmdzW2NmZy5rZXldID0gaGw7XG5cbiAgICAgIC8vIEludmlzaWJsZSByYXljYXN0IGhpdCBwbGFuZSBmb3IgcmVsaWFibGUgY2xpY2svZHJhZ1xuICAgICAgY29uc3QgaGl0UGxhbmUgPSBuZXcgVEhSRUUuTWVzaChcbiAgICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMS45OCwgMi43NSksXG4gICAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IHZpc2libGU6IGZhbHNlIH0pXG4gICAgICApO1xuICAgICAgaGl0UGxhbmUucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICAgIGhpdFBsYW5lLnBvc2l0aW9uLnNldCh0eCwgVEFCTEVfWSArIDAuMDUsIFRBQkxFX1opO1xuICAgICAgdGhpcy5zY2VuZS5hZGQoaGl0UGxhbmUpO1xuICAgICAgdGhpcy50cmF5SGl0UGxhbmVzLnB1c2goeyB0cmF5OiBjZmcua2V5LCBtZXNoOiBoaXRQbGFuZSB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0YWJsZUdyb3VwKTtcblxuICAgIC8vIEJsb2NrIGNvbnRhaW5lciBncm91cHNcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJsb2NrR3JvdXBzLmh1bmRyZWQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuYmxvY2tHcm91cHMudGVuKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJsb2NrR3JvdXBzLm9uZSk7XG5cbiAgICAvLyBEcmFnIGd1aWRlIGJlYW1cbiAgICB0aGlzLmRyYWdCZWFtID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjA0LCAwLjA0LCAxLCAxMCksXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyMzMmZmZTYnLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC43IH0pXG4gICAgKTtcbiAgICB0aGlzLmRyYWdCZWFtLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRyYWdCZWFtKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaWdpdFdoZWVscygpOiB2b2lkIHtcbiAgICAvLyBSaXZldGVkIGJyYXNzIGRpZ2l0LXdoZWVsIGhvdXNpbmcgbW91bnRlZCByaWdodCBhYm92ZSB0aGUgdmF1bHQgZG9vclxuICAgIGNvbnN0IGhvdXNpbmcgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICBob3VzaW5nLnBvc2l0aW9uLnNldCgwLCA0LjQ1LCAtMy4yOCk7XG5cbiAgICBjb25zdCBib3hCYWNrID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDMuNCwgMS4yNSwgMC43MiksIHRoaXMuZGFya0Jyb256ZU1hdCk7XG4gICAgYm94QmFjay5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBob3VzaW5nLmFkZChib3hCYWNrKTtcblxuICAgIGNvbnN0IGJyYXNzVHJpbVRvcCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgzLjU2LCAwLjE0LCAwLjg0KSwgdGhpcy5icmFzc01hdCk7XG4gICAgYnJhc3NUcmltVG9wLnBvc2l0aW9uLnkgPSAwLjY0O1xuICAgIGhvdXNpbmcuYWRkKGJyYXNzVHJpbVRvcCk7XG5cbiAgICBjb25zdCBicmFzc1RyaW1Cb3QgPSBicmFzc1RyaW1Ub3AuY2xvbmUoKTtcbiAgICBicmFzc1RyaW1Cb3QucG9zaXRpb24ueSA9IC0wLjY0O1xuICAgIGhvdXNpbmcuYWRkKGJyYXNzVHJpbUJvdCk7XG5cbiAgICAvLyBUdXJxdW9pc2UgZ2xvd2luZyBpbmRpY2F0b3IgYmFyIGFjcm9zcyBjZW50ZXIgb2YgdGhlIDMgd2hlZWxzXG4gICAgY29uc3QgcG9pbnRlckwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KDAuMDksIDAuMjIsIDgpLCB0aGlzLnR1cnFDb3JlTWF0KTtcbiAgICBwb2ludGVyTC5yb3RhdGlvbi56ID0gLU1hdGguUEkgLyAyO1xuICAgIHBvaW50ZXJMLnBvc2l0aW9uLnNldCgtMS42MiwgMCwgMC40NCk7XG4gICAgaG91c2luZy5hZGQocG9pbnRlckwpO1xuXG4gICAgY29uc3QgcG9pbnRlclIgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQ29uZUdlb21ldHJ5KDAuMDksIDAuMjIsIDgpLCB0aGlzLnR1cnFDb3JlTWF0KTtcbiAgICBwb2ludGVyUi5yb3RhdGlvbi56ID0gTWF0aC5QSSAvIDI7XG4gICAgcG9pbnRlclIucG9zaXRpb24uc2V0KDEuNjIsIDAsIDAuNDQpO1xuICAgIGhvdXNpbmcuYWRkKHBvaW50ZXJSKTtcblxuICAgIGNvbnN0IGRydW1UZXggPSB0aGlzLmNyZWF0ZURpZ2l0RHJ1bVRleHR1cmUoKTtcbiAgICBjb25zdCBkcnVtTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogZHJ1bVRleCxcbiAgICAgIHJvdWdobmVzczogMC4zNSxcbiAgICAgIG1ldGFsbmVzczogMC4xNSxcbiAgICB9KTtcbiAgICBjb25zdCBzaWRlQ2FwTWF0ID0gdGhpcy5icmFzc01hdDtcblxuICAgIC8vIDMgc3Bpbm5pbmcgd2hlZWxzOiBIdW5kcmVkcyAoLTAuOTUpLCBUZW5zICgwKSwgT25lcyAoKzAuOTUpXG4gICAgY29uc3Qgd2hlZWxHZW8gPSBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeSgwLjUwLCAwLjUwLCAwLjc2LCAzMCwgMSwgZmFsc2UpO1xuICAgIHdoZWVsR2VvLnJvdGF0ZVooTWF0aC5QSSAvIDIpOyAvLyBjeWxpbmRlciBheGlzIGFsb25nIFggc28gcm90YXRpbmcgYXJvdW5kIFggc3BpbnMgZGlnaXRzIHZlcnRpY2FsbHkhXG5cbiAgICBjb25zdCB4cyA9IFstMC45NiwgMCwgMC45Nl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHdoZWVsID0gbmV3IFRIUkVFLk1lc2god2hlZWxHZW8sIFtkcnVtTWF0LCBzaWRlQ2FwTWF0LCBzaWRlQ2FwTWF0XSk7XG4gICAgICB3aGVlbC5wb3NpdGlvbi5zZXQoeHNbaV0sIDAsIDAuMTIpO1xuICAgICAgaG91c2luZy5hZGQod2hlZWwpO1xuICAgICAgdGhpcy5kaWdpdFdoZWVscy5wdXNoKHdoZWVsKTtcblxuICAgICAgLy8gRGl2aWRlciByaW5nIGJldHdlZW4gd2hlZWxzXG4gICAgICBpZiAoaSA8IDIpIHtcbiAgICAgICAgY29uc3QgZGl2ID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMTAsIDEuMTYsIDAuODIpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICAgICAgZGl2LnBvc2l0aW9uLnNldCh4c1tpXSArIDAuNDgsIDAsIDAuMDYpO1xuICAgICAgICBob3VzaW5nLmFkZChkaXYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2NlbmUuYWRkKGhvdXNpbmcpO1xuICAgIHRoaXMuc2V0RGlnaXRUYXJnZXQoMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU9uZUJsb2NrTWVzaCgpOiBUSFJFRS5Hcm91cCB7XG4gICAgY29uc3QgZyA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIGNvbnN0IGZyYW1lID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMjUsIDAuMjUsIDAuMjUpLCB0aGlzLmJyYXNzTWF0KTtcbiAgICBmcmFtZS5wb3NpdGlvbi55ID0gMC4xMjU7XG4gICAgZnJhbWUuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgZnJhbWUucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgZy5hZGQoZnJhbWUpO1xuXG4gICAgY29uc3QgY29yZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjIwLCAwLjI3LCAwLjIwKSwgdGhpcy50dXJxQ29yZU1hdCk7XG4gICAgY29yZS5wb3NpdGlvbi55ID0gMC4xMzU7XG4gICAgZy5hZGQoY29yZSk7XG5cbiAgICBjb25zdCBjb3JlWCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjI3LCAwLjIwLCAwLjIwKSwgdGhpcy50dXJxQ29yZU1hdCk7XG4gICAgY29yZVgucG9zaXRpb24ueSA9IDAuMTI1O1xuICAgIGcuYWRkKGNvcmVYKTtcblxuICAgIGNvbnN0IGNvcmVaID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMjAsIDAuMjAsIDAuMjcpLCB0aGlzLnR1cnFDb3JlTWF0KTtcbiAgICBjb3JlWi5wb3NpdGlvbi55ID0gMC4xMjU7XG4gICAgZy5hZGQoY29yZVopO1xuICAgIHJldHVybiBnO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUZW5Sb2RNZXNoKCk6IFRIUkVFLkdyb3VwIHtcbiAgICBjb25zdCBnID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgLy8gTWFpbiBzZWdtZW50ZWQgcm9kIGx5aW5nIGFsb25nIFogKGxlbmd0aCAxLjU2KVxuICAgIGNvbnN0IHJvZCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMTcsIDAuMTcsIDEuNTQpLFxuICAgICAgW3RoaXMudGVuUm9kTWF0LCB0aGlzLnRlblJvZE1hdCwgdGhpcy50ZW5Sb2RNYXQsIHRoaXMudGVuUm9kTWF0LCB0aGlzLmJyYXNzTWF0LCB0aGlzLmJyYXNzTWF0XVxuICAgICk7XG4gICAgcm9kLnBvc2l0aW9uLnkgPSAwLjA4NTtcbiAgICByb2QuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgcm9kLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGcuYWRkKHJvZCk7XG5cbiAgICAvLyBCcmFzcyBlbmQgY2xhc3BzXG4gICAgY29uc3QgY2FwR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuMTksIDAuMTksIDAuMDgpO1xuICAgIGNvbnN0IGNhcEYgPSBuZXcgVEhSRUUuTWVzaChjYXBHZW8sIHRoaXMuYnJhc3NNYXQpO1xuICAgIGNhcEYucG9zaXRpb24uc2V0KDAsIDAuMDk1LCAwLjc4KTtcbiAgICBnLmFkZChjYXBGKTtcbiAgICBjb25zdCBjYXBCID0gY2FwRi5jbG9uZSgpO1xuICAgIGNhcEIucG9zaXRpb24ueiA9IC0wLjc4O1xuICAgIGcuYWRkKGNhcEIpO1xuICAgIHJldHVybiBnO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdW5kcmVkRmxhdE1lc2goKTogVEhSRUUuR3JvdXAge1xuICAgIGNvbnN0IGcgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICAvLyBPdXRlciBicmFzcyByaW0gZnJhbWVcbiAgICBjb25zdCBwbGF0ZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLkJveEdlb21ldHJ5KDEuNDIsIDAuMTMsIDEuNDIpLFxuICAgICAgW3RoaXMuYnJhc3NNYXQsIHRoaXMuYnJhc3NNYXQsIHRoaXMuaHVuZHJlZFRvcE1hdCwgdGhpcy5icmFzc01hdCwgdGhpcy5icmFzc01hdCwgdGhpcy5icmFzc01hdF1cbiAgICApO1xuICAgIHBsYXRlLnBvc2l0aW9uLnkgPSAwLjA2NTtcbiAgICBwbGF0ZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBwbGF0ZS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICBnLmFkZChwbGF0ZSk7XG4gICAgcmV0dXJuIGc7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmxvY2tQb29scygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmNyZWF0ZUh1bmRyZWRGbGF0TWVzaCgpO1xuICAgICAgbS52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLmJsb2NrR3JvdXBzLmh1bmRyZWQuYWRkKG0pO1xuICAgICAgdGhpcy5ibG9ja1Bvb2xzLmh1bmRyZWQucHVzaChtKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5jcmVhdGVUZW5Sb2RNZXNoKCk7XG4gICAgICBtLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuYmxvY2tHcm91cHMudGVuLmFkZChtKTtcbiAgICAgIHRoaXMuYmxvY2tQb29scy50ZW4ucHVzaChtKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzMDsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5jcmVhdGVPbmVCbG9ja01lc2goKTtcbiAgICAgIG0udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5ibG9ja0dyb3Vwcy5vbmUuYWRkKG0pO1xuICAgICAgdGhpcy5ibG9ja1Bvb2xzLm9uZS5wdXNoKG0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRWZnhQb29scygpOiB2b2lkIHtcbiAgICAvLyAxNCBwb29sZWQgZmx5aW5nIGJsb2NrcyBmb3IgYnVuZGxlIC8gYnJlYWstYXBhcnQgYXJjc1xuICAgIGNvbnN0IGZseUdlbyA9IG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjI0LCAwLjI0LCAwLjI0KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChmbHlHZW8sIHRoaXMudHVycUNvcmVNYXQpO1xuICAgICAgbWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjZW5lLmFkZChtZXNoKTtcbiAgICAgIHRoaXMuZmx5aW5nQmxvY2tzLnB1c2goe1xuICAgICAgICBtZXNoLFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgICB0OiAwLFxuICAgICAgICBkdXJhdGlvbjogMC40NSxcbiAgICAgICAgc3RhcnQ6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgICAgIGVuZDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgYXJjSGVpZ2h0OiAxLjAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAzMiBwb29sZWQgc3RlYW0gcHVmZnNcbiAgICBjb25zdCBzdGVhbUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjIyLCAxMCwgOCk7XG4gICAgY29uc3Qgc3RlYW1NYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjZjVlZmU2JyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC42NSxcbiAgICAgIHJvdWdobmVzczogMC45NSxcbiAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzI7IGkrKykge1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKHN0ZWFtR2VvLCBzdGVhbU1hdC5jbG9uZSgpKTtcbiAgICAgIG1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2VuZS5hZGQobWVzaCk7XG4gICAgICB0aGlzLnN0ZWFtUHVmZnMucHVzaCh7XG4gICAgICAgIG1lc2gsXG4gICAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4wLFxuICAgICAgICBiYXNlU2NhbGU6IDEuMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFR1cnF1b2lzZSBleHBhbmRpbmcgcHVsc2UgcmluZyBvbiB0YWJsZXRvcFxuICAgIHRoaXMucHVsc2VSaW5nID0gbmV3IFRIUkVFLk1lc2goXG4gICAgICBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuMzUsIDAuNTUsIDMyKSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnIzIwZmZlMCcsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSlcbiAgICApO1xuICAgIHRoaXMucHVsc2VSaW5nLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5wdWxzZVJpbmcucG9zaXRpb24uc2V0KDAsIFRBQkxFX1kgKyAwLjA2LCBUQUJMRV9aKTtcbiAgICB0aGlzLnB1bHNlUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5wdWxzZVJpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkR2xiTW9kZWxzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gICAgY29uc3QgW2Rvb3JHbHRmLCBrZWVwZXJHbHRmLCB0b25nc0dsdGYsIHNwcmluZ0dsdGYsIGNvZ0dsdGZdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy92YXVsdF9kb29yLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy92YXVsdF9rZWVwZXIuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2JyYXNzX3RvbmdzLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9zcHJpbmdfYXNzaXN0YW50LmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9icmFzc19jb2cuZ2xiJyksXG4gICAgXSk7XG5cbiAgICBjb25zdCBlbmFibGVTaGFkb3dzID0gKG9iajogVEhSRUUuT2JqZWN0M0QpID0+IHtcbiAgICAgIG9iai50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgICAgaWYgKGNoaWxkIGluc3RhbmNlb2YgVEhSRUUuTWVzaCkge1xuICAgICAgICAgIGNoaWxkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgIGNoaWxkLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgLy8gMS4gVmF1bHQgRG9vclxuICAgIHRoaXMudmF1bHREb29yUm9vdCA9IGRvb3JHbHRmLnNjZW5lO1xuICAgIGVuYWJsZVNoYWRvd3ModGhpcy52YXVsdERvb3JSb290KTtcbiAgICB0aGlzLnZhdWx0RG9vclJvb3QucG9zaXRpb24uc2V0KDAsIDAuMDQsIC0zLjU1KTtcbiAgICB0aGlzLmRvb3JIaW5nZSA9IHRoaXMudmF1bHREb29yUm9vdC5nZXRPYmplY3RCeU5hbWUoJ0Rvb3JIaW5nZScpID8/IG51bGw7XG4gICAgdGhpcy5sb2NrV2hlZWwgPSB0aGlzLnZhdWx0RG9vclJvb3QuZ2V0T2JqZWN0QnlOYW1lKCdMb2NrV2hlZWwnKSA/PyBudWxsO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMudmF1bHREb29yUm9vdCk7XG5cbiAgICAvLyAyLiBDbG9ja3dvcmsgVmF1bHQgS2VlcGVyIHN0YW5kaW5nIGF0dGVudGl2ZWx5IGJlaGluZCBsZWZ0LWNlbnRlciBvZiBzb3J0aW5nIHRhYmxlXG4gICAgdGhpcy5rZWVwZXJSb290ID0ga2VlcGVyR2x0Zi5zY2VuZTtcbiAgICBlbmFibGVTaGFkb3dzKHRoaXMua2VlcGVyUm9vdCk7XG4gICAgdGhpcy5rZWVwZXJSb290LnNjYWxlLnNldFNjYWxhcigxLjIyKTtcbiAgICB0aGlzLmtlZXBlclJvb3QucG9zaXRpb24uc2V0KC0yLjU1LCAwLjAsIC0xLjY1KTtcbiAgICB0aGlzLmtlZXBlclJvb3Qucm90YXRpb24ueSA9IDAuMjg7XG4gICAgdGhpcy5rZWVwZXJIZWFkID0gdGhpcy5rZWVwZXJSb290LmdldE9iamVjdEJ5TmFtZSgnSGVhZFBpdm90JykgPz8gbnVsbDtcbiAgICB0aGlzLmtlZXBlckFybUwgPSB0aGlzLmtlZXBlclJvb3QuZ2V0T2JqZWN0QnlOYW1lKCdBcm1MZWZ0UGl2b3QnKSA/PyBudWxsO1xuICAgIHRoaXMua2VlcGVyQXJtUiA9IHRoaXMua2VlcGVyUm9vdC5nZXRPYmplY3RCeU5hbWUoJ0FybVJpZ2h0UGl2b3QnKSA/PyBudWxsO1xuICAgIHRoaXMua2VlcGVyQ2hlc3RHZWFyID0gdGhpcy5rZWVwZXJSb290LmdldE9iamVjdEJ5TmFtZSgnQ2hlc3RHZWFyJykgPz8gbnVsbDtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmtlZXBlclJvb3QpO1xuXG4gICAgLy8gMy4gQnJhc3MgVG9uZ3MgY3Vyc29yIHRvb2wgaG92ZXJpbmcgb3ZlciB0aGUgc29ydGluZyB0YWJsZVxuICAgIHRoaXMudG9uZ3NSb290ID0gdG9uZ3NHbHRmLnNjZW5lO1xuICAgIGVuYWJsZVNoYWRvd3ModGhpcy50b25nc1Jvb3QpO1xuICAgIHRoaXMudG9uZ3NSb290LnNjYWxlLnNldFNjYWxhcigwLjg4KTtcbiAgICB0aGlzLnRvbmdzUm9vdC5wb3NpdGlvbi5jb3B5KHRoaXMudG9uZ3NUYXJnZXRQb3MpO1xuICAgIHRoaXMudG9uZ3NBcm1MID0gdGhpcy50b25nc1Jvb3QuZ2V0T2JqZWN0QnlOYW1lKCdBcm1MZWZ0UGl2b3QnKSA/PyBudWxsO1xuICAgIHRoaXMudG9uZ3NBcm1SID0gdGhpcy50b25nc1Jvb3QuZ2V0T2JqZWN0QnlOYW1lKCdBcm1SaWdodFBpdm90JykgPz8gbnVsbDtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnRvbmdzUm9vdCk7XG5cbiAgICAvLyA0LiBNZWNoYW5pY2FsIFNwcmluZyBBc3Npc3RhbnQgdHVja2VkIG9uIHJpZ2h0IHNpZGUgb2YgdGFibGVcbiAgICB0aGlzLnNwcmluZ1Jvb3QgPSBzcHJpbmdHbHRmLnNjZW5lO1xuICAgIGVuYWJsZVNoYWRvd3ModGhpcy5zcHJpbmdSb290KTtcbiAgICB0aGlzLnNwcmluZ1Jvb3Quc2NhbGUuc2V0KDEuMTUsIDAuMTUsIDEuMTUpO1xuICAgIHRoaXMuc3ByaW5nUm9vdC5wb3NpdGlvbi5zZXQoMy40NSwgVEFCTEVfWSAtIDAuMTIsIFRBQkxFX1ogKyAwLjE1KTtcbiAgICB0aGlzLnNwcmluZ1Jvb3QudmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuc3ByaW5nUm9vdCk7XG5cbiAgICAvLyA1LiBEZWNvcmF0aXZlIHJvdGF0aW5nIHdhbGwgY29ncyArIDM2IHBvb2xlZCBmaXJld29yayBjb2dzXG4gICAgY29uc3QgY29nQmFzZSA9IGNvZ0dsdGYuc2NlbmU7XG4gICAgZW5hYmxlU2hhZG93cyhjb2dCYXNlKTtcblxuICAgIGNvbnN0IHdhbGxDb2dTcGVjcyA9IFtcbiAgICAgIHsgeDogLTMuMjUsIHk6IDQuMTUsIHo6IC0zLjU1LCBzOiAxLjM1IH0sXG4gICAgICB7IHg6IC00LjE1LCB5OiAzLjE1LCB6OiAtMy41NSwgczogMC45NSB9LFxuICAgICAgeyB4OiAzLjI1LCB5OiA0LjE1LCB6OiAtMy41NSwgczogMS4zNSB9LFxuICAgICAgeyB4OiA0LjE1LCB5OiAzLjE1LCB6OiAtMy41NSwgczogMC45NSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBzcCBvZiB3YWxsQ29nU3BlY3MpIHtcbiAgICAgIGNvbnN0IGMgPSBjb2dCYXNlLmNsb25lKHRydWUpO1xuICAgICAgYy5yb3RhdGlvbi54ID0gTWF0aC5QSSAvIDI7XG4gICAgICBjLnNjYWxlLnNldFNjYWxhcihzcC5zKTtcbiAgICAgIGMucG9zaXRpb24uc2V0KHNwLngsIHNwLnksIHNwLnopO1xuICAgICAgdGhpcy5zY2VuZS5hZGQoYyk7XG4gICAgICB0aGlzLmRlY29yQ29ncy5wdXNoKGMpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3QgYyA9IGNvZ0Jhc2UuY2xvbmUodHJ1ZSk7XG4gICAgICBjLnNjYWxlLnNldFNjYWxhcigwLjMyICsgKGkgJSAzKSAqIDAuMTApO1xuICAgICAgYy52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjZW5lLmFkZChjKTtcbiAgICAgIHRoaXMuY29nUGFydGljbGVzLnB1c2goe1xuICAgICAgICBvYmo6IGMsXG4gICAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICAgIHZlbDogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICAgICAgcm90VmVsOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUHVibGljIGdhbWVwbGF5IHZpc3VhbCBzeW5jIG1ldGhvZHMgLS0tXG5cbiAgc3luY0Jsb2Nrcyhjb3VudHM6IEJsb2NrQ291bnRzKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q291bnRzID0geyAuLi5jb3VudHMgfTtcblxuICAgIC8vIEh1bmRyZWRzOiBuZWF0bHkgc3RhY2tlZCBmbGF0IHBsYXRlcyBpbiBsZWZ0IHRyYXlcbiAgICBjb25zdCBoTWF4ID0gTWF0aC5taW4oY291bnRzLmh1bmRyZWRzLCB0aGlzLmJsb2NrUG9vbHMuaHVuZHJlZC5sZW5ndGgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ibG9ja1Bvb2xzLmh1bmRyZWQubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmJsb2NrUG9vbHMuaHVuZHJlZFtpXTtcbiAgICAgIGlmIChpIDwgaE1heCkge1xuICAgICAgICBtLnZpc2libGUgPSB0cnVlO1xuICAgICAgICAvLyBTdGFjayB2ZXJ0aWNhbGx5IHdpdGggc2xpZ2h0IGFsdGVybmF0aW5nIG9mZnNldCBmb3IgdGFjdGlsZSBkZXB0aFxuICAgICAgICBjb25zdCBzdGFja0lkeCA9IGk7XG4gICAgICAgIGNvbnN0IGppdHRlclggPSAoc3RhY2tJZHggJSAyID09PSAwID8gLTAuMDIgOiAwLjAyKTtcbiAgICAgICAgY29uc3Qgaml0dGVyWiA9IChzdGFja0lkeCAlIDMgPT09IDAgPyAtMC4wMiA6IDAuMDIpO1xuICAgICAgICBtLnBvc2l0aW9uLnNldChcbiAgICAgICAgICBUUkFZX1guaHVuZHJlZCArIGppdHRlclgsXG4gICAgICAgICAgVEFCTEVfWSArIDAuMDM1ICsgc3RhY2tJZHggKiAwLjE0NSxcbiAgICAgICAgICBUQUJMRV9aIC0gMC4wNSArIGppdHRlclpcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG0udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRlbnM6IHJvd3Mgb2YgNSByb2RzICh1cCB0byA0IGxheWVycyBoaWdoLCBuZWF0bHkgdmlzaWJsZSlcbiAgICBjb25zdCB0TWF4ID0gTWF0aC5taW4oY291bnRzLnRlbnMsIHRoaXMuYmxvY2tQb29scy50ZW4ubGVuZ3RoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmxvY2tQb29scy50ZW4ubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmJsb2NrUG9vbHMudGVuW2ldO1xuICAgICAgaWYgKGkgPCB0TWF4KSB7XG4gICAgICAgIG0udmlzaWJsZSA9IHRydWU7XG4gICAgICAgIGNvbnN0IGNvbCA9IGkgJSA1O1xuICAgICAgICBjb25zdCBsYXllciA9IE1hdGguZmxvb3IoaSAvIDUpO1xuICAgICAgICBjb25zdCB4T2ZmID0gKGNvbCAtIDIpICogMC4zMTtcbiAgICAgICAgY29uc3QgeU9mZiA9IFRBQkxFX1kgKyAwLjAzNSArIGxheWVyICogMC4xOTtcbiAgICAgICAgY29uc3Qgek9mZiA9IFRBQkxFX1ogLSAwLjA1ICsgKGxheWVyICUgMiA9PT0gMSA/IDAuMDQgOiAwKTtcbiAgICAgICAgbS5wb3NpdGlvbi5zZXQoVFJBWV9YLnRlbiArIHhPZmYsIHlPZmYsIHpPZmYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbS52aXNpYmxlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT25lczogY3Jpc3AgNS13aWRlIGdyaWQgKHJvd3Mgb2YgNSBzbyAxMCBPbmVzIGNsZWFybHkgZm9ybSAyIGZ1bGwgcm93cyEpXG4gICAgY29uc3Qgb01heCA9IE1hdGgubWluKGNvdW50cy5vbmVzLCB0aGlzLmJsb2NrUG9vbHMub25lLmxlbmd0aCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJsb2NrUG9vbHMub25lLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5ibG9ja1Bvb2xzLm9uZVtpXTtcbiAgICAgIGlmIChpIDwgb01heCkge1xuICAgICAgICBtLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBjb25zdCBjb2wgPSBpICUgNTtcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpIC8gNSkgJSA1O1xuICAgICAgICBjb25zdCBsYXllciA9IE1hdGguZmxvb3IoaSAvIDI1KTtcbiAgICAgICAgY29uc3QgeE9mZiA9IChjb2wgLSAyKSAqIDAuMzM7XG4gICAgICAgIGNvbnN0IHpPZmYgPSAocm93IC0gMikgKiAwLjM4O1xuICAgICAgICBjb25zdCB5T2ZmID0gVEFCTEVfWSArIDAuMDM1ICsgbGF5ZXIgKiAwLjI3O1xuICAgICAgICBtLnBvc2l0aW9uLnNldChUUkFZX1gub25lICsgeE9mZiwgeU9mZiwgVEFCTEVfWiAtIDAuMDUgKyB6T2ZmKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG0udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsID0gY291bnRzLmh1bmRyZWRzICogMTAwICsgY291bnRzLnRlbnMgKiAxMCArIGNvdW50cy5vbmVzO1xuICAgIHRoaXMuc2V0RGlnaXRUYXJnZXQodG90YWwsIGZhbHNlKTtcbiAgfVxuXG4gIHNldERpZ2l0VGFyZ2V0KHZhbHVlOiBudW1iZXIsIGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig5OTksIE1hdGguZmxvb3IodmFsdWUpKSk7XG4gICAgY29uc3QgaCA9IE1hdGguZmxvb3IoY2xhbXBlZCAvIDEwMCk7XG4gICAgY29uc3QgdCA9IE1hdGguZmxvb3IoKGNsYW1wZWQgJSAxMDApIC8gMTApO1xuICAgIGNvbnN0IG8gPSBjbGFtcGVkICUgMTA7XG4gICAgY29uc3QgZGlnaXRzID0gW2gsIHQsIG9dO1xuICAgIGNvbnN0IHN0ZXAgPSAoTWF0aC5QSSAqIDIpIC8gMTA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgLy8gQWxpZ24gZGlnaXQgZCAoY2VudGVyZWQgYXQgdSA9IChkICsgMC41KS8xMCkgdG8gZmFjZSArWiBkaXJlY3RseSB0b3dhcmQgdGhlIGNhbWVyYVxuICAgICAgY29uc3QgdGFyZ2V0ID0gKGRpZ2l0c1tpXSArIDAuNSkgKiBzdGVwO1xuICAgICAgdGhpcy53aGVlbEFuZ2xlVGFyZ2V0W2ldID0gdGFyZ2V0O1xuICAgICAgaWYgKGluc3RhbnQpIHtcbiAgICAgICAgdGhpcy53aGVlbEFuZ2xlQ3VycmVudFtpXSA9IHRhcmdldDtcbiAgICAgICAgaWYgKHRoaXMuZGlnaXRXaGVlbHNbaV0pIHtcbiAgICAgICAgICB0aGlzLmRpZ2l0V2hlZWxzW2ldLnJvdGF0aW9uLnggPSB0YXJnZXQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB0cmlnZ2VyQmxvY2tBY3Rpb24odHJheTogQmxvY2tUeXBlKTogdm9pZCB7XG4gICAgdGhpcy50b25nc1RhcmdldFBvcy5zZXQoVFJBWV9YW3RyYXldLCBUQUJMRV9ZICsgMC43OCwgVEFCTEVfWik7XG4gICAgdGhpcy50b25nc0NsYW1wVGltZXIgPSAwLjIyO1xuICAgIHRoaXMua2VlcGVyQWN0aW9uVGltZXIgPSAwLjM1O1xuICB9XG5cbiAgdHJpZ2dlckJ1bmRsZUVmZmVjdChmcm9tOiAnb25lJyB8ICd0ZW4nKTogdm9pZCB7XG4gICAgY29uc3QgdG86IEJsb2NrVHlwZSA9IGZyb20gPT09ICdvbmUnID8gJ3RlbicgOiAnaHVuZHJlZCc7XG4gICAgY29uc3Qgc3RhcnRYID0gVFJBWV9YW2Zyb21dO1xuICAgIGNvbnN0IGVuZFggPSBUUkFZX1hbdG9dO1xuICAgIGxldCBsYXVuY2hlZCA9IDA7XG4gICAgZm9yIChjb25zdCBmYiBvZiB0aGlzLmZseWluZ0Jsb2Nrcykge1xuICAgICAgaWYgKGxhdW5jaGVkID49IDEwKSBicmVhaztcbiAgICAgIGZiLmFjdGl2ZSA9IHRydWU7XG4gICAgICBmYi50ID0gLWxhdW5jaGVkICogMC4wMjU7XG4gICAgICBmYi5kdXJhdGlvbiA9IDAuMzg7XG4gICAgICBmYi5zdGFydC5zZXQoc3RhcnRYICsgKChsYXVuY2hlZCAlIDUpIC0gMikgKiAwLjI2LCBUQUJMRV9ZICsgMC4xOCwgVEFCTEVfWiArIChsYXVuY2hlZCA+PSA1ID8gMC4zIDogLTAuMykpO1xuICAgICAgZmIuZW5kLnNldChlbmRYLCBUQUJMRV9ZICsgMC4yNSwgVEFCTEVfWik7XG4gICAgICBmYi5hcmNIZWlnaHQgPSAwLjk1ICsgKGxhdW5jaGVkICUgMykgKiAwLjE4O1xuICAgICAgZmIubWVzaC5zY2FsZS5zZXRTY2FsYXIoZnJvbSA9PT0gJ29uZScgPyAwLjkgOiAxLjMpO1xuICAgICAgZmIubWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIGxhdW5jaGVkKys7XG4gICAgfVxuICAgIHRoaXMudHJpZ2dlclB1bHNlUmluZyhlbmRYLCBUQUJMRV9aKTtcbiAgICB0aGlzLnRyaWdnZXJCbG9ja0FjdGlvbih0byk7XG4gICAgdGhpcy50dXJxdW9pc2VXYXNoSW50ZW5zaXR5ID0gTWF0aC5tYXgodGhpcy50dXJxdW9pc2VXYXNoSW50ZW5zaXR5LCAxMCk7XG4gIH1cblxuICB0cmlnZ2VyQnJlYWtFZmZlY3QoZnJvbTogJ3RlbicgfCAnaHVuZHJlZCcpOiB2b2lkIHtcbiAgICBjb25zdCB0bzogQmxvY2tUeXBlID0gZnJvbSA9PT0gJ2h1bmRyZWQnID8gJ3RlbicgOiAnb25lJztcbiAgICBjb25zdCBzdGFydFggPSBUUkFZX1hbZnJvbV07XG4gICAgY29uc3QgZW5kWCA9IFRSQVlfWFt0b107XG4gICAgbGV0IGxhdW5jaGVkID0gMDtcbiAgICBmb3IgKGNvbnN0IGZiIG9mIHRoaXMuZmx5aW5nQmxvY2tzKSB7XG4gICAgICBpZiAobGF1bmNoZWQgPj0gMTApIGJyZWFrO1xuICAgICAgZmIuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIGZiLnQgPSAtbGF1bmNoZWQgKiAwLjAyO1xuICAgICAgZmIuZHVyYXRpb24gPSAwLjM2O1xuICAgICAgZmIuc3RhcnQuc2V0KHN0YXJ0WCwgVEFCTEVfWSArIDAuMjUsIFRBQkxFX1opO1xuICAgICAgZmIuZW5kLnNldChlbmRYICsgKChsYXVuY2hlZCAlIDUpIC0gMikgKiAwLjI4LCBUQUJMRV9ZICsgMC4xOCwgVEFCTEVfWiArIChsYXVuY2hlZCA+PSA1ID8gMC4zIDogLTAuMykpO1xuICAgICAgZmIuYXJjSGVpZ2h0ID0gMC44NSArIChsYXVuY2hlZCAlIDMpICogMC4xNTtcbiAgICAgIGZiLm1lc2guc2NhbGUuc2V0U2NhbGFyKHRvID09PSAnb25lJyA/IDAuODUgOiAxLjI1KTtcbiAgICAgIGZiLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICBsYXVuY2hlZCsrO1xuICAgIH1cbiAgICB0aGlzLnRyaWdnZXJQdWxzZVJpbmcoZW5kWCwgVEFCTEVfWik7XG4gICAgdGhpcy50cmlnZ2VyQmxvY2tBY3Rpb24odG8pO1xuICB9XG5cbiAgdHJpZ2dlclZhdWx0VW5sb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuZG9vck9wZW5UYXJnZXQgPSAxLjA7XG4gICAgdGhpcy53aGVlbFNwaW5Cb29zdCA9IDEyLjA7XG4gICAgdGhpcy50dXJxdW9pc2VXYXNoSW50ZW5zaXR5ID0gMzAuMDtcbiAgICB0aGlzLmtlZXBlckFjdGlvblRpbWVyID0gMS4yO1xuICAgIHRoaXMuc3Bhd25TdGVhbUJ1cnN0KDE0KTtcbiAgICB0aGlzLnNwYXduQ29nRmlyZXdvcmtzKCk7XG4gICAgdGhpcy50cmlnZ2VyUHVsc2VSaW5nKDAsIFRBQkxFX1opO1xuICB9XG5cbiAgcmVzZXRWYXVsdERvb3IoKTogdm9pZCB7XG4gICAgdGhpcy5kb29yT3BlblRhcmdldCA9IDAuMDtcbiAgfVxuXG4gIHRyaWdnZXJNaXN0YWtlRWZmZWN0cygpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXduU3RlYW1CdXJzdCgyNCk7XG4gICAgdGhpcy5zcHJpbmdBbmltVGltZSA9IDA7XG4gICAgaWYgKHRoaXMuc3ByaW5nUm9vdCkge1xuICAgICAgdGhpcy5zcHJpbmdSb290LnZpc2libGUgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclB1bHNlUmluZyh4OiBudW1iZXIsIHo6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHVsc2VSaW5nLnBvc2l0aW9uLnNldCh4LCBUQUJMRV9ZICsgMC4wNiwgeik7XG4gICAgdGhpcy5wdWxzZVJpbmcuc2NhbGUuc2V0U2NhbGFyKDAuNSk7XG4gICAgdGhpcy5wdWxzZVJpbmcudmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5wdWxzZVJpbmdUaW1lciA9IDAuNTU7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1CdXJzdChjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHNwYXduZWQgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnN0ZWFtUHVmZnMpIHtcbiAgICAgIGlmIChzcGF3bmVkID49IGNvdW50KSBicmVhaztcbiAgICAgIGlmIChwLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBzaWRlID0gc3Bhd25lZCAlIDIgPT09IDAgPyAtMSA6IDE7XG4gICAgICBwLmFjdGl2ZSA9IHRydWU7XG4gICAgICBwLmxpZmUgPSAwO1xuICAgICAgcC5tYXhMaWZlID0gMC44NSArIChzcGF3bmVkICUgNSkgKiAwLjE0O1xuICAgICAgcC5iYXNlU2NhbGUgPSAwLjY1ICsgKHNwYXduZWQgJSA0KSAqIDAuMjI7XG4gICAgICBwLm1lc2gucG9zaXRpb24uc2V0KHNpZGUgKiAyLjQ1LCAyLjMyLCAtMy4wNSk7XG4gICAgICBwLnZlbC5zZXQoXG4gICAgICAgIHNpZGUgKiAoMC40ICsgKChzcGF3bmVkICogMzcpICUgMTApICogMC4wOCksXG4gICAgICAgIDAuNTUgKyAoKHNwYXduZWQgKiAxOSkgJSAxMCkgKiAwLjA5LFxuICAgICAgICAxLjY1ICsgKChzcGF3bmVkICogMjMpICUgMTApICogMC4xNFxuICAgICAgKTtcbiAgICAgIHAubWVzaC5zY2FsZS5zZXRTY2FsYXIoMC4zNSk7XG4gICAgICBwLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICBzcGF3bmVkKys7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvZ0ZpcmV3b3JrcygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY29nUGFydGljbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjcCA9IHRoaXMuY29nUGFydGljbGVzW2ldO1xuICAgICAgY3AuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIGNwLmxpZmUgPSAwO1xuICAgICAgY3AubWF4TGlmZSA9IDEuNiArIChpICUgNSkgKiAwLjIyO1xuICAgICAgY3Aub2JqLnBvc2l0aW9uLnNldChcbiAgICAgICAgKChpICUgNykgLSAzKSAqIDAuMzUsXG4gICAgICAgIDIuMSArIChpICUgNCkgKiAwLjI1LFxuICAgICAgICAtMi44NVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGFuZyA9IChpIC8gdGhpcy5jb2dQYXJ0aWNsZXMubGVuZ3RoKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMi4yICsgKGkgJSA1KSAqIDAuNjU7XG4gICAgICBjcC52ZWwuc2V0KFxuICAgICAgICBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICAzLjggKyAoaSAlIDYpICogMC43NSxcbiAgICAgICAgMS44ICsgTWF0aC5zaW4oYW5nKSAqIDEuNFxuICAgICAgKTtcbiAgICAgIGNwLnJvdFZlbC5zZXQoNCArIChpICUgNCkgKiAyLCA1ICsgKGkgJSAzKSAqIDIsIDYgKyAoaSAlIDUpICogMik7XG4gICAgICBjcC5vYmoudmlzaWJsZSA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tIFBvaW50ZXIgSW50ZXJhY3Rpb24gLS0tXG5cbiAgcHJpdmF0ZSByYXljYXN0VHJheShjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHsgdHJheTogQmxvY2tUeXBlIHwgbnVsbDsgcG9pbnQ6IFRIUkVFLlZlY3RvcjMgfCBudWxsIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLnBvaW50ZXJOZGMueCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgIHRoaXMucG9pbnRlck5kYy55ID0gLSgoY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIDIgKyAxO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyTmRjLCB0aGlzLmNhbWVyYSk7XG5cbiAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyh0aGlzLnRyYXlIaXRQbGFuZXMubWFwKCh0KSA9PiB0Lm1lc2gpLCBmYWxzZSk7XG4gICAgY29uc3QgcGxhbmVIaXQgPSB0aGlzLnJheWNhc3Rlci5yYXkuaW50ZXJzZWN0UGxhbmUodGhpcy50YWJsZVBsYW5lLCB0aGlzLnJheUludGVyc2VjdFB0KVxuICAgICAgPyB0aGlzLnJheUludGVyc2VjdFB0LmNsb25lKClcbiAgICAgIDogbnVsbDtcblxuICAgIGlmIChoaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGhpdE9iaiA9IGhpdHNbMF0ub2JqZWN0O1xuICAgICAgY29uc3QgZm91bmQgPSB0aGlzLnRyYXlIaXRQbGFuZXMuZmluZCgodCkgPT4gdC5tZXNoID09PSBoaXRPYmopO1xuICAgICAgcmV0dXJuIHsgdHJheTogZm91bmQgPyBmb3VuZC50cmF5IDogbnVsbCwgcG9pbnQ6IGhpdHNbMF0ucG9pbnQgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgdHJheTogbnVsbCwgcG9pbnQ6IHBsYW5lSGl0IH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbnB1dEVuYWJsZWQpIHJldHVybjtcbiAgICBjb25zdCB7IHRyYXksIHBvaW50IH0gPSB0aGlzLnJheWNhc3RUcmF5KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB0aGlzLmhvdmVyZWRUcmF5ID0gdHJheTtcblxuICAgIGlmIChwb2ludCkge1xuICAgICAgY29uc3QgY3ggPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAocG9pbnQueCwgLTMuMSwgMy4xKTtcbiAgICAgIGNvbnN0IGN6ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKHBvaW50LnosIFRBQkxFX1ogLSAxLjMsIFRBQkxFX1ogKyAxLjMpO1xuICAgICAgdGhpcy50b25nc1RhcmdldFBvcy5zZXQoY3gsIFRBQkxFX1kgKyAodGhpcy5kcmFnQWN0aXZlID8gMC45NSA6IDAuNzgpLCBjeik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJhZ0Zyb21UcmF5KSB7XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0Q2xpZW50Lng7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0Q2xpZW50Lnk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpID4gMTYpIHtcbiAgICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnQWN0aXZlICYmIHRoaXMuZHJhZ0Zyb21UcmF5ICYmIHBvaW50KSB7XG4gICAgICBjb25zdCBzdGFydCA9IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfWFt0aGlzLmRyYWdGcm9tVHJheV0sIFRBQkxFX1kgKyAwLjM1LCBUQUJMRV9aKTtcbiAgICAgIGNvbnN0IGVuZCA9IG5ldyBUSFJFRS5WZWN0b3IzKFxuICAgICAgICBUSFJFRS5NYXRoVXRpbHMuY2xhbXAocG9pbnQueCwgLTMuNSwgMy41KSxcbiAgICAgICAgVEFCTEVfWSArIDAuMzUsXG4gICAgICAgIFRIUkVFLk1hdGhVdGlscy5jbGFtcChwb2ludC56LCBUQUJMRV9aIC0gMS41LCBUQUJMRV9aICsgMS44KVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGRpciA9IGVuZC5jbG9uZSgpLnN1YihzdGFydCk7XG4gICAgICBjb25zdCBsZW4gPSBkaXIubGVuZ3RoKCk7XG4gICAgICBpZiAobGVuID4gMC4xKSB7XG4gICAgICAgIHRoaXMuZHJhZ0JlYW0udmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhZ0JlYW0ucG9zaXRpb24uY29weShzdGFydCkuYWRkU2NhbGVkVmVjdG9yKGRpciwgMC41KTtcbiAgICAgICAgdGhpcy5kcmFnQmVhbS5zY2FsZS5zZXQoMSwgbGVuLCAxKTtcbiAgICAgICAgdGhpcy5kcmFnQmVhbS5xdWF0ZXJuaW9uLnNldEZyb21Vbml0VmVjdG9ycyhuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKSwgZGlyLm5vcm1hbGl6ZSgpKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFnQmVhbS52aXNpYmxlID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5wdXRFbmFibGVkKSByZXR1cm47XG4gICAgaWYgKGUuYnV0dG9uICE9PSAwKSByZXR1cm47XG4gICAgY29uc3QgeyB0cmF5IH0gPSB0aGlzLnJheWNhc3RUcmF5KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICBpZiAodHJheSkge1xuICAgICAgdGhpcy5kcmFnRnJvbVRyYXkgPSB0cmF5O1xuICAgICAgdGhpcy5kcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdTdGFydENsaWVudCA9IHsgeDogZS5jbGllbnRYLCB5OiBlLmNsaWVudFkgfTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUcmF5ID0gdHJheTtcbiAgICAgIHRoaXMudG9uZ3NDbGFtcFRpbWVyID0gMC4yNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5wdXRFbmFibGVkIHx8ICF0aGlzLmRyYWdGcm9tVHJheSkgcmV0dXJuO1xuICAgIGNvbnN0IGZyb20gPSB0aGlzLmRyYWdGcm9tVHJheTtcbiAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5kcmFnQWN0aXZlO1xuICAgIHRoaXMuZHJhZ0Zyb21UcmF5ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdCZWFtLnZpc2libGUgPSBmYWxzZTtcblxuICAgIGNvbnN0IHsgdHJheSwgcG9pbnQgfSA9IHRoaXMucmF5Y2FzdFRyYXkoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGlmICghd2FzRHJhZykge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25UcmF5Q2xpY2soZnJvbSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRyYXkgJiYgdHJheSAhPT0gZnJvbSkge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EcmFnVHJhbnNmZXIoZnJvbSwgdHJheSk7XG4gICAgfSBlbHNlIGlmICghdHJheSAmJiBwb2ludCAmJiAoTWF0aC5hYnMocG9pbnQueCkgPiAzLjIgfHwgcG9pbnQueiA+IFRBQkxFX1ogKyAxLjQ1KSkge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EcmFnVHJhbnNmZXIoZnJvbSwgJ29mZicpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBGcmFtZSBVcGRhdGUgJiBSZW5kZXJpbmcgLS0tXG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIDEuIERlY29yYXRpdmUgd2FsbCBnZWFycyByb3RhdGUgc3RlYWRpbHlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZGVjb3JDb2dzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBkaXIgPSBpICUgMiA9PT0gMCA/IDEgOiAtMTtcbiAgICAgIHRoaXMuZGVjb3JDb2dzW2ldLnJvdGF0aW9uLnkgKz0gZGlyICogZHQgKiAwLjQ1O1xuICAgIH1cblxuICAgIC8vIDIuIE1lY2hhbmljYWwgZGlnaXQgd2hlZWxzIHNtb290aGx5IHNwcmluZyB0b3dhcmQgdGFyZ2V0IGFuZ2xlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLmRpZ2l0V2hlZWxzW2ldO1xuICAgICAgaWYgKCF3KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpZmYgPSB0aGlzLndoZWVsQW5nbGVUYXJnZXRbaV0gLSB0aGlzLndoZWVsQW5nbGVDdXJyZW50W2ldO1xuICAgICAgdGhpcy53aGVlbEFuZ2xlQ3VycmVudFtpXSArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiAxMS41KTtcbiAgICAgIHcucm90YXRpb24ueCA9IHRoaXMud2hlZWxBbmdsZUN1cnJlbnRbaV07XG4gICAgfVxuXG4gICAgLy8gMy4gVmF1bHQgZG9vciBvcGVuaW5nICYgbG9ja2luZyB3aGVlbCBzcGluXG4gICAgdGhpcy5kb29yT3BlbkN1cnJlbnQgKz0gKHRoaXMuZG9vck9wZW5UYXJnZXQgLSB0aGlzLmRvb3JPcGVuQ3VycmVudCkgKiBNYXRoLm1pbigxLCBkdCAqIDMuMik7XG4gICAgaWYgKHRoaXMuZG9vckhpbmdlKSB7XG4gICAgICB0aGlzLmRvb3JIaW5nZS5yb3RhdGlvbi55ID0gdGhpcy5kb29yT3BlbkN1cnJlbnQgKiAxLjQ1O1xuICAgIH1cbiAgICBpZiAodGhpcy5sb2NrV2hlZWwpIHtcbiAgICAgIHRoaXMud2hlZWxTcGluQm9vc3QgPSBNYXRoLm1heCgwLCB0aGlzLndoZWVsU3BpbkJvb3N0IC0gZHQgKiA2LjUpO1xuICAgICAgdGhpcy5sb2NrV2hlZWwucm90YXRpb24ueiArPSAoMC4xNSArIHRoaXMud2hlZWxTcGluQm9vc3QpICogZHQ7XG4gICAgfVxuXG4gICAgLy8gNC4gVHVycXVvaXNlIGNlbGVicmF0aW9uIHdhc2ggbGlnaHQgJiB3YXJtIHNjb25jZSBmbGlja2VyXG4gICAgdGhpcy50dXJxdW9pc2VXYXNoSW50ZW5zaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy50dXJxdW9pc2VXYXNoSW50ZW5zaXR5IC0gZHQgKiAxMC41KTtcbiAgICB0aGlzLnR1cnF1b2lzZVdhc2hMaWdodC5pbnRlbnNpdHkgPSB0aGlzLnR1cnF1b2lzZVdhc2hJbnRlbnNpdHk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNjb25jZUxpZ2h0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5zY29uY2VMaWdodHNbaV0uaW50ZW5zaXR5ID0gMTEuNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMiArIGkgKiAyLjEpICogMC45O1xuICAgIH1cblxuICAgIC8vIDUuIENsb2Nrd29yayBWYXVsdCBLZWVwZXIgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMua2VlcGVyUm9vdCkge1xuICAgICAgdGhpcy5rZWVwZXJSb290LnBvc2l0aW9uLnkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4wMzU7XG4gICAgICBpZiAodGhpcy5rZWVwZXJDaGVzdEdlYXIpIHtcbiAgICAgICAgdGhpcy5rZWVwZXJDaGVzdEdlYXIucm90YXRpb24ueiArPSBkdCAqICgxLjIgKyAodGhpcy5rZWVwZXJBY3Rpb25UaW1lciA+IDAgPyA0LjAgOiAwKSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5rZWVwZXJIZWFkKSB7XG4gICAgICAgIGNvbnN0IGxvb2tZYXcgPSBUSFJFRS5NYXRoVXRpbHMuY2xhbXAoKHRoaXMudG9uZ3NUYXJnZXRQb3MueCArIDIuNTUpICogMC4xNCAtIDAuMzUsIC0wLjU1LCAwLjU1KTtcbiAgICAgICAgdGhpcy5rZWVwZXJIZWFkLnJvdGF0aW9uLnkgKz0gKGxvb2tZYXcgLSB0aGlzLmtlZXBlckhlYWQucm90YXRpb24ueSkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2VlcGVyQWN0aW9uVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMua2VlcGVyQWN0aW9uVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmtlZXBlckFjdGlvblRpbWVyIC0gZHQpO1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy5rZWVwZXJBY3Rpb25UaW1lciAqIDE4KSAqIDAuMjU7XG4gICAgICAgIGlmICh0aGlzLmtlZXBlckFybUwpIHRoaXMua2VlcGVyQXJtTC5yb3RhdGlvbi54ID0gLTAuMzUgKyB3YXZlO1xuICAgICAgICBpZiAodGhpcy5rZWVwZXJBcm1SKSB0aGlzLmtlZXBlckFybVIucm90YXRpb24ueCA9IC0wLjM1IC0gd2F2ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh0aGlzLmtlZXBlckFybUwpIHRoaXMua2VlcGVyQXJtTC5yb3RhdGlvbi54ICo9IDAuOTtcbiAgICAgICAgaWYgKHRoaXMua2VlcGVyQXJtUikgdGhpcy5rZWVwZXJBcm1SLnJvdGF0aW9uLnggKj0gMC45O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEJyYXNzIFRvbmdzIGN1cnNvciBzbW9vdGhpbmcgJiBjbGFtcCBhbmltYXRpb25cbiAgICBpZiAodGhpcy50b25nc1Jvb3QpIHtcbiAgICAgIHRoaXMudG9uZ3NSb290LnBvc2l0aW9uLmxlcnAodGhpcy50b25nc1RhcmdldFBvcywgTWF0aC5taW4oMSwgZHQgKiAxNCkpO1xuICAgICAgdGhpcy50b25nc1Jvb3QucG9zaXRpb24ueSArPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjQpICogMC4wMTI7XG4gICAgICB0aGlzLnRvbmdzQ2xhbXBUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMudG9uZ3NDbGFtcFRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgY2xhbXAgPSAodGhpcy50b25nc0NsYW1wVGltZXIgPiAwIHx8IHRoaXMuZHJhZ0FjdGl2ZSkgPyAwLjIyIDogMC4wO1xuICAgICAgaWYgKHRoaXMudG9uZ3NBcm1MKSB0aGlzLnRvbmdzQXJtTC5yb3RhdGlvbi56ID0gLWNsYW1wO1xuICAgICAgaWYgKHRoaXMudG9uZ3NBcm1SKSB0aGlzLnRvbmdzQXJtUi5yb3RhdGlvbi56ID0gY2xhbXA7XG4gICAgfVxuXG4gICAgLy8gNy4gVHJheSBoaWdobGlnaHQgZ2xvd1xuICAgIGZvciAoY29uc3Qga2V5IG9mIFsnaHVuZHJlZCcsICd0ZW4nLCAnb25lJ10gYXMgQmxvY2tUeXBlW10pIHtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLnRyYXlIaWdobGlnaHRSaW5nc1trZXldO1xuICAgICAgY29uc3QgbWF0ID0gcmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5ob3ZlcmVkVHJheSA9PT0ga2V5IHx8IHRoaXMuc2VsZWN0ZWRUcmF5ID09PSBrZXk7XG4gICAgICBjb25zdCB0YXJnZXRPcCA9IGlzQWN0aXZlID8gMC4xOCA6IDAuMDtcbiAgICAgIG1hdC5vcGFjaXR5ICs9ICh0YXJnZXRPcCAtIG1hdC5vcGFjaXR5KSAqIE1hdGgubWluKDEsIGR0ICogMTApO1xuICAgIH1cblxuICAgIC8vIDguIFNwcmluZyBBc3Npc3RhbnQgcG9wLW91dCAmIHN3ZWVwIGFuaW1hdGlvbiAoMy4wcyBtaXN0YWtlIGR1cmF0aW9uKVxuICAgIGlmICh0aGlzLnNwcmluZ0FuaW1UaW1lID49IDAgJiYgdGhpcy5zcHJpbmdSb290KSB7XG4gICAgICB0aGlzLnNwcmluZ0FuaW1UaW1lICs9IGR0O1xuICAgICAgY29uc3QgdCA9IHRoaXMuc3ByaW5nQW5pbVRpbWU7XG4gICAgICBpZiAodCA8IDIuOCkge1xuICAgICAgICAvLyBTcHJpbmd5IGJvaW5nIHBvcC11cCArIHN3ZWVwaW5nIHJvdGF0aW9uIGFjcm9zcyB0YWJsZVxuICAgICAgICBjb25zdCBwb3AgPSBNYXRoLm1pbigxLCB0ICogNC41KTtcbiAgICAgICAgY29uc3QgYm91bmNlID0gMSArIE1hdGguc2luKHQgKiAxOCkgKiBNYXRoLmV4cCgtdCAqIDIuNSkgKiAwLjI4O1xuICAgICAgICB0aGlzLnNwcmluZ1Jvb3Quc2NhbGUuc2V0KDEuMTUsIE1hdGgubWF4KDAuMTUsIHBvcCAqIGJvdW5jZSAqIDEuMTUpLCAxLjE1KTtcbiAgICAgICAgdGhpcy5zcHJpbmdSb290LnJvdGF0aW9uLnkgPSBNYXRoLnNpbih0ICogNy41KSAqIDAuNjU7XG4gICAgICB9IGVsc2UgaWYgKHQgPCAzLjE1KSB7XG4gICAgICAgIGNvbnN0IHJldHJhY3QgPSBNYXRoLm1heCgwLjEyLCAxIC0gKHQgLSAyLjgpIC8gMC4zNSk7XG4gICAgICAgIHRoaXMuc3ByaW5nUm9vdC5zY2FsZS5zZXQoMS4xNSwgcmV0cmFjdCAqIDEuMTUsIDEuMTUpO1xuICAgICAgICB0aGlzLnNwcmluZ1Jvb3Qucm90YXRpb24ueSAqPSAwLjg1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcHJpbmdBbmltVGltZSA9IC0xO1xuICAgICAgICB0aGlzLnNwcmluZ1Jvb3QudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDkuIEZseWluZyByZWdyb3VwaW5nIGJsb2Nrc1xuICAgIGZvciAoY29uc3QgZmIgb2YgdGhpcy5mbHlpbmdCbG9ja3MpIHtcbiAgICAgIGlmICghZmIuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGZiLnQgKz0gZHQ7XG4gICAgICBpZiAoZmIudCA8IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdSA9IE1hdGgubWluKDEsIGZiLnQgLyBmYi5kdXJhdGlvbik7XG4gICAgICBmYi5tZXNoLnBvc2l0aW9uLmxlcnBWZWN0b3JzKGZiLnN0YXJ0LCBmYi5lbmQsIHUpO1xuICAgICAgZmIubWVzaC5wb3NpdGlvbi55ICs9IE1hdGguc2luKHUgKiBNYXRoLlBJKSAqIGZiLmFyY0hlaWdodDtcbiAgICAgIGZiLm1lc2gucm90YXRpb24ueSArPSBkdCAqIDg7XG4gICAgICBpZiAodSA+PSAxKSB7XG4gICAgICAgIGZiLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBmYi5tZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMC4gQnJhc3MgQ29nIEZpcmV3b3Jrc1xuICAgIGZvciAoY29uc3QgY3Agb2YgdGhpcy5jb2dQYXJ0aWNsZXMpIHtcbiAgICAgIGlmICghY3AuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIGNwLmxpZmUgKz0gZHQ7XG4gICAgICBjcC52ZWwueSAtPSA3LjggKiBkdDtcbiAgICAgIGNwLm9iai5wb3NpdGlvbi5hZGRTY2FsZWRWZWN0b3IoY3AudmVsLCBkdCk7XG4gICAgICBjcC5vYmoucm90YXRpb24ueCArPSBjcC5yb3RWZWwueCAqIGR0O1xuICAgICAgY3Aub2JqLnJvdGF0aW9uLnkgKz0gY3Aucm90VmVsLnkgKiBkdDtcbiAgICAgIGNwLm9iai5yb3RhdGlvbi56ICs9IGNwLnJvdFZlbC56ICogZHQ7XG4gICAgICBpZiAoY3AubGlmZSA+PSBjcC5tYXhMaWZlIHx8IGNwLm9iai5wb3NpdGlvbi55IDwgMC4wNSkge1xuICAgICAgICBjcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgY3Aub2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMS4gU3RlYW0gUHVmZnNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zdGVhbVB1ZmZzKSB7XG4gICAgICBpZiAoIXAuYWN0aXZlKSBjb250aW51ZTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGNvbnN0IHUgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBwLm1lc2gucG9zaXRpb24uYWRkU2NhbGVkVmVjdG9yKHAudmVsLCBkdCk7XG4gICAgICBwLnZlbC5tdWx0aXBseVNjYWxhcigwLjk2KTtcbiAgICAgIGNvbnN0IHNjID0gcC5iYXNlU2NhbGUgKiAoMC40NSArIHUgKiAxLjkpO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcihzYyk7XG4gICAgICBjb25zdCBtYXQgPSBwLm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gICAgICBtYXQub3BhY2l0eSA9IE1hdGgubWF4KDAsICgxIC0gdSkgKiAwLjYyKTtcbiAgICAgIGlmICh1ID49IDEpIHtcbiAgICAgICAgcC5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgcC5tZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMi4gVGFibGV0b3AgdHVycXVvaXNlIHB1bHNlIHJpbmdcbiAgICBpZiAodGhpcy5wdWxzZVJpbmdUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucHVsc2VSaW5nVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnB1bHNlUmluZ1RpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgdSA9IDEgLSB0aGlzLnB1bHNlUmluZ1RpbWVyIC8gMC41NTtcbiAgICAgIHRoaXMucHVsc2VSaW5nLnNjYWxlLnNldFNjYWxhcigwLjYgKyB1ICogMi42KTtcbiAgICAgICh0aGlzLnB1bHNlUmluZy5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9ICgxIC0gdSkgKiAwLjc1O1xuICAgICAgaWYgKHRoaXMucHVsc2VSaW5nVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnB1bHNlUmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm47XG4gICAgdGhpcy5jb21wb3Nlci5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhRnJhbWluZyh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFzcGVjdCA9IE1hdGgubWF4KDAuNSwgd2lkdGggLyBNYXRoLm1heCgxLCBoZWlnaHQpKTtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSBhc3BlY3Q7XG4gICAgLy8gUHVsbCBjYW1lcmEgYmFjayBncmFjZWZ1bGx5IG9uIG5hcnJvd2VyIHZpZXdwb3J0cyBzbyB0aGUgZW50aXJlIHRhYmxlICYgdmF1bHQgZml0IGNsZWFubHlcbiAgICBjb25zdCBwdWxsID0gYXNwZWN0IDwgMS4zNSA/IDEuMzUgLyBhc3BlY3QgOiAxLjA7XG4gICAgY29uc3QgZGlzdCA9IE1hdGgubWluKDEuNTUsIHB1bGwpO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCgwLjAsIDYuOSAqIGRpc3QsIDExLjYgKiBkaXN0KTtcbiAgICB0aGlzLmNhbWVyYS5sb29rQXQoMCwgMS43NSwgLTAuNTUpO1xuICAgIHRoaXMuY2FtZXJhLnVwZGF0ZVByb2plY3Rpb25NYXRyaXgoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gICAgdGhpcy5jb21wb3Nlci5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuYmxvb21QYXNzLnNldFNpemUodywgaCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFGcmFtaW5nKHcsIGgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRpc3Bvc2VkID0gdHJ1ZTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZUJvdW5kKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHRoaXMub25Qb2ludGVyRG93bkJvdW5kKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcEJvdW5kKTtcbiAgICB0aGlzLmNhbnZhcy5yZW1vdmVFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgdGhpcy5vbkNvbnRleHRMb3N0Qm91bmQpO1xuICAgIHRoaXMucmVuZGVyZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiLyoqIEBpbXBvcnQgeyBNYXRyaXg0IH0gZnJvbSAndGhyZWUnICovXG5pbXBvcnQgeyBCb3gzIH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgQllURVNfUEVSX05PREUsIFVJTlQzMl9QRVJfTk9ERSwgREVGQVVMVF9PUFRJT05TLCBGTE9BVDMyX0VQU0lMT04gfSBmcm9tICcuL0NvbnN0YW50cy5qcyc7XG5pbXBvcnQgeyBhcnJheVRvQm94IH0gZnJvbSAnLi4vdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFLCBDT1VOVCwgT0ZGU0VUIH0gZnJvbSAnLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgYnVpbGRQYWNrZWRUcmVlIH0gZnJvbSAnLi9idWlsZC9idWlsZFRyZWUuanMnO1xuaW1wb3J0IHsgc2hhcGVjYXN0IGFzIHNoYXBlY2FzdEZ1bmMgfSBmcm9tICcuL2Nhc3Qvc2hhcGVjYXN0LmpzJztcbmltcG9ydCB7IGJ2aGNhc3QgfSBmcm9tICcuL2Nhc3QvYnZoY2FzdC5qcyc7XG5pbXBvcnQgeyBCVkhUcmF2ZXJzYWxIZWxwZXIgfSBmcm9tICcuL0JWSFRyYXZlcnNhbEhlbHBlci5qcyc7XG5cbmNvbnN0IF90ZW1wQm94ID0gLyogQF9fUFVSRV9fICovIG5ldyBCb3gzKCk7XG5jb25zdCBfdGVtcEJ1ZmZlciA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCA2ICk7XG5cbi8qKlxuICogQGNhbGxiYWNrIEJvdW5kc1RyYXZlcnNlT3JkZXJDYWxsYmFja1xuICogQHBhcmFtIHtCb3gzfSBib3hcbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cblxuLyoqXG4gKiBAY2FsbGJhY2sgSW50ZXJzZWN0c0JvdW5kc0NhbGxiYWNrXG4gKiBAcGFyYW0ge0JveDN9IGJveFxuICogQHBhcmFtIHtib29sZWFufSBpc0xlYWZcbiAqIEBwYXJhbSB7bnVtYmVyfHVuZGVmaW5lZH0gc2NvcmVcbiAqIEBwYXJhbSB7bnVtYmVyfSBkZXB0aFxuICogQHBhcmFtIHtudW1iZXJ9IG5vZGVJbmRleFxuICogQHJldHVybnMge251bWJlcn1cbiAqL1xuXG4vKipcbiAqIEBjYWxsYmFjayBJbnRlcnNlY3RzUmFuZ2VDYWxsYmFja1xuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldFxuICogQHBhcmFtIHtudW1iZXJ9IGNvdW50XG4gKiBAcGFyYW0ge2Jvb2xlYW59IGNvbnRhaW5lZFxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoXG4gKiBAcGFyYW0ge251bWJlcn0gbm9kZUluZGV4XG4gKiBAcGFyYW0ge0JveDN9IGJveFxuICogQHJldHVybnMge2Jvb2xlYW59XG4gKi9cblxuLyoqXG4gKiBAY2FsbGJhY2sgSW50ZXJzZWN0c1Jhbmdlc0NhbGxiYWNrXG4gKiBAcGFyYW0ge251bWJlcn0gb2Zmc2V0MVxuICogQHBhcmFtIHtudW1iZXJ9IGNvdW50MVxuICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldDJcbiAqIEBwYXJhbSB7bnVtYmVyfSBjb3VudDJcbiAqIEBwYXJhbSB7bnVtYmVyfSBkZXB0aDFcbiAqIEBwYXJhbSB7bnVtYmVyfSBub2RlSW5kZXgxXG4gKiBAcGFyYW0ge251bWJlcn0gZGVwdGgyXG4gKiBAcGFyYW0ge251bWJlcn0gbm9kZUluZGV4MlxuICogQHJldHVybnMge2Jvb2xlYW59XG4gKi9cblxuLyoqXG4gKiBBYnN0cmFjdCBiYXNlIGNsYXNzIGZvciBCVkggaW1wbGVtZW50YXRpb25zLiBQcm92aWRlcyBjb3JlIHRyZWUgdHJhdmVyc2FsIGFuZCBzcGF0aWFsIHF1ZXJ5XG4gKiBtZXRob2RzLiBTdWJjbGFzc2VzIGltcGxlbWVudCBwcmltaXRpdmUtc3BlY2lmaWMgbG9naWMgYnkgb3ZlcnJpZGluZyBgd3JpdGVQcmltaXRpdmVCb3VuZHNgXG4gKiBhbmQgcmVsYXRlZCBpbnRlcm5hbCBtZXRob2RzLlxuICovXG5leHBvcnQgY2xhc3MgQlZIIHtcblxuXHRjb25zdHJ1Y3RvcigpIHtcblxuXHRcdHRoaXMuX3Jvb3RzID0gbnVsbDtcblx0XHR0aGlzLnByaW1pdGl2ZUJ1ZmZlciA9IG51bGw7XG5cdFx0dGhpcy5wcmltaXRpdmVCdWZmZXJTdHJpZGUgPSBudWxsO1xuXG5cdH1cblxuXHRpbml0KCBvcHRpb25zICkge1xuXG5cdFx0b3B0aW9ucyA9IHtcblx0XHRcdC4uLkRFRkFVTFRfT1BUSU9OUyxcblx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0fTtcblxuXHRcdGlmICggJ21heExlYWZTaXplJyBpbiBvcHRpb25zICkge1xuXG5cdFx0XHRjb25zb2xlLndhcm4oICdCVkg6IFwibWF4TGVhZlNpemVcIiBvcHRpb24gaGFzIGJlZW4gZGVwcmVjYXRlZC4gVXNlIFwidGFyZ2V0TGVhZlNpemVcIiwgaW5zdGVhZC4nICk7XG5cdFx0XHRvcHRpb25zID0ge1xuXHRcdFx0XHQuLi5vcHRpb25zLFxuXHRcdFx0XHR0YXJnZXRMZWFmU2l6ZTogb3B0aW9ucy5tYXhMZWFmU2l6ZSxcblx0XHRcdH07XG5cblx0XHR9XG5cblx0XHRidWlsZFBhY2tlZFRyZWUoIHRoaXMsIG9wdGlvbnMgKTtcblxuXHR9XG5cblx0Z2V0Um9vdFJhbmdlcyggLyogcmFuZ2UgKi8gKSB7XG5cblx0XHQvLyBUT0RPOiBjYW4gd2UgYXZvaWQgcGFzc2luZyByYW5nZSBpbiBoZXJlP1xuXHRcdHRocm93IG5ldyBFcnJvciggJ0JWSDogZ2V0Um9vdFJhbmdlcygpIG5vdCBpbXBsZW1lbnRlZCcgKTtcblxuXHR9XG5cblx0Ly8gd3JpdGUgdGhlIGktdGggcHJpbWl0aXZlIGJvdW5kcyBpbiBhIDYtdmFsdWUgbWluIC8gbWF4IGZvcm1hdCB0byB0aGUgYnVmZmVyXG5cdC8vIHN0YXJ0aW5nIGF0IHRoZSBnaXZlbiBcIndyaXRlT2Zmc2V0XCJcblx0d3JpdGVQcmltaXRpdmVCb3VuZHMoIC8qIGksIGJ1ZmZlciwgd3JpdGVPZmZzZXQgKi8gKSB7XG5cblx0XHR0aHJvdyBuZXcgRXJyb3IoICdCVkg6IHdyaXRlUHJpbWl0aXZlQm91bmRzKCkgbm90IGltcGxlbWVudGVkJyApO1xuXG5cdH1cblxuXHQvLyB3cml0ZXMgdGhlIHVuaW9uIGJvdW5kcyBvZiBhbGwgcHJpbWl0aXZlcyBpbiB0aGUgZ2l2ZW4gcmFuZ2UgaW4gYSBtaW4gLyBtYXggZm9ybWF0XG5cdC8vIHRvIHRoZSBidWZmZXJcblx0d3JpdGVQcmltaXRpdmVSYW5nZUJvdW5kcyggb2Zmc2V0LCBjb3VudCwgdGFyZ2V0QnVmZmVyLCBiYXNlSW5kZXggKSB7XG5cblx0XHQvLyBJbml0aWFsaXplIGJvdW5kc1xuXHRcdGxldCBtaW5YID0gSW5maW5pdHk7XG5cdFx0bGV0IG1pblkgPSBJbmZpbml0eTtcblx0XHRsZXQgbWluWiA9IEluZmluaXR5O1xuXHRcdGxldCBtYXhYID0gLSBJbmZpbml0eTtcblx0XHRsZXQgbWF4WSA9IC0gSW5maW5pdHk7XG5cdFx0bGV0IG1heFogPSAtIEluZmluaXR5O1xuXG5cdFx0Ly8gY29tcHV0ZSB1bmlvbiBvZiBhbGwgYm91bmRzXG5cdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGVuZCA9IG9mZnNldCArIGNvdW50OyBpIDwgZW5kOyBpICsrICkge1xuXG5cdFx0XHR0aGlzLndyaXRlUHJpbWl0aXZlQm91bmRzKCBpLCBfdGVtcEJ1ZmZlciwgMCApO1xuXG5cdFx0XHQvLyBjb21wdXRlIHVuaW9uXG5cdFx0XHRjb25zdCBbIGx4LCBseSwgbHosIHJ4LCByeSwgcnogXSA9IF90ZW1wQnVmZmVyO1xuXHRcdFx0aWYgKCBseCA8IG1pblggKSBtaW5YID0gbHg7XG5cdFx0XHRpZiAoIHJ4ID4gbWF4WCApIG1heFggPSByeDtcblx0XHRcdGlmICggbHkgPCBtaW5ZICkgbWluWSA9IGx5O1xuXHRcdFx0aWYgKCByeSA+IG1heFkgKSBtYXhZID0gcnk7XG5cdFx0XHRpZiAoIGx6IDwgbWluWiApIG1pblogPSBsejtcblx0XHRcdGlmICggcnogPiBtYXhaICkgbWF4WiA9IHJ6O1xuXG5cdFx0fVxuXG5cdFx0Ly8gd3JpdGUgYm91bmRzXG5cdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAwIF0gPSBtaW5YO1xuXHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgMSBdID0gbWluWTtcblx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDIgXSA9IG1pblo7XG5cdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAzIF0gPSBtYXhYO1xuXHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgNCBdID0gbWF4WTtcblx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDUgXSA9IG1heFo7XG5cblx0XHRyZXR1cm4gdGFyZ2V0QnVmZmVyO1xuXG5cdH1cblxuXHRjb21wdXRlUHJpbWl0aXZlQm91bmRzKCBvZmZzZXQsIGNvdW50LCB0YXJnZXRCdWZmZXIgKSB7XG5cblx0XHRjb25zdCBib3VuZHNPZmZzZXQgPSB0YXJnZXRCdWZmZXIub2Zmc2V0IHx8IDA7XG5cdFx0Zm9yICggbGV0IGkgPSBvZmZzZXQsIGVuZCA9IG9mZnNldCArIGNvdW50OyBpIDwgZW5kOyBpICsrICkge1xuXG5cdFx0XHR0aGlzLndyaXRlUHJpbWl0aXZlQm91bmRzKCBpLCBfdGVtcEJ1ZmZlciwgMCApO1xuXG5cdFx0XHQvLyBjb25zdHJ1Y3Rpb24gcHJpbWl0aXZlIGJvdW5kcyByZXF1aXJlcyBhIGNlbnRlciArIGhhbGYgZXh0ZW50cyBmb3JtYXRcblx0XHRcdGNvbnN0IFsgbHgsIGx5LCBseiwgcngsIHJ5LCByeiBdID0gX3RlbXBCdWZmZXI7XG5cblx0XHRcdGNvbnN0IGN4ID0gKCBseCArIHJ4ICkgLyAyO1xuXHRcdFx0Y29uc3QgY3kgPSAoIGx5ICsgcnkgKSAvIDI7XG5cdFx0XHRjb25zdCBjeiA9ICggbHogKyByeiApIC8gMjtcblxuXHRcdFx0Y29uc3QgaHggPSAoIHJ4IC0gbHggKSAvIDI7XG5cdFx0XHRjb25zdCBoeSA9ICggcnkgLSBseSApIC8gMjtcblx0XHRcdGNvbnN0IGh6ID0gKCByeiAtIGx6ICkgLyAyO1xuXG5cdFx0XHRjb25zdCBiYXNlSW5kZXggPSAoIGkgLSBib3VuZHNPZmZzZXQgKSAqIDY7XG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDAgXSA9IGN4O1xuXHRcdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAxIF0gPSBoeCArICggTWF0aC5hYnMoIGN4ICkgKyBoeCApICogRkxPQVQzMl9FUFNJTE9OO1xuXHRcdFx0dGFyZ2V0QnVmZmVyWyBiYXNlSW5kZXggKyAyIF0gPSBjeTtcblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgMyBdID0gaHkgKyAoIE1hdGguYWJzKCBjeSApICsgaHkgKSAqIEZMT0FUMzJfRVBTSUxPTjtcblx0XHRcdHRhcmdldEJ1ZmZlclsgYmFzZUluZGV4ICsgNCBdID0gY3o7XG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIDUgXSA9IGh6ICsgKCBNYXRoLmFicyggY3ogKSArIGh6ICkgKiBGTE9BVDMyX0VQU0lMT047XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdGFyZ2V0QnVmZmVyO1xuXG5cdH1cblxuXHQvKipcblx0ICogQWRqdXN0cyBhbGwgcHJpbWl0aXZlIG9mZnNldHMgc3RvcmVkIGluIHRoZSBCVkggbGVhZiBub2RlcyBieSB0aGUgZ2l2ZW4gdmFsdWUuIFVzZWZ1bCB3aGVuXG5cdCAqIGdlb21ldHJ5IGJ1ZmZlcnMgaGF2ZSBiZWVuIHNoaWZ0ZWQgb3IgY29tcGFjdGVkIChlLmcuIHdoZW4gbWVyZ2luZyBnZW9tZXRyaWVzKS5cblx0ICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldFxuXHQgKi9cblx0c2hpZnRQcmltaXRpdmVPZmZzZXRzKCBvZmZzZXQgKSB7XG5cblx0XHRjb25zdCBpbmRpcmVjdEJ1ZmZlciA9IHRoaXMuX2luZGlyZWN0QnVmZmVyO1xuXHRcdGlmICggaW5kaXJlY3RCdWZmZXIgKSB7XG5cblx0XHRcdC8vIHRoZSBvZmZzZXRzIGFyZSBlbWJlZGRlZCBpbiB0aGUgaW5kaXJlY3QgYnVmZmVyXG5cdFx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSBpbmRpcmVjdEJ1ZmZlci5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdGluZGlyZWN0QnVmZmVyWyBpIF0gKz0gb2Zmc2V0O1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHQvLyBvZmZzZXRzIGFyZSBlbWJlZGRlZCBpbiB0aGUgbGVhZiBub2Rlc1xuXHRcdFx0Y29uc3Qgcm9vdHMgPSB0aGlzLl9yb290cztcblx0XHRcdGZvciAoIGxldCByb290SW5kZXggPSAwOyByb290SW5kZXggPCByb290cy5sZW5ndGg7IHJvb3RJbmRleCArKyApIHtcblxuXHRcdFx0XHRjb25zdCByb290ID0gcm9vdHNbIHJvb3RJbmRleCBdO1xuXHRcdFx0XHRjb25zdCB1aW50MzJBcnJheSA9IG5ldyBVaW50MzJBcnJheSggcm9vdCApO1xuXHRcdFx0XHRjb25zdCB1aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggcm9vdCApO1xuXHRcdFx0XHRjb25zdCB0b3RhbE5vZGVzID0gcm9vdC5ieXRlTGVuZ3RoIC8gQllURVNfUEVSX05PREU7XG5cdFx0XHRcdGZvciAoIGxldCBub2RlID0gMDsgbm9kZSA8IHRvdGFsTm9kZXM7IG5vZGUgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBub2RlMzJJbmRleCA9IFVJTlQzMl9QRVJfTk9ERSAqIG5vZGU7XG5cdFx0XHRcdFx0Y29uc3Qgbm9kZTE2SW5kZXggPSAyICogbm9kZTMySW5kZXg7XG5cdFx0XHRcdFx0aWYgKCBJU19MRUFGKCBub2RlMTZJbmRleCwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0XHRcdFx0Ly8gb2Zmc2V0IHZhbHVlXG5cdFx0XHRcdFx0XHR1aW50MzJBcnJheVsgbm9kZTMySW5kZXggKyA2IF0gKz0gb2Zmc2V0O1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdH1cblxuXHQvKipcblx0ICogVHJhdmVyc2VzIGFsbCBub2RlcyBvZiB0aGUgQlZILCBpbnZva2luZyBhIGNhbGxiYWNrIGZvciBlYWNoIG5vZGUuXG5cdCAqXG5cdCAqIEZvciBsZWFmIG5vZGVzIHRoZSBjYWxsYmFjayByZWNlaXZlcyBgKCBkZXB0aCwgaXNMZWFmLCBib3VuZGluZ0RhdGEsIG9mZnNldCwgY291bnQgKWAuXG5cdCAqIEZvciBpbnRlcm5hbCBub2RlcyBpdCByZWNlaXZlcyBgKCBkZXB0aCwgaXNMZWFmLCBib3VuZGluZ0RhdGEsIHNwbGl0QXhpcyApYCBhbmQgbWF5XG5cdCAqIHJldHVybiBgdHJ1ZWAgdG8gc3RvcCBkZXNjZW5kaW5nIGludG8gdGhhdCBub2RlJ3MgY2hpbGRyZW4uXG5cdCAqXG5cdCAqIEBwYXJhbSB7RnVuY3Rpb259IGNhbGxiYWNrXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbcm9vdEluZGV4PTBdXG5cdCAqL1xuXHR0cmF2ZXJzZSggY2FsbGJhY2ssIHJvb3RJbmRleCA9IDAgKSB7XG5cblx0XHRCVkhUcmF2ZXJzYWxIZWxwZXIuc2V0QlZIKCB0aGlzLCByb290SW5kZXggKTtcblx0XHRCVkhUcmF2ZXJzYWxIZWxwZXIudHJhdmVyc2UoIGNhbGxiYWNrICk7XG5cdFx0QlZIVHJhdmVyc2FsSGVscGVyLnJlc2V0KCk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBSZWZpdHMgYWxsIEJWSCBub2RlIGJvdW5kcyB0byByZWZsZWN0IHRoZSBjdXJyZW50IHByaW1pdGl2ZSBwb3NpdGlvbnMuIEZhc3RlciB0aGFuXG5cdCAqIHJlYnVpbGRpbmcgdGhlIEJWSCBidXQgcHJvZHVjZXMgYSBsZXNzIG9wdGltYWwgdHJlZSBhZnRlciBsYXJnZSB2ZXJ0ZXggZGVmb3JtYXRpb25zLlxuXHQgKi9cblx0cmVmaXQoIC8qIG5vZGVJbmRpY2VzID0gbnVsbCAqLyApIHtcblxuXHRcdC8vIFRPRE86IGFkZCBzdXBwb3J0IGZvciBcIm5vZGVJbmRpY2VzXCJcblx0XHQvLyBpZiAoIG5vZGVJbmRpY2VzICYmIEFycmF5LmlzQXJyYXkoIG5vZGVJbmRpY2VzICkgKSB7XG5cblx0XHQvLyBcdG5vZGVJbmRpY2VzID0gbmV3IFNldCggbm9kZUluZGljZXMgKTtcblxuXHRcdC8vIH1cblxuXHRcdGNvbnN0IHJvb3RzID0gdGhpcy5fcm9vdHM7XG5cdFx0Zm9yICggbGV0IHJvb3RJbmRleCA9IDAsIHJvb3RDb3VudCA9IHJvb3RzLmxlbmd0aDsgcm9vdEluZGV4IDwgcm9vdENvdW50OyByb290SW5kZXggKysgKSB7XG5cblx0XHRcdGNvbnN0IGJ1ZmZlciA9IHJvb3RzWyByb290SW5kZXggXTtcblx0XHRcdGNvbnN0IHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblx0XHRcdGNvbnN0IHVpbnQxNkFycmF5ID0gbmV3IFVpbnQxNkFycmF5KCBidWZmZXIgKTtcblx0XHRcdGNvbnN0IGZsb2F0MzJBcnJheSA9IG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0Y29uc3QgdG90YWxOb2RlcyA9IGJ1ZmZlci5ieXRlTGVuZ3RoIC8gQllURVNfUEVSX05PREU7XG5cblx0XHRcdC8vIFRyYXZlcnNlIG5vZGVzIGZyb20gcmlnaHQgdG8gbGVmdCBzbyBjaGlsZHJlbiBhcmUgdXBkYXRlZCBiZWZvcmUgcGFyZW50c1xuXHRcdFx0Zm9yICggbGV0IG5vZGVJbmRleCA9IHRvdGFsTm9kZXMgLSAxOyBub2RlSW5kZXggPj0gMDsgbm9kZUluZGV4IC0tICkge1xuXG5cdFx0XHRcdGNvbnN0IG5vZGVJbmRleDMyID0gbm9kZUluZGV4ICogVUlOVDMyX1BFUl9OT0RFO1xuXHRcdFx0XHRjb25zdCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblx0XHRcdFx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblx0XHRcdFx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRcdFx0XHQvLyBnZXQgdGhlIGJvdW5kc1xuXHRcdFx0XHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRcdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdFx0XHRcdFx0dGhpcy53cml0ZVByaW1pdGl2ZVJhbmdlQm91bmRzKCBvZmZzZXQsIGNvdW50LCBfdGVtcEJ1ZmZlciwgMCApO1xuXG5cdFx0XHRcdFx0Ly8gd3JpdGUgZGlyZWN0bHkgdG8gbm9kZSBib3VuZHMgKGFscmVhZHkgaW4gbWluL21heCBmb3JtYXQpXG5cdFx0XHRcdFx0ZmxvYXQzMkFycmF5LnNldCggX3RlbXBCdWZmZXIsIG5vZGVJbmRleDMyICk7XG5cblx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdGNvbnN0IGxlZnQgPSBMRUZUX05PREUoIG5vZGVJbmRleDMyICk7XG5cdFx0XHRcdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdFx0XHRcdC8vIFVuaW9uIHRoZSBib3VuZHMgb2YgbGVmdCBhbmQgcmlnaHQgY2hpbGRyZW5cblx0XHRcdFx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCAzOyBpICsrICkge1xuXG5cdFx0XHRcdFx0XHRjb25zdCBsZWZ0TWluID0gZmxvYXQzMkFycmF5WyBsZWZ0ICsgaSBdO1xuXHRcdFx0XHRcdFx0Y29uc3QgbGVmdE1heCA9IGZsb2F0MzJBcnJheVsgbGVmdCArIGkgKyAzIF07XG5cdFx0XHRcdFx0XHRjb25zdCByaWdodE1pbiA9IGZsb2F0MzJBcnJheVsgcmlnaHQgKyBpIF07XG5cdFx0XHRcdFx0XHRjb25zdCByaWdodE1heCA9IGZsb2F0MzJBcnJheVsgcmlnaHQgKyBpICsgMyBdO1xuXG5cdFx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSBdID0gbGVmdE1pbiA8IHJpZ2h0TWluID8gbGVmdE1pbiA6IHJpZ2h0TWluO1xuXHRcdFx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIGkgKyAzIF0gPSBsZWZ0TWF4ID4gcmlnaHRNYXggPyBsZWZ0TWF4IDogcmlnaHRNYXg7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBDb21wdXRlcyB0aGUgYXhpcy1hbGlnbmVkIGJvdW5kaW5nIGJveCBvZiBhbGwgcHJpbWl0aXZlcyBpbiB0aGUgQlZILlxuXHQgKiBAcGFyYW0ge0JveDN9IHRhcmdldCAtIFRhcmdldCBib3ggdG8gd3JpdGUgdGhlIHJlc3VsdCBpbnRvLlxuXHQgKiBAcmV0dXJucyB7Qm94M31cblx0ICovXG5cdGdldEJvdW5kaW5nQm94KCB0YXJnZXQgKSB7XG5cblx0XHR0YXJnZXQubWFrZUVtcHR5KCk7XG5cblx0XHRjb25zdCByb290cyA9IHRoaXMuX3Jvb3RzO1xuXHRcdHJvb3RzLmZvckVhY2goIGJ1ZmZlciA9PiB7XG5cblx0XHRcdGFycmF5VG9Cb3goIDAsIG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciApLCBfdGVtcEJveCApO1xuXHRcdFx0dGFyZ2V0LnVuaW9uKCBfdGVtcEJveCApO1xuXG5cdFx0fSApO1xuXG5cdFx0cmV0dXJuIHRhcmdldDtcblxuXHR9XG5cblx0LyoqXG5cdCAqIEEgZ2VuZXJhbGl6ZWQgdHJhdmVyc2FsIGZ1bmN0aW9uIGZvciBwZXJmb3JtaW5nIHNwYXRpYWwgcXVlcmllcyBhZ2FpbnN0IHRoZSBCVkguIFJldHVybnNcblx0ICogYHRydWVgIGFzIHNvb24gYXMgYSBwcmltaXRpdmUgaGFzIGJlZW4gcmVwb3J0ZWQgYXMgaW50ZXJzZWN0ZWQuIFRoZSB0cmVlIGlzIHRyYXZlcnNlZFxuXHQgKiBkZXB0aC1maXJzdDsgYGJvdW5kc1RyYXZlcnNlT3JkZXJgIGNvbnRyb2xzIHdoaWNoIGNoaWxkIGlzIHZpc2l0ZWQgZmlyc3QuIFJldHVybmluZ1xuXHQgKiBgQ09OVEFJTkVEYCBmcm9tIGBpbnRlcnNlY3RzQm91bmRzYCBza2lwcyBmdXJ0aGVyIGNoaWxkIHRyYXZlcnNhbCBhbmQgaW50ZXJzZWN0cyBhbGxcblx0ICogcHJpbWl0aXZlcyBpbiB0aGF0IHN1YnRyZWUgaW1tZWRpYXRlbHkuXG5cdCAqXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBjYWxsYmFja3Ncblx0ICogQHBhcmFtIHtJbnRlcnNlY3RzQm91bmRzQ2FsbGJhY2t9IGNhbGxiYWNrcy5pbnRlcnNlY3RzQm91bmRzXG5cdCAqIEBwYXJhbSB7SW50ZXJzZWN0c1JhbmdlQ2FsbGJhY2t9IFtjYWxsYmFja3MuaW50ZXJzZWN0c1JhbmdlXVxuXHQgKiBAcGFyYW0ge0JvdW5kc1RyYXZlcnNlT3JkZXJDYWxsYmFja30gW2NhbGxiYWNrcy5ib3VuZHNUcmF2ZXJzZU9yZGVyXVxuXHQgKiBAcmV0dXJucyB7Ym9vbGVhbn1cblx0ICovXG5cdC8vIFRPRE86IHNlZSBpZiB3ZSBjYW4gZ2V0IHJpZCBvZiBcIml0ZXJhdGVGdW5jXCIgaGVyZSBhcyB3ZWxsIGFzIHRoZSBwcmltaXRpdmUgc28gdGhlIGZ1bmN0aW9uXG5cdC8vIEFQSSBhbGlnbnMgd2l0aCB0aGUgXCJzaGFwZWNhc3RcIiBpbXBsZW1lbnRhdGlvblxuXHRzaGFwZWNhc3QoIGNhbGxiYWNrcyApIHtcblxuXHRcdC8vIFRPRE86IGNhbiB3ZSBnZXQgcmlkIG9mIFwic2NyYXRjaFByaW1pdGl2ZVwiIGFuZCAvIG9yIFwiaXRlcmF0ZVwiPyBPciBtZXJnZSB0aGVtIHNvbWVob3dcblx0XHRsZXQge1xuXHRcdFx0Ym91bmRzVHJhdmVyc2VPcmRlcixcblx0XHRcdGludGVyc2VjdHNCb3VuZHMsXG5cdFx0XHRpbnRlcnNlY3RzUmFuZ2UsXG5cdFx0XHRpbnRlcnNlY3RzUHJpbWl0aXZlLFxuXHRcdFx0c2NyYXRjaFByaW1pdGl2ZSxcblx0XHRcdGl0ZXJhdGUsXG5cdFx0fSA9IGNhbGxiYWNrcztcblxuXHRcdC8vIHdyYXAgdGhlIGludGVyc2VjdHNSYW5nZSBmdW5jdGlvblxuXHRcdGlmICggaW50ZXJzZWN0c1JhbmdlICYmIGludGVyc2VjdHNQcmltaXRpdmUgKSB7XG5cblx0XHRcdGNvbnN0IG9yaWdpbmFsSW50ZXJzZWN0c1JhbmdlID0gaW50ZXJzZWN0c1JhbmdlO1xuXHRcdFx0aW50ZXJzZWN0c1JhbmdlID0gKCBvZmZzZXQsIGNvdW50LCBjb250YWluZWQsIGRlcHRoLCBub2RlSW5kZXggKSA9PiB7XG5cblx0XHRcdFx0aWYgKCAhIG9yaWdpbmFsSW50ZXJzZWN0c1JhbmdlKCBvZmZzZXQsIGNvdW50LCBjb250YWluZWQsIGRlcHRoLCBub2RlSW5kZXggKSApIHtcblxuXHRcdFx0XHRcdHJldHVybiBpdGVyYXRlKCBvZmZzZXQsIGNvdW50LCB0aGlzLCBpbnRlcnNlY3RzUHJpbWl0aXZlLCBjb250YWluZWQsIGRlcHRoLCBzY3JhdGNoUHJpbWl0aXZlICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHR9O1xuXG5cdFx0fSBlbHNlIGlmICggISBpbnRlcnNlY3RzUmFuZ2UgKSB7XG5cblx0XHRcdGlmICggaW50ZXJzZWN0c1ByaW1pdGl2ZSApIHtcblxuXHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2UgPSAoIG9mZnNldCwgY291bnQsIGNvbnRhaW5lZCwgZGVwdGggKSA9PiB7XG5cblx0XHRcdFx0XHRyZXR1cm4gaXRlcmF0ZSggb2Zmc2V0LCBjb3VudCwgdGhpcywgaW50ZXJzZWN0c1ByaW1pdGl2ZSwgY29udGFpbmVkLCBkZXB0aCwgc2NyYXRjaFByaW1pdGl2ZSApO1xuXG5cdFx0XHRcdH07XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlID0gKCBvZmZzZXQsIGNvdW50LCBjb250YWluZWQgKSA9PiB7XG5cblx0XHRcdFx0XHRyZXR1cm4gY29udGFpbmVkO1xuXG5cdFx0XHRcdH07XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdC8vIHJ1biBzaGFwZWNhc3Rcblx0XHRsZXQgcmVzdWx0ID0gZmFsc2U7XG5cdFx0bGV0IG5vZGVPZmZzZXQgPSAwO1xuXHRcdGNvbnN0IHJvb3RzID0gdGhpcy5fcm9vdHM7XG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gcm9vdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgcm9vdCA9IHJvb3RzWyBpIF07XG5cdFx0XHRyZXN1bHQgPSBzaGFwZWNhc3RGdW5jKCB0aGlzLCBpLCBpbnRlcnNlY3RzQm91bmRzLCBpbnRlcnNlY3RzUmFuZ2UsIGJvdW5kc1RyYXZlcnNlT3JkZXIsIG5vZGVPZmZzZXQgKTtcblxuXHRcdFx0aWYgKCByZXN1bHQgKSB7XG5cblx0XHRcdFx0YnJlYWs7XG5cblx0XHRcdH1cblxuXHRcdFx0bm9kZU9mZnNldCArPSByb290LmJ5dGVMZW5ndGggLyBCWVRFU19QRVJfTk9ERTtcblxuXHRcdH1cblxuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBTaW11bHRhbmVvdXNseSB0cmF2ZXJzZXMgdHdvIEJWSCBzdHJ1Y3R1cmVzIHRvIGZpbmQgaW50ZXJzZWN0aW5nIHByaW1pdGl2ZSBwYWlycy4gUmV0dXJuc1xuXHQgKiBgdHJ1ZWAgYXMgc29vbiBhcyBhbnkgaW50ZXJzZWN0aW9uIGlzIHJlcG9ydGVkLiBCb3RoIHRyZWVzIGFyZSB0cmF2ZXJzZWQgZGVwdGgtZmlyc3Qgd2l0aFxuXHQgKiBhbHRlcm5hdGluZyBkZXNjZW50LiBgbWF0cml4VG9Mb2NhbGAgdHJhbnNmb3JtcyBgb3RoZXJCdmhgIGludG8gdGhlIGxvY2FsIHNwYWNlIG9mIHRoaXMgQlZILlxuXHQgKlxuXHQgKiBAcGFyYW0ge0JWSH0gb3RoZXJCdmhcblx0ICogQHBhcmFtIHtNYXRyaXg0fSBtYXRyaXhUb0xvY2FsXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBjYWxsYmFja3Ncblx0ICogQHBhcmFtIHtJbnRlcnNlY3RzUmFuZ2VzQ2FsbGJhY2t9IGNhbGxiYWNrcy5pbnRlcnNlY3RzUmFuZ2VzXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0YnZoY2FzdCggb3RoZXJCdmgsIG1hdHJpeFRvTG9jYWwsIGNhbGxiYWNrcyApIHtcblxuXHRcdGxldCB7IGludGVyc2VjdHNSYW5nZXMgfSA9IGNhbGxiYWNrcztcblx0XHRyZXR1cm4gYnZoY2FzdCggdGhpcywgb3RoZXJCdmgsIG1hdHJpeFRvTG9jYWwsIGludGVyc2VjdHNSYW5nZXMgKTtcblxuXG5cdH1cblxufVxuIiwgIi8vIFNwbGl0IHN0cmF0ZWd5IGNvbnN0YW50c1xuXG4vKipcbiAqIE9wdGlvbiBmb3Igc3BsaXR0aW5nIGVhY2ggQlZIIG5vZGUgZG93biB0aGUgY2VudGVyIG9mIHRoZSBsb25nZXN0IGF4aXMgb2YgdGhlIGJvdW5kcy5cbiAqXG4gKiBUaGlzIGlzIHRoZSBmYXN0ZXN0IGNvbnN0cnVjdGlvbiBvcHRpb24gYW5kIHdpbGwgeWllbGQgYSBnb29kLCBwZXJmb3JtYW50IGJvdW5kcy5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBDRU5URVIgPSAwO1xuXG4vKipcbiAqIE9wdGlvbiBmb3Igc3BsaXR0aW5nIGVhY2ggQlZIIG5vZGUgYXQgdGhlIGF2ZXJhZ2UgcG9pbnQgYWxvbmcgdGhlIGxvbmdlc3QgYXhpcyBmb3JcbiAqIGFsbCB0cmlhbmdsZSBjZW50cm9pZHMgaW4gdGhlIGJvdW5kcy5cbiAqXG4gKiBUaGlzIHN0cmF0ZWd5IG1heSBiZSBiZXR0ZXIgdGhhbiBgQ0VOVEVSYCB3aXRoIHNvbWUgZ2VvbWV0cnkuXG4gKiBAdHlwZSB7bnVtYmVyfVxuICovXG5leHBvcnQgY29uc3QgQVZFUkFHRSA9IDE7XG5cbi8qKlxuICogT3B0aW9uIHRvIHVzZSBhIFN1cmZhY2UgQXJlYSBIZXVyaXN0aWMgdG8gc3BsaXQgdGhlIGJvdW5kcyBtb3JlIG9wdGltYWxseS4gVGhpcyBTQUhcbiAqIGltcGxlbWVudGF0aW9uIHRlc3RzIDggZGlzY3JldGUgc3BsaXRzIGluIGVhY2ggbm9kZSBhbG9uZyBlYWNoIGF4aXMgdG8gZGV0ZXJtaW5lXG4gKiB3aGljaCBzcGxpdCBpcyB0aGUgbG93ZXN0IGNvc3QsIG9yIGV2ZXJ5IHByaW1pdGl2ZSBjZW50ZXIgaW4gc21hbGwgbm9kZXMuXG4gKlxuICogVGhpcyBpcyB0aGUgc2xvd2VzdCBjb25zdHJ1Y3Rpb24gb3B0aW9uIGJ1dCB3aWxsIHlpZWxkIHRoZSBiZXN0IGJvdW5kcyBvZiB0aGUgdGhyZWVcbiAqIG9wdGlvbnMgYW5kIHVzZSB0aGUgbGVhc3QgbWVtb3J5LlxuICogQHR5cGUge251bWJlcn1cbiAqL1xuZXhwb3J0IGNvbnN0IFNBSCA9IDI7XG5cbi8vIFRyYXZlcnNhbCBjb25zdGFudHNcblxuLyoqXG4gKiBJbmRpY2F0ZXMgdGhlIHNoYXBlIGRpZCBub3QgaW50ZXJzZWN0IHRoZSBnaXZlbiBib3VuZGluZyBib3guXG4gKiBAdHlwZSB7bnVtYmVyfVxuICovXG5leHBvcnQgY29uc3QgTk9UX0lOVEVSU0VDVEVEID0gMDtcblxuLyoqXG4gKiBJbmRpY2F0ZXMgdGhlIHNoYXBlIGRpZCBpbnRlcnNlY3QgdGhlIGdpdmVuIGJvdW5kaW5nIGJveC5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBJTlRFUlNFQ1RFRCA9IDE7XG5cbi8qKlxuICogSW5kaWNhdGUgdGhlIHNoYXBlIGVudGlyZWx5IGNvbnRhaW5zIHRoZSBnaXZlbiBib3VuZGluZyBib3guXG4gKiBAdHlwZSB7bnVtYmVyfVxuICovXG5leHBvcnQgY29uc3QgQ09OVEFJTkVEID0gMjtcblxuLyoqXG4gKiBJbmRpY2F0ZXMgdGhlIHNoYXBlIGludGVyc2VjdGVkIHRoZSBnaXZlbiByYW5nZSBhbmQgdGhlIHRyYXZlcnNhbCBzaG91bGQgc3RvcC5cbiAqIEB0eXBlIHtudW1iZXJ9XG4gKi9cbmV4cG9ydCBjb25zdCBTVE9QX1RSQVZFUlNBTCA9IDM7XG5cbi8vIFNBSCBjb3N0IGNvbnN0YW50c1xuLy8gVE9ETzogaG9uZSB0aGVzZSBjb3N0cyBtb3JlLiBUaGUgcmVsYXRpdmUgZGlmZmVyZW5jZSBiZXR3ZWVuIHRoZW0gc2hvdWxkIGJlIHRoZVxuLy8gZGlmZmVyZW5jZSBpbiBtZWFzdXJlZCB0aW1lIHRvIHBlcmZvcm0gYSBwcmltaXRpdmUgaW50ZXJzZWN0aW9uIHZzIHRyYXZlcnNpbmdcbi8vIGJvdW5kcy5cbi8vIFRPRE86IGNvdWxkIGJlIHR1bmVkIHBlciBwcmltaXRpdmUgdHlwZSAodHJpYW5nbGVzIHZzIGxpbmVzIHZzIHBvaW50cylcbmV4cG9ydCBjb25zdCBQUklNSVRJVkVfSU5URVJTRUNUX0NPU1QgPSAxLjI1O1xuZXhwb3J0IGNvbnN0IFRSQVZFUlNBTF9DT1NUID0gMTtcblxuXG4vLyBCdWlsZCBjb25zdGFudHNcbmV4cG9ydCBjb25zdCBCWVRFU19QRVJfTk9ERSA9IDYgKiA0ICsgNCArIDQ7XG5leHBvcnQgY29uc3QgVUlOVDMyX1BFUl9OT0RFID0gQllURVNfUEVSX05PREUgLyA0O1xuZXhwb3J0IGNvbnN0IElTX0xFQUZOT0RFX0ZMQUcgPSAweEZGRkY7XG5cbi8vIEJpdCBtYXNrcyBmb3IgMzIgYml0IG5vZGUgZGF0YVxuZXhwb3J0IGNvbnN0IExFQUZOT0RFX01BU0tfMzIgPSBJU19MRUFGTk9ERV9GTEFHIDw8IDE2O1xuXG4vLyBFUFNJTE9OIGZvciBjb21wdXRpbmcgZmxvYXRpbmcgcG9pbnQgZXJyb3IgZHVyaW5nIGJ1aWxkXG4vLyBodHRwczovL2VuLndpa2lwZWRpYS5vcmcvd2lraS9NYWNoaW5lX2Vwc2lsb24jVmFsdWVzX2Zvcl9zdGFuZGFyZF9oYXJkd2FyZV9mbG9hdGluZ19wb2ludF9hcml0aG1ldGljc1xuZXhwb3J0IGNvbnN0IEZMT0FUMzJfRVBTSUxPTiA9IE1hdGgucG93KCAyLCAtIDI0ICk7XG5cbmV4cG9ydCBjb25zdCBTS0lQX0dFTkVSQVRJT04gPSBTeW1ib2woICdTS0lQX0dFTkVSQVRJT04nICk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX09QVElPTlMgPSB7XG5cdHN0cmF0ZWd5OiBDRU5URVIsXG5cdG1heERlcHRoOiA0MCxcblx0dGFyZ2V0TGVhZlNpemU6IDEwLFxuXHR1c2VTaGFyZWRBcnJheUJ1ZmZlcjogZmFsc2UsXG5cdHNldEJvdW5kaW5nQm94OiB0cnVlLFxuXHRvblByb2dyZXNzOiBudWxsLFxuXHRpbmRpcmVjdDogZmFsc2UsXG5cdHZlcmJvc2U6IHRydWUsXG5cdHJhbmdlOiBudWxsLFxuXHRbIFNLSVBfR0VORVJBVElPTiBdOiBmYWxzZSxcbn07XG5cbiIsICJleHBvcnQgZnVuY3Rpb24gYXJyYXlUb0JveCggbm9kZUluZGV4MzIsIGFycmF5LCB0YXJnZXQgKSB7XG5cblx0dGFyZ2V0Lm1pbi54ID0gYXJyYXlbIG5vZGVJbmRleDMyIF07XG5cdHRhcmdldC5taW4ueSA9IGFycmF5WyBub2RlSW5kZXgzMiArIDEgXTtcblx0dGFyZ2V0Lm1pbi56ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgMiBdO1xuXG5cdHRhcmdldC5tYXgueCA9IGFycmF5WyBub2RlSW5kZXgzMiArIDMgXTtcblx0dGFyZ2V0Lm1heC55ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgNCBdO1xuXHR0YXJnZXQubWF4LnogPSBhcnJheVsgbm9kZUluZGV4MzIgKyA1IF07XG5cblx0cmV0dXJuIHRhcmdldDtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFrZUVtcHR5Qm91bmRzKCB0YXJnZXQgKSB7XG5cblx0dGFyZ2V0WyAwIF0gPSB0YXJnZXRbIDEgXSA9IHRhcmdldFsgMiBdID0gSW5maW5pdHk7XG5cdHRhcmdldFsgMyBdID0gdGFyZ2V0WyA0IF0gPSB0YXJnZXRbIDUgXSA9IC0gSW5maW5pdHk7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExvbmdlc3RFZGdlSW5kZXgoIGJvdW5kcyApIHtcblxuXHRsZXQgc3BsaXREaW1JZHggPSAtIDE7XG5cdGxldCBzcGxpdERpc3QgPSAtIEluZmluaXR5O1xuXG5cdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRjb25zdCBkaXN0ID0gYm91bmRzWyBpICsgMyBdIC0gYm91bmRzWyBpIF07XG5cdFx0aWYgKCBkaXN0ID4gc3BsaXREaXN0ICkge1xuXG5cdFx0XHRzcGxpdERpc3QgPSBkaXN0O1xuXHRcdFx0c3BsaXREaW1JZHggPSBpO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRyZXR1cm4gc3BsaXREaW1JZHg7XG5cbn1cblxuLy8gZXhwYW5kcyB0aGUgZ2l2ZW4gYm91bmRzIGJ5IHRoZSBwcm92aWRlZCBwcmltaXRpdmUgYm91bmRzXG5leHBvcnQgZnVuY3Rpb24gZXhwYW5kQnlQcmltaXRpdmVCb3VuZHMoIHN0YXJ0SW5kZXgsIHByaW1pdGl2ZUJvdW5kcywgYm91bmRzICkge1xuXG5cdGZvciAoIGxldCBkID0gMDsgZCA8IDM7IGQgKysgKSB7XG5cblx0XHRjb25zdCB0Q2VudGVyID0gcHJpbWl0aXZlQm91bmRzWyBzdGFydEluZGV4ICsgMiAqIGQgXTtcblx0XHRjb25zdCB0SGFsZiA9IHByaW1pdGl2ZUJvdW5kc1sgc3RhcnRJbmRleCArIDIgKiBkICsgMSBdO1xuXG5cdFx0Y29uc3QgdE1pbiA9IHRDZW50ZXIgLSB0SGFsZjtcblx0XHRjb25zdCB0TWF4ID0gdENlbnRlciArIHRIYWxmO1xuXG5cdFx0aWYgKCB0TWluIDwgYm91bmRzWyBkIF0gKSB7XG5cblx0XHRcdGJvdW5kc1sgZCBdID0gdE1pbjtcblxuXHRcdH1cblxuXHRcdGlmICggdE1heCA+IGJvdW5kc1sgZCArIDMgXSApIHtcblxuXHRcdFx0Ym91bmRzWyBkICsgMyBdID0gdE1heDtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuLy8gY29tcHV0ZSBib3VuZHMgc3VyZmFjZSBhcmVhXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVN1cmZhY2VBcmVhKCBib3VuZHMgKSB7XG5cblx0Y29uc3QgZDAgPSBib3VuZHNbIDMgXSAtIGJvdW5kc1sgMCBdO1xuXHRjb25zdCBkMSA9IGJvdW5kc1sgNCBdIC0gYm91bmRzWyAxIF07XG5cdGNvbnN0IGQyID0gYm91bmRzWyA1IF0gLSBib3VuZHNbIDIgXTtcblxuXHRyZXR1cm4gMiAqICggZDAgKiBkMSArIGQxICogZDIgKyBkMiAqIGQwICk7XG5cbn1cbiIsICJpbXBvcnQgeyBJU19MRUFGTk9ERV9GTEFHLCBVSU5UMzJfUEVSX05PREUgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gSVNfTEVBRiggbjE2LCB1aW50MTZBcnJheSApIHtcblxuXHRyZXR1cm4gdWludDE2QXJyYXlbIG4xNiArIDE1IF0gPT09IElTX0xFQUZOT0RFX0ZMQUc7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIE9GRlNFVCggbjMyLCB1aW50MzJBcnJheSApIHtcblxuXHRyZXR1cm4gdWludDMyQXJyYXlbIG4zMiArIDYgXTtcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gQ09VTlQoIG4xNiwgdWludDE2QXJyYXkgKSB7XG5cblx0cmV0dXJuIHVpbnQxNkFycmF5WyBuMTYgKyAxNCBdO1xuXG59XG5cbi8vIFJldHVybnMgdGhlIHVpbnQzMi1hbGlnbmVkIG9mZnNldCBvZiB0aGUgbGVmdCBjaGlsZCBub2RlIGZvciBwZXJmb3JtYW5jZVxuZXhwb3J0IGZ1bmN0aW9uIExFRlRfTk9ERSggbjMyICkge1xuXG5cdHJldHVybiBuMzIgKyBVSU5UMzJfUEVSX05PREU7XG5cbn1cblxuLy8gUmV0dXJucyB0aGUgdWludDMyLWFsaWduZWQgb2Zmc2V0IG9mIHRoZSByaWdodCBjaGlsZCBub2RlIGZvciBwZXJmb3JtYW5jZVxuZXhwb3J0IGZ1bmN0aW9uIFJJR0hUX05PREUoIG4zMiwgdWludDMyQXJyYXkgKSB7XG5cblx0Ly8gc3RvcmVkIHZhbHVlIGlzIHJlbGF0aXZlIG9mZnNldCBmcm9tIHBhcmVudCwgY29udmVydCB0byBhYnNvbHV0ZSB1aW50MzIgaW5kZXhcblx0Y29uc3QgcmVsYXRpdmVPZmZzZXQgPSB1aW50MzJBcnJheVsgbjMyICsgNiBdO1xuXHRyZXR1cm4gbjMyICsgcmVsYXRpdmVPZmZzZXQgKiBVSU5UMzJfUEVSX05PREU7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIFNQTElUX0FYSVMoIG4zMiwgdWludDMyQXJyYXkgKSB7XG5cblx0cmV0dXJuIHVpbnQzMkFycmF5WyBuMzIgKyA3IF07XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIEJPVU5ESU5HX0RBVEFfSU5ERVgoIG4zMiApIHtcblxuXHRyZXR1cm4gbjMyO1xuXG59XG4iLCAiLy8gY29tcHV0ZXMgdGhlIHVuaW9uIG9mIHRoZSBib3VuZHMgb2YgYWxsIG9mIHRoZSBnaXZlbiBwcmltaXRpdmVzIGFuZCBwdXRzIHRoZSByZXN1bHRpbmcgYm94IGluIFwidGFyZ2V0XCIuXG4vLyBBIGJvdW5kaW5nIGJveCBpcyBjb21wdXRlZCBmb3IgdGhlIGNlbnRyb2lkcyBvZiB0aGUgcHJpbWl0aXZlcywgYXMgd2VsbCwgYW5kIHBsYWNlZCBpbiBcImNlbnRyb2lkVGFyZ2V0XCIuXG4vLyBUaGVzZSBhcmUgY29tcHV0ZWQgdG9nZXRoZXIgdG8gYXZvaWQgcmVkdW5kYW50IGFjY2Vzc2VzIHRvIGJvdW5kcyBhcnJheS5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCb3VuZHMoIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgdGFyZ2V0LCBjZW50cm9pZFRhcmdldCApIHtcblxuXHRsZXQgbWlueCA9IEluZmluaXR5O1xuXHRsZXQgbWlueSA9IEluZmluaXR5O1xuXHRsZXQgbWlueiA9IEluZmluaXR5O1xuXHRsZXQgbWF4eCA9IC0gSW5maW5pdHk7XG5cdGxldCBtYXh5ID0gLSBJbmZpbml0eTtcblx0bGV0IG1heHogPSAtIEluZmluaXR5O1xuXG5cdGxldCBjbWlueCA9IEluZmluaXR5O1xuXHRsZXQgY21pbnkgPSBJbmZpbml0eTtcblx0bGV0IGNtaW56ID0gSW5maW5pdHk7XG5cdGxldCBjbWF4eCA9IC0gSW5maW5pdHk7XG5cdGxldCBjbWF4eSA9IC0gSW5maW5pdHk7XG5cdGxldCBjbWF4eiA9IC0gSW5maW5pdHk7XG5cblx0Y29uc3QgYm91bmRzT2Zmc2V0ID0gcHJpbWl0aXZlQm91bmRzLm9mZnNldCB8fCAwO1xuXHRmb3IgKCBsZXQgaSA9ICggb2Zmc2V0IC0gYm91bmRzT2Zmc2V0ICkgKiA2LCBlbmQgPSAoIG9mZnNldCArIGNvdW50IC0gYm91bmRzT2Zmc2V0ICkgKiA2OyBpIDwgZW5kOyBpICs9IDYgKSB7XG5cblx0XHRjb25zdCBjeCA9IHByaW1pdGl2ZUJvdW5kc1sgaSArIDAgXTtcblx0XHRjb25zdCBoeCA9IHByaW1pdGl2ZUJvdW5kc1sgaSArIDEgXTtcblx0XHRjb25zdCBseCA9IGN4IC0gaHg7XG5cdFx0Y29uc3QgcnggPSBjeCArIGh4O1xuXHRcdGlmICggbHggPCBtaW54ICkgbWlueCA9IGx4O1xuXHRcdGlmICggcnggPiBtYXh4ICkgbWF4eCA9IHJ4O1xuXHRcdGlmICggY3ggPCBjbWlueCApIGNtaW54ID0gY3g7XG5cdFx0aWYgKCBjeCA+IGNtYXh4ICkgY21heHggPSBjeDtcblxuXHRcdGNvbnN0IGN5ID0gcHJpbWl0aXZlQm91bmRzWyBpICsgMiBdO1xuXHRcdGNvbnN0IGh5ID0gcHJpbWl0aXZlQm91bmRzWyBpICsgMyBdO1xuXHRcdGNvbnN0IGx5ID0gY3kgLSBoeTtcblx0XHRjb25zdCByeSA9IGN5ICsgaHk7XG5cdFx0aWYgKCBseSA8IG1pbnkgKSBtaW55ID0gbHk7XG5cdFx0aWYgKCByeSA+IG1heHkgKSBtYXh5ID0gcnk7XG5cdFx0aWYgKCBjeSA8IGNtaW55ICkgY21pbnkgPSBjeTtcblx0XHRpZiAoIGN5ID4gY21heHkgKSBjbWF4eSA9IGN5O1xuXG5cdFx0Y29uc3QgY3ogPSBwcmltaXRpdmVCb3VuZHNbIGkgKyA0IF07XG5cdFx0Y29uc3QgaHogPSBwcmltaXRpdmVCb3VuZHNbIGkgKyA1IF07XG5cdFx0Y29uc3QgbHogPSBjeiAtIGh6O1xuXHRcdGNvbnN0IHJ6ID0gY3ogKyBoejtcblx0XHRpZiAoIGx6IDwgbWlueiApIG1pbnogPSBsejtcblx0XHRpZiAoIHJ6ID4gbWF4eiApIG1heHogPSByejtcblx0XHRpZiAoIGN6IDwgY21pbnogKSBjbWlueiA9IGN6O1xuXHRcdGlmICggY3ogPiBjbWF4eiApIGNtYXh6ID0gY3o7XG5cblx0fVxuXG5cdHRhcmdldFsgMCBdID0gbWlueDtcblx0dGFyZ2V0WyAxIF0gPSBtaW55O1xuXHR0YXJnZXRbIDIgXSA9IG1pbno7XG5cblx0dGFyZ2V0WyAzIF0gPSBtYXh4O1xuXHR0YXJnZXRbIDQgXSA9IG1heHk7XG5cdHRhcmdldFsgNSBdID0gbWF4ejtcblxuXHRjZW50cm9pZFRhcmdldFsgMCBdID0gY21pbng7XG5cdGNlbnRyb2lkVGFyZ2V0WyAxIF0gPSBjbWlueTtcblx0Y2VudHJvaWRUYXJnZXRbIDIgXSA9IGNtaW56O1xuXG5cdGNlbnRyb2lkVGFyZ2V0WyAzIF0gPSBjbWF4eDtcblx0Y2VudHJvaWRUYXJnZXRbIDQgXSA9IGNtYXh5O1xuXHRjZW50cm9pZFRhcmdldFsgNSBdID0gY21heHo7XG5cbn1cbiIsICJpbXBvcnQgeyBnZXRMb25nZXN0RWRnZUluZGV4LCBjb21wdXRlU3VyZmFjZUFyZWEsIGV4cGFuZEJ5UHJpbWl0aXZlQm91bmRzIH0gZnJvbSAnLi4vLi4vdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgQ0VOVEVSLCBBVkVSQUdFLCBTQUgsIFBSSU1JVElWRV9JTlRFUlNFQ1RfQ09TVCwgVFJBVkVSU0FMX0NPU1QgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuXG5jb25zdCBCSU5fQ09VTlQgPSA4O1xuXG4vLyBub2RlcyB3aXRoIGZld2VyIHByaW1pdGl2ZXMgdGhhbiB0aGlzIHRlc3QgYSBzcGxpdCBhdCBldmVyeSBwcmltaXRpdmUgY2VudGVyIGluc3RlYWQgb2YgYmlubmluZ1xuY29uc3QgU1dFRVBfQ09VTlQgPSA4O1xuXG4vLyBwZXIgYmluIHByaW1pdGl2ZSBjb3VudCBhbmQgYm91bmRzLCBhbmQgdGhlIHVuaW9uIG9mIHRoZSBib3VuZHMgZnJvbSBlYWNoIGJpbiB0byB0aGUgbGFzdFxuY29uc3QgYmluQ291bnRzID0gLyogQF9fUFVSRV9fICovIG5ldyBJbnQzMkFycmF5KCBCSU5fQ09VTlQgKTtcbmNvbnN0IGJpbkJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCBCSU5fQ09VTlQgKiA2ICk7XG5jb25zdCBiaW5SaWdodEJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCBCSU5fQ09VTlQgKiA2ICk7XG5jb25zdCBsZWZ0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIDYgKTtcbmNvbnN0IHJpZ2h0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBGbG9hdDMyQXJyYXkoIDYgKTtcblxuLy8gdGhlIHByaW1pdGl2ZXMgb2YgYSBzbWFsbCBub2RlIG9yZGVyZWQgYWxvbmcgYW4gYXhpcywgYW5kIHRoZSBib3VuZHMgb2YgdGhlIHRhaWwgZnJvbSBlYWNoIHBvc2l0aW9uXG5jb25zdCBzd2VlcE9yZGVyID0gLyogQF9fUFVSRV9fICovIG5ldyBJbnQzMkFycmF5KCBTV0VFUF9DT1VOVCApO1xuY29uc3Qgc3dlZXBSaWdodEJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCBTV0VFUF9DT1VOVCAqIDYgKTtcblxuLy8gZXhwYW5kcyB0aGUgYm91bmRzIHN0b3JlZCBhdCBcIm9mZnNldFwiIGluIFwiYm91bmRzXCIgYnkgdGhlIHByaW1pdGl2ZSBhdCBcInN0YXJ0SW5kZXhcIlxuZnVuY3Rpb24gZXhwYW5kQm91bmRzQXQoIHN0YXJ0SW5kZXgsIHByaW1pdGl2ZUJvdW5kcywgYm91bmRzLCBvZmZzZXQgKSB7XG5cblx0Zm9yICggbGV0IGQgPSAwOyBkIDwgMzsgZCArKyApIHtcblxuXHRcdGNvbnN0IGNlbnRlciA9IHByaW1pdGl2ZUJvdW5kc1sgc3RhcnRJbmRleCArIDIgKiBkIF07XG5cdFx0Y29uc3QgaGFsZiA9IHByaW1pdGl2ZUJvdW5kc1sgc3RhcnRJbmRleCArIDIgKiBkICsgMSBdO1xuXHRcdGNvbnN0IG1pbiA9IGNlbnRlciAtIGhhbGY7XG5cdFx0Y29uc3QgbWF4ID0gY2VudGVyICsgaGFsZjtcblx0XHRpZiAoIG1pbiA8IGJvdW5kc1sgb2Zmc2V0ICsgZCBdICkgYm91bmRzWyBvZmZzZXQgKyBkIF0gPSBtaW47XG5cdFx0aWYgKCBtYXggPiBib3VuZHNbIG9mZnNldCArIGQgKyAzIF0gKSBib3VuZHNbIG9mZnNldCArIGQgKyAzIF0gPSBtYXg7XG5cblx0fVxuXG59XG5cbmZ1bmN0aW9uIGNvbXB1dGVTdXJmYWNlQXJlYUF0KCBhcnJheSwgb2Zmc2V0ICkge1xuXG5cdGNvbnN0IGQwID0gYXJyYXlbIG9mZnNldCArIDMgXSAtIGFycmF5WyBvZmZzZXQgXTtcblx0Y29uc3QgZDEgPSBhcnJheVsgb2Zmc2V0ICsgNCBdIC0gYXJyYXlbIG9mZnNldCArIDEgXTtcblx0Y29uc3QgZDIgPSBhcnJheVsgb2Zmc2V0ICsgNSBdIC0gYXJyYXlbIG9mZnNldCArIDIgXTtcblxuXHRyZXR1cm4gMiAqICggZDAgKiBkMSArIGQxICogZDIgKyBkMiAqIGQwICk7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldE9wdGltYWxTcGxpdCggbm9kZUJvdW5kaW5nRGF0YSwgY2VudHJvaWRCb3VuZGluZ0RhdGEsIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgc3RyYXRlZ3kgKSB7XG5cblx0bGV0IGF4aXMgPSAtIDE7XG5cdGxldCBwb3MgPSAwO1xuXG5cdC8vIENlbnRlclxuXHRpZiAoIHN0cmF0ZWd5ID09PSBDRU5URVIgKSB7XG5cblx0XHRheGlzID0gZ2V0TG9uZ2VzdEVkZ2VJbmRleCggY2VudHJvaWRCb3VuZGluZ0RhdGEgKTtcblx0XHRpZiAoIGF4aXMgIT09IC0gMSApIHtcblxuXHRcdFx0cG9zID0gKCBjZW50cm9pZEJvdW5kaW5nRGF0YVsgYXhpcyBdICsgY2VudHJvaWRCb3VuZGluZ0RhdGFbIGF4aXMgKyAzIF0gKSAvIDI7XG5cblx0XHR9XG5cblx0fSBlbHNlIGlmICggc3RyYXRlZ3kgPT09IEFWRVJBR0UgKSB7XG5cblx0XHRheGlzID0gZ2V0TG9uZ2VzdEVkZ2VJbmRleCggbm9kZUJvdW5kaW5nRGF0YSApO1xuXHRcdGlmICggYXhpcyAhPT0gLSAxICkge1xuXG5cdFx0XHRwb3MgPSBnZXRBdmVyYWdlKCBwcmltaXRpdmVCb3VuZHMsIG9mZnNldCwgY291bnQsIGF4aXMgKTtcblxuXHRcdH1cblxuXHR9IGVsc2UgaWYgKCBzdHJhdGVneSA9PT0gU0FIICkge1xuXG5cdFx0Y29uc3Qgcm9vdFN1cmZhY2VBcmVhID0gY29tcHV0ZVN1cmZhY2VBcmVhKCBub2RlQm91bmRpbmdEYXRhICk7XG5cdFx0bGV0IGJlc3RDb3N0ID0gUFJJTUlUSVZFX0lOVEVSU0VDVF9DT1NUICogY291bnQ7XG5cblx0XHQvLyBpdGVyYXRlIG92ZXIgYWxsIGF4ZXNcblx0XHRjb25zdCBib3VuZHNPZmZzZXQgPSBwcmltaXRpdmVCb3VuZHMub2Zmc2V0IHx8IDA7XG5cdFx0Y29uc3QgY1N0YXJ0ID0gKCBvZmZzZXQgLSBib3VuZHNPZmZzZXQgKSAqIDY7XG5cdFx0Y29uc3QgY0VuZCA9ICggb2Zmc2V0ICsgY291bnQgLSBib3VuZHNPZmZzZXQgKSAqIDY7XG5cdFx0Zm9yICggbGV0IGEgPSAwOyBhIDwgMzsgYSArKyApIHtcblxuXHRcdFx0Y29uc3QgYXhpc0xlZnQgPSBjZW50cm9pZEJvdW5kaW5nRGF0YVsgYSBdO1xuXHRcdFx0Y29uc3QgYXhpc1JpZ2h0ID0gY2VudHJvaWRCb3VuZGluZ0RhdGFbIGEgKyAzIF07XG5cdFx0XHRjb25zdCBheGlzTGVuZ3RoID0gYXhpc1JpZ2h0IC0gYXhpc0xlZnQ7XG5cdFx0XHRjb25zdCBiaW5XaWR0aCA9IGF4aXNMZW5ndGggLyBCSU5fQ09VTlQ7XG5cblx0XHRcdC8vIElmIHdlIGhhdmUgZmV3ZXIgcHJpbWl0aXZlcyB0aGFuIHdlJ3JlIHBsYW5uaW5nIHRvIHNwbGl0IHRoZW4ganVzdCBjaGVjayBhbGxcblx0XHRcdC8vIHRoZSBwcmltaXRpdmUgcG9zaXRpb25zIGJlY2F1c2UgaXQgd2lsbCBiZSBmYXN0ZXIuXG5cdFx0XHRpZiAoIGNvdW50IDwgU1dFRVBfQ09VTlQgKSB7XG5cblx0XHRcdFx0Ly8gb3JkZXIgdGhlIHByaW1pdGl2ZXMgYnkgY2VudGVyIGFsb25nIHRoZSBheGlzXG5cdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IGNvdW50OyBpICsrICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgYyA9IGNTdGFydCArIGkgKiA2O1xuXHRcdFx0XHRcdGNvbnN0IGNlbnRlciA9IHByaW1pdGl2ZUJvdW5kc1sgYyArIDIgKiBhIF07XG5cdFx0XHRcdFx0bGV0IGogPSBpO1xuXHRcdFx0XHRcdHdoaWxlICggaiA+IDAgJiYgcHJpbWl0aXZlQm91bmRzWyBzd2VlcE9yZGVyWyBqIC0gMSBdICsgMiAqIGEgXSA+IGNlbnRlciApIHtcblxuXHRcdFx0XHRcdFx0c3dlZXBPcmRlclsgaiBdID0gc3dlZXBPcmRlclsgaiAtIDEgXTtcblx0XHRcdFx0XHRcdGogLS07XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRzd2VlcE9yZGVyWyBqIF0gPSBjO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyB0aGUgYm91bmRzIG9mIHRoZSBwcmltaXRpdmVzIGZyb20gZWFjaCBwb3NpdGlvbiB0byB0aGUgZW5kXG5cdFx0XHRcdGZvciAoIGxldCBkID0gMDsgZCA8IDM7IGQgKysgKSB7XG5cblx0XHRcdFx0XHRsZWZ0Qm91bmRzWyBkIF0gPSBJbmZpbml0eTtcblx0XHRcdFx0XHRsZWZ0Qm91bmRzWyBkICsgMyBdID0gLSBJbmZpbml0eTtcblx0XHRcdFx0XHRyaWdodEJvdW5kc1sgZCBdID0gSW5maW5pdHk7XG5cdFx0XHRcdFx0cmlnaHRCb3VuZHNbIGQgKyAzIF0gPSAtIEluZmluaXR5O1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRmb3IgKCBsZXQgaSA9IGNvdW50IC0gMTsgaSA+PSAwOyBpIC0tICkge1xuXG5cdFx0XHRcdFx0ZXhwYW5kQnlQcmltaXRpdmVCb3VuZHMoIHN3ZWVwT3JkZXJbIGkgXSwgcHJpbWl0aXZlQm91bmRzLCByaWdodEJvdW5kcyApO1xuXHRcdFx0XHRcdHN3ZWVwUmlnaHRCb3VuZHMuc2V0KCByaWdodEJvdW5kcywgaSAqIDYgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gc3dlZXAgdGhlIHNwbGl0cyBiZXR3ZWVuIGNvbnNlY3V0aXZlIGNlbnRlcnMsIGdyb3dpbmcgdGhlIGxlZnQgYm91bmRzIGFzIHdlIGdvXG5cdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IGNvdW50IC0gMTsgaSArKyApIHtcblxuXHRcdFx0XHRcdGV4cGFuZEJ5UHJpbWl0aXZlQm91bmRzKCBzd2VlcE9yZGVyWyBpIF0sIHByaW1pdGl2ZUJvdW5kcywgbGVmdEJvdW5kcyApO1xuXG5cdFx0XHRcdFx0Ly8gYSBwcmltaXRpdmUgd2hvc2UgY2VudGVyIGxpZXMgb24gdGhlIHNwbGl0IHBsYW5lIGlzIGNvbnNpZGVyZWQgdG8gYmUgb24gdGhlIHJpZ2h0XG5cdFx0XHRcdFx0Ly8gc2lkZSwgc28gZXF1YWwgY2VudGVycyBjYW5ub3QgYmUgc3BsaXQgYXBhcnRcblx0XHRcdFx0XHRjb25zdCBjYW5kaWRhdGUgPSBwcmltaXRpdmVCb3VuZHNbIHN3ZWVwT3JkZXJbIGkgKyAxIF0gKyAyICogYSBdO1xuXHRcdFx0XHRcdGlmICggcHJpbWl0aXZlQm91bmRzWyBzd2VlcE9yZGVyWyBpIF0gKyAyICogYSBdID09PSBjYW5kaWRhdGUgKSB7XG5cblx0XHRcdFx0XHRcdGNvbnRpbnVlO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0Ly8gY2hlY2sgdGhlIGNvc3Qgb2YgdGhpcyBzcGxpdFxuXHRcdFx0XHRcdGNvbnN0IGxlZnRDb3VudCA9IGkgKyAxO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0Q291bnQgPSBjb3VudCAtIGxlZnRDb3VudDtcblx0XHRcdFx0XHRjb25zdCBsZWZ0UHJvYiA9IGNvbXB1dGVTdXJmYWNlQXJlYSggbGVmdEJvdW5kcyApIC8gcm9vdFN1cmZhY2VBcmVhO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0UHJvYiA9IGNvbXB1dGVTdXJmYWNlQXJlYUF0KCBzd2VlcFJpZ2h0Qm91bmRzLCBsZWZ0Q291bnQgKiA2ICkgLyByb290U3VyZmFjZUFyZWE7XG5cdFx0XHRcdFx0Y29uc3QgY29zdCA9IFRSQVZFUlNBTF9DT1NUICsgUFJJTUlUSVZFX0lOVEVSU0VDVF9DT1NUICogKFxuXHRcdFx0XHRcdFx0bGVmdFByb2IgKiBsZWZ0Q291bnQgKyByaWdodFByb2IgKiByaWdodENvdW50XG5cdFx0XHRcdFx0KTtcblxuXHRcdFx0XHRcdGlmICggY29zdCA8IGJlc3RDb3N0ICkge1xuXG5cdFx0XHRcdFx0XHRheGlzID0gYTtcblx0XHRcdFx0XHRcdGJlc3RDb3N0ID0gY29zdDtcblx0XHRcdFx0XHRcdHBvcyA9IGNhbmRpZGF0ZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0Ly8gcmVzZXQgdGhlIGJpbnNcblx0XHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgQklOX0NPVU5UOyBpICsrICkge1xuXG5cdFx0XHRcdFx0YmluQ291bnRzWyBpIF0gPSAwO1xuXHRcdFx0XHRcdGZvciAoIGxldCBkID0gMDsgZCA8IDM7IGQgKysgKSB7XG5cblx0XHRcdFx0XHRcdGJpbkJvdW5kc1sgaSAqIDYgKyBkIF0gPSBJbmZpbml0eTtcblx0XHRcdFx0XHRcdGJpbkJvdW5kc1sgaSAqIDYgKyBkICsgMyBdID0gLSBJbmZpbml0eTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gaXRlcmF0ZSBvdmVyIGFsbCBjZW50ZXIgcG9zaXRpb25zXG5cdFx0XHRcdGZvciAoIGxldCBjID0gY1N0YXJ0OyBjIDwgY0VuZDsgYyArPSA2ICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgdHJpQ2VudGVyID0gcHJpbWl0aXZlQm91bmRzWyBjICsgMiAqIGEgXTtcblx0XHRcdFx0XHRjb25zdCByZWxhdGl2ZUNlbnRlciA9IHRyaUNlbnRlciAtIGF4aXNMZWZ0O1xuXG5cdFx0XHRcdFx0Ly8gaW4gdGhlIHBhcnRpdGlvbiBmdW5jdGlvbiBpZiB0aGUgY2VudHJvaWQgbGllcyBvbiB0aGUgc3BsaXQgcGxhbmUgdGhlbiBpdCBpc1xuXHRcdFx0XHRcdC8vIGNvbnNpZGVyZWQgdG8gYmUgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIHNwbGl0XG5cdFx0XHRcdFx0bGV0IGJpbkluZGV4ID0gfiB+ICggcmVsYXRpdmVDZW50ZXIgLyBiaW5XaWR0aCApO1xuXHRcdFx0XHRcdGlmICggYmluSW5kZXggPj0gQklOX0NPVU5UICkgYmluSW5kZXggPSBCSU5fQ09VTlQgLSAxO1xuXG5cdFx0XHRcdFx0YmluQ291bnRzWyBiaW5JbmRleCBdICsrO1xuXHRcdFx0XHRcdGV4cGFuZEJvdW5kc0F0KCBjLCBwcmltaXRpdmVCb3VuZHMsIGJpbkJvdW5kcywgYmluSW5kZXggKiA2ICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIGNhY2hlIHRoZSB1bmlvbmVkIGJvdW5kcyBmcm9tIHJpZ2h0IHRvIGxlZnQgc28gd2UgZG9uJ3QgaGF2ZSB0byByZWdlbmVyYXRlIHRoZW0gZWFjaCB0aW1lXG5cdFx0XHRcdGNvbnN0IGxhc3QgPSAoIEJJTl9DT1VOVCAtIDEgKSAqIDY7XG5cdFx0XHRcdGZvciAoIGxldCBkID0gMDsgZCA8IDY7IGQgKysgKSB7XG5cblx0XHRcdFx0XHRiaW5SaWdodEJvdW5kc1sgbGFzdCArIGQgXSA9IGJpbkJvdW5kc1sgbGFzdCArIGQgXTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Zm9yICggbGV0IGkgPSBCSU5fQ09VTlQgLSAyOyBpID49IDA7IGkgLS0gKSB7XG5cblx0XHRcdFx0XHRjb25zdCBvID0gaSAqIDY7XG5cdFx0XHRcdFx0Y29uc3QgbmV4dCA9IG8gKyA2O1xuXHRcdFx0XHRcdGZvciAoIGxldCBkID0gMDsgZCA8IDM7IGQgKysgKSB7XG5cblx0XHRcdFx0XHRcdGJpblJpZ2h0Qm91bmRzWyBvICsgZCBdID0gTWF0aC5taW4oIGJpbkJvdW5kc1sgbyArIGQgXSwgYmluUmlnaHRCb3VuZHNbIG5leHQgKyBkIF0gKTtcblx0XHRcdFx0XHRcdGJpblJpZ2h0Qm91bmRzWyBvICsgZCArIDMgXSA9IE1hdGgubWF4KCBiaW5Cb3VuZHNbIG8gKyBkICsgMyBdLCBiaW5SaWdodEJvdW5kc1sgbmV4dCArIGQgKyAzIF0gKTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0bGV0IGxlZnRDb3VudCA9IDA7XG5cdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IEJJTl9DT1VOVCAtIDE7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBvID0gaSAqIDY7XG5cdFx0XHRcdFx0Y29uc3QgYmluQ291bnQgPSBiaW5Db3VudHNbIGkgXTtcblxuXHRcdFx0XHRcdC8vIGRvbid0IGRvIGFueXRoaW5nIHdpdGggdGhlIGJvdW5kcyBpZiB0aGUgbmV3IGJvdW5kcyBoYXZlIG5vIHByaW1pdGl2ZXNcblx0XHRcdFx0XHRpZiAoIGJpbkNvdW50ICE9PSAwICkge1xuXG5cdFx0XHRcdFx0XHRmb3IgKCBsZXQgZCA9IDA7IGQgPCAzOyBkICsrICkge1xuXG5cdFx0XHRcdFx0XHRcdGlmICggbGVmdENvdW50ID09PSAwICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0bGVmdEJvdW5kc1sgZCBdID0gYmluQm91bmRzWyBvICsgZCBdO1xuXHRcdFx0XHRcdFx0XHRcdGxlZnRCb3VuZHNbIGQgKyAzIF0gPSBiaW5Cb3VuZHNbIG8gKyBkICsgMyBdO1xuXG5cdFx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0XHRcdFx0XHRsZWZ0Qm91bmRzWyBkIF0gPSBNYXRoLm1pbiggbGVmdEJvdW5kc1sgZCBdLCBiaW5Cb3VuZHNbIG8gKyBkIF0gKTtcblx0XHRcdFx0XHRcdFx0XHRsZWZ0Qm91bmRzWyBkICsgMyBdID0gTWF0aC5tYXgoIGxlZnRCb3VuZHNbIGQgKyAzIF0sIGJpbkJvdW5kc1sgbyArIGQgKyAzIF0gKTtcblxuXHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdGxlZnRDb3VudCArPSBiaW5Db3VudDtcblxuXHRcdFx0XHRcdC8vIGNoZWNrIHRoZSBjb3N0IG9mIHRoaXMgc3BsaXRcblx0XHRcdFx0XHRsZXQgbGVmdFByb2IgPSAwO1xuXHRcdFx0XHRcdGxldCByaWdodFByb2IgPSAwO1xuXG5cdFx0XHRcdFx0aWYgKCBsZWZ0Q291bnQgIT09IDAgKSB7XG5cblx0XHRcdFx0XHRcdGxlZnRQcm9iID0gY29tcHV0ZVN1cmZhY2VBcmVhKCBsZWZ0Qm91bmRzICkgLyByb290U3VyZmFjZUFyZWE7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRjb25zdCByaWdodENvdW50ID0gY291bnQgLSBsZWZ0Q291bnQ7XG5cdFx0XHRcdFx0aWYgKCByaWdodENvdW50ICE9PSAwICkge1xuXG5cdFx0XHRcdFx0XHRyaWdodFByb2IgPSBjb21wdXRlU3VyZmFjZUFyZWFBdCggYmluUmlnaHRCb3VuZHMsIG8gKyA2ICkgLyByb290U3VyZmFjZUFyZWE7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRjb25zdCBjb3N0ID0gVFJBVkVSU0FMX0NPU1QgKyBQUklNSVRJVkVfSU5URVJTRUNUX0NPU1QgKiAoXG5cdFx0XHRcdFx0XHRsZWZ0UHJvYiAqIGxlZnRDb3VudCArIHJpZ2h0UHJvYiAqIHJpZ2h0Q291bnRcblx0XHRcdFx0XHQpO1xuXG5cdFx0XHRcdFx0aWYgKCBjb3N0IDwgYmVzdENvc3QgKSB7XG5cblx0XHRcdFx0XHRcdGF4aXMgPSBhO1xuXHRcdFx0XHRcdFx0YmVzdENvc3QgPSBjb3N0O1xuXHRcdFx0XHRcdFx0cG9zID0gYXhpc0xlZnQgKyBiaW5XaWR0aCArIGkgKiBiaW5XaWR0aDtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9IGVsc2Uge1xuXG5cdFx0Y29uc29sZS53YXJuKCBgQlZIOiBJbnZhbGlkIGJ1aWxkIHN0cmF0ZWd5IHZhbHVlICR7IHN0cmF0ZWd5IH0gdXNlZC5gICk7XG5cblx0fVxuXG5cdHJldHVybiB7IGF4aXMsIHBvcyB9O1xuXG59XG5cbi8vIHJldHVybnMgdGhlIGF2ZXJhZ2UgY29vcmRpbmF0ZSBvbiB0aGUgc3BlY2lmaWVkIGF4aXMgb2YgYWxsIHRoZSBwcm92aWRlZCBwcmltaXRpdmVzXG5mdW5jdGlvbiBnZXRBdmVyYWdlKCBwcmltaXRpdmVCb3VuZHMsIG9mZnNldCwgY291bnQsIGF4aXMgKSB7XG5cblx0bGV0IGF2ZyA9IDA7XG5cdGNvbnN0IGJvdW5kc09mZnNldCA9IHByaW1pdGl2ZUJvdW5kcy5vZmZzZXQ7XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBlbmQgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGVuZDsgaSArKyApIHtcblxuXHRcdGF2ZyArPSBwcmltaXRpdmVCb3VuZHNbICggaSAtIGJvdW5kc09mZnNldCApICogNiArIGF4aXMgKiAyIF07XG5cblx0fVxuXG5cdHJldHVybiBhdmcgLyBjb3VudDtcblxufVxuIiwgIi8vIHJlb3JkZXJzIHRoZSBwYXJ0aXRpb24gYnVmZmVyIHN1Y2ggdGhhdCBmb3IgYGNvdW50YCBlbGVtZW50cyBhZnRlciBgb2Zmc2V0YCwgZWxlbWVudHMgb24gdGhlIGxlZnQgc2lkZSBvZiB0aGUgc3BsaXRcbi8vIHdpbGwgYmUgb24gdGhlIGxlZnQgYW5kIGVsZW1lbnRzIG9uIHRoZSByaWdodCBzaWRlIG9mIHRoZSBzcGxpdCB3aWxsIGJlIG9uIHRoZSByaWdodC4gcmV0dXJucyB0aGUgaW5kZXhcbi8vIG9mIHRoZSBmaXJzdCBlbGVtZW50IG9uIHRoZSByaWdodCBzaWRlLCBvciBvZmZzZXQgKyBjb3VudCBpZiB0aGVyZSBhcmUgbm8gZWxlbWVudHMgb24gdGhlIHJpZ2h0IHNpZGUuXG5leHBvcnQgZnVuY3Rpb24gcGFydGl0aW9uKCBidWZmZXIsIHN0cmlkZSwgcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCBzcGxpdCApIHtcblxuXHRsZXQgbGVmdCA9IG9mZnNldDtcblx0bGV0IHJpZ2h0ID0gb2Zmc2V0ICsgY291bnQgLSAxO1xuXHRjb25zdCBwb3MgPSBzcGxpdC5wb3M7XG5cdGNvbnN0IGF4aXNPZmZzZXQgPSBzcGxpdC5heGlzICogMjtcblx0Y29uc3QgYm91bmRzT2Zmc2V0ID0gcHJpbWl0aXZlQm91bmRzLm9mZnNldCB8fCAwO1xuXG5cdC8vIGhvYXJlIHBhcnRpdGlvbmluZywgc2VlIGUuZy4gaHR0cHM6Ly9lbi53aWtpcGVkaWEub3JnL3dpa2kvUXVpY2tzb3J0I0hvYXJlX3BhcnRpdGlvbl9zY2hlbWVcblx0d2hpbGUgKCB0cnVlICkge1xuXG5cdFx0d2hpbGUgKCBsZWZ0IDw9IHJpZ2h0ICYmIHByaW1pdGl2ZUJvdW5kc1sgKCBsZWZ0IC0gYm91bmRzT2Zmc2V0ICkgKiA2ICsgYXhpc09mZnNldCBdIDwgcG9zICkge1xuXG5cdFx0XHRsZWZ0ICsrO1xuXG5cdFx0fVxuXG5cdFx0Ly8gaWYgYSBwcmltaXRpdmUgY2VudGVyIGxpZXMgb24gdGhlIHBhcnRpdGlvbiBwbGFuZSBpdCBpcyBjb25zaWRlcmVkIHRvIGJlIG9uIHRoZSByaWdodCBzaWRlXG5cdFx0d2hpbGUgKCBsZWZ0IDw9IHJpZ2h0ICYmIHByaW1pdGl2ZUJvdW5kc1sgKCByaWdodCAtIGJvdW5kc09mZnNldCApICogNiArIGF4aXNPZmZzZXQgXSA+PSBwb3MgKSB7XG5cblx0XHRcdHJpZ2h0IC0tO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBsZWZ0IDwgcmlnaHQgKSB7XG5cblx0XHRcdC8vIHdlIG5lZWQgdG8gc3dhcCBhbGwgb2YgdGhlIGluZm9ybWF0aW9uIGFzc29jaWF0ZWQgd2l0aCB0aGUgcHJpbWl0aXZlcyBhdCBpbmRleFxuXHRcdFx0Ly8gbGVmdCBhbmQgcmlnaHQ7IHRoYXQncyB0aGUgZWxlbWVudHMgaW4gdGhlIHBhcnRpdGlvbiBidWZmZXIgYW5kIHRoZSBib3VuZHNcblx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IHN0cmlkZTsgaSArKyApIHtcblxuXHRcdFx0XHRsZXQgdDAgPSBidWZmZXJbIGxlZnQgKiBzdHJpZGUgKyBpIF07XG5cdFx0XHRcdGJ1ZmZlclsgbGVmdCAqIHN0cmlkZSArIGkgXSA9IGJ1ZmZlclsgcmlnaHQgKiBzdHJpZGUgKyBpIF07XG5cdFx0XHRcdGJ1ZmZlclsgcmlnaHQgKiBzdHJpZGUgKyBpIF0gPSB0MDtcblxuXHRcdFx0fVxuXG5cdFx0XHQvLyBzd2FwIGJvdW5kc1xuXHRcdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgNjsgaSArKyApIHtcblxuXHRcdFx0XHRjb25zdCBsID0gbGVmdCAtIGJvdW5kc09mZnNldDtcblx0XHRcdFx0Y29uc3QgciA9IHJpZ2h0IC0gYm91bmRzT2Zmc2V0O1xuXHRcdFx0XHRjb25zdCB0YiA9IHByaW1pdGl2ZUJvdW5kc1sgbCAqIDYgKyBpIF07XG5cdFx0XHRcdHByaW1pdGl2ZUJvdW5kc1sgbCAqIDYgKyBpIF0gPSBwcmltaXRpdmVCb3VuZHNbIHIgKiA2ICsgaSBdO1xuXHRcdFx0XHRwcmltaXRpdmVCb3VuZHNbIHIgKiA2ICsgaSBdID0gdGI7XG5cblx0XHRcdH1cblxuXHRcdFx0bGVmdCArKztcblx0XHRcdHJpZ2h0IC0tO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIGxlZnQ7XG5cblx0XHR9XG5cblx0fVxuXG59XG4iLCAiaW1wb3J0IHsgZ2V0Qm91bmRzIH0gZnJvbSAnLi9jb21wdXRlQm91bmRzVXRpbHMuanMnO1xuaW1wb3J0IHsgZ2V0T3B0aW1hbFNwbGl0IH0gZnJvbSAnLi9zcGxpdFV0aWxzLmpzJztcbmltcG9ydCB7IGdldExvbmdlc3RFZGdlSW5kZXggfSBmcm9tICcuLi8uLi91dGlscy9BcnJheUJveFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBCWVRFU19QRVJfTk9ERSwgVUlOVDMyX1BFUl9OT0RFLCBJU19MRUFGTk9ERV9GTEFHIH0gZnJvbSAnLi4vQ29uc3RhbnRzLmpzJztcbmltcG9ydCB7IHBhcnRpdGlvbiB9IGZyb20gJy4vc29ydFV0aWxzLmpzJztcblxuY29uc3QgTUFYX1BPSU5URVIgPSBNYXRoLnBvdyggMiwgMzIgKTtcblxuLy8gdGhlIGJvdW5kcyBhbmQgY2VudHJvaWQgYm91bmRzIG9mIHRoZSBub2RlIGFib3V0IHRvIGJlIHNwbGl0XG5jb25zdCBfbm9kZUJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRmxvYXQzMkFycmF5KCA2ICk7XG5jb25zdCBfY2VudHJvaWRCb3VuZHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IEZsb2F0MzJBcnJheSggNiApO1xuXG4vLyBCdWlsZHMgdGhlIHRyZWUgb3ZlciB0aGUgZ2l2ZW4gcHJpbWl0aXZlIHJhbmdlIGRpcmVjdGx5IGludG8gYSBwYWNrZWQgbm9kZSBidWZmZXIgYW5kIHJldHVybnNcbi8vIGl0IHRyaW1tZWQgdG8gdGhlIG5vZGVzIHdyaXR0ZW4uIE5vZGVzIGFyZSB3cml0dGVuIGRlcHRoIGZpcnN0LCBzbyBhIGxlZnQgY2hpbGQgZGlyZWN0bHkgZm9sbG93c1xuLy8gaXRzIHBhcmVudCBhbmQgdGhlIHJpZ2h0IGNoaWxkIGlzIHN0b3JlZCBhcyBhIHJlbGF0aXZlIG5vZGUgb2Zmc2V0LlxuLy9cbi8vIHBhY2sgc3RydWN0dXJlXG4vLyBib3VuZGluZ0RhdGEgIFx0XHRcdFx0OiA2IGZsb2F0MzJcbi8vIHJpZ2h0IC8gb2Zmc2V0IFx0XHRcdFx0OiAxIHVpbnQzMlxuLy8gc3BsaXRBeGlzIC8gaXNMZWFmICsgY291bnQgXHQ6IDEgdWludDMyIC8gMiB1aW50MTZcbmV4cG9ydCBmdW5jdGlvbiBidWlsZFRyZWUoIGJ2aCwgcHJpbWl0aXZlQm91bmRzLCBvZmZzZXQsIGNvdW50LCBvcHRpb25zLCBsb2FkUmFuZ2UgKSB7XG5cblx0Ly8gZXhwYW5kIHZhcmlhYmxlc1xuXHRjb25zdCB7XG5cdFx0bWF4RGVwdGgsXG5cdFx0dmVyYm9zZSxcblx0XHR0YXJnZXRMZWFmU2l6ZSxcblx0XHRfc3RyaWN0TGVhZlNpemUgPSBJbmZpbml0eSxcblx0XHRzdHJhdGVneSxcblx0XHRvblByb2dyZXNzLFxuXHRcdHVzZVNoYXJlZEFycmF5QnVmZmVyID0gZmFsc2UsXG5cdH0gPSBvcHRpb25zO1xuXG5cdGNvbnN0IHBhcnRpdGlvbkJ1ZmZlciA9IGJ2aC5wcmltaXRpdmVCdWZmZXI7XG5cdGNvbnN0IHBhcnRpdGlvblN0cmlkZSA9IGJ2aC5wcmltaXRpdmVCdWZmZXJTdHJpZGU7XG5cblx0Ly8gYSBiaW5hcnkgdHJlZSB3aXRoIGF0IGxlYXN0IG9uZSBwcmltaXRpdmUgcGVyIGxlYWYgaGFzIGF0IG1vc3QgMm4gLSAxIG5vZGVzLiBHcm91cCByYW5nZXMgdGhhdFxuXHQvLyBkb24ndCBsaW5lIHVwIHdpdGggdHJpYW5nbGVzIGdpdmUgYSBmcmFjdGlvbmFsIGNvdW50LlxuXHRjb25zdCBCdWZmZXJDb25zdHJ1Y3RvciA9IHVzZVNoYXJlZEFycmF5QnVmZmVyID8gU2hhcmVkQXJyYXlCdWZmZXIgOiBBcnJheUJ1ZmZlcjtcblx0Y29uc3QgYnVmZmVyID0gbmV3IEJ1ZmZlckNvbnN0cnVjdG9yKCBCWVRFU19QRVJfTk9ERSAqIE1hdGgubWF4KCAxLCAyICogTWF0aC5jZWlsKCBjb3VudCApIC0gMSApICk7XG5cdGNvbnN0IGZsb2F0MzJBcnJheSA9IG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciApO1xuXHRjb25zdCB1aW50MzJBcnJheSA9IG5ldyBVaW50MzJBcnJheSggYnVmZmVyICk7XG5cdGNvbnN0IHVpbnQxNkFycmF5ID0gbmV3IFVpbnQxNkFycmF5KCBidWZmZXIgKTtcblx0bGV0IG5vZGVDb3VudCA9IDA7XG5cdGxldCByZWFjaGVkTWF4RGVwdGggPSBmYWxzZTtcblxuXHRnZXRCb3VuZHMoIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgX25vZGVCb3VuZHMsIF9jZW50cm9pZEJvdW5kcyApO1xuXHRzcGxpdE5vZGUoIG9mZnNldCwgY291bnQsIDAgKTtcblx0cmV0dXJuIGJ1ZmZlci5zbGljZSggMCwgbm9kZUNvdW50ICogQllURVNfUEVSX05PREUgKTtcblxuXHRmdW5jdGlvbiB0cmlnZ2VyUHJvZ3Jlc3MoIHByaW1pdGl2ZXNQcm9jZXNzZWQgKSB7XG5cblx0XHRpZiAoIG9uUHJvZ3Jlc3MgKSB7XG5cblx0XHRcdG9uUHJvZ3Jlc3MoICggcHJpbWl0aXZlc1Byb2Nlc3NlZCAtIGxvYWRSYW5nZS5vZmZzZXQgKSAvIGxvYWRSYW5nZS5jb3VudCApO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRmdW5jdGlvbiB3cml0ZUxlYWYoIG5vZGUzMiwgb2Zmc2V0LCBjb3VudCApIHtcblxuXHRcdGNvbnN0IG5vZGUxNiA9IG5vZGUzMiAqIDI7XG5cdFx0dWludDMyQXJyYXlbIG5vZGUzMiArIDYgXSA9IG9mZnNldDtcblx0XHR1aW50MTZBcnJheVsgbm9kZTE2ICsgMTQgXSA9IGNvdW50O1xuXHRcdHVpbnQxNkFycmF5WyBub2RlMTYgKyAxNSBdID0gSVNfTEVBRk5PREVfRkxBRztcblx0XHR0cmlnZ2VyUHJvZ3Jlc3MoIG9mZnNldCArIGNvdW50ICk7XG5cblx0fVxuXG5cdC8vIHdyaXRlcyB0aGUgbm9kZSB3aG9zZSBib3VuZHMgYXJlIGluIFwiX25vZGVCb3VuZHNcIiBhbmQgZWl0aGVyIHJlY3Vyc2l2ZWx5IHNwbGl0cyBpdCwgY3JlYXRpbmcgbGVmdCBhbmQgcmlnaHRcblx0Ly8gc3VidHJlZXMgZm9yIGl0LCBvciBtYWtlcyBpdCBhIGxlYWYgbm9kZSwgcmVjb3JkaW5nIHRoZSBvZmZzZXQgYW5kIGNvdW50IG9mIGl0cyBwcmltaXRpdmVzLlxuXHRmdW5jdGlvbiBzcGxpdE5vZGUoIG9mZnNldCwgY291bnQsIGRlcHRoICkge1xuXG5cdFx0Y29uc3Qgbm9kZUluZGV4ID0gbm9kZUNvdW50ICsrO1xuXHRcdGNvbnN0IG5vZGUzMiA9IG5vZGVJbmRleCAqIFVJTlQzMl9QRVJfTk9ERTtcblx0XHRmbG9hdDMyQXJyYXkuc2V0KCBfbm9kZUJvdW5kcywgbm9kZTMyICk7XG5cblx0XHRpZiAoICEgcmVhY2hlZE1heERlcHRoICYmIGRlcHRoID49IG1heERlcHRoICkge1xuXG5cdFx0XHRyZWFjaGVkTWF4RGVwdGggPSB0cnVlO1xuXHRcdFx0aWYgKCB2ZXJib3NlICkge1xuXG5cdFx0XHRcdGNvbnNvbGUud2FybiggYEJWSDogTWF4IGRlcHRoIG9mICR7IG1heERlcHRoIH0gcmVhY2hlZCB3aGVuIGdlbmVyYXRpbmcgQlZILiBDb25zaWRlciBpbmNyZWFzaW5nIG1heERlcHRoLmAgKTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gQSBoYXJkIGd1YXJhbnRlZSB0aGF0IG5vIGxlYWYgZXhjZWVkcyBcIl9zdHJpY3RMZWFmU2l6ZVwiIHByaW1pdGl2ZXMuIFdoZW4gdGhpcyBub2RlIGlzIG92ZXJcblx0XHQvLyB0aGF0IGxpbWl0IGl0IG11c3Qga2VlcCBzcGxpdHRpbmcgcmVnYXJkbGVzcyBvZiB0aGUgaGV1cmlzdGljLlxuXHRcdGNvbnN0IG11c3RTcGxpdCA9IGNvdW50ID4gX3N0cmljdExlYWZTaXplO1xuXG5cdFx0Ly8gZWFybHkgb3V0IGlmIHdlJ3ZlIG1ldCBvdXIgY2FwYWNpdHkgLSB1bmxlc3MgdGhlIHN0cmljdCBndWFyYW50ZWUgc3RpbGwgcmVxdWlyZXMgYSBzcGxpdFxuXHRcdGlmICggKCBjb3VudCA8PSB0YXJnZXRMZWFmU2l6ZSAmJiAhIG11c3RTcGxpdCApIHx8IGRlcHRoID49IG1heERlcHRoICkge1xuXG5cdFx0XHR3cml0ZUxlYWYoIG5vZGUzMiwgb2Zmc2V0LCBjb3VudCApO1xuXHRcdFx0cmV0dXJuO1xuXG5cdFx0fVxuXG5cdFx0Ly8gRmluZCB3aGVyZSB0byBzcGxpdCB0aGUgdm9sdW1lXG5cdFx0Y29uc3Qgc3BsaXQgPSBnZXRPcHRpbWFsU3BsaXQoIF9ub2RlQm91bmRzLCBfY2VudHJvaWRCb3VuZHMsIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBjb3VudCwgc3RyYXRlZ3kgKTtcblx0XHRsZXQgc3BsaXRPZmZzZXQgPSBzcGxpdC5heGlzID09PSAtIDEgPyAtIDEgOiBwYXJ0aXRpb24oIHBhcnRpdGlvbkJ1ZmZlciwgcGFydGl0aW9uU3RyaWRlLCBwcmltaXRpdmVCb3VuZHMsIG9mZnNldCwgY291bnQsIHNwbGl0ICk7XG5cblx0XHQvLyBJZiB0aGUgaGV1cmlzdGljIGNhbid0IHByb2R1Y2UgYSB1c2FibGUgc3BsaXQgdGhlbiBtYWtlIGEgbGVhZiB1bmxlc3MgdGhlIHN0cmljdCBndWFyYW50ZWUgcmVxdWlyZXMgdGhlIHNwbGl0IC1cblx0XHQvLyBpbiB3aGljaCBjYXNlIGZvcmNlIGFuIGFyYml0cmFyeSBtZWRpYW4gc3BsaXQuIFRoZSBheGlzIGNvbWVzIGZyb20gdGhlIG5vZGUgYm91bmRzIHNvIHBhcmFsbGVsIGFuZCBzZXJpYWxcblx0XHQvLyBidWlsZHMgcHJvZHVjZSBpZGVudGljYWwgdHJlZXMuXG5cdFx0aWYgKCBzcGxpdC5heGlzID09PSAtIDEgfHwgc3BsaXRPZmZzZXQgPT09IG9mZnNldCB8fCBzcGxpdE9mZnNldCA9PT0gb2Zmc2V0ICsgY291bnQgKSB7XG5cblx0XHRcdGlmICggISBtdXN0U3BsaXQgKSB7XG5cblx0XHRcdFx0d3JpdGVMZWFmKCBub2RlMzIsIG9mZnNldCwgY291bnQgKTtcblx0XHRcdFx0cmV0dXJuO1xuXG5cdFx0XHR9XG5cblx0XHRcdHNwbGl0LmF4aXMgPSBNYXRoLm1heCggMCwgZ2V0TG9uZ2VzdEVkZ2VJbmRleCggX25vZGVCb3VuZHMgKSApO1xuXHRcdFx0c3BsaXRPZmZzZXQgPSBvZmZzZXQgKyBNYXRoLm1heCggMSwgTWF0aC5mbG9vciggY291bnQgLyAyICkgKTtcblxuXHRcdH1cblxuXHRcdHVpbnQzMkFycmF5WyBub2RlMzIgKyA3IF0gPSBzcGxpdC5heGlzO1xuXG5cdFx0Ly8gdGhlIGxlZnQgY2hpbGQgZGlyZWN0bHkgZm9sbG93cyB0aGlzIG5vZGVcblx0XHRjb25zdCBsZWZ0Q291bnQgPSBzcGxpdE9mZnNldCAtIG9mZnNldDtcblx0XHRnZXRCb3VuZHMoIHByaW1pdGl2ZUJvdW5kcywgb2Zmc2V0LCBsZWZ0Q291bnQsIF9ub2RlQm91bmRzLCBfY2VudHJvaWRCb3VuZHMgKTtcblx0XHRzcGxpdE5vZGUoIG9mZnNldCwgbGVmdENvdW50LCBkZXB0aCArIDEgKTtcblxuXHRcdC8vIHRoZSByaWdodCBjaGlsZCBmb2xsb3dzIHRoZSBsZWZ0IHN1YnRyZWUsIHN0b3JlZCBhcyBhbiBvZmZzZXQgcmVsYXRpdmUgdG8gdGhpcyBub2RlXG5cdFx0Y29uc3QgcmVsYXRpdmVSaWdodEluZGV4ID0gbm9kZUNvdW50IC0gbm9kZUluZGV4O1xuXHRcdGlmICggcmVsYXRpdmVSaWdodEluZGV4ID4gTUFYX1BPSU5URVIgKSB7XG5cblx0XHRcdHRocm93IG5ldyBFcnJvciggJ01lc2hCVkg6IENhbm5vdCBzdG9yZSByZWxhdGl2ZSBjaGlsZCBub2RlIG9mZnNldCBncmVhdGVyIHRoYW4gMzIgYml0cy4nICk7XG5cblx0XHR9XG5cblx0XHR1aW50MzJBcnJheVsgbm9kZTMyICsgNiBdID0gcmVsYXRpdmVSaWdodEluZGV4O1xuXG5cdFx0Y29uc3QgcmlnaHRDb3VudCA9IGNvdW50IC0gbGVmdENvdW50O1xuXHRcdGdldEJvdW5kcyggcHJpbWl0aXZlQm91bmRzLCBzcGxpdE9mZnNldCwgcmlnaHRDb3VudCwgX25vZGVCb3VuZHMsIF9jZW50cm9pZEJvdW5kcyApO1xuXHRcdHNwbGl0Tm9kZSggc3BsaXRPZmZzZXQsIHJpZ2h0Q291bnQsIGRlcHRoICsgMSApO1xuXG5cdH1cblxufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRQYWNrZWRUcmVlKCBidmgsIG9wdGlvbnMgKSB7XG5cblx0Ly8gZ2V0IHRoZSByYW5nZSBvZiBidWZmZXIgZGF0YSB0byBjb25zdHJ1Y3QgLyBhcnJhbmdlXG5cdGNvbnN0IHJvb3RSYW5nZXMgPSBidmguZ2V0Um9vdFJhbmdlcyggb3B0aW9ucy5yYW5nZSApO1xuXHRjb25zdCBmaXJzdFJhbmdlID0gcm9vdFJhbmdlc1sgMCBdO1xuXHRjb25zdCBsYXN0UmFuZ2UgPSByb290UmFuZ2VzWyByb290UmFuZ2VzLmxlbmd0aCAtIDEgXTtcblx0Y29uc3QgZnVsbFJhbmdlID0ge1xuXHRcdG9mZnNldDogZmlyc3RSYW5nZS5vZmZzZXQsXG5cdFx0Y291bnQ6IGxhc3RSYW5nZS5vZmZzZXQgKyBsYXN0UmFuZ2UuY291bnQgLSBmaXJzdFJhbmdlLm9mZnNldCxcblx0fTtcblxuXHQvLyBjb25zdHJ1Y3QgdGhlIHByaW1pdGl2ZSBib3VuZHMgZm9yIHNvcnRpbmdcblx0Y29uc3QgcHJpbWl0aXZlQm91bmRzID0gbmV3IEZsb2F0MzJBcnJheSggNiAqIGZ1bGxSYW5nZS5jb3VudCApO1xuXHRwcmltaXRpdmVCb3VuZHMub2Zmc2V0ID0gZnVsbFJhbmdlLm9mZnNldDtcblx0YnZoLmNvbXB1dGVQcmltaXRpdmVCb3VuZHMoIGZ1bGxSYW5nZS5vZmZzZXQsIGZ1bGxSYW5nZS5jb3VudCwgcHJpbWl0aXZlQm91bmRzICk7XG5cblx0Ly8gQnVpbGQgQlZIIHJvb3RzXG5cdGJ2aC5fcm9vdHMgPSByb290UmFuZ2VzLm1hcCggcmFuZ2UgPT4ge1xuXG5cdFx0cmV0dXJuIGJ1aWxkVHJlZSggYnZoLCBwcmltaXRpdmVCb3VuZHMsIHJhbmdlLm9mZnNldCwgcmFuZ2UuY291bnQsIG9wdGlvbnMsIGZ1bGxSYW5nZSApO1xuXG5cdH0gKTtcblxufVxuIiwgImltcG9ydCB7IEJveDMgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBDT05UQUlORUQsIFVJTlQzMl9QRVJfTk9ERSB9IGZyb20gJy4uL0NvbnN0YW50cy5qcyc7XG5pbXBvcnQgeyBhcnJheVRvQm94IH0gZnJvbSAnLi4vLi4vdXRpbHMvQXJyYXlCb3hVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgUHJpbWl0aXZlUG9vbCB9IGZyb20gJy4uLy4uL3V0aWxzL1ByaW1pdGl2ZVBvb2wuanMnO1xuaW1wb3J0IHsgQ09VTlQsIE9GRlNFVCwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFLCBJU19MRUFGLCBCT1VORElOR19EQVRBX0lOREVYIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcbmltcG9ydCB7IEJ1ZmZlclN0YWNrIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyU3RhY2suanMnO1xuXG5sZXQgX2JveDEsIF9ib3gyO1xuY29uc3QgYm94U3RhY2sgPSBbXTtcbmNvbnN0IGJveFBvb2wgPSAvKiBAX19QVVJFX18gKi8gbmV3IFByaW1pdGl2ZVBvb2woICgpID0+IG5ldyBCb3gzKCkgKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHNoYXBlY2FzdCggYnZoLCByb290LCBpbnRlcnNlY3RzQm91bmRzLCBpbnRlcnNlY3RzUmFuZ2UsIGJvdW5kc1RyYXZlcnNlT3JkZXIsIG5vZGVPZmZzZXQgKSB7XG5cblx0Ly8gc2V0dXBcblx0X2JveDEgPSBib3hQb29sLmdldFByaW1pdGl2ZSgpO1xuXHRfYm94MiA9IGJveFBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdGJveFN0YWNrLnB1c2goIF9ib3gxLCBfYm94MiApO1xuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXG5cdGNvbnN0IHJlc3VsdCA9IHNoYXBlY2FzdFRyYXZlcnNlKCAwLCBidmguZ2VvbWV0cnksIGludGVyc2VjdHNCb3VuZHMsIGludGVyc2VjdHNSYW5nZSwgYm91bmRzVHJhdmVyc2VPcmRlciwgbm9kZU9mZnNldCApO1xuXG5cdC8vIGNsZWFudXBcblx0QnVmZmVyU3RhY2suY2xlYXJCdWZmZXIoKTtcblx0Ym94UG9vbC5yZWxlYXNlUHJpbWl0aXZlKCBfYm94MSApO1xuXHRib3hQb29sLnJlbGVhc2VQcmltaXRpdmUoIF9ib3gyICk7XG5cdGJveFN0YWNrLnBvcCgpO1xuXHRib3hTdGFjay5wb3AoKTtcblxuXHRjb25zdCBsZW5ndGggPSBib3hTdGFjay5sZW5ndGg7XG5cdGlmICggbGVuZ3RoID4gMCApIHtcblxuXHRcdF9ib3gyID0gYm94U3RhY2tbIGxlbmd0aCAtIDEgXTtcblx0XHRfYm94MSA9IGJveFN0YWNrWyBsZW5ndGggLSAyIF07XG5cblx0fVxuXG5cdHJldHVybiByZXN1bHQ7XG5cbn1cblxuZnVuY3Rpb24gc2hhcGVjYXN0VHJhdmVyc2UoXG5cdG5vZGVJbmRleDMyLFxuXHRnZW9tZXRyeSxcblx0aW50ZXJzZWN0c0JvdW5kc0Z1bmMsXG5cdGludGVyc2VjdHNSYW5nZUZ1bmMsXG5cdG5vZGVTY29yZUZ1bmMgPSBudWxsLFxuXHRub2RlSW5kZXhPZmZzZXQgPSAwLCAvLyBvZmZzZXQgZm9yIHVuaXF1ZSBub2RlIGlkZW50aWZpZXJcblx0ZGVwdGggPSAwXG4pIHtcblxuXHRjb25zdCB7IGZsb2F0MzJBcnJheSwgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0bGV0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXG5cdGNvbnN0IGlzTGVhZiA9IElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggbm9kZUluZGV4MzIgKSwgZmxvYXQzMkFycmF5LCBfYm94MSApO1xuXHRcdHJldHVybiBpbnRlcnNlY3RzUmFuZ2VGdW5jKCBvZmZzZXQsIGNvdW50LCBmYWxzZSwgZGVwdGgsIG5vZGVJbmRleE9mZnNldCArIG5vZGVJbmRleDMyIC8gVUlOVDMyX1BFUl9OT0RFLCBfYm94MSApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdGNvbnN0IHJpZ2h0ID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0bGV0IGMxID0gbGVmdDtcblx0XHRsZXQgYzIgPSByaWdodDtcblxuXHRcdGxldCBzY29yZTEsIHNjb3JlMjtcblx0XHRsZXQgYm94MSwgYm94Mjtcblx0XHRpZiAoIG5vZGVTY29yZUZ1bmMgKSB7XG5cblx0XHRcdGJveDEgPSBfYm94MTtcblx0XHRcdGJveDIgPSBfYm94MjtcblxuXHRcdFx0Ly8gYm91bmRpbmcgZGF0YSBpcyBub3Qgb2Zmc2V0XG5cdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjMSApLCBmbG9hdDMyQXJyYXksIGJveDEgKTtcblx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGMyICksIGZsb2F0MzJBcnJheSwgYm94MiApO1xuXG5cdFx0XHRzY29yZTEgPSBub2RlU2NvcmVGdW5jKCBib3gxICk7XG5cdFx0XHRzY29yZTIgPSBub2RlU2NvcmVGdW5jKCBib3gyICk7XG5cblx0XHRcdGlmICggc2NvcmUyIDwgc2NvcmUxICkge1xuXG5cdFx0XHRcdGMxID0gcmlnaHQ7XG5cdFx0XHRcdGMyID0gbGVmdDtcblxuXHRcdFx0XHRjb25zdCB0ZW1wID0gc2NvcmUxO1xuXHRcdFx0XHRzY29yZTEgPSBzY29yZTI7XG5cdFx0XHRcdHNjb3JlMiA9IHRlbXA7XG5cblx0XHRcdFx0Ym94MSA9IGJveDI7XG5cdFx0XHRcdC8vIGJveDIgaXMgYWx3YXlzIHNldCBiZWZvcmUgdXNlIGJlbG93XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdC8vIENoZWNrIGJveCAxIGludGVyc2VjdGlvblxuXHRcdGlmICggISBib3gxICkge1xuXG5cdFx0XHRib3gxID0gX2JveDE7XG5cdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjMSApLCBmbG9hdDMyQXJyYXksIGJveDEgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGlzQzFMZWFmID0gSVNfTEVBRiggYzEgKiAyLCB1aW50MTZBcnJheSApO1xuXHRcdGNvbnN0IGMxSW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c0JvdW5kc0Z1bmMoIGJveDEsIGlzQzFMZWFmLCBzY29yZTEsIGRlcHRoICsgMSwgbm9kZUluZGV4T2Zmc2V0ICsgYzEgLyBVSU5UMzJfUEVSX05PREUgKTtcblxuXHRcdGxldCBjMVN0b3BUcmF2ZXJzYWw7XG5cdFx0aWYgKCBjMUludGVyc2VjdGlvbiA9PT0gQ09OVEFJTkVEICkge1xuXG5cdFx0XHRjb25zdCBvZmZzZXQgPSBnZXRMZWZ0T2Zmc2V0KCBjMSApO1xuXHRcdFx0Y29uc3QgZW5kID0gZ2V0UmlnaHRFbmRPZmZzZXQoIGMxICk7XG5cdFx0XHRjb25zdCBjb3VudCA9IGVuZCAtIG9mZnNldDtcblxuXHRcdFx0YzFTdG9wVHJhdmVyc2FsID0gaW50ZXJzZWN0c1JhbmdlRnVuYyggb2Zmc2V0LCBjb3VudCwgdHJ1ZSwgZGVwdGggKyAxLCBub2RlSW5kZXhPZmZzZXQgKyBjMSAvIFVJTlQzMl9QRVJfTk9ERSwgYm94MSApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0YzFTdG9wVHJhdmVyc2FsID1cblx0XHRcdFx0YzFJbnRlcnNlY3Rpb24gJiZcblx0XHRcdFx0c2hhcGVjYXN0VHJhdmVyc2UoXG5cdFx0XHRcdFx0YzEsXG5cdFx0XHRcdFx0Z2VvbWV0cnksXG5cdFx0XHRcdFx0aW50ZXJzZWN0c0JvdW5kc0Z1bmMsXG5cdFx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlRnVuYyxcblx0XHRcdFx0XHRub2RlU2NvcmVGdW5jLFxuXHRcdFx0XHRcdG5vZGVJbmRleE9mZnNldCxcblx0XHRcdFx0XHRkZXB0aCArIDFcblx0XHRcdFx0KTtcblxuXHRcdH1cblxuXHRcdGlmICggYzFTdG9wVHJhdmVyc2FsICkgcmV0dXJuIHRydWU7XG5cblx0XHQvLyBDaGVjayBib3ggMiBpbnRlcnNlY3Rpb25cblx0XHQvLyBjYWNoZWQgYm94MiB3aWxsIGhhdmUgYmVlbiBvdmVyd3JpdHRlbiBieSBwcmV2aW91cyB0cmF2ZXJzYWxcblx0XHRib3gyID0gX2JveDI7XG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggYzIgKSwgZmxvYXQzMkFycmF5LCBib3gyICk7XG5cblx0XHRjb25zdCBpc0MyTGVhZiA9IElTX0xFQUYoIGMyICogMiwgdWludDE2QXJyYXkgKTtcblx0XHRjb25zdCBjMkludGVyc2VjdGlvbiA9IGludGVyc2VjdHNCb3VuZHNGdW5jKCBib3gyLCBpc0MyTGVhZiwgc2NvcmUyLCBkZXB0aCArIDEsIG5vZGVJbmRleE9mZnNldCArIGMyIC8gVUlOVDMyX1BFUl9OT0RFICk7XG5cblx0XHRsZXQgYzJTdG9wVHJhdmVyc2FsO1xuXHRcdGlmICggYzJJbnRlcnNlY3Rpb24gPT09IENPTlRBSU5FRCApIHtcblxuXHRcdFx0Y29uc3Qgb2Zmc2V0ID0gZ2V0TGVmdE9mZnNldCggYzIgKTtcblx0XHRcdGNvbnN0IGVuZCA9IGdldFJpZ2h0RW5kT2Zmc2V0KCBjMiApO1xuXHRcdFx0Y29uc3QgY291bnQgPSBlbmQgLSBvZmZzZXQ7XG5cblx0XHRcdGMyU3RvcFRyYXZlcnNhbCA9IGludGVyc2VjdHNSYW5nZUZ1bmMoIG9mZnNldCwgY291bnQsIHRydWUsIGRlcHRoICsgMSwgbm9kZUluZGV4T2Zmc2V0ICsgYzIgLyBVSU5UMzJfUEVSX05PREUsIGJveDIgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGMyU3RvcFRyYXZlcnNhbCA9XG5cdFx0XHRcdGMySW50ZXJzZWN0aW9uICYmXG5cdFx0XHRcdHNoYXBlY2FzdFRyYXZlcnNlKFxuXHRcdFx0XHRcdGMyLFxuXHRcdFx0XHRcdGdlb21ldHJ5LFxuXHRcdFx0XHRcdGludGVyc2VjdHNCb3VuZHNGdW5jLFxuXHRcdFx0XHRcdGludGVyc2VjdHNSYW5nZUZ1bmMsXG5cdFx0XHRcdFx0bm9kZVNjb3JlRnVuYyxcblx0XHRcdFx0XHRub2RlSW5kZXhPZmZzZXQsXG5cdFx0XHRcdFx0ZGVwdGggKyAxXG5cdFx0XHRcdCk7XG5cblx0XHR9XG5cblx0XHRpZiAoIGMyU3RvcFRyYXZlcnNhbCApIHJldHVybiB0cnVlO1xuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0Ly8gRGVmaW5lIHRoZXNlIGluc2lkZSB0aGUgZnVuY3Rpb24gc28gaXQgaGFzIGFjY2VzcyB0byB0aGUgbG9jYWwgdmFyaWFibGVzIG5lZWRlZFxuXHRcdC8vIHdoZW4gY29udmVydGluZyB0byB0aGUgYnVmZmVyIGVxdWl2YWxlbnRzXG5cdFx0ZnVuY3Rpb24gZ2V0TGVmdE9mZnNldCggbm9kZUluZGV4MzIgKSB7XG5cblx0XHRcdGNvbnN0IHsgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0XHRcdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRcdFx0Ly8gdHJhdmVyc2UgdW50aWwgd2UgZmluZCBhIGxlYWZcblx0XHRcdHdoaWxlICggISBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0XHRub2RlSW5kZXgzMiA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRcdFx0bm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHR9XG5cblx0XHRmdW5jdGlvbiBnZXRSaWdodEVuZE9mZnNldCggbm9kZUluZGV4MzIgKSB7XG5cblx0XHRcdGNvbnN0IHsgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0XHRcdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRcdFx0Ly8gdHJhdmVyc2UgdW50aWwgd2UgZmluZCBhIGxlYWZcblx0XHRcdHdoaWxlICggISBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0XHQvLyBhZGp1c3Qgb2Zmc2V0IHRvIHBvaW50IHRvIHRoZSByaWdodCBub2RlXG5cdFx0XHRcdG5vZGVJbmRleDMyID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRcdG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXG5cdFx0XHR9XG5cblx0XHRcdC8vIHJldHVybiB0aGUgZW5kIG9mZnNldCBvZiB0aGUgdHJpYW5nbGUgcmFuZ2Vcblx0XHRcdHJldHVybiBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApICsgQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuIiwgImV4cG9ydCBjbGFzcyBQcmltaXRpdmVQb29sIHtcblxuXHRjb25zdHJ1Y3RvciggZ2V0TmV3UHJpbWl0aXZlICkge1xuXG5cdFx0dGhpcy5fZ2V0TmV3UHJpbWl0aXZlID0gZ2V0TmV3UHJpbWl0aXZlO1xuXHRcdHRoaXMuX3ByaW1pdGl2ZXMgPSBbXTtcblxuXHR9XG5cblx0Z2V0UHJpbWl0aXZlKCkge1xuXG5cdFx0Y29uc3QgcHJpbWl0aXZlcyA9IHRoaXMuX3ByaW1pdGl2ZXM7XG5cdFx0aWYgKCBwcmltaXRpdmVzLmxlbmd0aCA9PT0gMCApIHtcblxuXHRcdFx0cmV0dXJuIHRoaXMuX2dldE5ld1ByaW1pdGl2ZSgpO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIHByaW1pdGl2ZXMucG9wKCk7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJlbGVhc2VQcmltaXRpdmUoIHByaW1pdGl2ZSApIHtcblxuXHRcdHRoaXMuX3ByaW1pdGl2ZXMucHVzaCggcHJpbWl0aXZlICk7XG5cblx0fVxuXG59XG4iLCAiY2xhc3MgX0J1ZmZlclN0YWNrIHtcblxuXHRjb25zdHJ1Y3RvcigpIHtcblxuXHRcdHRoaXMuZmxvYXQzMkFycmF5ID0gbnVsbDtcblx0XHR0aGlzLnVpbnQxNkFycmF5ID0gbnVsbDtcblx0XHR0aGlzLnVpbnQzMkFycmF5ID0gbnVsbDtcblxuXHRcdGNvbnN0IHN0YWNrID0gW107XG5cdFx0bGV0IHByZXZCdWZmZXIgPSBudWxsO1xuXHRcdHRoaXMuc2V0QnVmZmVyID0gYnVmZmVyID0+IHtcblxuXHRcdFx0aWYgKCBwcmV2QnVmZmVyICkge1xuXG5cdFx0XHRcdHN0YWNrLnB1c2goIHByZXZCdWZmZXIgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRwcmV2QnVmZmVyID0gYnVmZmVyO1xuXHRcdFx0dGhpcy5mbG9hdDMyQXJyYXkgPSBuZXcgRmxvYXQzMkFycmF5KCBidWZmZXIgKTtcblx0XHRcdHRoaXMudWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0dGhpcy51aW50MzJBcnJheSA9IG5ldyBVaW50MzJBcnJheSggYnVmZmVyICk7XG5cblx0XHR9O1xuXG5cdFx0dGhpcy5jbGVhckJ1ZmZlciA9ICgpID0+IHtcblxuXHRcdFx0cHJldkJ1ZmZlciA9IG51bGw7XG5cdFx0XHR0aGlzLmZsb2F0MzJBcnJheSA9IG51bGw7XG5cdFx0XHR0aGlzLnVpbnQxNkFycmF5ID0gbnVsbDtcblx0XHRcdHRoaXMudWludDMyQXJyYXkgPSBudWxsO1xuXG5cdFx0XHRpZiAoIHN0YWNrLmxlbmd0aCAhPT0gMCApIHtcblxuXHRcdFx0XHR0aGlzLnNldEJ1ZmZlciggc3RhY2sucG9wKCkgKTtcblxuXHRcdFx0fVxuXG5cdFx0fTtcblxuXHR9XG5cbn1cblxuZXhwb3J0IGNvbnN0IEJ1ZmZlclN0YWNrID0gLyogQF9fUFVSRV9fICovIG5ldyBfQnVmZmVyU3RhY2soKTtcbiIsICJpbXBvcnQgeyBCb3gzLCBNYXRyaXg0IH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5pbXBvcnQgeyBCT1VORElOR19EQVRBX0lOREVYLCBDT1VOVCwgSVNfTEVBRiwgTEVGVF9OT0RFLCBPRkZTRVQsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgYXJyYXlUb0JveCB9IGZyb20gJy4uLy4uL3V0aWxzL0FycmF5Qm94VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IFByaW1pdGl2ZVBvb2wgfSBmcm9tICcuLi8uLi91dGlscy9QcmltaXRpdmVQb29sLmpzJztcbmltcG9ydCB7IEJZVEVTX1BFUl9OT0RFLCBVSU5UMzJfUEVSX05PREUgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuXG5jb25zdCBfYnVmZmVyU3RhY2sxID0gLyogQF9fUFVSRV9fICovIG5ldyBCdWZmZXJTdGFjay5jb25zdHJ1Y3RvcigpO1xuY29uc3QgX2J1ZmZlclN0YWNrMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQnVmZmVyU3RhY2suY29uc3RydWN0b3IoKTtcbmNvbnN0IF9ib3hQb29sID0gLyogQF9fUFVSRV9fICovIG5ldyBQcmltaXRpdmVQb29sKCAoKSA9PiBuZXcgQm94MygpICk7XG5jb25zdCBfbGVmdEJveDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcbmNvbnN0IF9yaWdodEJveDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IEJveDMoKTtcblxuY29uc3QgX2xlZnRCb3gyID0gLyogQF9fUFVSRV9fICovIG5ldyBCb3gzKCk7XG5jb25zdCBfcmlnaHRCb3gyID0gLyogQF9fUFVSRV9fICovIG5ldyBCb3gzKCk7XG5cbmxldCBfYWN0aXZlID0gZmFsc2U7XG5cbmV4cG9ydCBmdW5jdGlvbiBidmhjYXN0KCBidmgsIG90aGVyQnZoLCBtYXRyaXhUb0xvY2FsLCBpbnRlcnNlY3RzUmFuZ2VzICkge1xuXG5cdGlmICggX2FjdGl2ZSApIHtcblxuXHRcdHRocm93IG5ldyBFcnJvciggJ01lc2hCVkg6IFJlY3Vyc2l2ZSBjYWxscyB0byBidmhjYXN0IG5vdCBzdXBwb3J0ZWQuJyApO1xuXG5cdH1cblxuXHRfYWN0aXZlID0gdHJ1ZTtcblxuXHRjb25zdCByb290cyA9IGJ2aC5fcm9vdHM7XG5cdGNvbnN0IG90aGVyUm9vdHMgPSBvdGhlckJ2aC5fcm9vdHM7XG5cdGxldCByZXN1bHQ7XG5cdGxldCBub2RlT2Zmc2V0MSA9IDA7XG5cdGxldCBub2RlT2Zmc2V0MiA9IDA7XG5cdGNvbnN0IGludk1hdCA9IG5ldyBNYXRyaXg0KCkuY29weSggbWF0cml4VG9Mb2NhbCApLmludmVydCgpO1xuXG5cdC8vIGl0ZXJhdGUgb3ZlciB0aGUgZmlyc3Qgc2V0IG9mIHJvb3RzXG5cdGZvciAoIGxldCBpID0gMCwgaWwgPSByb290cy5sZW5ndGg7IGkgPCBpbDsgaSArKyApIHtcblxuXHRcdF9idWZmZXJTdGFjazEuc2V0QnVmZmVyKCByb290c1sgaSBdICk7XG5cdFx0bm9kZU9mZnNldDIgPSAwO1xuXG5cdFx0Ly8gcHJlcCB0aGUgaW5pdGlhbCByb290IGJveFxuXHRcdGNvbnN0IGxvY2FsQm94ID0gX2JveFBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggMCApLCBfYnVmZmVyU3RhY2sxLmZsb2F0MzJBcnJheSwgbG9jYWxCb3ggKTtcblx0XHRsb2NhbEJveC5hcHBseU1hdHJpeDQoIGludk1hdCApO1xuXG5cdFx0Ly8gaXRlcmF0ZSBvdmVyIHRoZSBzZWNvbmQgc2V0IG9mIHJvb3RzXG5cdFx0Zm9yICggbGV0IGogPSAwLCBqbCA9IG90aGVyUm9vdHMubGVuZ3RoOyBqIDwgamw7IGogKysgKSB7XG5cblx0XHRcdF9idWZmZXJTdGFjazIuc2V0QnVmZmVyKCBvdGhlclJvb3RzWyBqIF0gKTtcblxuXHRcdFx0cmVzdWx0ID0gX3RyYXZlcnNlKFxuXHRcdFx0XHQwLCAwLCBtYXRyaXhUb0xvY2FsLCBpbnZNYXQsIGludGVyc2VjdHNSYW5nZXMsXG5cdFx0XHRcdG5vZGVPZmZzZXQxLCBub2RlT2Zmc2V0MiwgMCwgMCxcblx0XHRcdFx0bG9jYWxCb3gsXG5cdFx0XHQpO1xuXG5cdFx0XHRfYnVmZmVyU3RhY2syLmNsZWFyQnVmZmVyKCk7XG5cdFx0XHRub2RlT2Zmc2V0MiArPSBvdGhlclJvb3RzWyBqIF0uYnl0ZUxlbmd0aCAvIEJZVEVTX1BFUl9OT0RFO1xuXG5cdFx0XHRpZiAoIHJlc3VsdCApIHtcblxuXHRcdFx0XHRicmVhaztcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gcmVsZWFzZSBzdGFjayBpbmZvXG5cdFx0X2JveFBvb2wucmVsZWFzZVByaW1pdGl2ZSggbG9jYWxCb3ggKTtcblx0XHRfYnVmZmVyU3RhY2sxLmNsZWFyQnVmZmVyKCk7XG5cdFx0bm9kZU9mZnNldDEgKz0gcm9vdHNbIGkgXS5ieXRlTGVuZ3RoIC8gQllURVNfUEVSX05PREU7XG5cblx0XHRpZiAoIHJlc3VsdCApIHtcblxuXHRcdFx0YnJlYWs7XG5cblx0XHR9XG5cblx0fVxuXG5cdF9hY3RpdmUgPSBmYWxzZTtcblx0cmV0dXJuIHJlc3VsdDtcblxufVxuXG5mdW5jdGlvbiBfdHJhdmVyc2UoXG5cdG5vZGUxSW5kZXgzMixcblx0bm9kZTJJbmRleDMyLFxuXHRtYXRyaXgydG8xLFxuXHRtYXRyaXgxdG8yLFxuXHRpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblxuXHQvLyBvZmZzZXRzIGZvciBpZHNcblx0bm9kZTFJbmRleE9mZnNldCA9IDAsXG5cdG5vZGUySW5kZXhPZmZzZXQgPSAwLFxuXG5cdC8vIHRyZWUgZGVwdGhcblx0ZGVwdGgxID0gMCxcblx0ZGVwdGgyID0gMCxcblxuXHRjdXJyQm94ID0gbnVsbCxcblx0cmV2ZXJzZWQgPSBmYWxzZSxcblxuKSB7XG5cblx0Ly8gZ2V0IHRoZSBidWZmZXIgc3RhY2tzIGFzc29jaWF0ZWQgd2l0aCB0aGUgY3VycmVudCBpbmRpY2VzXG5cdGxldCBidWZmZXJTdGFjazEsIGJ1ZmZlclN0YWNrMjtcblx0aWYgKCByZXZlcnNlZCApIHtcblxuXHRcdGJ1ZmZlclN0YWNrMSA9IF9idWZmZXJTdGFjazI7XG5cdFx0YnVmZmVyU3RhY2syID0gX2J1ZmZlclN0YWNrMTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0YnVmZmVyU3RhY2sxID0gX2J1ZmZlclN0YWNrMTtcblx0XHRidWZmZXJTdGFjazIgPSBfYnVmZmVyU3RhY2syO1xuXG5cdH1cblxuXHQvLyBnZXQgdGhlIGxvY2FsIGluc3RhbmNlcyBvZiB0aGUgdHlwZWQgYnVmZmVyc1xuXHRjb25zdFxuXHRcdGZsb2F0MzJBcnJheTEgPSBidWZmZXJTdGFjazEuZmxvYXQzMkFycmF5LFxuXHRcdHVpbnQzMkFycmF5MSA9IGJ1ZmZlclN0YWNrMS51aW50MzJBcnJheSxcblx0XHR1aW50MTZBcnJheTEgPSBidWZmZXJTdGFjazEudWludDE2QXJyYXksXG5cdFx0ZmxvYXQzMkFycmF5MiA9IGJ1ZmZlclN0YWNrMi5mbG9hdDMyQXJyYXksXG5cdFx0dWludDMyQXJyYXkyID0gYnVmZmVyU3RhY2syLnVpbnQzMkFycmF5LFxuXHRcdHVpbnQxNkFycmF5MiA9IGJ1ZmZlclN0YWNrMi51aW50MTZBcnJheTtcblxuXHRjb25zdCBub2RlMUluZGV4MTYgPSBub2RlMUluZGV4MzIgKiAyO1xuXHRjb25zdCBub2RlMkluZGV4MTYgPSBub2RlMkluZGV4MzIgKiAyO1xuXHRjb25zdCBpc0xlYWYxID0gSVNfTEVBRiggbm9kZTFJbmRleDE2LCB1aW50MTZBcnJheTEgKTtcblx0Y29uc3QgaXNMZWFmMiA9IElTX0xFQUYoIG5vZGUySW5kZXgxNiwgdWludDE2QXJyYXkyICk7XG5cdGxldCByZXN1bHQgPSBmYWxzZTtcblx0aWYgKCBpc0xlYWYyICYmIGlzTGVhZjEgKSB7XG5cblx0XHQvLyBpZiBib3RoIGJvdW5kcyBhcmUgbGVhZiBub2RlcyB0aGVuIGZpcmUgdGhlIGNhbGxiYWNrIGlmIHRoZSBib3hlcyBpbnRlcnNlY3Rcblx0XHQvLyBOb3RlIHRoZSBcIm5vZGVJbmRleFwiIHZhbHVlcyBhcmUganVzdCBpbnRlbmRlZCB0byBiZSB1c2VkIGFzIHVuaXF1ZSBpZGVudGlmaWVycyBpbiB0aGUgdHJlZSBhbmRcblx0XHQvLyBub3QgdXNlZCBmb3IgYWNjZXNzaW5nIGRhdGFcblx0XHRpZiAoIHJldmVyc2VkICkge1xuXG5cdFx0XHRyZXN1bHQgPSBpbnRlcnNlY3RzUmFuZ2VzRnVuYyhcblx0XHRcdFx0T0ZGU0VUKCBub2RlMkluZGV4MzIsIHVpbnQzMkFycmF5MiApLCBDT1VOVCggbm9kZTJJbmRleDMyICogMiwgdWludDE2QXJyYXkyICksXG5cdFx0XHRcdE9GRlNFVCggbm9kZTFJbmRleDMyLCB1aW50MzJBcnJheTEgKSwgQ09VTlQoIG5vZGUxSW5kZXgzMiAqIDIsIHVpbnQxNkFycmF5MSApLFxuXHRcdFx0XHRkZXB0aDIsIG5vZGUySW5kZXhPZmZzZXQgKyBub2RlMkluZGV4MzIgLyBVSU5UMzJfUEVSX05PREUsXG5cdFx0XHRcdGRlcHRoMSwgbm9kZTFJbmRleE9mZnNldCArIG5vZGUxSW5kZXgzMiAvIFVJTlQzMl9QRVJfTk9ERSxcblx0XHRcdCk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXN1bHQgPSBpbnRlcnNlY3RzUmFuZ2VzRnVuYyhcblx0XHRcdFx0T0ZGU0VUKCBub2RlMUluZGV4MzIsIHVpbnQzMkFycmF5MSApLCBDT1VOVCggbm9kZTFJbmRleDMyICogMiwgdWludDE2QXJyYXkxICksXG5cdFx0XHRcdE9GRlNFVCggbm9kZTJJbmRleDMyLCB1aW50MzJBcnJheTIgKSwgQ09VTlQoIG5vZGUySW5kZXgzMiAqIDIsIHVpbnQxNkFycmF5MiApLFxuXHRcdFx0XHRkZXB0aDEsIG5vZGUxSW5kZXhPZmZzZXQgKyBub2RlMUluZGV4MzIgLyBVSU5UMzJfUEVSX05PREUsXG5cdFx0XHRcdGRlcHRoMiwgbm9kZTJJbmRleE9mZnNldCArIG5vZGUySW5kZXgzMiAvIFVJTlQzMl9QRVJfTk9ERSxcblx0XHRcdCk7XG5cblx0XHR9XG5cblx0fSBlbHNlIGlmICggaXNMZWFmMiApIHtcblxuXHRcdC8vIFNXQVBcblx0XHQvLyBJZiB3ZSd2ZSB0cmF2ZXJzZWQgdG8gdGhlIGxlYWYgbm9kZSBvbiB0aGUgb3RoZXIgYnZoIHRoZW4gd2UgbmVlZCB0byBzd2FwIG92ZXJcblx0XHQvLyB0byB0cmF2ZXJzZSBkb3duIHRoZSBmaXJzdCBvbmVcblxuXHRcdC8vIGdldCB0aGUgbmV3IGJveCB0byB1c2Vcblx0XHRjb25zdCBuZXdCb3ggPSBfYm94UG9vbC5nZXRQcmltaXRpdmUoKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBub2RlMkluZGV4MzIgKSwgZmxvYXQzMkFycmF5MiwgbmV3Qm94ICk7XG5cdFx0bmV3Qm94LmFwcGx5TWF0cml4NCggbWF0cml4MnRvMSApO1xuXG5cdFx0Ly8gZ2V0IHRoZSBjaGlsZCBib3VuZHMgdG8gY2hlY2sgYmVmb3JlIHRyYXZlcnNhbFxuXHRcdGNvbnN0IGNsMSA9IExFRlRfTk9ERSggbm9kZTFJbmRleDMyICk7XG5cdFx0Y29uc3QgY3IxID0gUklHSFRfTk9ERSggbm9kZTFJbmRleDMyLCB1aW50MzJBcnJheTEgKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjbDEgKSwgZmxvYXQzMkFycmF5MSwgX2xlZnRCb3gxICk7XG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggY3IxICksIGZsb2F0MzJBcnJheTEsIF9yaWdodEJveDEgKTtcblxuXHRcdC8vIHByZWNvbXB1dGUgdGhlIGludGVyc2VjdGlvbnMgb3RoZXJ3aXNlIHRoZSBnbG9iYWwgYm94ZXMgd2lsbCBiZSBtb2RpZmllZCBkdXJpbmcgdHJhdmVyc2FsXG5cdFx0Y29uc3QgaW50ZXJzZWN0Q2wxID0gbmV3Qm94LmludGVyc2VjdHNCb3goIF9sZWZ0Qm94MSApO1xuXHRcdGNvbnN0IGludGVyc2VjdENyMSA9IG5ld0JveC5pbnRlcnNlY3RzQm94KCBfcmlnaHRCb3gxICk7XG5cdFx0cmVzdWx0ID0gKFxuXHRcdFx0aW50ZXJzZWN0Q2wxICYmIF90cmF2ZXJzZShcblx0XHRcdFx0bm9kZTJJbmRleDMyLCBjbDEsIG1hdHJpeDF0bzIsIG1hdHJpeDJ0bzEsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRub2RlMkluZGV4T2Zmc2V0LCBub2RlMUluZGV4T2Zmc2V0LCBkZXB0aDIsIGRlcHRoMSArIDEsXG5cdFx0XHRcdG5ld0JveCwgISByZXZlcnNlZCxcblx0XHRcdClcblx0XHQpIHx8IChcblx0XHRcdGludGVyc2VjdENyMSAmJiBfdHJhdmVyc2UoXG5cdFx0XHRcdG5vZGUySW5kZXgzMiwgY3IxLCBtYXRyaXgxdG8yLCBtYXRyaXgydG8xLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0bm9kZTJJbmRleE9mZnNldCwgbm9kZTFJbmRleE9mZnNldCwgZGVwdGgyLCBkZXB0aDEgKyAxLFxuXHRcdFx0XHRuZXdCb3gsICEgcmV2ZXJzZWQsXG5cdFx0XHQpXG5cdFx0KTtcblxuXHRcdF9ib3hQb29sLnJlbGVhc2VQcmltaXRpdmUoIG5ld0JveCApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHQvLyBpZiBuZWl0aGVyIGFyZSBsZWF2ZXMgdGhlbiB3ZSBzaG91bGQgc3dhcCBpZiBvbmUgb2YgdGhlIGNoaWxkcmVuIGRvZXMgbm90XG5cdFx0Ly8gaW50ZXJzZWN0IHdpdGggdGhlIGN1cnJlbnQgYm91bmRzXG5cblx0XHQvLyBnZXQgdGhlIGNoaWxkIGJvdW5kcyB0byBjaGVja1xuXHRcdGNvbnN0IGNsMiA9IExFRlRfTk9ERSggbm9kZTJJbmRleDMyICk7XG5cdFx0Y29uc3QgY3IyID0gUklHSFRfTk9ERSggbm9kZTJJbmRleDMyLCB1aW50MzJBcnJheTIgKTtcblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjbDIgKSwgZmxvYXQzMkFycmF5MiwgX2xlZnRCb3gyICk7XG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggY3IyICksIGZsb2F0MzJBcnJheTIsIF9yaWdodEJveDIgKTtcblxuXHRcdGNvbnN0IGxlZnRJbnRlcnNlY3RzID0gY3VyckJveC5pbnRlcnNlY3RzQm94KCBfbGVmdEJveDIgKTtcblx0XHRjb25zdCByaWdodEludGVyc2VjdHMgPSBjdXJyQm94LmludGVyc2VjdHNCb3goIF9yaWdodEJveDIgKTtcblx0XHRpZiAoIGxlZnRJbnRlcnNlY3RzICYmIHJpZ2h0SW50ZXJzZWN0cyApIHtcblxuXHRcdFx0Ly8gY29udGludWUgdG8gdHJhdmVyc2UgYm90aCBjaGlsZHJlbiBpZiB0aGV5IGJvdGggaW50ZXJzZWN0XG5cdFx0XHRyZXN1bHQgPSBfdHJhdmVyc2UoXG5cdFx0XHRcdG5vZGUxSW5kZXgzMiwgY2wyLCBtYXRyaXgydG8xLCBtYXRyaXgxdG8yLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0bm9kZTFJbmRleE9mZnNldCwgbm9kZTJJbmRleE9mZnNldCwgZGVwdGgxLCBkZXB0aDIgKyAxLFxuXHRcdFx0XHRjdXJyQm94LCByZXZlcnNlZCxcblx0XHRcdCkgfHwgX3RyYXZlcnNlKFxuXHRcdFx0XHRub2RlMUluZGV4MzIsIGNyMiwgbWF0cml4MnRvMSwgbWF0cml4MXRvMiwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdG5vZGUxSW5kZXhPZmZzZXQsIG5vZGUySW5kZXhPZmZzZXQsIGRlcHRoMSwgZGVwdGgyICsgMSxcblx0XHRcdFx0Y3VyckJveCwgcmV2ZXJzZWQsXG5cdFx0XHQpO1xuXG5cdFx0fSBlbHNlIGlmICggbGVmdEludGVyc2VjdHMgKSB7XG5cblx0XHRcdGlmICggaXNMZWFmMSApIHtcblxuXHRcdFx0XHQvLyBpZiB0aGUgY3VycmVudCBib3ggaXMgYSBsZWFmIHRoZW4ganVzdCBjb250aW51ZVxuXHRcdFx0XHRyZXN1bHQgPSBfdHJhdmVyc2UoXG5cdFx0XHRcdFx0bm9kZTFJbmRleDMyLCBjbDIsIG1hdHJpeDJ0bzEsIG1hdHJpeDF0bzIsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRcdG5vZGUxSW5kZXhPZmZzZXQsIG5vZGUySW5kZXhPZmZzZXQsIGRlcHRoMSwgZGVwdGgyICsgMSxcblx0XHRcdFx0XHRjdXJyQm94LCByZXZlcnNlZCxcblx0XHRcdFx0KTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHQvLyBTV0FQXG5cdFx0XHRcdC8vIGlmIG9ubHkgb25lIGJveCBpbnRlcnNlY3RzIHRoZW4gd2UgaGF2ZSB0byBzd2FwIHRvIHRoZSBvdGhlciBidmggdG8gY29udGludWVcblx0XHRcdFx0Y29uc3QgbmV3Qm94ID0gX2JveFBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0XHRcdG5ld0JveC5jb3B5KCBfbGVmdEJveDIgKS5hcHBseU1hdHJpeDQoIG1hdHJpeDJ0bzEgKTtcblxuXHRcdFx0XHRjb25zdCBjbDEgPSBMRUZUX05PREUoIG5vZGUxSW5kZXgzMiApO1xuXHRcdFx0XHRjb25zdCBjcjEgPSBSSUdIVF9OT0RFKCBub2RlMUluZGV4MzIsIHVpbnQzMkFycmF5MSApO1xuXHRcdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjbDEgKSwgZmxvYXQzMkFycmF5MSwgX2xlZnRCb3gxICk7XG5cdFx0XHRcdGFycmF5VG9Cb3goIEJPVU5ESU5HX0RBVEFfSU5ERVgoIGNyMSApLCBmbG9hdDMyQXJyYXkxLCBfcmlnaHRCb3gxICk7XG5cblx0XHRcdFx0Ly8gcHJlY29tcHV0ZSB0aGUgaW50ZXJzZWN0aW9ucyBvdGhlcndpc2UgdGhlIGdsb2JhbCBib3hlcyB3aWxsIGJlIG1vZGlmaWVkIGR1cmluZyB0cmF2ZXJzYWxcblx0XHRcdFx0Y29uc3QgaW50ZXJzZWN0Q2wxID0gbmV3Qm94LmludGVyc2VjdHNCb3goIF9sZWZ0Qm94MSApO1xuXHRcdFx0XHRjb25zdCBpbnRlcnNlY3RDcjEgPSBuZXdCb3guaW50ZXJzZWN0c0JveCggX3JpZ2h0Qm94MSApO1xuXHRcdFx0XHRyZXN1bHQgPSAoXG5cdFx0XHRcdFx0aW50ZXJzZWN0Q2wxICYmIF90cmF2ZXJzZShcblx0XHRcdFx0XHRcdGNsMiwgY2wxLCBtYXRyaXgxdG8yLCBtYXRyaXgydG8xLCBpbnRlcnNlY3RzUmFuZ2VzRnVuYyxcblx0XHRcdFx0XHRcdG5vZGUySW5kZXhPZmZzZXQsIG5vZGUxSW5kZXhPZmZzZXQsIGRlcHRoMiwgZGVwdGgxICsgMSxcblx0XHRcdFx0XHRcdG5ld0JveCwgISByZXZlcnNlZCxcblx0XHRcdFx0XHQpXG5cdFx0XHRcdCkgfHwgKFxuXHRcdFx0XHRcdGludGVyc2VjdENyMSAmJiBfdHJhdmVyc2UoXG5cdFx0XHRcdFx0XHRjbDIsIGNyMSwgbWF0cml4MXRvMiwgbWF0cml4MnRvMSwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdFx0XHRub2RlMkluZGV4T2Zmc2V0LCBub2RlMUluZGV4T2Zmc2V0LCBkZXB0aDIsIGRlcHRoMSArIDEsXG5cdFx0XHRcdFx0XHRuZXdCb3gsICEgcmV2ZXJzZWQsXG5cdFx0XHRcdFx0KVxuXHRcdFx0XHQpO1xuXG5cdFx0XHRcdF9ib3hQb29sLnJlbGVhc2VQcmltaXRpdmUoIG5ld0JveCApO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2UgaWYgKCByaWdodEludGVyc2VjdHMgKSB7XG5cblx0XHRcdGlmICggaXNMZWFmMSApIHtcblxuXHRcdFx0XHQvLyBpZiB0aGUgY3VycmVudCBib3ggaXMgYSBsZWFmIHRoZW4ganVzdCBjb250aW51ZVxuXHRcdFx0XHRyZXN1bHQgPSBfdHJhdmVyc2UoXG5cdFx0XHRcdFx0bm9kZTFJbmRleDMyLCBjcjIsIG1hdHJpeDJ0bzEsIG1hdHJpeDF0bzIsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRcdG5vZGUxSW5kZXhPZmZzZXQsIG5vZGUySW5kZXhPZmZzZXQsIGRlcHRoMSwgZGVwdGgyICsgMSxcblx0XHRcdFx0XHRjdXJyQm94LCByZXZlcnNlZCxcblx0XHRcdFx0KTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHQvLyBTV0FQXG5cdFx0XHRcdC8vIGlmIG9ubHkgb25lIGJveCBpbnRlcnNlY3RzIHRoZW4gd2UgaGF2ZSB0byBzd2FwIHRvIHRoZSBvdGhlciBidmggdG8gY29udGludWVcblx0XHRcdFx0Y29uc3QgbmV3Qm94ID0gX2JveFBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0XHRcdG5ld0JveC5jb3B5KCBfcmlnaHRCb3gyICkuYXBwbHlNYXRyaXg0KCBtYXRyaXgydG8xICk7XG5cblx0XHRcdFx0Y29uc3QgY2wxID0gTEVGVF9OT0RFKCBub2RlMUluZGV4MzIgKTtcblx0XHRcdFx0Y29uc3QgY3IxID0gUklHSFRfTk9ERSggbm9kZTFJbmRleDMyLCB1aW50MzJBcnJheTEgKTtcblx0XHRcdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggY2wxICksIGZsb2F0MzJBcnJheTEsIF9sZWZ0Qm94MSApO1xuXHRcdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBjcjEgKSwgZmxvYXQzMkFycmF5MSwgX3JpZ2h0Qm94MSApO1xuXG5cdFx0XHRcdC8vIHByZWNvbXB1dGUgdGhlIGludGVyc2VjdGlvbnMgb3RoZXJ3aXNlIHRoZSBnbG9iYWwgYm94ZXMgd2lsbCBiZSBtb2RpZmllZCBkdXJpbmcgdHJhdmVyc2FsXG5cdFx0XHRcdGNvbnN0IGludGVyc2VjdENsMSA9IG5ld0JveC5pbnRlcnNlY3RzQm94KCBfbGVmdEJveDEgKTtcblx0XHRcdFx0Y29uc3QgaW50ZXJzZWN0Q3IxID0gbmV3Qm94LmludGVyc2VjdHNCb3goIF9yaWdodEJveDEgKTtcblx0XHRcdFx0cmVzdWx0ID0gKFxuXHRcdFx0XHRcdGludGVyc2VjdENsMSAmJiBfdHJhdmVyc2UoXG5cdFx0XHRcdFx0XHRjcjIsIGNsMSwgbWF0cml4MXRvMiwgbWF0cml4MnRvMSwgaW50ZXJzZWN0c1Jhbmdlc0Z1bmMsXG5cdFx0XHRcdFx0XHRub2RlMkluZGV4T2Zmc2V0LCBub2RlMUluZGV4T2Zmc2V0LCBkZXB0aDIsIGRlcHRoMSArIDEsXG5cdFx0XHRcdFx0XHRuZXdCb3gsICEgcmV2ZXJzZWQsXG5cdFx0XHRcdFx0KVxuXHRcdFx0XHQpIHx8IChcblx0XHRcdFx0XHRpbnRlcnNlY3RDcjEgJiYgX3RyYXZlcnNlKFxuXHRcdFx0XHRcdFx0Y3IyLCBjcjEsIG1hdHJpeDF0bzIsIG1hdHJpeDJ0bzEsIGludGVyc2VjdHNSYW5nZXNGdW5jLFxuXHRcdFx0XHRcdFx0bm9kZTJJbmRleE9mZnNldCwgbm9kZTFJbmRleE9mZnNldCwgZGVwdGgyLCBkZXB0aDEgKyAxLFxuXHRcdFx0XHRcdFx0bmV3Qm94LCAhIHJldmVyc2VkLFxuXHRcdFx0XHRcdClcblx0XHRcdFx0KTtcblxuXHRcdFx0XHRfYm94UG9vbC5yZWxlYXNlUHJpbWl0aXZlKCBuZXdCb3ggKTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdH1cblxuXHRyZXR1cm4gcmVzdWx0O1xuXG59XG5cbiIsICJpbXBvcnQgeyBDT1VOVCwgSVNfTEVBRiwgTEVGVF9OT0RFLCBPRkZTRVQsIFJJR0hUX05PREUsIFNQTElUX0FYSVMgfSBmcm9tICcuL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5cbmV4cG9ydCBjb25zdCBCVkhUcmF2ZXJzYWxIZWxwZXIgPSBuZXcgKCBjbGFzcyB7XG5cblx0Y29uc3RydWN0b3IoKSB7XG5cblx0XHRsZXQgYnVmZmVyID0gbnVsbDtcblx0XHRsZXQgdWludDMyQXJyYXkgPSBudWxsO1xuXHRcdGxldCB1aW50MTZBcnJheSA9IG51bGw7XG5cdFx0bGV0IHRyYXZlcnNpbmcgPSBmYWxzZTtcblxuXHRcdHRoaXMucm9vdCA9IG51bGw7XG5cdFx0dGhpcy5idWZmZXIgPSBudWxsO1xuXHRcdHRoaXMudWludDMyQXJyYXkgPSBudWxsO1xuXHRcdHRoaXMudWludDE2QXJyYXkgPSBudWxsO1xuXG5cdFx0dGhpcy5zZXRCVkggPSAoIGJ2aCwgcm9vdCApID0+IHtcblxuXHRcdFx0aWYgKCB0cmF2ZXJzaW5nICkge1xuXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvciggJ0JWSFRyYXZlcnNhbEhlbHBlcjogY2Fubm90IGNhbGwgc2V0QlZIIGR1cmluZyBhbiBhY3RpdmUgdHJhdmVyc2FsLicgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHR0aGlzLnJvb3QgPSByb290O1xuXHRcdFx0dGhpcy5idWZmZXIgPSBidWZmZXIgPSBidmguX3Jvb3RzWyByb290IF07XG5cdFx0XHR0aGlzLnVpbnQxNkFycmF5ID0gdWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIGJ1ZmZlciApO1xuXHRcdFx0dGhpcy51aW50MzJBcnJheSA9IHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblxuXHRcdH07XG5cblx0XHR0aGlzLnJlc2V0ID0gKCkgPT4ge1xuXG5cdFx0XHR0aGlzLnJvb3QgPSBudWxsO1xuXHRcdFx0dGhpcy5idWZmZXIgPSBidWZmZXIgPSBudWxsO1xuXHRcdFx0dGhpcy51aW50MTZBcnJheSA9IHVpbnQxNkFycmF5ID0gbnVsbDtcblx0XHRcdHRoaXMudWludDMyQXJyYXkgPSB1aW50MzJBcnJheSA9IG51bGw7XG5cblx0XHR9O1xuXG5cdFx0dGhpcy5nZXRSYW5nZVN0YXJ0ID0gbm9kZTMySW5kZXggPT4ge1xuXG5cdFx0XHRsZXQgbm9kZTE2SW5kZXggPSBub2RlMzJJbmRleCAqIDI7XG5cdFx0XHR3aGlsZSAoICEgSVNfTEVBRiggbm9kZTE2SW5kZXgsIHVpbnQxNkFycmF5ICkgKSB7XG5cblx0XHRcdFx0bm9kZTMySW5kZXggPSBMRUZUX05PREUoIG5vZGUzMkluZGV4ICk7XG5cdFx0XHRcdG5vZGUxNkluZGV4ID0gbm9kZTMySW5kZXggKiAyO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBPRkZTRVQoIG5vZGUzMkluZGV4LCB1aW50MzJBcnJheSApO1xuXG5cdFx0fTtcblxuXHRcdHRoaXMuZ2V0UmFuZ2VFbmQgPSBub2RlMzJJbmRleCA9PiB7XG5cblx0XHRcdGxldCBub2RlMTZJbmRleCA9IG5vZGUzMkluZGV4ICogMjtcblx0XHRcdHdoaWxlICggISBJU19MRUFGKCBub2RlMTZJbmRleCwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0XHRub2RlMzJJbmRleCA9IFJJR0hUX05PREUoIG5vZGUzMkluZGV4LCB1aW50MzJBcnJheSApO1xuXHRcdFx0XHRub2RlMTZJbmRleCA9IG5vZGUzMkluZGV4ICogMjtcblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gT0ZGU0VUKCBub2RlMzJJbmRleCwgdWludDMyQXJyYXkgKSArIENPVU5UKCBub2RlMTZJbmRleCwgdWludDE2QXJyYXkgKTtcblxuXHRcdH07XG5cblx0XHQvLyBpbnRlcm5hbCByZWN1cnNpdmUgd2FsayAtIHRoZSBwdWJsaWMgXCJ0cmF2ZXJzZUJ1ZmZlclwiIHdyYXBzIHRoaXMgd2l0aCB0aGUgcmUtZW50cmFuY3kgZ3VhcmRcblx0XHRjb25zdCB3YWxrID0gKCBjYWxsYmFjaywgbm9kZTMySW5kZXgsIGRlcHRoICkgPT4ge1xuXG5cdFx0XHRjb25zdCBub2RlMTZJbmRleCA9IG5vZGUzMkluZGV4ICogMjtcblx0XHRcdGNvbnN0IGlzTGVhZiA9IElTX0xFQUYoIG5vZGUxNkluZGV4LCB1aW50MTZBcnJheSApO1xuXHRcdFx0Y29uc3Qgc3RvcFRyYXZlcnNhbCA9IGNhbGxiYWNrKCBkZXB0aCwgaXNMZWFmLCBub2RlMzJJbmRleCApO1xuXHRcdFx0aWYgKCAhIHN0b3BUcmF2ZXJzYWwgJiYgISBpc0xlYWYgKSB7XG5cblx0XHRcdFx0Y29uc3QgbGVmdCA9IExFRlRfTk9ERSggbm9kZTMySW5kZXggKTtcblx0XHRcdFx0Y29uc3QgcmlnaHQgPSBSSUdIVF9OT0RFKCBub2RlMzJJbmRleCwgdWludDMyQXJyYXkgKTtcblx0XHRcdFx0d2FsayggY2FsbGJhY2ssIGxlZnQsIGRlcHRoICsgMSApO1xuXHRcdFx0XHR3YWxrKCBjYWxsYmFjaywgcmlnaHQsIGRlcHRoICsgMSApO1xuXG5cdFx0XHR9XG5cblx0XHR9O1xuXG5cdFx0dGhpcy50cmF2ZXJzZUJ1ZmZlciA9IGNhbGxiYWNrID0+IHtcblxuXHRcdFx0aWYgKCB0cmF2ZXJzaW5nICkge1xuXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvciggJ0JWSFRyYXZlcnNhbEhlbHBlcjogY2Fubm90IHN0YXJ0IGEgdHJhdmVyc2FsIGR1cmluZyBhbiBhY3RpdmUgdHJhdmVyc2FsLicgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHR0cmF2ZXJzaW5nID0gdHJ1ZTtcblx0XHRcdHRyeSB7XG5cblx0XHRcdFx0d2FsayggY2FsbGJhY2ssIDAsIDAgKTtcblxuXHRcdFx0fSBmaW5hbGx5IHtcblxuXHRcdFx0XHR0cmF2ZXJzaW5nID0gZmFsc2U7XG5cblx0XHRcdH1cblxuXHRcdH07XG5cblx0XHR0aGlzLnRyYXZlcnNlID0gY2FsbGJhY2sgPT4ge1xuXG5cdFx0XHR0aGlzLnRyYXZlcnNlQnVmZmVyKCAoIGRlcHRoLCBpc0xlYWYsIG5vZGUzMkluZGV4ICkgPT4ge1xuXG5cdFx0XHRcdGlmICggaXNMZWFmICkge1xuXG5cdFx0XHRcdFx0Y29uc3Qgbm9kZTE2SW5kZXggPSBub2RlMzJJbmRleCAqIDI7XG5cdFx0XHRcdFx0Y29uc3Qgb2Zmc2V0ID0gdWludDMyQXJyYXlbIG5vZGUzMkluZGV4ICsgNiBdO1xuXHRcdFx0XHRcdGNvbnN0IGNvdW50ID0gdWludDE2QXJyYXlbIG5vZGUxNkluZGV4ICsgMTQgXTtcblx0XHRcdFx0XHRyZXR1cm4gY2FsbGJhY2soIGRlcHRoLCBpc0xlYWYsIG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciwgbm9kZTMySW5kZXggKiA0LCA2ICksIG9mZnNldCwgY291bnQgKTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0Y29uc3Qgc3BsaXRBeGlzID0gU1BMSVRfQVhJUyggbm9kZTMySW5kZXgsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRcdFx0cmV0dXJuIGNhbGxiYWNrKCBkZXB0aCwgaXNMZWFmLCBuZXcgRmxvYXQzMkFycmF5KCBidWZmZXIsIG5vZGUzMkluZGV4ICogNCwgNiApLCBzcGxpdEF4aXMgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH0gKTtcblxuXHRcdH07XG5cblx0fVxuXG59ICkoKTtcbiIsICIvKiogQGltcG9ydCB7IEJ1ZmZlckdlb21ldHJ5IH0gZnJvbSAndGhyZWUnICovXG5pbXBvcnQgeyBCb3gzIH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgU0tJUF9HRU5FUkFUSU9OLCBERUZBVUxUX09QVElPTlMgfSBmcm9tICcuL0NvbnN0YW50cy5qcyc7XG5pbXBvcnQgeyBpc1NoYXJlZEFycmF5QnVmZmVyU3VwcG9ydGVkIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgZW5zdXJlSW5kZXgsIGdldFJvb3RQcmltaXRpdmVSYW5nZXMgfSBmcm9tICcuL2J1aWxkL2dlb21ldHJ5VXRpbHMuanMnO1xuaW1wb3J0IHsgQlZIIH0gZnJvbSAnLi9CVkguanMnO1xuXG4vLyBjb25zdHJ1Y3QgYSBuZXcgYnVmZmVyIHRoYXQgcG9pbnRzIHRvIHRoZSBzZXQgb2YgdHJpYW5nbGVzIHJlcHJlc2VudGVkIGJ5IHRoZSBnaXZlbiByYW5nZXNcbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUluZGlyZWN0QnVmZmVyKCByYW5nZXMsIHVzZVNoYXJlZEFycmF5QnVmZmVyICkge1xuXG5cdGNvbnN0IGxhc3RSYW5nZSA9IHJhbmdlc1sgcmFuZ2VzLmxlbmd0aCAtIDEgXTtcblx0Y29uc3QgdXNlVWludDMyID0gbGFzdFJhbmdlLm9mZnNldCArIGxhc3RSYW5nZS5jb3VudCA+IDIgKiogMTY7XG5cblx0Ly8gdXNlIGdldFJvb3RJbmRleFJhbmdlcyB3aGljaCBleGNsdWRlcyBnYXBzXG5cdGNvbnN0IGxlbmd0aCA9IHJhbmdlcy5yZWR1Y2UoICggYWNjLCB2YWwgKSA9PiBhY2MgKyB2YWwuY291bnQsIDAgKTtcblx0Y29uc3QgYnl0ZUNvdW50ID0gdXNlVWludDMyID8gNCA6IDI7XG5cdGNvbnN0IGJ1ZmZlciA9IHVzZVNoYXJlZEFycmF5QnVmZmVyID8gbmV3IFNoYXJlZEFycmF5QnVmZmVyKCBsZW5ndGggKiBieXRlQ291bnQgKSA6IG5ldyBBcnJheUJ1ZmZlciggbGVuZ3RoICogYnl0ZUNvdW50ICk7XG5cdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gdXNlVWludDMyID8gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKSA6IG5ldyBVaW50MTZBcnJheSggYnVmZmVyICk7XG5cblx0Ly8gY29uc3RydWN0IGEgY29tcGFjdCBmb3JtIG9mIHRoZSB0cmlhbmdsZXMgaW4gdGhlc2UgcmFuZ2VzXG5cdGxldCBpbmRleCA9IDA7XG5cdGZvciAoIGxldCByID0gMDsgciA8IHJhbmdlcy5sZW5ndGg7IHIgKysgKSB7XG5cblx0XHRjb25zdCB7IG9mZnNldCwgY291bnQgfSA9IHJhbmdlc1sgciBdO1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IGNvdW50OyBpICsrICkge1xuXG5cdFx0XHRpbmRpcmVjdEJ1ZmZlclsgaW5kZXggKyBpIF0gPSBvZmZzZXQgKyBpO1xuXG5cdFx0fVxuXG5cdFx0aW5kZXggKz0gY291bnQ7XG5cblx0fVxuXG5cdHJldHVybiBpbmRpcmVjdEJ1ZmZlcjtcblxufVxuXG4vKipcbiAqIEFic3RyYWN0IGJhc2UgY2xhc3MgZm9yIGdlb21ldHJ5LWJhY2tlZCBCVkggaW1wbGVtZW50YXRpb25zLiBIYW5kbGVzIGdlb21ldHJ5XG4gKiBpbmRleGluZywgaW5kaXJlY3QgbW9kZSwgYW5kIGJvdW5kaW5nIGJveCBpbml0aWFsaXphdGlvbi4gU3ViY2xhc3NlcyBpbXBsZW1lbnRcbiAqIHByaW1pdGl2ZS1zcGVjaWZpYyBib3VuZHMgY29tcHV0YXRpb24gYW5kIHJheWNhc3RpbmcgdmlhIGB3cml0ZVByaW1pdGl2ZUJvdW5kc2BcbiAqIGFuZCBgcmF5Y2FzdE9iamVjdDNEYC5cbiAqXG4gKiBAcGFyYW0ge0J1ZmZlckdlb21ldHJ5fSBnZW9tZXRyeVxuICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXVxuICogQHBhcmFtIHtudW1iZXJ9IFtvcHRpb25zLnN0cmF0ZWd5PUNFTlRFUl0gLSBTcGxpdCBzdHJhdGVneTogYENFTlRFUmAsIGBBVkVSQUdFYCwgb3IgYFNBSGAuXG4gKiBAcGFyYW0ge251bWJlcn0gW29wdGlvbnMubWF4RGVwdGg9NDBdIC0gTWF4aW11bSB0cmVlIGRlcHRoLiBOb3RlIHRoYXQgdGhpcyBjYW4gY2F1c2UgdGhlIHRhcmdldCBsZWFmIHNpemUgdG8gbm90XG4gKiBiZSBtZXQgaWYgdGhlIHRyZWUgaXMgdHJ1bmNhdGVkLlxuICogQHBhcmFtIHtudW1iZXJ9IFtvcHRpb25zLnRhcmdldExlYWZTaXplPTEwXSAtIFRoZSB0YXJnZXQgbnVtYmVyIG9mIHByaW1pdGl2ZXMgcGVyIGxlYWYgbm9kZS4gTm90ZSB0aGF0IHRoaXMgaXNcbiAqIGEgc29mdCBsaW1pdCBhbmQgZ2VuZXJhdGlvbiBzdHJhdGVnaWVzIGxpa2UgU0FIIHdpbGwgdGVybWluYXRlIGVhcmx5IGlmIHRoZSBoZXVyaXN0aWMgZGV0ZXJtaW5lcy5cbiAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuc2V0Qm91bmRpbmdCb3g9dHJ1ZV0gLSBTZXQgYGdlb21ldHJ5LmJvdW5kaW5nQm94YCBpZiBub3QgYWxyZWFkeSBwcmVzZW50LlxuICogQHBhcmFtIHtib29sZWFufSBbb3B0aW9ucy51c2VTaGFyZWRBcnJheUJ1ZmZlcj1mYWxzZV0gLSBVc2UgYFNoYXJlZEFycmF5QnVmZmVyYCBmb3IgQlZIIHJvb3QgYnVmZmVycy5cbiAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuaW5kaXJlY3Q9ZmFsc2VdIC0gQnVpbGQgdXNpbmcgYW4gaW5kaXJlY3QgYnVmZmVyLCBsZWF2aW5nIHRoZSBvcmlnaW5hbCBpbmRleCB1bm1vZGlmaWVkLlxuICogQHBhcmFtIHtib29sZWFufSBbb3B0aW9ucy52ZXJib3NlPXRydWVdIC0gTG9nIGJ1aWxkIHByb2dyZXNzIHRvIHRoZSBjb25zb2xlLlxuICogQHBhcmFtIHtGdW5jdGlvbnxudWxsfSBbb3B0aW9ucy5vblByb2dyZXNzPW51bGxdIC0gQ2FsbGVkIHdpdGggYSBwcm9ncmVzcyB2YWx1ZSBpbiBbMCwgMV0gZHVyaW5nIGJ1aWxkLlxuICogQHBhcmFtIHtPYmplY3R8bnVsbH0gW29wdGlvbnMucmFuZ2U9bnVsbF0gLSBSZXN0cmljdCB0aGUgQlZIIHRvIGEgc3BlY2lmaWMgZ2VvbWV0cnkgZ3JvdXAgcmFuZ2UuXG4gKiBAZXh0ZW5kcyBCVkhcbiAqL1xuZXhwb3J0IGNsYXNzIEdlb21ldHJ5QlZIIGV4dGVuZHMgQlZIIHtcblxuXHQvKipcblx0ICogV2hldGhlciB0aGUgQlZIIHdhcyBidWlsdCBpbiBpbmRpcmVjdCBtb2RlLlxuXHQgKiBAdHlwZSB7Ym9vbGVhbn1cblx0ICogQHJlYWRvbmx5XG5cdCAqL1xuXHRnZXQgaW5kaXJlY3QoKSB7XG5cblx0XHRyZXR1cm4gISAhIHRoaXMuX2luZGlyZWN0QnVmZmVyO1xuXG5cdH1cblxuXHRnZXQgcHJpbWl0aXZlU3RyaWRlKCkge1xuXG5cdFx0cmV0dXJuIG51bGw7XG5cblx0fVxuXG5cdGdldCBwcmltaXRpdmVCdWZmZXJTdHJpZGUoKSB7XG5cblx0XHRyZXR1cm4gdGhpcy5pbmRpcmVjdCA/IDEgOiB0aGlzLnByaW1pdGl2ZVN0cmlkZTtcblxuXHR9XG5cdHNldCBwcmltaXRpdmVCdWZmZXJTdHJpZGUoIHYgKSB7fVxuXG5cdGdldCBwcmltaXRpdmVCdWZmZXIoKSB7XG5cblx0XHRyZXR1cm4gdGhpcy5pbmRpcmVjdCA/IHRoaXMuX2luZGlyZWN0QnVmZmVyIDogdGhpcy5nZW9tZXRyeS5pbmRleC5hcnJheTtcblxuXHR9XG5cdHNldCBwcmltaXRpdmVCdWZmZXIoIHYgKSB7fVxuXG5cdGNvbnN0cnVjdG9yKCBnZW9tZXRyeSwgb3B0aW9ucyA9IHt9ICkge1xuXG5cdFx0aWYgKCAhIGdlb21ldHJ5LmlzQnVmZmVyR2VvbWV0cnkgKSB7XG5cblx0XHRcdHRocm93IG5ldyBFcnJvciggJ0JWSDogT25seSBCdWZmZXJHZW9tZXRyaWVzIGFyZSBzdXBwb3J0ZWQuJyApO1xuXG5cdFx0fSBlbHNlIGlmICggZ2VvbWV0cnkuaW5kZXggJiYgZ2VvbWV0cnkuaW5kZXguaXNJbnRlcmxlYXZlZEJ1ZmZlckF0dHJpYnV0ZSApIHtcblxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIOiBJbnRlcmxlYXZlZEJ1ZmZlckF0dHJpYnV0ZSBpcyBub3Qgc3VwcG9ydGVkIGZvciB0aGUgaW5kZXggYXR0cmlidXRlLicgKTtcblxuXHRcdH1cblxuXHRcdGlmICggb3B0aW9ucy51c2VTaGFyZWRBcnJheUJ1ZmZlciAmJiAhIGlzU2hhcmVkQXJyYXlCdWZmZXJTdXBwb3J0ZWQoKSApIHtcblxuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCAnQlZIOiBTaGFyZWRBcnJheUJ1ZmZlciBpcyBub3QgYXZhaWxhYmxlLicgKTtcblxuXHRcdH1cblxuXHRcdHN1cGVyKCk7XG5cblx0XHQvLyByZXRhaW4gcmVmZXJlbmNlcyB0byB0aGUgZ2VvbWV0cnkgc28gd2UgY2FuIHVzZSB0aGVtIGl0IHdpdGhvdXQgaGF2aW5nIHRvXG5cdFx0Ly8gdGFrZSBhIGdlb21ldHJ5IHJlZmVyZW5jZSBpbiBldmVyeSBmdW5jdGlvbi5cblxuXHRcdC8qKlxuXHRcdCAqIFRoZSBnZW9tZXRyeSB0aGlzIEJWSCB3YXMgYnVpbHQgZnJvbS5cblx0XHQgKiBAdHlwZSB7QnVmZmVyR2VvbWV0cnl9XG5cdFx0ICogQHJlYWRvbmx5XG5cdFx0ICovXG5cdFx0dGhpcy5nZW9tZXRyeSA9IGdlb21ldHJ5O1xuXHRcdHRoaXMucmVzb2x2ZVByaW1pdGl2ZUluZGV4ID0gb3B0aW9ucy5pbmRpcmVjdCA/IGkgPT4gdGhpcy5faW5kaXJlY3RCdWZmZXJbIGkgXSA6IGkgPT4gaTtcblx0XHR0aGlzLnByaW1pdGl2ZUJ1ZmZlciA9IG51bGw7XG5cdFx0dGhpcy5wcmltaXRpdmVCdWZmZXJTdHJpZGUgPSBudWxsO1xuXHRcdHRoaXMuX2luZGlyZWN0QnVmZmVyID0gbnVsbDtcblxuXHRcdG9wdGlvbnMgPSB7XG5cdFx0XHQuLi5ERUZBVUxUX09QVElPTlMsXG5cdFx0XHQuLi5vcHRpb25zLFxuXHRcdH07XG5cblx0XHQvLyBidWlsZCB0aGUgQlZIIHVubGVzcyB3ZSdyZSBkZXNlcmlhbGl6aW5nXG5cdFx0aWYgKCAhIG9wdGlvbnNbIFNLSVBfR0VORVJBVElPTiBdICkge1xuXG5cdFx0XHR0aGlzLmluaXQoIG9wdGlvbnMgKTtcblxuXHRcdH1cblxuXHR9XG5cblx0aW5pdCggb3B0aW9ucyApIHtcblxuXHRcdGNvbnN0IHsgZ2VvbWV0cnksIHByaW1pdGl2ZVN0cmlkZSB9ID0gdGhpcztcblxuXHRcdGlmICggb3B0aW9ucy5pbmRpcmVjdCApIHtcblxuXHRcdFx0Ly8gY29uc3RydWN0IGFuIGJ1ZmZlciB0aGF0IGlzIGluZGlyZWN0bHkgc29ydHMgdGhlIHRyaWFuZ2xlcyB1c2VkIGZvciB0aGUgQlZIXG5cdFx0XHRjb25zdCByYW5nZXMgPSBnZXRSb290UHJpbWl0aXZlUmFuZ2VzKCBnZW9tZXRyeSwgb3B0aW9ucy5yYW5nZSwgcHJpbWl0aXZlU3RyaWRlICk7XG5cdFx0XHRjb25zdCBpbmRpcmVjdEJ1ZmZlciA9IGdlbmVyYXRlSW5kaXJlY3RCdWZmZXIoIHJhbmdlcywgb3B0aW9ucy51c2VTaGFyZWRBcnJheUJ1ZmZlciApO1xuXHRcdFx0dGhpcy5faW5kaXJlY3RCdWZmZXIgPSBpbmRpcmVjdEJ1ZmZlcjtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGVuc3VyZUluZGV4KCBnZW9tZXRyeSwgb3B0aW9ucyApO1xuXG5cdFx0fVxuXG5cdFx0c3VwZXIuaW5pdCggb3B0aW9ucyApO1xuXG5cdFx0aWYgKCAhIGdlb21ldHJ5LmJvdW5kaW5nQm94ICYmIG9wdGlvbnMuc2V0Qm91bmRpbmdCb3ggKSB7XG5cblx0XHRcdGdlb21ldHJ5LmJvdW5kaW5nQm94ID0gdGhpcy5nZXRCb3VuZGluZ0JveCggbmV3IEJveDMoKSApO1xuXG5cdFx0fVxuXG5cdH1cblxuXHQvLyBBYnN0cmFjdCBtZXRob2RzIHRvIGJlIGltcGxlbWVudGVkIGJ5IHN1YmNsYXNzZXNcblx0Z2V0Um9vdFJhbmdlcyggcmFuZ2UgKSB7XG5cblx0XHQvLyBUT0RPOiBjYW4gd2UgYXZvaWQgcGFzc2luZyBvcHRpb25zIGluIGhlcmVcblx0XHRpZiAoIHRoaXMuaW5kaXJlY3QgKSB7XG5cblx0XHRcdHJldHVybiBbIHsgb2Zmc2V0OiAwLCBjb3VudDogdGhpcy5faW5kaXJlY3RCdWZmZXIubGVuZ3RoIH0gXTtcblxuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIGdldFJvb3RQcmltaXRpdmVSYW5nZXMoIHRoaXMuZ2VvbWV0cnksIHJhbmdlLCB0aGlzLnByaW1pdGl2ZVN0cmlkZSApO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRyYXljYXN0T2JqZWN0M0QoIC8qIG9iamVjdCwgcmF5Y2FzdGVyLCBpbnRlcnNlY3RzID0gW10gKi8gKSB7XG5cblx0XHR0aHJvdyBuZXcgRXJyb3IoICdCVkg6IHJheWNhc3RPYmplY3QzRCgpIG5vdCBpbXBsZW1lbnRlZCcgKTtcblxuXHR9XG5cbn1cbiIsICJleHBvcnQgZnVuY3Rpb24gaXNTaGFyZWRBcnJheUJ1ZmZlclN1cHBvcnRlZCgpIHtcblxuXHRyZXR1cm4gdHlwZW9mIFNoYXJlZEFycmF5QnVmZmVyICE9PSAndW5kZWZpbmVkJztcblxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29udmVydFRvQnVmZmVyVHlwZSggYXJyYXksIEJ1ZmZlckNvbnN0cnVjdG9yICkge1xuXG5cdGlmICggYXJyYXkgPT09IG51bGwgKSB7XG5cblx0XHRyZXR1cm4gYXJyYXk7XG5cblx0fSBlbHNlIGlmICggYXJyYXkuYnVmZmVyICkge1xuXG5cdFx0Y29uc3QgYnVmZmVyID0gYXJyYXkuYnVmZmVyO1xuXHRcdGlmICggYnVmZmVyLmNvbnN0cnVjdG9yID09PSBCdWZmZXJDb25zdHJ1Y3RvciApIHtcblxuXHRcdFx0cmV0dXJuIGFycmF5O1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgQXJyYXlDb25zdHJ1Y3RvciA9IGFycmF5LmNvbnN0cnVjdG9yO1xuXHRcdGNvbnN0IHJlc3VsdCA9IG5ldyBBcnJheUNvbnN0cnVjdG9yKCBuZXcgQnVmZmVyQ29uc3RydWN0b3IoIGJ1ZmZlci5ieXRlTGVuZ3RoICkgKTtcblx0XHRyZXN1bHQuc2V0KCBhcnJheSApO1xuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fSBlbHNlIHtcblxuXHRcdGlmICggYXJyYXkuY29uc3RydWN0b3IgPT09IEJ1ZmZlckNvbnN0cnVjdG9yICkge1xuXG5cdFx0XHRyZXR1cm4gYXJyYXk7XG5cblx0XHR9XG5cblx0XHRjb25zdCByZXN1bHQgPSBuZXcgQnVmZmVyQ29uc3RydWN0b3IoIGFycmF5LmJ5dGVMZW5ndGggKTtcblx0XHRuZXcgVWludDhBcnJheSggcmVzdWx0ICkuc2V0KCBuZXcgVWludDhBcnJheSggYXJyYXkgKSApO1xuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fVxuXG59XG4iLCAiaW1wb3J0IHsgQnVmZmVyQXR0cmlidXRlIH0gZnJvbSAndGhyZWUnO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VmVydGV4Q291bnQoIGdlbyApIHtcblxuXHRyZXR1cm4gZ2VvLmluZGV4ID8gZ2VvLmluZGV4LmNvdW50IDogZ2VvLmF0dHJpYnV0ZXMucG9zaXRpb24uY291bnQ7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRyaUNvdW50KCBnZW8gKSB7XG5cblx0cmV0dXJuIGdldFZlcnRleENvdW50KCBnZW8gKSAvIDM7XG5cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEluZGV4QXJyYXkoIHZlcnRleENvdW50LCBCdWZmZXJDb25zdHJ1Y3RvciA9IEFycmF5QnVmZmVyICkge1xuXG5cdGlmICggdmVydGV4Q291bnQgPiA2NTUzNSApIHtcblxuXHRcdHJldHVybiBuZXcgVWludDMyQXJyYXkoIG5ldyBCdWZmZXJDb25zdHJ1Y3RvciggNCAqIHZlcnRleENvdW50ICkgKTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0cmV0dXJuIG5ldyBVaW50MTZBcnJheSggbmV3IEJ1ZmZlckNvbnN0cnVjdG9yKCAyICogdmVydGV4Q291bnQgKSApO1xuXG5cdH1cblxufVxuXG4vLyBlbnN1cmVzIHRoYXQgYW4gaW5kZXggaXMgcHJlc2VudCBvbiB0aGUgZ2VvbWV0cnlcbmV4cG9ydCBmdW5jdGlvbiBlbnN1cmVJbmRleCggZ2VvLCBvcHRpb25zICkge1xuXG5cdGlmICggISBnZW8uaW5kZXggKSB7XG5cblx0XHRjb25zdCB2ZXJ0ZXhDb3VudCA9IGdlby5hdHRyaWJ1dGVzLnBvc2l0aW9uLmNvdW50O1xuXHRcdGNvbnN0IEJ1ZmZlckNvbnN0cnVjdG9yID0gb3B0aW9ucy51c2VTaGFyZWRBcnJheUJ1ZmZlciA/IFNoYXJlZEFycmF5QnVmZmVyIDogQXJyYXlCdWZmZXI7XG5cdFx0Y29uc3QgaW5kZXggPSBnZXRJbmRleEFycmF5KCB2ZXJ0ZXhDb3VudCwgQnVmZmVyQ29uc3RydWN0b3IgKTtcblx0XHRnZW8uc2V0SW5kZXgoIG5ldyBCdWZmZXJBdHRyaWJ1dGUoIGluZGV4LCAxICkgKTtcblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IHZlcnRleENvdW50OyBpICsrICkge1xuXG5cdFx0XHRpbmRleFsgaSBdID0gaTtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuLy8gQ29tcHV0ZXMgdGhlIHNldCBvZiB7IG9mZnNldCwgY291bnQgfSByYW5nZXMgd2hpY2ggbmVlZCBpbmRlcGVuZGVudCBCVkggcm9vdHMuIEVhY2hcbi8vIHJlZ2lvbiBpbiB0aGUgZ2VvbWV0cnkgaW5kZXggdGhhdCBiZWxvbmdzIHRvIGEgZGlmZmVyZW50IHNldCBvZiBtYXRlcmlhbCBncm91cHMgcmVxdWlyZXNcbi8vIGEgc2VwYXJhdGUgQlZIIHJvb3QsIHNvIHRoYXQgdHJpYW5nbGVzIGluZGljZXMgYmVsb25naW5nIHRvIG9uZSBncm91cCBuZXZlciBnZXQgc3dhcHBlZFxuLy8gd2l0aCB0cmlhbmdsZSBpbmRpY2VzIGJlbG9uZ3MgdG8gYW5vdGhlciBncm91cC4gRm9yIGV4YW1wbGUsIGlmIHRoZSBncm91cHMgd2VyZSBsaWtlIHRoaXM6XG4vL1xuLy8gWy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1dXG4vLyB8X19fX19fX19fX19fX19fX19ffFxuLy8gICBnMCA9IFswLCAyMF0gIHxfX19fX19fX19fX19fX19fX19fX19ffHxfX19fX19fX19fX19fX19fX19fX198XG4vLyAgICAgICAgICAgICAgICAgICAgICBnMSA9IFsxNiwgNDBdICAgICAgICAgICBnMiA9IFs0MSwgNjBdXG4vL1xuLy8gd2Ugd291bGQgbmVlZCBmb3VyIEJWSCByb290czogWzAsIDE1XSwgWzE2LCAyMF0sIFsyMSwgNDBdLCBbNDEsIDYwXS5cbmZ1bmN0aW9uIGdldEZ1bGxQcmltaXRpdmVSYW5nZSggZ2VvLCByYW5nZSwgc3RyaWRlICkge1xuXG5cdGNvbnN0IHByaW1pdGl2ZUNvdW50ID0gZ2V0VmVydGV4Q291bnQoIGdlbyApIC8gc3RyaWRlO1xuXHRjb25zdCBkcmF3UmFuZ2UgPSByYW5nZSA/IHJhbmdlIDogZ2VvLmRyYXdSYW5nZTtcblx0Y29uc3Qgc3RhcnQgPSBkcmF3UmFuZ2Uuc3RhcnQgLyBzdHJpZGU7XG5cdGNvbnN0IGVuZCA9ICggZHJhd1JhbmdlLnN0YXJ0ICsgZHJhd1JhbmdlLmNvdW50ICkgLyBzdHJpZGU7XG5cblx0Y29uc3Qgb2Zmc2V0ID0gTWF0aC5tYXgoIDAsIHN0YXJ0ICk7XG5cdGNvbnN0IGNvdW50ID0gTWF0aC5taW4oIHByaW1pdGl2ZUNvdW50LCBlbmQgKSAtIG9mZnNldDtcblx0cmV0dXJuIHtcblx0XHRvZmZzZXQ6IE1hdGguZmxvb3IoIG9mZnNldCApLFxuXHRcdGNvdW50OiBNYXRoLmZsb29yKCBjb3VudCApLFxuXHR9O1xuXG59XG5cbmZ1bmN0aW9uIGdldFByaW1pdGl2ZUdyb3VwUmFuZ2VzKCBnZW8sIHN0cmlkZSApIHtcblxuXHRyZXR1cm4gZ2VvLmdyb3Vwcy5tYXAoIGdyb3VwID0+ICgge1xuXHRcdG9mZnNldDogZ3JvdXAuc3RhcnQgLyBzdHJpZGUsXG5cdFx0Y291bnQ6IGdyb3VwLmNvdW50IC8gc3RyaWRlLFxuXHR9ICkpO1xuXG59XG5cbi8vIEZ1bmN0aW9uIHRoYXQgZXh0cmFjdHMgYSBzZXQgb2YgbXV0dWFsbHkgZXhjbHVzaXZlIHJhbmdlcyByZXByZXNlbnRpbmcgdGhlIHByaW1pdGl2ZXMgYmVpbmdcbi8vIGRyYXduIGFzIGRldGVybWluZWQgYnkgdGhlIGdlb21ldHJ5IGdyb3VwcywgZHJhdyByYW5nZSwgYW5kIHVzZXIgc3BlY2lmaWVkIHJhbmdlXG5leHBvcnQgZnVuY3Rpb24gZ2V0Um9vdFByaW1pdGl2ZVJhbmdlcyggZ2VvLCByYW5nZSwgc3RyaWRlICkge1xuXG5cdGNvbnN0IGRyYXdSYW5nZSA9IGdldEZ1bGxQcmltaXRpdmVSYW5nZSggZ2VvLCByYW5nZSwgc3RyaWRlICk7XG5cdGNvbnN0IHByaW1pdGl2ZVJhbmdlcyA9IGdldFByaW1pdGl2ZUdyb3VwUmFuZ2VzKCBnZW8sIHN0cmlkZSApO1xuXHRpZiAoICEgcHJpbWl0aXZlUmFuZ2VzLmxlbmd0aCApIHtcblxuXHRcdHJldHVybiBbIGRyYXdSYW5nZSBdO1xuXG5cdH1cblxuXHRjb25zdCByYW5nZXMgPSBbXTtcblx0Y29uc3QgZHJhd1JhbmdlU3RhcnQgPSBkcmF3UmFuZ2Uub2Zmc2V0O1xuXHRjb25zdCBkcmF3UmFuZ2VFbmQgPSBkcmF3UmFuZ2Uub2Zmc2V0ICsgZHJhd1JhbmdlLmNvdW50O1xuXG5cdC8vIENyZWF0ZSBldmVudHMgZm9yIGdyb3VwIGJvdW5kYXJpZXNcblx0Y29uc3QgcHJpbWl0aXZlQ291bnQgPSBnZXRWZXJ0ZXhDb3VudCggZ2VvICkgLyBzdHJpZGU7XG5cdGNvbnN0IGV2ZW50cyA9IFtdO1xuXHRmb3IgKCBjb25zdCBncm91cCBvZiBwcmltaXRpdmVSYW5nZXMgKSB7XG5cblx0XHQvLyBBY2NvdW50IGZvciBjYXNlcyB3aGVyZSBncm91cCBzaXplIGlzIHNldCB0byBJbmZpbml0eVxuXHRcdGNvbnN0IHsgb2Zmc2V0LCBjb3VudCB9ID0gZ3JvdXA7XG5cdFx0Y29uc3QgZ3JvdXBTdGFydCA9IG9mZnNldDtcblx0XHRjb25zdCBncm91cENvdW50ID0gaXNGaW5pdGUoIGNvdW50ICkgPyBjb3VudCA6ICggcHJpbWl0aXZlQ291bnQgLSBvZmZzZXQgKTtcblx0XHRjb25zdCBncm91cEVuZCA9ICggb2Zmc2V0ICsgZ3JvdXBDb3VudCApO1xuXG5cdFx0Ly8gT25seSBhZGQgZXZlbnRzIGlmIHRoZSBncm91cCBpbnRlcnNlY3RzIHdpdGggdGhlIGRyYXcgcmFuZ2Vcblx0XHRpZiAoIGdyb3VwU3RhcnQgPCBkcmF3UmFuZ2VFbmQgJiYgZ3JvdXBFbmQgPiBkcmF3UmFuZ2VTdGFydCApIHtcblxuXHRcdFx0ZXZlbnRzLnB1c2goIHsgcG9zOiBNYXRoLm1heCggZHJhd1JhbmdlU3RhcnQsIGdyb3VwU3RhcnQgKSwgaXNTdGFydDogdHJ1ZSB9ICk7XG5cdFx0XHRldmVudHMucHVzaCggeyBwb3M6IE1hdGgubWluKCBkcmF3UmFuZ2VFbmQsIGdyb3VwRW5kICksIGlzU3RhcnQ6IGZhbHNlIH0gKTtcblxuXHRcdH1cblxuXHR9XG5cblx0Ly8gU29ydCBldmVudHMgYnkgcG9zaXRpb24sIHdpdGggJ2VuZCcgZXZlbnRzIGJlZm9yZSAnc3RhcnQnIGV2ZW50cyBhdCB0aGUgc2FtZSBwb3NpdGlvblxuXHRldmVudHMuc29ydCggKCBhLCBiICkgPT4ge1xuXG5cdFx0aWYgKCBhLnBvcyAhPT0gYi5wb3MgKSB7XG5cblx0XHRcdHJldHVybiBhLnBvcyAtIGIucG9zO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIGEudHlwZSA9PT0gJ2VuZCcgPyAtIDEgOiAxO1xuXG5cdFx0fVxuXG5cdH0gKTtcblxuXHQvLyBzd2VlcCB0aHJvdWdoIGV2ZW50cyBhbmQgY3JlYXRlIHJhbmdlcyB3aGVyZSBhY3RpdmVHcm91cHMgPiAwXG5cdGxldCBhY3RpdmVHcm91cHMgPSAwO1xuXHRsZXQgbGFzdFBvcyA9IG51bGw7XG5cdGZvciAoIGNvbnN0IGV2ZW50IG9mIGV2ZW50cyApIHtcblxuXHRcdGNvbnN0IG5ld1BvcyA9IGV2ZW50LnBvcztcblx0XHRpZiAoIGFjdGl2ZUdyb3VwcyAhPT0gMCAmJiBuZXdQb3MgIT09IGxhc3RQb3MgKSB7XG5cblx0XHRcdHJhbmdlcy5wdXNoKCB7XG5cdFx0XHRcdG9mZnNldDogbGFzdFBvcyxcblx0XHRcdFx0Y291bnQ6IG5ld1BvcyAtIGxhc3RQb3MsXG5cdFx0XHR9ICk7XG5cblx0XHR9XG5cblx0XHRhY3RpdmVHcm91cHMgKz0gZXZlbnQuaXNTdGFydCA/IDEgOiAtIDE7XG5cdFx0bGFzdFBvcyA9IG5ld1BvcztcblxuXHR9XG5cblx0cmV0dXJuIHJhbmdlcztcblxufVxuIiwgIi8qKiBAaW1wb3J0IHsgQnVmZmVyR2VvbWV0cnksIFNwaGVyZSwgQm94MywgSW50ZXJzZWN0aW9uLCBNYXRlcmlhbCwgT2JqZWN0M0QsIFJheWNhc3RlciB9IGZyb20gJ3RocmVlJyAqL1xuLyoqIEBpbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlIH0gZnJvbSAnLi4vbWF0aC9FeHRlbmRlZFRyaWFuZ2xlLmpzJyAqL1xuLyoqIEBpbXBvcnQgeyBJbnRlcnNlY3RzQm91bmRzQ2FsbGJhY2ssIEludGVyc2VjdHNSYW5nZUNhbGxiYWNrLCBCb3VuZHNUcmF2ZXJzZU9yZGVyQ2FsbGJhY2ssIEludGVyc2VjdHNSYW5nZXNDYWxsYmFjayB9IGZyb20gJy4vQlZILmpzJyAqL1xuaW1wb3J0IHsgQnVmZmVyQXR0cmlidXRlLCBGcm9udFNpZGUsIFJheSwgVmVjdG9yMywgTWF0cml4NCB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IFNLSVBfR0VORVJBVElPTiwgQllURVNfUEVSX05PREUsIFVJTlQzMl9QRVJfTk9ERSwgRkxPQVQzMl9FUFNJTE9OIH0gZnJvbSAnLi9Db25zdGFudHMuanMnO1xuaW1wb3J0IHsgT3JpZW50ZWRCb3ggfSBmcm9tICcuLi9tYXRoL09yaWVudGVkQm94LmpzJztcbmltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGVQb29sIH0gZnJvbSAnLi4vdXRpbHMvRXh0ZW5kZWRUcmlhbmdsZVBvb2wuanMnO1xuaW1wb3J0IHsgY2xvc2VzdFBvaW50VG9Qb2ludCB9IGZyb20gJy4vY2FzdC9jbG9zZXN0UG9pbnRUb1BvaW50LmpzJztcbmltcG9ydCB7IElTX0xFQUYgfSBmcm9tICcuL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5cbmltcG9ydCB7IGl0ZXJhdGVPdmVyVHJpYW5nbGVzIH0gZnJvbSAnLi91dGlscy9pdGVyYXRpb25VdGlscy5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmVmaXQgfSBmcm9tICcuL2Nhc3QvcmVmaXQuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCB7IHJheWNhc3QgfSBmcm9tICcuL2Nhc3QvcmF5Y2FzdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmF5Y2FzdEZpcnN0IH0gZnJvbSAnLi9jYXN0L3JheWNhc3RGaXJzdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgaW50ZXJzZWN0c0dlb21ldHJ5IH0gZnJvbSAnLi9jYXN0L2ludGVyc2VjdHNHZW9tZXRyeS5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgY2xvc2VzdFBvaW50VG9HZW9tZXRyeSB9IGZyb20gJy4vY2FzdC9jbG9zZXN0UG9pbnRUb0dlb21ldHJ5LmdlbmVyYXRlZC5qcyc7XG5cbmltcG9ydCB7IGl0ZXJhdGVPdmVyVHJpYW5nbGVzX2luZGlyZWN0IH0gZnJvbSAnLi91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmVmaXRfaW5kaXJlY3QgfSBmcm9tICcuL2Nhc3QvcmVmaXRfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCB7IHJheWNhc3RfaW5kaXJlY3QgfSBmcm9tICcuL2Nhc3QvcmF5Y2FzdF9pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgcmF5Y2FzdEZpcnN0X2luZGlyZWN0IH0gZnJvbSAnLi9jYXN0L3JheWNhc3RGaXJzdF9pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0IH0gZnJvbSAnLi9jYXN0L2ludGVyc2VjdHNHZW9tZXRyeV9pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuaW1wb3J0IHsgY2xvc2VzdFBvaW50VG9HZW9tZXRyeV9pbmRpcmVjdCB9IGZyb20gJy4vY2FzdC9jbG9zZXN0UG9pbnRUb0dlb21ldHJ5X2luZGlyZWN0LmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBzZXRUcmlhbmdsZSB9IGZyb20gJy4uL3V0aWxzL1RyaWFuZ2xlVXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IGNvbnZlcnRSYXljYXN0SW50ZXJzZWN0IH0gZnJvbSAnLi4vdXRpbHMvR2VvbWV0cnlSYXlJbnRlcnNlY3RVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgR2VvbWV0cnlCVkggfSBmcm9tICcuL0dlb21ldHJ5QlZILmpzJztcblxuY29uc3QgX29iYiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcbmNvbnN0IF9yYXkgPSAvKiBAX19QVVJFX18gKi8gbmV3IFJheSgpO1xuY29uc3QgX2RpcmVjdGlvbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgX2ludmVyc2VNYXRyaXggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hdHJpeDQoKTtcbmNvbnN0IF93b3JsZFNjYWxlID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCBfZ2V0dGVycyA9IFsgJ2dldFgnLCAnZ2V0WScsICdnZXRaJyBdO1xuXG4vKipcbiAqIEBjYWxsYmFjayBJbnRlcnNlY3RzVHJpYW5nbGVDYWxsYmFja1xuICogQHBhcmFtIHtFeHRlbmRlZFRyaWFuZ2xlfSB0cmlhbmdsZSAtIFRoZSB0cmlhbmdsZSBwcmltaXRpdmUgaW4gbG9jYWwgc3BhY2UuXG4gKiBAcGFyYW0ge251bWJlcn0gdHJpYW5nbGVJbmRleCAtIFRoZSBpbmRleCBvZiB0aGUgdHJpYW5nbGUgaW4gdGhlIGdlb21ldHJ5LlxuICogQHBhcmFtIHtib29sZWFufSBjb250YWluZWQgLSBXaGV0aGVyIHRoZSBub2RlIGJvdW5kcyBhcmUgZnVsbHkgY29udGFpbmVkIGJ5IHRoZSBxdWVyeSBzaGFwZS5cbiAqIEBwYXJhbSB7bnVtYmVyfSBkZXB0aCAtIFRoZSBkZXB0aCBvZiB0aGUgbm9kZSBpbiB0aGUgdHJlZS5cbiAqIEByZXR1cm5zIHtib29sZWFufSBSZXR1cm4gYHRydWVgIHRvIHN0b3AgdHJhdmVyc2FsLlxuICovXG5cbi8qKlxuICogQGNhbGxiYWNrIEludGVyc2VjdHNUcmlhbmdsZXNDYWxsYmFja1xuICogQHBhcmFtIHtFeHRlbmRlZFRyaWFuZ2xlfSB0cmlhbmdsZTEgLSBUcmlhbmdsZSBmcm9tIHRoaXMgQlZIIGluIGxvY2FsIHNwYWNlLlxuICogQHBhcmFtIHtFeHRlbmRlZFRyaWFuZ2xlfSB0cmlhbmdsZTIgLSBUcmlhbmdsZSBmcm9tIGBvdGhlckJ2aGAsIHRyYW5zZm9ybWVkIGludG8gbG9jYWwgc3BhY2UuXG4gKiBAcGFyYW0ge251bWJlcn0gdHJpYW5nbGVJbmRleDEgLSBUcmlhbmdsZSBpbmRleCBpbiB0aGUgZmlyc3QgZ2VvbWV0cnkuXG4gKiBAcGFyYW0ge251bWJlcn0gdHJpYW5nbGVJbmRleDIgLSBUcmlhbmdsZSBpbmRleCBpbiB0aGUgc2Vjb25kIGdlb21ldHJ5LlxuICogQHBhcmFtIHtudW1iZXJ9IGRlcHRoMSAtIERlcHRoIG9mIHRoZSBub2RlIGluIHRoZSBmaXJzdCBCVkguXG4gKiBAcGFyYW0ge251bWJlcn0gbm9kZUluZGV4MSAtIE5vZGUgaW5kZXggaW4gdGhlIGZpcnN0IEJWSC5cbiAqIEBwYXJhbSB7bnVtYmVyfSBkZXB0aDIgLSBEZXB0aCBvZiB0aGUgbm9kZSBpbiB0aGUgc2Vjb25kIEJWSC5cbiAqIEBwYXJhbSB7bnVtYmVyfSBub2RlSW5kZXgyIC0gTm9kZSBpbmRleCBpbiB0aGUgc2Vjb25kIEJWSC5cbiAqIEByZXR1cm5zIHtib29sZWFufSBSZXR1cm4gYHRydWVgIHRvIHN0b3AgdHJhdmVyc2FsLlxuICovXG5cbi8qKlxuICogUGxhaW4tb2JqZWN0IHJlcHJlc2VudGF0aW9uIG9mIGEgYE1lc2hCVkhgIHByb2R1Y2VkIGJ5IGBNZXNoQlZILnNlcmlhbGl6ZWAgYW5kXG4gKiBjb25zdW1lZCBieSBgTWVzaEJWSC5kZXNlcmlhbGl6ZWAuIFN1aXRhYmxlIGZvciB0cmFuc2ZlciBhY3Jvc3MgV2ViV29ya2VyIGJvdW5kYXJpZXNcbiAqIG9yIHN0b3JhZ2UsIHdpdGggb3B0aW9uYWwgYnVmZmVyIHNoYXJpbmcgdmlhIGBTaGFyZWRBcnJheUJ1ZmZlcmAuXG4gKlxuICogQHR5cGVkZWYge09iamVjdH0gU2VyaWFsaXplZEJWSFxuICogQHByb3BlcnR5IHtBcnJheTxBcnJheUJ1ZmZlcj59IHJvb3RzIC0gQlZIIHJvb3Qgbm9kZSBidWZmZXJzLlxuICogQHByb3BlcnR5IHtJbnQzMkFycmF5fFVpbnQzMkFycmF5fFVpbnQxNkFycmF5fG51bGx9IGluZGV4IC0gU2VyaWFsaXplZCBnZW9tZXRyeSBpbmRleCBidWZmZXIuXG4gKiBAcHJvcGVydHkge1VpbnQzMkFycmF5fFVpbnQxNkFycmF5fG51bGx9IGluZGlyZWN0QnVmZmVyIC0gSW5kaXJlY3QgcHJpbWl0aXZlIGluZGV4IGJ1ZmZlciwgb3IgYG51bGxgXG4gKiAgIGlmIHRoZSBCVkggd2FzIG5vdCBidWlsdCBpbiBpbmRpcmVjdCBtb2RlLlxuICovXG5cbi8qKlxuICogQHR5cGVkZWYge09iamVjdH0gSGl0UG9pbnRJbmZvXG4gKiBAcHJvcGVydHkge1ZlY3RvcjN9IHBvaW50IC0gVGhlIGNsb3Nlc3QgcG9pbnQgb24gdGhlIG1lc2ggc3VyZmFjZS5cbiAqIEBwcm9wZXJ0eSB7bnVtYmVyfSBkaXN0YW5jZSAtIERpc3RhbmNlIGZyb20gdGhlIHF1ZXJ5IHBvaW50IHRvIHRoZSBjbG9zZXN0IHBvaW50LlxuICogQHByb3BlcnR5IHtudW1iZXJ9IGZhY2VJbmRleCAtIEluZGV4IG9mIHRoZSB0cmlhbmdsZSBjb250YWluaW5nIHRoZSBjbG9zZXN0IHBvaW50LiBDYW4gYmVcbiAqICAgcGFzc2VkIHRvIGBnZXRUcmlhbmdsZUhpdFBvaW50SW5mb2AgdG8gcmV0cmlldmUgVVYsIG5vcm1hbCwgYW5kIG1hdGVyaWFsIGluZGV4LlxuICovXG5cbi8qKlxuICogVGhlIE1lc2hCVkggZ2VuZXJhdGlvbiBwcm9jZXNzIG1vZGlmaWVzIHRoZSBnZW9tZXRyeSdzIGluZGV4IGJ1ZmZlckF0dHJpYnV0ZSBpbiBwbGFjZSB0byBzYXZlXG4gKiBtZW1vcnkuIFRoZSBCVkggY29uc3RydWN0aW9uIHdpbGwgdXNlIHRoZSBnZW9tZXRyeSdzIGJvdW5kaW5nQm94IGlmIGl0IGV4aXN0cyBvciBzZXQgaXQgaWYgaXRcbiAqIGRvZXMgbm90LiBUaGUgQlZIIHdpbGwgbm8gbG9uZ2VyIHdvcmsgY29ycmVjdGx5IGlmIHRoZSBpbmRleCBidWZmZXIgaXMgbW9kaWZpZWQuXG4gKlxuICogT25seSB0cmlhbmdsZXMgd2l0aGluIHRoZSBnZW9tZXRyeSdzIGRyYXcgcmFuZ2UgKG9yIHByb3ZpZGVkIGByYW5nZWAgb3B0aW9uKSBhcmUgaW5jbHVkZWQgaW4gdGhlXG4gKiBCVkguIFdoZW4gYSBnZW9tZXRyeSBoYXMgbXVsdGlwbGUgZ3JvdXBzLCBvbmx5IHRyaWFuZ2xlcyB3aXRoaW4gdGhlIGRlZmluZWQgZ3JvdXAgcmFuZ2VzIGFyZVxuICogaW5jbHVkZWQuIFRyaWFuZ2xlcyBpbiBnYXBzIGJldHdlZW4gZ3JvdXBzIGFyZSBleGNsdWRlZC5cbiAqXG4gKiBOb3RlIHRoYXQgYWxsIHF1ZXJ5IGZ1bmN0aW9ucyBleHBlY3QgYXJndW1lbnRzIGluIGxvY2FsIHNwYWNlIG9mIHRoZSBCVkggYW5kIHJldHVybiByZXN1bHRzIGluXG4gKiBsb2NhbCBzcGFjZSwgYXMgd2VsbC4gSWYgd29ybGQgc3BhY2UgcmVzdWx0cyBhcmUgbmVlZGVkIHRoZXkgbXVzdCBiZSB0cmFuc2Zvcm1lZCBpbnRvIHdvcmxkIHNwYWNlXG4gKiB1c2luZyBgb2JqZWN0Lm1hdHJpeFdvcmxkYC5cbiAqXG4gKiBAcGFyYW0ge0J1ZmZlckdlb21ldHJ5fSBnZW9tZXRyeVxuICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXSAtIFNhbWUgb3B0aW9ucyBhcyB7QGxpbmsgR2VvbWV0cnlCVkh9LlxuICogQGV4dGVuZHMgR2VvbWV0cnlCVkhcbiAqL1xuZXhwb3J0IGNsYXNzIE1lc2hCVkggZXh0ZW5kcyBHZW9tZXRyeUJWSCB7XG5cblx0LyoqXG5cdCAqIEdlbmVyYXRlcyBhIHJlcHJlc2VudGF0aW9uIG9mIHRoZSBjb21wbGV0ZSBib3VuZHMgdHJlZSBhbmQgdGhlIGdlb21ldHJ5IGluZGV4IGJ1ZmZlciB3aGljaFxuXHQgKiBjYW4gYmUgdXNlZCB0byByZWNyZWF0ZSBhIGJvdW5kcyB0cmVlIHVzaW5nIHRoZSBgZGVzZXJpYWxpemVgIGZ1bmN0aW9uLiBUaGUgYHNlcmlhbGl6ZWAgYW5kXG5cdCAqIGBkZXNlcmlhbGl6ZWAgZnVuY3Rpb25zIGNhbiBiZSB1c2VkIHRvIGdlbmVyYXRlIGEgTWVzaEJWSCBhc3luY2hyb25vdXNseSBpbiBhIGJhY2tncm91bmQgd2ViXG5cdCAqIHdvcmtlciB0byBwcmV2ZW50IHRoZSBtYWluIHRocmVhZCBmcm9tIHN0dXR0ZXJpbmcuIFRoZSBCVkggcm9vdHMgYnVmZmVyIHN0b3JlZCBpbiB0aGVcblx0ICogc2VyaWFsaXplZCByZXByZXNlbnRhdGlvbiBhcmUgdGhlIHNhbWUgYXMgdGhlIG9uZXMgdXNlZCBieSB0aGUgb3JpZ2luYWwgQlZIIHNvIHRoZXkgc2hvdWxkXG5cdCAqIG5vdCBiZSBtb2RpZmllZC4gSWYgYFNoYXJlZEFycmF5QnVmZmVyc2AgYXJlIHVzZWQgdGhlbiB0aGUgc2FtZSBCVkggbWVtb3J5IGNhbiBiZSB1c2VkIGZvclxuXHQgKiBtdWx0aXBsZSBCVkggaW4gbXVsdGlwbGUgV2ViV29ya2Vycy5cblx0ICpcblx0ICogQHN0YXRpY1xuXHQgKiBAcGFyYW0ge01lc2hCVkh9IGJ2aCAtIFRoZSBCVkggdG8gc2VyaWFsaXplLlxuXHQgKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG5cdCAqIEBwYXJhbSB7Ym9vbGVhbn0gW29wdGlvbnMuY2xvbmVCdWZmZXJzPXRydWVdIC0gSWYgYHRydWVgLCB0aGUgaW5kZXggYW5kIEJWSCByb290IGJ1ZmZlcnNcblx0ICogICBhcmUgY2xvbmVkIHNvIHRoZSBzZXJpYWxpemVkIGRhdGEgaXMgaW5kZXBlbmRlbnQgb2YgdGhlIGxpdmUgQlZILlxuXHQgKiBAcmV0dXJucyB7U2VyaWFsaXplZEJWSH1cblx0ICovXG5cdHN0YXRpYyBzZXJpYWxpemUoIGJ2aCwgb3B0aW9ucyA9IHt9ICkge1xuXG5cdFx0b3B0aW9ucyA9IHtcblx0XHRcdGNsb25lQnVmZmVyczogdHJ1ZSxcblx0XHRcdC4uLm9wdGlvbnMsXG5cdFx0fTtcblxuXHRcdGNvbnN0IGdlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRcdGNvbnN0IHJvb3REYXRhID0gYnZoLl9yb290cztcblx0XHRjb25zdCBpbmRpcmVjdEJ1ZmZlciA9IGJ2aC5faW5kaXJlY3RCdWZmZXI7XG5cdFx0Y29uc3QgaW5kZXhBdHRyaWJ1dGUgPSBnZW9tZXRyeS5nZXRJbmRleCgpO1xuXHRcdGNvbnN0IHJlc3VsdCA9IHtcblx0XHRcdHZlcnNpb246IDEsXG5cdFx0XHRyb290czogbnVsbCxcblx0XHRcdGluZGV4OiBudWxsLFxuXHRcdFx0aW5kaXJlY3RCdWZmZXI6IG51bGwsXG5cdFx0fTtcblx0XHRpZiAoIG9wdGlvbnMuY2xvbmVCdWZmZXJzICkge1xuXG5cdFx0XHRyZXN1bHQucm9vdHMgPSByb290RGF0YS5tYXAoIHJvb3QgPT4gcm9vdC5zbGljZSgpICk7XG5cdFx0XHRyZXN1bHQuaW5kZXggPSBpbmRleEF0dHJpYnV0ZSA/IGluZGV4QXR0cmlidXRlLmFycmF5LnNsaWNlKCkgOiBudWxsO1xuXHRcdFx0cmVzdWx0LmluZGlyZWN0QnVmZmVyID0gaW5kaXJlY3RCdWZmZXIgPyBpbmRpcmVjdEJ1ZmZlci5zbGljZSgpIDogbnVsbDtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJlc3VsdC5yb290cyA9IHJvb3REYXRhO1xuXHRcdFx0cmVzdWx0LmluZGV4ID0gaW5kZXhBdHRyaWJ1dGUgPyBpbmRleEF0dHJpYnV0ZS5hcnJheSA6IG51bGw7XG5cdFx0XHRyZXN1bHQuaW5kaXJlY3RCdWZmZXIgPSBpbmRpcmVjdEJ1ZmZlcjtcblxuXHRcdH1cblxuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBSZXR1cm5zIGEgbmV3IE1lc2hCVkggaW5zdGFuY2UgZnJvbSB0aGUgc2VyaWFsaXplZCBkYXRhLiBgZ2VvbWV0cnlgIGlzIHRoZSBnZW9tZXRyeSB1c2VkXG5cdCAqIHRvIGdlbmVyYXRlIHRoZSBvcmlnaW5hbCBCVkggYGRhdGFgIHdhcyBkZXJpdmVkIGZyb20uIFRoZSByb290IGJ1ZmZlcnMgc3RvcmVkIGluIGBkYXRhYFxuXHQgKiBhcmUgc2V0IGRpcmVjdGx5IG9uIHRoZSBuZXcgQlZIIHNvIHRoZSBtZW1vcnkgaXMgc2hhcmVkLlxuXHQgKlxuXHQgKiBAc3RhdGljXG5cdCAqIEBwYXJhbSB7U2VyaWFsaXplZEJWSH0gZGF0YSAtIFNlcmlhbGl6ZWQgQlZIIGRhdGEuXG5cdCAqIEBwYXJhbSB7QnVmZmVyR2VvbWV0cnl9IGdlb21ldHJ5IC0gVGhlIGdlb21ldHJ5IHRoZSBCVkggd2FzIG9yaWdpbmFsbHkgYnVpbHQgZnJvbS5cblx0ICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXVxuXHQgKiBAcGFyYW0ge2Jvb2xlYW59IFtvcHRpb25zLnNldEluZGV4PXRydWVdIC0gSWYgYHRydWVgLCBzZXRzIGBnZW9tZXRyeS5pbmRleGAgZnJvbSB0aGVcblx0ICogICBzZXJpYWxpemVkIGluZGV4IGJ1ZmZlciAoY3JlYXRpbmcgb25lIGlmIG5vbmUgZXhpc3RzKS5cblx0ICogQHJldHVybnMge01lc2hCVkh9XG5cdCAqL1xuXHRzdGF0aWMgZGVzZXJpYWxpemUoIGRhdGEsIGdlb21ldHJ5LCBvcHRpb25zID0ge30gKSB7XG5cblx0XHRvcHRpb25zID0ge1xuXHRcdFx0c2V0SW5kZXg6IHRydWUsXG5cdFx0XHRpbmRpcmVjdDogQm9vbGVhbiggZGF0YS5pbmRpcmVjdEJ1ZmZlciApLFxuXHRcdFx0Li4ub3B0aW9ucyxcblx0XHR9O1xuXG5cdFx0Y29uc3QgeyBpbmRleCwgcm9vdHMsIGluZGlyZWN0QnVmZmVyIH0gPSBkYXRhO1xuXG5cdFx0Ly8gaGFuZGxlIGJhY2t3YXJkcyBjb21wYXRpYmlsaXR5IGJ5IGZpeGluZyB1cCB0aGUgYnVmZmVyIHJvb3RzXG5cdFx0Ly8gc2VlIGlzc3VlIGdram9obnNvbi90aHJlZS1tZXNoLWJ2aCM3NTlcblx0XHRpZiAoICEgZGF0YS52ZXJzaW9uICkge1xuXG5cdFx0XHRjb25zb2xlLndhcm4oXG5cdFx0XHRcdCdNZXNoQlZILmRlc2VyaWFsaXplOiBTZXJpYWxpemF0aW9uIGZvcm1hdCBoYXMgYmVlbiBjaGFuZ2VkIGFuZCB3aWxsIGJlIGZpeGVkIHVwLiAnICtcblx0XHRcdFx0J0l0IGlzIHJlY29tbWVuZGVkIHRvIHJlZ2VuZXJhdGUgYW55IHN0b3JlZCBzZXJpYWxpemVkIGRhdGEuJ1xuXHRcdFx0KTtcblx0XHRcdGZpeHVwVmVyc2lvbjAoIHJvb3RzICk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBidmggPSBuZXcgTWVzaEJWSCggZ2VvbWV0cnksIHsgLi4ub3B0aW9ucywgWyBTS0lQX0dFTkVSQVRJT04gXTogdHJ1ZSB9ICk7XG5cdFx0YnZoLl9yb290cyA9IHJvb3RzO1xuXHRcdGJ2aC5faW5kaXJlY3RCdWZmZXIgPSBpbmRpcmVjdEJ1ZmZlciB8fCBudWxsO1xuXG5cdFx0aWYgKCBvcHRpb25zLnNldEluZGV4ICkge1xuXG5cdFx0XHRjb25zdCBpbmRleEF0dHJpYnV0ZSA9IGdlb21ldHJ5LmdldEluZGV4KCk7XG5cdFx0XHRpZiAoIGluZGV4QXR0cmlidXRlID09PSBudWxsICkge1xuXG5cdFx0XHRcdGNvbnN0IG5ld0luZGV4ID0gbmV3IEJ1ZmZlckF0dHJpYnV0ZSggZGF0YS5pbmRleCwgMSwgZmFsc2UgKTtcblx0XHRcdFx0Z2VvbWV0cnkuc2V0SW5kZXgoIG5ld0luZGV4ICk7XG5cblx0XHRcdH0gZWxzZSBpZiAoIGluZGV4QXR0cmlidXRlLmFycmF5ICE9PSBpbmRleCApIHtcblxuXHRcdFx0XHRpbmRleEF0dHJpYnV0ZS5hcnJheS5zZXQoIGluZGV4ICk7XG5cdFx0XHRcdGluZGV4QXR0cmlidXRlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIGJ2aDtcblxuXHRcdC8vIGNvbnZlcnQgdmVyc2lvbiAwIHNlcmlhbGl6ZWQgZGF0YSAodWludDMyIGluZGljZXMpIHRvIHZlcnNpb24gMSAobm9kZSBpbmRpY2VzKVxuXHRcdGZ1bmN0aW9uIGZpeHVwVmVyc2lvbjAoIHJvb3RzICkge1xuXG5cdFx0XHRmb3IgKCBsZXQgcm9vdEluZGV4ID0gMDsgcm9vdEluZGV4IDwgcm9vdHMubGVuZ3RoOyByb290SW5kZXggKysgKSB7XG5cblx0XHRcdFx0Y29uc3Qgcm9vdCA9IHJvb3RzWyByb290SW5kZXggXTtcblx0XHRcdFx0Y29uc3QgdWludDMyQXJyYXkgPSBuZXcgVWludDMyQXJyYXkoIHJvb3QgKTtcblx0XHRcdFx0Y29uc3QgdWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIHJvb3QgKTtcblxuXHRcdFx0XHQvLyBpdGVyYXRlIG92ZXIgbm9kZXMgYW5kIGNvbnZlcnQgcmlnaHQgY2hpbGQgb2Zmc2V0c1xuXHRcdFx0XHRmb3IgKCBsZXQgbm9kZSA9IDAsIGwgPSByb290LmJ5dGVMZW5ndGggLyBCWVRFU19QRVJfTk9ERTsgbm9kZSA8IGw7IG5vZGUgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBub2RlMzJJbmRleCA9IFVJTlQzMl9QRVJfTk9ERSAqIG5vZGU7XG5cdFx0XHRcdFx0Y29uc3Qgbm9kZTE2SW5kZXggPSAyICogbm9kZTMySW5kZXg7XG5cdFx0XHRcdFx0aWYgKCAhIElTX0xFQUYoIG5vZGUxNkluZGV4LCB1aW50MTZBcnJheSApICkge1xuXG5cdFx0XHRcdFx0XHQvLyBjb252ZXJ0IGFic29sdXRlIHJpZ2h0IGNoaWxkIG9mZnNldCB0byByZWxhdGl2ZSBvZmZzZXRcblx0XHRcdFx0XHRcdHVpbnQzMkFycmF5WyBub2RlMzJJbmRleCArIDYgXSA9IHVpbnQzMkFycmF5WyBub2RlMzJJbmRleCArIDYgXSAvIFVJTlQzMl9QRVJfTk9ERSAtIG5vZGU7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fVxuXG5cdGdldCBwcmltaXRpdmVTdHJpZGUoKSB7XG5cblx0XHRyZXR1cm4gMztcblxuXHR9XG5cblx0LyoqXG5cdCAqIEhlbHBlciBmdW5jdGlvbiBmb3IgdXNlIHdoZW4gYGluZGlyZWN0YCBpcyBzZXQgdG8gdHJ1ZS4gVGhpcyBmdW5jdGlvbiB0YWtlcyBhIHRyaWFuZ2xlXG5cdCAqIGluZGV4IGluIHRoZSBCVkggbGF5b3V0IGFuZCByZXR1cm5zIHRoZSBhc3NvY2lhdGVkIHRyaWFuZ2xlIGluZGV4IGluIHRoZSBnZW9tZXRyeSBpbmRleFxuXHQgKiBidWZmZXIgb3IgcG9zaXRpb24gYXR0cmlidXRlLlxuXHQgKiBAdHlwZSB7ZnVuY3Rpb24obnVtYmVyKTogbnVtYmVyfVxuXHQgKiBAcmVhZG9ubHlcblx0ICovXG5cdGdldCByZXNvbHZlVHJpYW5nbGVJbmRleCgpIHtcblxuXHRcdHJldHVybiB0aGlzLnJlc29sdmVQcmltaXRpdmVJbmRleDtcblxuXHR9XG5cblx0Y29uc3RydWN0b3IoIGdlb21ldHJ5LCBvcHRpb25zID0ge30gKSB7XG5cblx0XHRpZiAoIG9wdGlvbnMubWF4TGVhZlRyaXMgKSB7XG5cblx0XHRcdGNvbnNvbGUud2FybiggJ01lc2hCVkg6IFwibWF4TGVhZlRyaXNcIiBvcHRpb24gaGFzIGJlZW4gZGVwcmVjYXRlZC4gVXNlIFwidGFyZ2V0TGVhZlNpemVcIiwgaW5zdGVhZC4nICk7XG5cdFx0XHRvcHRpb25zID0ge1xuXHRcdFx0XHQuLi5vcHRpb25zLFxuXHRcdFx0XHR0YXJnZXRMZWFmU2l6ZTogb3B0aW9ucy5tYXhMZWFmVHJpcyxcblx0XHRcdH07XG5cblx0XHR9XG5cblx0XHRzdXBlciggZ2VvbWV0cnksIG9wdGlvbnMgKTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIEFkanVzdHMgYWxsIHRyaWFuZ2xlIG9mZnNldHMgc3RvcmVkIGluIHRoZSBCVkggYnkgdGhlIGdpdmVuIG9mZnNldC4gVGhpcyBpcyB1c2VmdWwgd2hlbiB0aGVcblx0ICogdHJpYW5nbGUgZGF0YSBoYXMgYmVlbiBjb21wYWN0ZWQgb3Igc2hpZnRlZCBpbiB0aGUgZ2VvbWV0cnkgYnVmZmVycyAoZS5nLiBpbiBgQmF0Y2hlZE1lc2hgXG5cdCAqIHdoZW4gZ2VvbWV0cmllcyBhcmUgY29tcGFjdGVkIHVzaW5nIHRoZSAnb3B0aW1pemUnIGZ1bmN0aW9uIG9yIGNvbnN0cnVjdGluZyBhICdtZXJnZWQnIEJWSCkuXG5cdCAqIFRoaXMgZnVuY3Rpb24gb25seSBhZGp1c3RzIHRoZSBCVkggdG8gcG9pbnQgdG8gZGlmZmVyZW50IHRyaWFuZ2xlcyBpbiB0aGUgZ2VvbWV0cnkuIFRoZVxuXHQgKiBnZW9tZXRyeSdzIGluZGV4IGJ1ZmZlciBhbmQvb3IgcG9zaXRpb24gYXR0cmlidXRlcyBtdXN0IGJlIHVwZGF0ZWQgc2VwYXJhdGVseSB0byBtYXRjaC5cblx0ICpcblx0ICogQHBhcmFtIHtudW1iZXJ9IG9mZnNldFxuXHQgKiBAcmV0dXJucyB7dm9pZH1cblx0ICovXG5cdC8vIGltcGxlbWVudCBhYnN0cmFjdCBtZXRob2RzIGZyb20gQlZIIGJhc2UgY2xhc3Ncblx0c2hpZnRUcmlhbmdsZU9mZnNldHMoIG9mZnNldCApIHtcblxuXHRcdHJldHVybiBzdXBlci5zaGlmdFByaW1pdGl2ZU9mZnNldHMoIG9mZnNldCApO1xuXG5cdH1cblxuXHQvLyB3cml0ZSBwcmltaXRpdmUgYm91bmRzIHRvIHRoZSBidWZmZXIgLSB1c2VkIG9ubHkgZm9yIHZhbGlkYXRlQm91bmRzIGF0IHRoZSBtb21lbnRcblx0d3JpdGVQcmltaXRpdmVCb3VuZHMoIGksIHRhcmdldEJ1ZmZlciwgYmFzZUluZGV4ICkge1xuXG5cdFx0Y29uc3QgZ2VvbWV0cnkgPSB0aGlzLmdlb21ldHJ5O1xuXHRcdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gdGhpcy5faW5kaXJlY3RCdWZmZXI7XG5cdFx0Y29uc3QgcG9zQXR0ciA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdFx0Y29uc3QgaW5kZXggPSBnZW9tZXRyeS5pbmRleCA/IGdlb21ldHJ5LmluZGV4LmFycmF5IDogbnVsbDtcblxuXHRcdGNvbnN0IHRyaSA9IGluZGlyZWN0QnVmZmVyID8gaW5kaXJlY3RCdWZmZXJbIGkgXSA6IGk7XG5cdFx0Y29uc3QgdHJpMyA9IHRyaSAqIDM7XG5cblx0XHRsZXQgYWkgPSB0cmkzICsgMDtcblx0XHRsZXQgYmkgPSB0cmkzICsgMTtcblx0XHRsZXQgY2kgPSB0cmkzICsgMjtcblxuXHRcdGlmICggaW5kZXggKSB7XG5cblx0XHRcdGFpID0gaW5kZXhbIGFpIF07XG5cdFx0XHRiaSA9IGluZGV4WyBiaSBdO1xuXHRcdFx0Y2kgPSBpbmRleFsgY2kgXTtcblxuXHRcdH1cblxuXHRcdGZvciAoIGxldCBlbCA9IDA7IGVsIDwgMzsgZWwgKysgKSB7XG5cblx0XHRcdGNvbnN0IGEgPSBwb3NBdHRyWyBfZ2V0dGVyc1sgZWwgXSBdKCBhaSApO1xuXHRcdFx0Y29uc3QgYiA9IHBvc0F0dHJbIF9nZXR0ZXJzWyBlbCBdIF0oIGJpICk7XG5cdFx0XHRjb25zdCBjID0gcG9zQXR0clsgX2dldHRlcnNbIGVsIF0gXSggY2kgKTtcblxuXHRcdFx0bGV0IG1pbiA9IGE7XG5cdFx0XHRpZiAoIGIgPCBtaW4gKSBtaW4gPSBiO1xuXHRcdFx0aWYgKCBjIDwgbWluICkgbWluID0gYztcblxuXHRcdFx0bGV0IG1heCA9IGE7XG5cdFx0XHRpZiAoIGIgPiBtYXggKSBtYXggPSBiO1xuXHRcdFx0aWYgKCBjID4gbWF4ICkgbWF4ID0gYztcblxuXHRcdFx0Ly8gV3JpdGUgaW4gbWluL21heCBmb3JtYXQgW21pbngsIG1pbnksIG1pbnosIG1heHgsIG1heHksIG1heHpdXG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIGVsIF0gPSBtaW47XG5cdFx0XHR0YXJnZXRCdWZmZXJbIGJhc2VJbmRleCArIGVsICsgMyBdID0gbWF4O1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRhcmdldEJ1ZmZlcjtcblxuXHR9XG5cblx0Ly8gcHJlY29tcHV0ZXMgdGhlIGJvdW5kaW5nIGJveCBmb3IgZWFjaCB0cmlhbmdsZTsgcmVxdWlyZWQgZm9yIHF1aWNrbHkgY2FsY3VsYXRpbmcgdHJlZSBzcGxpdHMuXG5cdC8vIHJlc3VsdCBpcyBhbiBhcnJheSBvZiBzaXplIGNvdW50ICogNiB3aGVyZSB0cmlhbmdsZSBpIG1hcHMgdG8gYVxuXHQvLyBbeF9jZW50ZXIsIHhfZGVsdGEsIHlfY2VudGVyLCB5X2RlbHRhLCB6X2NlbnRlciwgel9kZWx0YV0gdHVwbGUgc3RhcnRpbmcgYXQgaW5kZXggKGkgLSBvZmZzZXQpICogNixcblx0Ly8gcmVwcmVzZW50aW5nIHRoZSBjZW50ZXIgYW5kIGhhbGYtZXh0ZW50IGluIGVhY2ggZGltZW5zaW9uIG9mIHRyaWFuZ2xlIGlcblx0Y29tcHV0ZVByaW1pdGl2ZUJvdW5kcyggb2Zmc2V0LCBjb3VudCwgdGFyZ2V0QnVmZmVyICkge1xuXG5cdFx0Y29uc3QgZ2VvbWV0cnkgPSB0aGlzLmdlb21ldHJ5O1xuXHRcdGNvbnN0IGluZGlyZWN0QnVmZmVyID0gdGhpcy5faW5kaXJlY3RCdWZmZXI7XG5cdFx0Y29uc3QgcG9zQXR0ciA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdFx0Y29uc3QgaW5kZXggPSBnZW9tZXRyeS5pbmRleCA/IGdlb21ldHJ5LmluZGV4LmFycmF5IDogbnVsbDtcblx0XHRjb25zdCBub3JtYWxpemVkID0gcG9zQXR0ci5ub3JtYWxpemVkO1xuXG5cdFx0aWYgKCBvZmZzZXQgPCAwIHx8IGNvdW50ICsgb2Zmc2V0IC0gdGFyZ2V0QnVmZmVyLm9mZnNldCA+IHRhcmdldEJ1ZmZlci5sZW5ndGggLyA2ICkge1xuXG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoICdNZXNoQlZIOiBjb21wdXRlIHRyaWFuZ2xlIGJvdW5kcyByYW5nZSBpcyBpbnZhbGlkLicgKTtcblxuXHRcdH1cblxuXHRcdC8vIHVzZWQgZm9yIG5vbi1ub3JtYWxpemVkIHBvc2l0aW9uc1xuXHRcdGNvbnN0IHBvc0FyciA9IHBvc0F0dHIuYXJyYXk7XG5cblx0XHQvLyBzdXBwb3J0IGZvciBhbiBpbnRlcmxlYXZlZCBwb3NpdGlvbiBidWZmZXJcblx0XHRjb25zdCBidWZmZXJPZmZzZXQgPSBwb3NBdHRyLm9mZnNldCB8fCAwO1xuXHRcdGxldCBzdHJpZGUgPSAzO1xuXHRcdGlmICggcG9zQXR0ci5pc0ludGVybGVhdmVkQnVmZmVyQXR0cmlidXRlICkge1xuXG5cdFx0XHRzdHJpZGUgPSBwb3NBdHRyLmRhdGEuc3RyaWRlO1xuXG5cdFx0fVxuXG5cdFx0Ly8gdXNlZCBmb3Igbm9ybWFsaXplZCBwb3NpdGlvbnNcblx0XHRjb25zdCBnZXR0ZXJzID0gWyAnZ2V0WCcsICdnZXRZJywgJ2dldFonIF07XG5cdFx0Y29uc3Qgd3JpdGVPZmZzZXQgPSB0YXJnZXRCdWZmZXIub2Zmc2V0O1xuXG5cdFx0Ly8gaXRlcmF0ZSBvdmVyIHRoZSB0cmlhbmdsZSByYW5nZVxuXHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCB0cmkgPSBpbmRpcmVjdEJ1ZmZlciA/IGluZGlyZWN0QnVmZmVyWyBpIF0gOiBpO1xuXHRcdFx0Y29uc3QgdHJpMyA9IHRyaSAqIDM7XG5cdFx0XHRjb25zdCBib3VuZHNJbmRleE9mZnNldCA9ICggaSAtIHdyaXRlT2Zmc2V0ICkgKiA2O1xuXG5cdFx0XHRsZXQgYWkgPSB0cmkzICsgMDtcblx0XHRcdGxldCBiaSA9IHRyaTMgKyAxO1xuXHRcdFx0bGV0IGNpID0gdHJpMyArIDI7XG5cblx0XHRcdGlmICggaW5kZXggKSB7XG5cblx0XHRcdFx0YWkgPSBpbmRleFsgYWkgXTtcblx0XHRcdFx0YmkgPSBpbmRleFsgYmkgXTtcblx0XHRcdFx0Y2kgPSBpbmRleFsgY2kgXTtcblxuXHRcdFx0fVxuXG5cdFx0XHQvLyB3ZSBhZGQgdGhlIHN0cmlkZSBhbmQgb2Zmc2V0IGhlcmUgc2luY2Ugd2UgYWNjZXNzIHRoZSBhcnJheSBkaXJlY3RseVxuXHRcdFx0Ly8gYmVsb3cgZm9yIHRoZSBzYWtlIG9mIHBlcmZvcm1hbmNlXG5cdFx0XHRpZiAoICEgbm9ybWFsaXplZCApIHtcblxuXHRcdFx0XHRhaSA9IGFpICogc3RyaWRlICsgYnVmZmVyT2Zmc2V0O1xuXHRcdFx0XHRiaSA9IGJpICogc3RyaWRlICsgYnVmZmVyT2Zmc2V0O1xuXHRcdFx0XHRjaSA9IGNpICogc3RyaWRlICsgYnVmZmVyT2Zmc2V0O1xuXG5cdFx0XHR9XG5cblx0XHRcdGZvciAoIGxldCBlbCA9IDA7IGVsIDwgMzsgZWwgKysgKSB7XG5cblx0XHRcdFx0bGV0IGEsIGIsIGM7XG5cblx0XHRcdFx0aWYgKCBub3JtYWxpemVkICkge1xuXG5cdFx0XHRcdFx0YSA9IHBvc0F0dHJbIGdldHRlcnNbIGVsIF0gXSggYWkgKTtcblx0XHRcdFx0XHRiID0gcG9zQXR0clsgZ2V0dGVyc1sgZWwgXSBdKCBiaSApO1xuXHRcdFx0XHRcdGMgPSBwb3NBdHRyWyBnZXR0ZXJzWyBlbCBdIF0oIGNpICk7XG5cblx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdGEgPSBwb3NBcnJbIGFpICsgZWwgXTtcblx0XHRcdFx0XHRiID0gcG9zQXJyWyBiaSArIGVsIF07XG5cdFx0XHRcdFx0YyA9IHBvc0FyclsgY2kgKyBlbCBdO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRsZXQgbWluID0gYTtcblx0XHRcdFx0aWYgKCBiIDwgbWluICkgbWluID0gYjtcblx0XHRcdFx0aWYgKCBjIDwgbWluICkgbWluID0gYztcblxuXHRcdFx0XHRsZXQgbWF4ID0gYTtcblx0XHRcdFx0aWYgKCBiID4gbWF4ICkgbWF4ID0gYjtcblx0XHRcdFx0aWYgKCBjID4gbWF4ICkgbWF4ID0gYztcblxuXHRcdFx0XHQvLyBJbmNyZWFzZSB0aGUgYm91bmRzIHNpemUgYnkgZmxvYXQzMiBlcHNpbG9uIHRvIGF2b2lkIHByZWNpc2lvbiBlcnJvcnMgd2hlblxuXHRcdFx0XHQvLyBjb252ZXJ0aW5nIHRvIDMyIGJpdCBmbG9hdC4gU2NhbGUgdGhlIGVwc2lsb24gYnkgdGhlIHNpemUgb2YgdGhlIG51bWJlcnMgYmVpbmdcblx0XHRcdFx0Ly8gd29ya2VkIHdpdGguXG5cdFx0XHRcdGNvbnN0IGhhbGZFeHRlbnRzID0gKCBtYXggLSBtaW4gKSAvIDI7XG5cdFx0XHRcdGNvbnN0IGVsMiA9IGVsICogMjtcblx0XHRcdFx0dGFyZ2V0QnVmZmVyWyBib3VuZHNJbmRleE9mZnNldCArIGVsMiArIDAgXSA9IG1pbiArIGhhbGZFeHRlbnRzO1xuXHRcdFx0XHR0YXJnZXRCdWZmZXJbIGJvdW5kc0luZGV4T2Zmc2V0ICsgZWwyICsgMSBdID0gaGFsZkV4dGVudHMgKyAoIE1hdGguYWJzKCBtaW4gKSArIGhhbGZFeHRlbnRzICkgKiBGTE9BVDMyX0VQU0lMT047XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiB0YXJnZXRCdWZmZXI7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBIGNvbnZlbmllbmNlIGZ1bmN0aW9uIGZvciBwZXJmb3JtaW5nIGEgcmF5Y2FzdCBiYXNlZCBvbiBhIG1lc2guIFJlc3VsdHMgYXJlIGZvcm1lZCBsaWtlXG5cdCAqIHRocmVlLmpzIHJheWNhc3QgcmVzdWx0cyBpbiB3b3JsZCBmcmFtZS5cblx0ICpcblx0ICogQHBhcmFtIHtPYmplY3QzRH0gb2JqZWN0XG5cdCAqIEBwYXJhbSB7UmF5Y2FzdGVyfSByYXljYXN0ZXJcblx0ICogQHBhcmFtIHtBcnJheTxJbnRlcnNlY3Rpb24+fSBbaW50ZXJzZWN0cz1bXV1cblx0ICogQHJldHVybnMge0FycmF5PEludGVyc2VjdGlvbj59XG5cdCAqL1xuXHRyYXljYXN0T2JqZWN0M0QoIG9iamVjdCwgcmF5Y2FzdGVyLCBpbnRlcnNlY3RzID0gW10gKSB7XG5cblx0XHRjb25zdCB7IG1hdGVyaWFsIH0gPSBvYmplY3Q7XG5cdFx0aWYgKCBtYXRlcmlhbCA9PT0gdW5kZWZpbmVkICkge1xuXG5cdFx0XHRyZXR1cm47XG5cblx0XHR9XG5cblx0XHRfaW52ZXJzZU1hdHJpeC5jb3B5KCBvYmplY3QubWF0cml4V29ybGQgKS5pbnZlcnQoKTtcblx0XHRfcmF5LmNvcHkoIHJheWNhc3Rlci5yYXkgKS5hcHBseU1hdHJpeDQoIF9pbnZlcnNlTWF0cml4ICk7XG5cblx0XHRfd29ybGRTY2FsZS5zZXRGcm9tTWF0cml4U2NhbGUoIG9iamVjdC5tYXRyaXhXb3JsZCApO1xuXHRcdF9kaXJlY3Rpb24uY29weSggX3JheS5kaXJlY3Rpb24gKS5tdWx0aXBseSggX3dvcmxkU2NhbGUgKTtcblxuXHRcdGNvbnN0IHNjYWxlRmFjdG9yID0gX2RpcmVjdGlvbi5sZW5ndGgoKTtcblx0XHRjb25zdCBuZWFyID0gcmF5Y2FzdGVyLm5lYXIgLyBzY2FsZUZhY3Rvcjtcblx0XHRjb25zdCBmYXIgPSByYXljYXN0ZXIuZmFyIC8gc2NhbGVGYWN0b3I7XG5cblx0XHRpZiAoIHJheWNhc3Rlci5maXJzdEhpdE9ubHkgPT09IHRydWUgKSB7XG5cblx0XHRcdGxldCBoaXQgPSB0aGlzLnJheWNhc3RGaXJzdCggX3JheSwgbWF0ZXJpYWwsIG5lYXIsIGZhciApO1xuXHRcdFx0aGl0ID0gY29udmVydFJheWNhc3RJbnRlcnNlY3QoIGhpdCwgb2JqZWN0LCByYXljYXN0ZXIgKTtcblx0XHRcdGlmICggaGl0ICkge1xuXG5cdFx0XHRcdGludGVyc2VjdHMucHVzaCggaGl0ICk7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGNvbnN0IGhpdHMgPSB0aGlzLnJheWNhc3QoIF9yYXksIG1hdGVyaWFsLCBuZWFyLCBmYXIgKTtcblx0XHRcdGZvciAoIGxldCBpID0gMCwgbCA9IGhpdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0XHRjb25zdCBoaXQgPSBjb252ZXJ0UmF5Y2FzdEludGVyc2VjdCggaGl0c1sgaSBdLCBvYmplY3QsIHJheWNhc3RlciApO1xuXHRcdFx0XHRpZiAoIGhpdCApIHtcblxuXHRcdFx0XHRcdGludGVyc2VjdHMucHVzaCggaGl0ICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gaW50ZXJzZWN0cztcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJlZml0IHRoZSBub2RlIGJvdW5kcyB0byB0aGUgY3VycmVudCB0cmlhbmdsZSBwb3NpdGlvbnMuIFRoaXMgaXMgcXVpY2tlciB0aGFuIHJlZ2VuZXJhdGluZ1xuXHQgKiBhIG5ldyBCVkggYnV0IHdpbGwgbm90IGJlIG9wdGltYWwgYWZ0ZXIgc2lnbmlmaWNhbnQgY2hhbmdlcyB0byB0aGUgdmVydGljZXMuIGBub2RlSW5kaWNlc2Bcblx0ICogaXMgYSBzZXQgb2Ygbm9kZSBpbmRpY2VzIChwcm92aWRlZCBieSB0aGUgYHNoYXBlY2FzdGAgZnVuY3Rpb24pIHRoYXQgbmVlZCB0byBiZSByZWZpdFxuXHQgKiBpbmNsdWRpbmcgYWxsIGludGVybmFsIG5vZGVzLlxuXHQgKlxuXHQgKiBAcGFyYW0ge1NldDxudW1iZXI+fEFycmF5PG51bWJlcj58bnVsbH0gW25vZGVJbmRpY2VzPW51bGxdXG5cdCAqL1xuXHRyZWZpdCggbm9kZUluZGljZXMgPSBudWxsICkge1xuXG5cdFx0Y29uc3QgcmVmaXRGdW5jID0gdGhpcy5pbmRpcmVjdCA/IHJlZml0X2luZGlyZWN0IDogcmVmaXQ7XG5cdFx0cmV0dXJuIHJlZml0RnVuYyggdGhpcywgbm9kZUluZGljZXMgKTtcblxuXHR9XG5cblx0LyogQ29yZSBDYXN0IEZ1bmN0aW9ucyAqL1xuXG5cdC8qKlxuXHQgKiBSZXR1cm5zIGFsbCByYXljYXN0IHRyaWFuZ2xlIGhpdHMgaW4gdW5zb3J0ZWQgb3JkZXIuIEl0IGlzIGV4cGVjdGVkIHRoYXQgYHJheWAgaXMgaW4gdGhlXG5cdCAqIGZyYW1lIG9mIHRoZSBCVkggYWxyZWFkeS4gTGlrZXdpc2UgdGhlIHJldHVybmVkIHJlc3VsdHMgYXJlIGFsc28gcHJvdmlkZWQgaW4gdGhlIGxvY2FsXG5cdCAqIGZyYW1lIG9mIHRoZSBCVkguIFRoZSBgc2lkZWAgaWRlbnRpZmllciBpcyB1c2VkIHRvIGRldGVybWluZSB0aGUgc2lkZSB0byBjaGVjayB3aGVuXG5cdCAqIHJheWNhc3Rpbmcgb3IgYSBtYXRlcmlhbCB3aXRoIHRoZSBnaXZlbiBzaWRlIGZpZWxkIGNhbiBiZSBwYXNzZWQuIElmIGFuIGFycmF5IG9mIG1hdGVyaWFsc1xuXHQgKiBpcyBwcm92aWRlZCB0aGVuIGl0IGlzIGV4cGVjdGVkIHRoYXQgdGhlIGdlb21ldHJ5IGhhcyBncm91cHMgYW5kIHRoZSBhcHByb3ByaWF0ZSBtYXRlcmlhbFxuXHQgKiBzaWRlIGlzIHVzZWQgcGVyIGdyb3VwLlxuXHQgKlxuXHQgKiBOb3RlIHRoYXQgdW5saWtlIHRocmVlLmpzJyBSYXljYXN0ZXIgcmVzdWx0cyB0aGUgcG9pbnRzIGFuZCBkaXN0YW5jZXMgaW4gdGhlIGludGVyc2VjdGlvbnNcblx0ICogcmV0dXJuZWQgZnJvbSB0aGlzIGZ1bmN0aW9uIGFyZSByZWxhdGl2ZSB0byB0aGUgbG9jYWwgZnJhbWUgb2YgdGhlIE1lc2hCVkguIFdoZW4gdXNpbmcgdGhlXG5cdCAqIGBhY2NlbGVyYXRlZFJheWNhc3RgIGZ1bmN0aW9uIGFzIGFuIG92ZXJyaWRlIGZvciBgTWVzaC5yYXljYXN0YCB0aGV5IGFyZSB0cmFuc2Zvcm1lZCBpbnRvXG5cdCAqIHdvcmxkIHNwYWNlIHRvIGJlIGNvbnNpc3RlbnQgd2l0aCB0aHJlZSdzIHJlc3VsdHMuXG5cdCAqXG5cdCAqIEBwYXJhbSB7UmF5fSByYXlcblx0ICogQHBhcmFtIHtudW1iZXJ8TWF0ZXJpYWx8QXJyYXk8TWF0ZXJpYWw+fSBbbWF0ZXJpYWxPclNpZGU9RnJvbnRTaWRlXVxuXHQgKiBAcGFyYW0ge251bWJlcn0gW25lYXI9MF1cblx0ICogQHBhcmFtIHtudW1iZXJ9IFtmYXI9SW5maW5pdHldXG5cdCAqIEByZXR1cm5zIHtBcnJheTxJbnRlcnNlY3Rpb24+fVxuXHQgKi9cblx0cmF5Y2FzdCggcmF5LCBtYXRlcmlhbE9yU2lkZSA9IEZyb250U2lkZSwgbmVhciA9IDAsIGZhciA9IEluZmluaXR5ICkge1xuXG5cdFx0Y29uc3Qgcm9vdHMgPSB0aGlzLl9yb290cztcblx0XHRjb25zdCBpbnRlcnNlY3RzID0gW107XG5cdFx0Y29uc3QgcmF5Y2FzdEZ1bmMgPSB0aGlzLmluZGlyZWN0ID8gcmF5Y2FzdF9pbmRpcmVjdCA6IHJheWNhc3Q7XG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gcm9vdHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0cmF5Y2FzdEZ1bmMoIHRoaXMsIGksIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIGludGVyc2VjdHM7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBSZXR1cm5zIHRoZSBmaXJzdCByYXljYXN0IGhpdCBpbiB0aGUgbW9kZWwuIFRoaXMgaXMgdHlwaWNhbGx5IG11Y2ggZmFzdGVyIHRoYW4gcmV0dXJuaW5nXG5cdCAqIGFsbCBoaXRzLiBTZWUgYHJheWNhc3RgIGZvciBpbmZvcm1hdGlvbiBvbiB0aGUgc2lkZSBhbmQgbWF0ZXJpYWwgb3B0aW9ucyBhcyB3ZWxsIGFzIHRoZVxuXHQgKiBmcmFtZSBvZiB0aGUgcmV0dXJuZWQgaW50ZXJzZWN0aW9ucy5cblx0ICpcblx0ICogQHBhcmFtIHtSYXl9IHJheVxuXHQgKiBAcGFyYW0ge251bWJlcnxNYXRlcmlhbHxBcnJheTxNYXRlcmlhbD59IFttYXRlcmlhbE9yU2lkZT1Gcm9udFNpZGVdXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbmVhcj0wXVxuXHQgKiBAcGFyYW0ge251bWJlcn0gW2Zhcj1JbmZpbml0eV1cblx0ICogQHJldHVybnMge0ludGVyc2VjdGlvbnxudWxsfVxuXHQgKi9cblx0cmF5Y2FzdEZpcnN0KCByYXksIG1hdGVyaWFsT3JTaWRlID0gRnJvbnRTaWRlLCBuZWFyID0gMCwgZmFyID0gSW5maW5pdHkgKSB7XG5cblx0XHRjb25zdCByb290cyA9IHRoaXMuX3Jvb3RzO1xuXHRcdGxldCBjbG9zZXN0UmVzdWx0ID0gbnVsbDtcblxuXHRcdGNvbnN0IHJheWNhc3RGaXJzdEZ1bmMgPSB0aGlzLmluZGlyZWN0ID8gcmF5Y2FzdEZpcnN0X2luZGlyZWN0IDogcmF5Y2FzdEZpcnN0O1xuXHRcdGZvciAoIGxldCBpID0gMCwgbCA9IHJvb3RzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHJlc3VsdCA9IHJheWNhc3RGaXJzdEZ1bmMoIHRoaXMsIGksIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApO1xuXHRcdFx0aWYgKCByZXN1bHQgIT0gbnVsbCAmJiAoIGNsb3Nlc3RSZXN1bHQgPT0gbnVsbCB8fCByZXN1bHQuZGlzdGFuY2UgPCBjbG9zZXN0UmVzdWx0LmRpc3RhbmNlICkgKSB7XG5cblx0XHRcdFx0Y2xvc2VzdFJlc3VsdCA9IHJlc3VsdDtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIGNsb3Nlc3RSZXN1bHQ7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBSZXR1cm5zIHdoZXRoZXIgb3Igbm90IHRoZSBtZXNoIGludGVyc2VjdHMgdGhlIGdpdmVuIGdlb21ldHJ5LlxuXHQgKlxuXHQgKiBUaGUgYGdlb21ldHJ5VG9CdmhgIHBhcmFtZXRlciBpcyB0aGUgdHJhbnNmb3JtIG9mIHRoZSBnZW9tZXRyeSBpbiB0aGUgQlZIJ3MgbG9jYWwgZnJhbWUuXG5cdCAqXG5cdCAqIFBlcmZvcm1hbmNlIGltcHJvdmVzIGNvbnNpZGVyYWJseSBpZiB0aGUgcHJvdmlkZWQgZ2VvbWV0cnkgYWxzbyBoYXMgYSBgYm91bmRzVHJlZWAuXG5cdCAqXG5cdCAqIEBwYXJhbSB7QnVmZmVyR2VvbWV0cnl9IG90aGVyR2VvbWV0cnlcblx0ICogQHBhcmFtIHtNYXRyaXg0fSBnZW9tZXRyeVRvQnZoIC0gVHJhbnNmb3JtIG9mIGBvdGhlckdlb21ldHJ5YCBpbnRvIHRoZSBsb2NhbCBzcGFjZSBvZlxuXHQgKiAgIHRoaXMgQlZILlxuXHQgKiBAcmV0dXJucyB7Ym9vbGVhbn1cblx0ICovXG5cdGludGVyc2VjdHNHZW9tZXRyeSggb3RoZXJHZW9tZXRyeSwgZ2VvbVRvTWVzaCApIHtcblxuXHRcdGxldCByZXN1bHQgPSBmYWxzZTtcblx0XHRjb25zdCByb290cyA9IHRoaXMuX3Jvb3RzO1xuXHRcdGNvbnN0IGludGVyc2VjdHNHZW9tZXRyeUZ1bmMgPSB0aGlzLmluZGlyZWN0ID8gaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0IDogaW50ZXJzZWN0c0dlb21ldHJ5O1xuXHRcdGZvciAoIGxldCBpID0gMCwgbCA9IHJvb3RzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdHJlc3VsdCA9IGludGVyc2VjdHNHZW9tZXRyeUZ1bmMoIHRoaXMsIGksIG90aGVyR2VvbWV0cnksIGdlb21Ub01lc2ggKTtcblxuXHRcdFx0aWYgKCByZXN1bHQgKSB7XG5cblx0XHRcdFx0YnJlYWs7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBIGdlbmVyYWxpemVkIGNhc3QgZnVuY3Rpb24gdGhhdCBjYW4gYmUgdXNlZCB0byBpbXBsZW1lbnQgaW50ZXJzZWN0aW9uIGxvZ2ljIGZvciBjdXN0b21cblx0ICogc2hhcGVzLiBUaGlzIGlzIHVzZWQgaW50ZXJuYWxseSBmb3IgYGludGVyc2VjdHNCb3hgLCBgaW50ZXJzZWN0c1NwaGVyZWAsIGFuZCBtb3JlLiBUaGVcblx0ICogZnVuY3Rpb24gcmV0dXJucyBhcyBzb29uIGFzIGEgdHJpYW5nbGUgaGFzIGJlZW4gcmVwb3J0ZWQgYXMgaW50ZXJzZWN0ZWQgYW5kIHJldHVybnMgYHRydWVgXG5cdCAqIGlmIGEgdHJpYW5nbGUgaGFzIGJlZW4gaW50ZXJzZWN0ZWQuXG5cdCAqXG5cdCAqIEBwYXJhbSB7T2JqZWN0fSBjYWxsYmFja3Ncblx0ICogQHBhcmFtIHtJbnRlcnNlY3RzQm91bmRzQ2FsbGJhY2t9IGNhbGxiYWNrcy5pbnRlcnNlY3RzQm91bmRzXG5cdCAqIEBwYXJhbSB7SW50ZXJzZWN0c1RyaWFuZ2xlQ2FsbGJhY2t9IFtjYWxsYmFja3MuaW50ZXJzZWN0c1RyaWFuZ2xlXVxuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNSYW5nZUNhbGxiYWNrfSBbY2FsbGJhY2tzLmludGVyc2VjdHNSYW5nZV1cblx0ICogQHBhcmFtIHtCb3VuZHNUcmF2ZXJzZU9yZGVyQ2FsbGJhY2t9IFtjYWxsYmFja3MuYm91bmRzVHJhdmVyc2VPcmRlcl1cblx0ICogQHJldHVybnMge2Jvb2xlYW59XG5cdCAqL1xuXHRzaGFwZWNhc3QoIGNhbGxiYWNrcyApIHtcblxuXHRcdGNvbnN0IHRyaWFuZ2xlID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdFx0Y29uc3QgcmVzdWx0ID0gc3VwZXIuc2hhcGVjYXN0KFxuXHRcdFx0e1xuXHRcdFx0XHQuLi5jYWxsYmFja3MsXG5cdFx0XHRcdGludGVyc2VjdHNQcmltaXRpdmU6IGNhbGxiYWNrcy5pbnRlcnNlY3RzVHJpYW5nbGUsXG5cdFx0XHRcdHNjcmF0Y2hQcmltaXRpdmU6IHRyaWFuZ2xlLFxuXG5cdFx0XHRcdC8vIFRPRE86IGlzIHRoZSBwZXJmb3JtYW5jZSBzaWduaWZpY2FudCBlbm91Z2ggZm9yIHRoZSBhZGRlZCBjb21wbGV4aXR5IGhlcmU/XG5cdFx0XHRcdC8vIGNhbiB3ZSBqdXN0IHVzZSBvbmUgZnVuY3Rpb24/XG5cdFx0XHRcdGl0ZXJhdGU6IHRoaXMuaW5kaXJlY3QgPyBpdGVyYXRlT3ZlclRyaWFuZ2xlc19pbmRpcmVjdCA6IGl0ZXJhdGVPdmVyVHJpYW5nbGVzLFxuXHRcdFx0fVxuXHRcdCk7XG5cdFx0RXh0ZW5kZWRUcmlhbmdsZVBvb2wucmVsZWFzZVByaW1pdGl2ZSggdHJpYW5nbGUgKTtcblxuXHRcdHJldHVybiByZXN1bHQ7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBBIGdlbmVyYWxpemVkIGNhc3QgZnVuY3Rpb24gdGhhdCB0cmF2ZXJzZXMgdHdvIEJWSCBzdHJ1Y3R1cmVzIHNpbXVsdGFuZW91c2x5IHRvIHBlcmZvcm1cblx0ICogaW50ZXJzZWN0aW9uIHRlc3RzIGJldHdlZW4gdGhlbS4gVGhpcyBpcyB1c2VkIGludGVybmFsbHkgYnkgYGludGVyc2VjdHNHZW9tZXRyeWAuIFRoZVxuXHQgKiBmdW5jdGlvbiByZXR1cm5zIGB0cnVlYCBhcyBzb29uIGFzIGEgdHJpYW5nbGUgcGFpciBoYXMgYmVlbiByZXBvcnRlZCBhcyBpbnRlcnNlY3RlZCBieVxuXHQgKiB0aGUgY2FsbGJhY2tzLlxuXHQgKlxuXHQgKiBgbWF0cml4VG9Mb2NhbGAgaXMgYSBNYXRyaXg0IHRoYXQgdHJhbnNmb3JtcyBgb3RoZXJCdmhgIGludG8gdGhlIGxvY2FsIHNwYWNlIG9mIHRoaXMgQlZILlxuXHQgKiBUaGUgb3RoZXIgQlZIJ3MgdHJpYW5nbGVzIGFyZSB0cmFuc2Zvcm1lZCBieSB0aGlzIG1hdHJpeCBiZWZvcmUgaW50ZXJzZWN0aW9uIHRlc3RzLlxuXHQgKlxuXHQgKiBAcGFyYW0ge01lc2hCVkh9IG90aGVyQnZoXG5cdCAqIEBwYXJhbSB7TWF0cml4NH0gbWF0cml4VG9Mb2NhbCAtIFRyYW5zZm9ybXMgYG90aGVyQnZoYCBpbnRvIHRoZSBsb2NhbCBzcGFjZSBvZiB0aGlzIEJWSC5cblx0ICogQHBhcmFtIHtPYmplY3R9IGNhbGxiYWNrc1xuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNSYW5nZXNDYWxsYmFja30gW2NhbGxiYWNrcy5pbnRlcnNlY3RzUmFuZ2VzXVxuXHQgKiBAcGFyYW0ge0ludGVyc2VjdHNUcmlhbmdsZXNDYWxsYmFja30gW2NhbGxiYWNrcy5pbnRlcnNlY3RzVHJpYW5nbGVzXVxuXHQgKiBAcmV0dXJucyB7Ym9vbGVhbn1cblx0ICovXG5cdGJ2aGNhc3QoIG90aGVyQnZoLCBtYXRyaXhUb0xvY2FsLCBjYWxsYmFja3MgKSB7XG5cblx0XHRsZXQge1xuXHRcdFx0aW50ZXJzZWN0c1Jhbmdlcyxcblx0XHRcdGludGVyc2VjdHNUcmlhbmdsZXMsXG5cdFx0fSA9IGNhbGxiYWNrcztcblxuXHRcdGNvbnN0IHRyaWFuZ2xlMSA9IEV4dGVuZGVkVHJpYW5nbGVQb29sLmdldFByaW1pdGl2ZSgpO1xuXHRcdGNvbnN0IGluZGV4QXR0cjEgPSB0aGlzLmdlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IHBvc2l0aW9uQXR0cjEgPSB0aGlzLmdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdFx0Y29uc3QgYXNzaWduVHJpYW5nbGUxID0gdGhpcy5pbmRpcmVjdCA/XG5cdFx0XHRpMSA9PiB7XG5cblxuXHRcdFx0XHRjb25zdCB0aSA9IHRoaXMucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkxICk7XG5cdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTEsIHRpICogMywgaW5kZXhBdHRyMSwgcG9zaXRpb25BdHRyMSApO1xuXG5cdFx0XHR9IDpcblx0XHRcdGkxID0+IHtcblxuXHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUxLCBpMSAqIDMsIGluZGV4QXR0cjEsIHBvc2l0aW9uQXR0cjEgKTtcblxuXHRcdFx0fTtcblxuXHRcdGNvbnN0IHRyaWFuZ2xlMiA9IEV4dGVuZGVkVHJpYW5nbGVQb29sLmdldFByaW1pdGl2ZSgpO1xuXHRcdGNvbnN0IGluZGV4QXR0cjIgPSBvdGhlckJ2aC5nZW9tZXRyeS5pbmRleDtcblx0XHRjb25zdCBwb3NpdGlvbkF0dHIyID0gb3RoZXJCdmguZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0XHRjb25zdCBhc3NpZ25UcmlhbmdsZTIgPSBvdGhlckJ2aC5pbmRpcmVjdCA/XG5cdFx0XHRpMiA9PiB7XG5cblx0XHRcdFx0Y29uc3QgdGkyID0gb3RoZXJCdmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkyICk7XG5cdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIHRpMiAqIDMsIGluZGV4QXR0cjIsIHBvc2l0aW9uQXR0cjIgKTtcblxuXHRcdFx0fSA6XG5cdFx0XHRpMiA9PiB7XG5cblx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgaTIgKiAzLCBpbmRleEF0dHIyLCBwb3NpdGlvbkF0dHIyICk7XG5cblx0XHRcdH07XG5cblx0XHQvLyBnZW5lcmF0ZSB0cmlhbmdsZSBjYWxsYmFjayBpZiBuZWVkZWRcblx0XHRpZiAoIGludGVyc2VjdHNUcmlhbmdsZXMgKSB7XG5cblx0XHRcdGlmICggISAoIG90aGVyQnZoIGluc3RhbmNlb2YgTWVzaEJWSCApICkge1xuXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvciggJ01lc2hCVkg6IFwiaW50ZXJzZWN0c1RyaWFuZ2xlc1wiIGNhbGxiYWNrIGNhbiBvbmx5IGJlIHVzZWQgd2l0aCBhbm90aGVyIE1lc2hCVkguJyApO1xuXG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGl0ZXJhdGVPdmVyRG91YmxlVHJpYW5nbGVzID0gKCBvZmZzZXQxLCBjb3VudDEsIG9mZnNldDIsIGNvdW50MiwgZGVwdGgxLCBub2RlSW5kZXgxLCBkZXB0aDIsIG5vZGVJbmRleDIgKSA9PiB7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkyID0gb2Zmc2V0MiwgbDIgPSBvZmZzZXQyICsgY291bnQyOyBpMiA8IGwyOyBpMiArKyApIHtcblxuXHRcdFx0XHRcdGFzc2lnblRyaWFuZ2xlMiggaTIgKTtcblxuXHRcdFx0XHRcdHRyaWFuZ2xlMi5hLmFwcGx5TWF0cml4NCggbWF0cml4VG9Mb2NhbCApO1xuXHRcdFx0XHRcdHRyaWFuZ2xlMi5iLmFwcGx5TWF0cml4NCggbWF0cml4VG9Mb2NhbCApO1xuXHRcdFx0XHRcdHRyaWFuZ2xlMi5jLmFwcGx5TWF0cml4NCggbWF0cml4VG9Mb2NhbCApO1xuXHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRmb3IgKCBsZXQgaTEgPSBvZmZzZXQxLCBsMSA9IG9mZnNldDEgKyBjb3VudDE7IGkxIDwgbDE7IGkxICsrICkge1xuXG5cdFx0XHRcdFx0XHRhc3NpZ25UcmlhbmdsZTEoIGkxICk7XG5cblx0XHRcdFx0XHRcdHRyaWFuZ2xlMS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdGlmICggaW50ZXJzZWN0c1RyaWFuZ2xlcyggdHJpYW5nbGUxLCB0cmlhbmdsZTIsIGkxLCBpMiwgZGVwdGgxLCBub2RlSW5kZXgxLCBkZXB0aDIsIG5vZGVJbmRleDIgKSApIHtcblxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdH07XG5cblx0XHRcdGlmICggaW50ZXJzZWN0c1JhbmdlcyApIHtcblxuXHRcdFx0XHRjb25zdCBvcmlnaW5hbEludGVyc2VjdHNSYW5nZXMgPSBpbnRlcnNlY3RzUmFuZ2VzO1xuXHRcdFx0XHRpbnRlcnNlY3RzUmFuZ2VzID0gZnVuY3Rpb24gKCBvZmZzZXQxLCBjb3VudDEsIG9mZnNldDIsIGNvdW50MiwgZGVwdGgxLCBub2RlSW5kZXgxLCBkZXB0aDIsIG5vZGVJbmRleDIgKSB7XG5cblx0XHRcdFx0XHRpZiAoICEgb3JpZ2luYWxJbnRlcnNlY3RzUmFuZ2VzKCBvZmZzZXQxLCBjb3VudDEsIG9mZnNldDIsIGNvdW50MiwgZGVwdGgxLCBub2RlSW5kZXgxLCBkZXB0aDIsIG5vZGVJbmRleDIgKSApIHtcblxuXHRcdFx0XHRcdFx0cmV0dXJuIGl0ZXJhdGVPdmVyRG91YmxlVHJpYW5nbGVzKCBvZmZzZXQxLCBjb3VudDEsIG9mZnNldDIsIGNvdW50MiwgZGVwdGgxLCBub2RlSW5kZXgxLCBkZXB0aDIsIG5vZGVJbmRleDIgKTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdH07XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlcyA9IGl0ZXJhdGVPdmVyRG91YmxlVHJpYW5nbGVzO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gc3VwZXIuYnZoY2FzdCggb3RoZXJCdmgsIG1hdHJpeFRvTG9jYWwsIHsgaW50ZXJzZWN0c1JhbmdlcyB9ICk7XG5cblx0fVxuXG5cblx0LyogRGVyaXZlZCBDYXN0IEZ1bmN0aW9ucyAqL1xuXG5cdC8qKlxuXHQgKiBSZXR1cm5zIHdoZXRoZXIgb3Igbm90IHRoZSBtZXNoIGludGVyc2VjdHMgdGhlIGdpdmVuIGJveC5cblx0ICpcblx0ICogVGhlIGBib3hUb0J2aGAgcGFyYW1ldGVyIGlzIHRoZSB0cmFuc2Zvcm0gb2YgdGhlIGJveCBpbiB0aGUgbWVzaGVzIGZyYW1lLlxuXHQgKlxuXHQgKiBAcGFyYW0ge0JveDN9IGJveFxuXHQgKiBAcGFyYW0ge01hdHJpeDR9IGJveFRvQnZoIC0gVHJhbnNmb3JtIG9mIHRoZSBib3ggaW4gdGhlIGxvY2FsIHNwYWNlIG9mIHRoaXMgQlZILlxuXHQgKiBAcmV0dXJucyB7Ym9vbGVhbn1cblx0ICovXG5cdGludGVyc2VjdHNCb3goIGJveCwgYm94VG9NZXNoICkge1xuXG5cdFx0X29iYi5zZXQoIGJveC5taW4sIGJveC5tYXgsIGJveFRvTWVzaCApO1xuXHRcdF9vYmIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0cmV0dXJuIHRoaXMuc2hhcGVjYXN0KFxuXHRcdFx0e1xuXHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzOiBib3ggPT4gX29iYi5pbnRlcnNlY3RzQm94KCBib3ggKSxcblx0XHRcdFx0aW50ZXJzZWN0c1RyaWFuZ2xlOiB0cmkgPT4gX29iYi5pbnRlcnNlY3RzVHJpYW5nbGUoIHRyaSApXG5cdFx0XHR9XG5cdFx0KTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgd2hldGhlciBvciBub3QgdGhlIG1lc2ggaW50ZXJzZWN0cyB0aGUgZ2l2ZW4gc3BoZXJlLlxuXHQgKlxuXHQgKiBAcGFyYW0ge1NwaGVyZX0gc3BoZXJlXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0aW50ZXJzZWN0c1NwaGVyZSggc3BoZXJlICkge1xuXG5cdFx0cmV0dXJuIHRoaXMuc2hhcGVjYXN0KFxuXHRcdFx0e1xuXHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzOiBib3ggPT4gc3BoZXJlLmludGVyc2VjdHNCb3goIGJveCApLFxuXHRcdFx0XHRpbnRlcnNlY3RzVHJpYW5nbGU6IHRyaSA9PiB0cmkuaW50ZXJzZWN0c1NwaGVyZSggc3BoZXJlIClcblx0XHRcdH1cblx0XHQpO1xuXG5cdH1cblxuXHQvKipcblx0ICogQ29tcHV0ZXMgdGhlIGNsb3Nlc3QgZGlzdGFuY2UgZnJvbSB0aGUgZ2VvbWV0cnkgdG8gdGhlIG1lc2ggYW5kIHB1dHMgdGhlIGNsb3Nlc3QgcG9pbnQgb25cblx0ICogdGhlIG1lc2ggaW4gYHRhcmdldDFgIChpbiB0aGUgZnJhbWUgb2YgdGhlIEJWSCkgYW5kIHRoZSBjbG9zZXN0IHBvaW50IG9uIHRoZSBvdGhlclxuXHQgKiBnZW9tZXRyeSBpbiBgdGFyZ2V0MmAgKGluIHRoZSBnZW9tZXRyeSBmcmFtZSkuIElmIGB0YXJnZXQxYCBpcyBub3QgcHJvdmlkZWQgYSBuZXcgT2JqZWN0XG5cdCAqIGlzIGNyZWF0ZWQgYW5kIHJldHVybmVkIGZyb20gdGhlIGZ1bmN0aW9uLlxuXHQgKlxuXHQgKiBUaGUgYGdlb21ldHJ5VG9CdmhgIHBhcmFtZXRlciBpcyB0aGUgdHJhbnNmb3JtIG9mIHRoZSBnZW9tZXRyeSBpbiB0aGUgQlZIJ3MgbG9jYWwgZnJhbWUuXG5cdCAqXG5cdCAqIElmIGEgcG9pbnQgaXMgZm91bmQgdGhhdCBpcyBjbG9zZXIgdGhhbiBgbWluVGhyZXNob2xkYCB0aGVuIHRoZSBmdW5jdGlvbiB3aWxsIHJldHVybiB0aGF0XG5cdCAqIHJlc3VsdCBlYXJseS4gQW55IHRyaWFuZ2xlcyBvciBwb2ludHMgb3V0c2lkZSBvZiBgbWF4VGhyZXNob2xkYCBhcmUgaWdub3JlZC4gSWYgbm8gcG9pbnRcblx0ICogaXMgZm91bmQgd2l0aGluIHRoZSBtaW4gLyBtYXggdGhyZXNob2xkcyB0aGVuIGBudWxsYCBpcyByZXR1cm5lZCBhbmQgdGhlIHRhcmdldCBvYmplY3RzXG5cdCAqIGFyZSBub3QgbW9kaWZpZWQuXG5cdCAqXG5cdCAqIFRoZSByZXR1cm5lZCBmYWNlSW5kZXggaW4gYHRhcmdldDFgIGFuZCBgdGFyZ2V0MmAgY2FuIGJlIHVzZWQgd2l0aCB0aGUgc3RhbmRhbG9uZSBmdW5jdGlvblxuXHQgKiBgZ2V0VHJpYW5nbGVIaXRQb2ludEluZm9gIHRvIG9idGFpbiBtb3JlIGluZm9ybWF0aW9uIGxpa2UgVVYgY29vcmRpbmF0ZXMsIHRyaWFuZ2xlIG5vcm1hbFxuXHQgKiBhbmQgbWF0ZXJpYWxJbmRleC5cblx0ICpcblx0ICogQG5vdGUgVGhpcyBmdW5jdGlvbiBjYW4gYmUgdmVyeSBzbG93IGlmIGBnZW9tZXRyeWAgZG9lcyBub3QgaGF2ZSBhIGBnZW9tZXRyeS5ib3VuZHNUcmVlYFxuXHQgKiBjb21wdXRlZC5cblx0ICpcblx0ICogQHBhcmFtIHtCdWZmZXJHZW9tZXRyeX0gb3RoZXJHZW9tZXRyeVxuXHQgKiBAcGFyYW0ge01hdHJpeDR9IGdlb21ldHJ5VG9CdmggLSBUcmFuc2Zvcm0gb2YgYG90aGVyR2VvbWV0cnlgIGludG8gdGhlIGxvY2FsIHNwYWNlIG9mXG5cdCAqICAgdGhpcyBCVkguXG5cdCAqIEBwYXJhbSB7SGl0UG9pbnRJbmZvfSBbdGFyZ2V0MT17fV1cblx0ICogQHBhcmFtIHtIaXRQb2ludEluZm99IFt0YXJnZXQyPXt9XVxuXHQgKiBAcGFyYW0ge251bWJlcn0gW21pblRocmVzaG9sZD0wXVxuXHQgKiBAcGFyYW0ge251bWJlcn0gW21heFRocmVzaG9sZD1JbmZpbml0eV1cblx0ICogQHJldHVybnMge0hpdFBvaW50SW5mb3xudWxsfVxuXHQgKi9cblx0Y2xvc2VzdFBvaW50VG9HZW9tZXRyeSggb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCwgdGFyZ2V0MSA9IHsgfSwgdGFyZ2V0MiA9IHsgfSwgbWluVGhyZXNob2xkID0gMCwgbWF4VGhyZXNob2xkID0gSW5maW5pdHkgKSB7XG5cblx0XHRjb25zdCBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5RnVuYyA9IHRoaXMuaW5kaXJlY3QgPyBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5X2luZGlyZWN0IDogY2xvc2VzdFBvaW50VG9HZW9tZXRyeTtcblx0XHRyZXR1cm4gY2xvc2VzdFBvaW50VG9HZW9tZXRyeUZ1bmMoXG5cdFx0XHR0aGlzLFxuXHRcdFx0b3RoZXJHZW9tZXRyeSxcblx0XHRcdGdlb21ldHJ5VG9CdmgsXG5cdFx0XHR0YXJnZXQxLFxuXHRcdFx0dGFyZ2V0Mixcblx0XHRcdG1pblRocmVzaG9sZCxcblx0XHRcdG1heFRocmVzaG9sZCxcblx0XHQpO1xuXG5cdH1cblxuXHQvKipcblx0ICogQ29tcHV0ZXMgdGhlIGNsb3Nlc3QgZGlzdGFuY2UgZnJvbSB0aGUgcG9pbnQgdG8gdGhlIG1lc2ggYW5kIGdpdmVzIGFkZGl0aW9uYWwgaW5mb3JtYXRpb25cblx0ICogaW4gYHRhcmdldGAuIFRoZSB0YXJnZXQgY2FuIGJlIGxlZnQgdW5kZWZpbmVkIHRvIGRlZmF1bHQgdG8gYSBuZXcgb2JqZWN0IHdoaWNoIGlzXG5cdCAqIHVsdGltYXRlbHkgcmV0dXJuZWQgYnkgdGhlIGZ1bmN0aW9uLlxuXHQgKlxuXHQgKiBJZiBhIHBvaW50IGlzIGZvdW5kIHRoYXQgaXMgY2xvc2VyIHRoYW4gYG1pblRocmVzaG9sZGAgdGhlbiB0aGUgZnVuY3Rpb24gd2lsbCByZXR1cm4gdGhhdFxuXHQgKiByZXN1bHQgZWFybHkuIEFueSB0cmlhbmdsZXMgb3IgcG9pbnRzIG91dHNpZGUgb2YgYG1heFRocmVzaG9sZGAgYXJlIGlnbm9yZWQuIElmIG5vIHBvaW50XG5cdCAqIGlzIGZvdW5kIHdpdGhpbiB0aGUgbWluIC8gbWF4IHRocmVzaG9sZHMgdGhlbiBgbnVsbGAgaXMgcmV0dXJuZWQgYW5kIHRoZSBgdGFyZ2V0YCBvYmplY3Rcblx0ICogaXMgbm90IG1vZGlmaWVkLlxuXHQgKlxuXHQgKiBUaGUgcmV0dXJuZWQgZmFjZUluZGV4IGNhbiBiZSB1c2VkIHdpdGggdGhlIHN0YW5kYWxvbmUgZnVuY3Rpb24gYGdldFRyaWFuZ2xlSGl0UG9pbnRJbmZvYFxuXHQgKiB0byBvYnRhaW4gbW9yZSBpbmZvcm1hdGlvbiBsaWtlIFVWIGNvb3JkaW5hdGVzLCB0cmlhbmdsZSBub3JtYWwgYW5kIG1hdGVyaWFsSW5kZXguXG5cdCAqXG5cdCAqIEBwYXJhbSB7VmVjdG9yM30gcG9pbnRcblx0ICogQHBhcmFtIHtIaXRQb2ludEluZm99IFt0YXJnZXQ9e31dXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbWluVGhyZXNob2xkPTBdXG5cdCAqIEBwYXJhbSB7bnVtYmVyfSBbbWF4VGhyZXNob2xkPUluZmluaXR5XVxuXHQgKiBAcmV0dXJucyB7SGl0UG9pbnRJbmZvfG51bGx9XG5cdCAqL1xuXHRjbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludCwgdGFyZ2V0ID0geyB9LCBtaW5UaHJlc2hvbGQgPSAwLCBtYXhUaHJlc2hvbGQgPSBJbmZpbml0eSApIHtcblxuXHRcdHJldHVybiBjbG9zZXN0UG9pbnRUb1BvaW50KFxuXHRcdFx0dGhpcyxcblx0XHRcdHBvaW50LFxuXHRcdFx0dGFyZ2V0LFxuXHRcdFx0bWluVGhyZXNob2xkLFxuXHRcdFx0bWF4VGhyZXNob2xkLFxuXHRcdCk7XG5cblx0fVxuXG59XG4iLCAiLyoqIEBpbXBvcnQgeyBCb3gzLCBUcmlhbmdsZSB9IGZyb20gJ3RocmVlJyAqL1xuaW1wb3J0IHsgVmVjdG9yMywgTWF0cml4NCwgTGluZTMgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBTZXBhcmF0aW5nQXhpc0JvdW5kcyB9IGZyb20gJy4vU2VwYXJhdGluZ0F4aXNCb3VuZHMuanMnO1xuaW1wb3J0IHsgRXh0ZW5kZWRUcmlhbmdsZSB9IGZyb20gJy4vRXh0ZW5kZWRUcmlhbmdsZS5qcyc7XG5pbXBvcnQgeyBjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCB9IGZyb20gJy4vTWF0aFV0aWxpdGllcy5qcyc7XG5cbi8qKlxuICogQW4gb3JpZW50ZWQgdmVyc2lvbiBvZiB0aHJlZS5qcycgQm94MyBjbGFzcy4gQSB2YXJpZXR5IG9mIGRlcml2YXRpdmUgdmFsdWVzIGFyZSBjYWNoZWQgb24gdGhlXG4gKiBvYmplY3QgdG8gYWNjZWxlcmF0ZSB0aGUgaW50ZXJzZWN0aW9uIGZ1bmN0aW9ucy4gYC5uZWVkc1VwZGF0ZWAgbXVzdCBiZSBzZXQgdG8gdHJ1ZSB3aGVuXG4gKiBtb2RpZnlpbmcgdGhlIGJveCBwYXJhbWV0ZXJzLlxuICpcbiAqIEBwYXJhbSB7VmVjdG9yM30gW21pbl1cbiAqIEBwYXJhbSB7VmVjdG9yM30gW21heF1cbiAqIEBwYXJhbSB7TWF0cml4NH0gW21hdHJpeF1cbiAqL1xuZXhwb3J0IGNsYXNzIE9yaWVudGVkQm94IHtcblxuXHRjb25zdHJ1Y3RvciggbWluLCBtYXgsIG1hdHJpeCApIHtcblxuXHRcdHRoaXMuaXNPcmllbnRlZEJveCA9IHRydWU7XG5cblx0XHQvKiogQHR5cGUge1ZlY3RvcjN9ICovXG5cdFx0dGhpcy5taW4gPSBuZXcgVmVjdG9yMygpO1xuXG5cdFx0LyoqIEB0eXBlIHtWZWN0b3IzfSAqL1xuXHRcdHRoaXMubWF4ID0gbmV3IFZlY3RvcjMoKTtcblxuXHRcdC8qKlxuXHRcdCAqIE1hdHJpeCB0cmFuc2Zvcm1hdGlvbiBhcHBsaWVkIHRvIHRoZSBib3guXG5cdFx0ICogQHR5cGUge01hdHJpeDR9XG5cdFx0ICovXG5cdFx0dGhpcy5tYXRyaXggPSBuZXcgTWF0cml4NCgpO1xuXHRcdHRoaXMuaW52TWF0cml4ID0gbmV3IE1hdHJpeDQoKTtcblx0XHR0aGlzLnBvaW50cyA9IG5ldyBBcnJheSggOCApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBWZWN0b3IzKCkgKTtcblx0XHR0aGlzLnNhdEF4ZXMgPSBuZXcgQXJyYXkoIDMgKS5maWxsKCkubWFwKCAoKSA9PiBuZXcgVmVjdG9yMygpICk7XG5cdFx0dGhpcy5zYXRCb3VuZHMgPSBuZXcgQXJyYXkoIDMgKS5maWxsKCkubWFwKCAoKSA9PiBuZXcgU2VwYXJhdGluZ0F4aXNCb3VuZHMoKSApO1xuXHRcdHRoaXMuYWxpZ25lZFNhdEJvdW5kcyA9IG5ldyBBcnJheSggMyApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpICk7XG5cdFx0LyoqXG5cdFx0ICogSW5kaWNhdGVzIHRoYXQgdGhlIGJvdW5kaW5nIGJveCBmaWVsZHMgaGF2ZSBjaGFuZ2VkIHNvIGNhY2hlZCB2YXJpYWJsZXMgdG8gYWNjZWxlcmF0ZVxuXHRcdCAqIG90aGVyIGZ1bmN0aW9uIGV4ZWN1dGlvbiBjYW4gYmUgdXBkYXRlZC4gTXVzdCBiZSBzZXQgdG8gdHJ1ZSBhZnRlciBtb2RpZnlpbmcgdGhlXG5cdFx0ICogb3JpZW50ZWQgYm94IGBtaW5gLCBgbWF4YCwgYG1hdHJpeGAgZmllbGRzLlxuXHRcdCAqIEB0eXBlIHtib29sZWFufVxuXHRcdCAqL1xuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSBmYWxzZTtcblxuXHRcdGlmICggbWluICkgdGhpcy5taW4uY29weSggbWluICk7XG5cdFx0aWYgKCBtYXggKSB0aGlzLm1heC5jb3B5KCBtYXggKTtcblx0XHRpZiAoIG1hdHJpeCApIHRoaXMubWF0cml4LmNvcHkoIG1hdHJpeCApO1xuXG5cdH1cblxuXHQvKipcblx0ICogU2V0cyB0aGUgb3JpZW50ZWQgYm94IHBhcmFtZXRlcnMuXG5cdCAqIEBwYXJhbSB7VmVjdG9yM30gbWluXG5cdCAqIEBwYXJhbSB7VmVjdG9yM30gbWF4XG5cdCAqIEBwYXJhbSB7TWF0cml4NH0gbWF0cml4XG5cdCAqL1xuXHRzZXQoIG1pbiwgbWF4LCBtYXRyaXggKSB7XG5cblx0XHR0aGlzLm1pbi5jb3B5KCBtaW4gKTtcblx0XHR0aGlzLm1heC5jb3B5KCBtYXggKTtcblx0XHR0aGlzLm1hdHJpeC5jb3B5KCBtYXRyaXggKTtcblx0XHR0aGlzLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHR9XG5cblx0Y29weSggb3RoZXIgKSB7XG5cblx0XHR0aGlzLm1pbi5jb3B5KCBvdGhlci5taW4gKTtcblx0XHR0aGlzLm1heC5jb3B5KCBvdGhlci5tYXggKTtcblx0XHR0aGlzLm1hdHJpeC5jb3B5KCBvdGhlci5tYXRyaXggKTtcblx0XHR0aGlzLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHR9XG5cbn1cblxuT3JpZW50ZWRCb3gucHJvdG90eXBlLnVwZGF0ZSA9ICggZnVuY3Rpb24gKCkge1xuXG5cdHJldHVybiBmdW5jdGlvbiB1cGRhdGUoKSB7XG5cblx0XHRjb25zdCBtYXRyaXggPSB0aGlzLm1hdHJpeDtcblx0XHRjb25zdCBtaW4gPSB0aGlzLm1pbjtcblx0XHRjb25zdCBtYXggPSB0aGlzLm1heDtcblxuXHRcdGNvbnN0IHBvaW50cyA9IHRoaXMucG9pbnRzO1xuXHRcdGZvciAoIGxldCB4ID0gMDsgeCA8PSAxOyB4ICsrICkge1xuXG5cdFx0XHRmb3IgKCBsZXQgeSA9IDA7IHkgPD0gMTsgeSArKyApIHtcblxuXHRcdFx0XHRmb3IgKCBsZXQgeiA9IDA7IHogPD0gMTsgeiArKyApIHtcblxuXHRcdFx0XHRcdGNvbnN0IGkgPSAoICggMSA8PCAwICkgKiB4ICkgfCAoICggMSA8PCAxICkgKiB5ICkgfCAoICggMSA8PCAyICkgKiB6ICk7XG5cdFx0XHRcdFx0Y29uc3QgdiA9IHBvaW50c1sgaSBdO1xuXHRcdFx0XHRcdHYueCA9IHggPyBtYXgueCA6IG1pbi54O1xuXHRcdFx0XHRcdHYueSA9IHkgPyBtYXgueSA6IG1pbi55O1xuXHRcdFx0XHRcdHYueiA9IHogPyBtYXgueiA6IG1pbi56O1xuXG5cdFx0XHRcdFx0di5hcHBseU1hdHJpeDQoIG1hdHJpeCApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Y29uc3Qgc2F0Qm91bmRzID0gdGhpcy5zYXRCb3VuZHM7XG5cdFx0Y29uc3Qgc2F0QXhlcyA9IHRoaXMuc2F0QXhlcztcblx0XHRjb25zdCBtaW5WZWMgPSBwb2ludHNbIDAgXTtcblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCAzOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBheGlzID0gc2F0QXhlc1sgaSBdO1xuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHNbIGkgXTtcblx0XHRcdGNvbnN0IGluZGV4ID0gMSA8PCBpO1xuXHRcdFx0Y29uc3QgcGkgPSBwb2ludHNbIGluZGV4IF07XG5cblx0XHRcdGF4aXMuc3ViVmVjdG9ycyggbWluVmVjLCBwaSApO1xuXHRcdFx0c2Iuc2V0RnJvbVBvaW50cyggYXhpcywgcG9pbnRzICk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBhbGlnbmVkU2F0Qm91bmRzID0gdGhpcy5hbGlnbmVkU2F0Qm91bmRzO1xuXHRcdGFsaWduZWRTYXRCb3VuZHNbIDAgXS5zZXRGcm9tUG9pbnRzRmllbGQoIHBvaW50cywgJ3gnICk7XG5cdFx0YWxpZ25lZFNhdEJvdW5kc1sgMSBdLnNldEZyb21Qb2ludHNGaWVsZCggcG9pbnRzLCAneScgKTtcblx0XHRhbGlnbmVkU2F0Qm91bmRzWyAyIF0uc2V0RnJvbVBvaW50c0ZpZWxkKCBwb2ludHMsICd6JyApO1xuXG5cdFx0dGhpcy5pbnZNYXRyaXguY29weSggdGhpcy5tYXRyaXggKS5pbnZlcnQoKTtcblx0XHR0aGlzLm5lZWRzVXBkYXRlID0gZmFsc2U7XG5cblx0fTtcblxufSApKCk7XG5cbi8qKlxuICogUmV0dXJucyB0cnVlIGlmIGludGVyc2VjdGluZyB3aXRoIHRoZSBwcm92aWRlZCBib3guXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7Qm94M30gYm94XG4gKiBAcmV0dXJucyB7Ym9vbGVhbn1cbiAqL1xuT3JpZW50ZWRCb3gucHJvdG90eXBlLmludGVyc2VjdHNCb3ggPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCBhYWJiQm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gaW50ZXJzZWN0c0JveCggYm94ICkge1xuXG5cdFx0Ly8gVE9ETzogc2hvdWxkIHRoaXMgYmUgZG9pbmcgU0FUIGFnYWluc3QgdGhlIEFBQkI/XG5cdFx0aWYgKCB0aGlzLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0aGlzLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgbWluID0gYm94Lm1pbjtcblx0XHRjb25zdCBtYXggPSBib3gubWF4O1xuXHRcdGNvbnN0IHNhdEJvdW5kcyA9IHRoaXMuc2F0Qm91bmRzO1xuXHRcdGNvbnN0IHNhdEF4ZXMgPSB0aGlzLnNhdEF4ZXM7XG5cdFx0Y29uc3QgYWxpZ25lZFNhdEJvdW5kcyA9IHRoaXMuYWxpZ25lZFNhdEJvdW5kcztcblxuXHRcdGFhYmJCb3VuZHMubWluID0gbWluLng7XG5cdFx0YWFiYkJvdW5kcy5tYXggPSBtYXgueDtcblx0XHRpZiAoIGFsaWduZWRTYXRCb3VuZHNbIDAgXS5pc1NlcGFyYXRlZCggYWFiYkJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0YWFiYkJvdW5kcy5taW4gPSBtaW4ueTtcblx0XHRhYWJiQm91bmRzLm1heCA9IG1heC55O1xuXHRcdGlmICggYWxpZ25lZFNhdEJvdW5kc1sgMSBdLmlzU2VwYXJhdGVkKCBhYWJiQm91bmRzICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHRhYWJiQm91bmRzLm1pbiA9IG1pbi56O1xuXHRcdGFhYmJCb3VuZHMubWF4ID0gbWF4Lno7XG5cdFx0aWYgKCBhbGlnbmVkU2F0Qm91bmRzWyAyIF0uaXNTZXBhcmF0ZWQoIGFhYmJCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IGF4aXMgPSBzYXRBeGVzWyBpIF07XG5cdFx0XHRjb25zdCBzYiA9IHNhdEJvdW5kc1sgaSBdO1xuXHRcdFx0YWFiYkJvdW5kcy5zZXRGcm9tQm94KCBheGlzLCBib3ggKTtcblx0XHRcdGlmICggc2IuaXNTZXBhcmF0ZWQoIGFhYmJCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdHJldHVybiB0cnVlO1xuXG5cdH07XG5cbn0gKSgpO1xuXG4vKipcbiAqIFJldHVybnMgdHJ1ZSBpZiBpbnRlcnNlY3Rpbmcgd2l0aCB0aGUgcHJvdmlkZWQgdHJpYW5nbGUuXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7VHJpYW5nbGV9IHRyaWFuZ2xlXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn1cbiAqL1xuT3JpZW50ZWRCb3gucHJvdG90eXBlLmludGVyc2VjdHNUcmlhbmdsZSA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHNhVHJpID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCk7XG5cdGNvbnN0IHBvaW50c0FyciA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQXJyYXkoIDMgKTtcblx0Y29uc3QgY2FjaGVkU2F0Qm91bmRzID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRjb25zdCBjYWNoZWRTYXRCb3VuZHMyID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpO1xuXHRjb25zdCBjYWNoZWRBeGlzID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdHJldHVybiBmdW5jdGlvbiBpbnRlcnNlY3RzVHJpYW5nbGUoIHRyaWFuZ2xlICkge1xuXG5cdFx0aWYgKCB0aGlzLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0aGlzLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCAhIHRyaWFuZ2xlLmlzRXh0ZW5kZWRUcmlhbmdsZSApIHtcblxuXHRcdFx0c2FUcmkuY29weSggdHJpYW5nbGUgKTtcblx0XHRcdHNhVHJpLnVwZGF0ZSgpO1xuXHRcdFx0dHJpYW5nbGUgPSBzYVRyaTtcblxuXHRcdH0gZWxzZSBpZiAoIHRyaWFuZ2xlLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0cmlhbmdsZS51cGRhdGUoKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHNhdEJvdW5kcyA9IHRoaXMuc2F0Qm91bmRzO1xuXHRcdGNvbnN0IHNhdEF4ZXMgPSB0aGlzLnNhdEF4ZXM7XG5cblx0XHRwb2ludHNBcnJbIDAgXSA9IHRyaWFuZ2xlLmE7XG5cdFx0cG9pbnRzQXJyWyAxIF0gPSB0cmlhbmdsZS5iO1xuXHRcdHBvaW50c0FyclsgMiBdID0gdHJpYW5nbGUuYztcblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHNiID0gc2F0Qm91bmRzWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHNhdEF4ZXNbIGkgXTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBzYSwgcG9pbnRzQXJyICk7XG5cdFx0XHRpZiAoIHNiLmlzU2VwYXJhdGVkKCBjYWNoZWRTYXRCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHRyaVNhdEJvdW5kcyA9IHRyaWFuZ2xlLnNhdEJvdW5kcztcblx0XHRjb25zdCB0cmlTYXRBeGVzID0gdHJpYW5nbGUuc2F0QXhlcztcblx0XHRjb25zdCBwb2ludHMgPSB0aGlzLnBvaW50cztcblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCAzOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBzYiA9IHRyaVNhdEJvdW5kc1sgaSBdO1xuXHRcdFx0Y29uc3Qgc2EgPSB0cmlTYXRBeGVzWyBpIF07XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggc2EsIHBvaW50cyApO1xuXHRcdFx0aWYgKCBzYi5pc1NlcGFyYXRlZCggY2FjaGVkU2F0Qm91bmRzICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0XHQvLyBjaGVjayBjcm9zc2VkIGF4ZXNcblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCAzOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBzYTEgPSBzYXRBeGVzWyBpIF07XG5cdFx0XHRmb3IgKCBsZXQgaTIgPSAwOyBpMiA8IDQ7IGkyICsrICkge1xuXG5cdFx0XHRcdGNvbnN0IHNhMiA9IHRyaVNhdEF4ZXNbIGkyIF07XG5cdFx0XHRcdGNhY2hlZEF4aXMuY3Jvc3NWZWN0b3JzKCBzYTEsIHNhMiApO1xuXHRcdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggY2FjaGVkQXhpcywgcG9pbnRzQXJyICk7XG5cdFx0XHRcdGNhY2hlZFNhdEJvdW5kczIuc2V0RnJvbVBvaW50cyggY2FjaGVkQXhpcywgcG9pbnRzICk7XG5cdFx0XHRcdGlmICggY2FjaGVkU2F0Qm91bmRzLmlzU2VwYXJhdGVkKCBjYWNoZWRTYXRCb3VuZHMyICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiB0cnVlO1xuXG5cdH07XG5cbn0gKSgpO1xuXG4vKipcbiAqIFJldHVybnMgdGhlIGRpc3RhbmNlIHRvIHRoZSBwcm92aWRlZCBwb2ludC4gU2V0cyBgdGFyZ2V0YCB0byB0aGUgY2xvc2VzdCBwb2ludCBvbiB0aGUgc3VyZmFjZVxuICogb2YgdGhlIGJveCBpZiBwcm92aWRlZC5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtWZWN0b3IzfSBwb2ludFxuICogQHBhcmFtIHtWZWN0b3IzfSB0YXJnZXRcbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cbk9yaWVudGVkQm94LnByb3RvdHlwZS5jbG9zZXN0UG9pbnRUb1BvaW50ID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0cmV0dXJuIGZ1bmN0aW9uIGNsb3Nlc3RQb2ludFRvUG9pbnQoIHBvaW50LCB0YXJnZXQxICkge1xuXG5cdFx0aWYgKCB0aGlzLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0aGlzLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0dGFyZ2V0MVxuXHRcdFx0LmNvcHkoIHBvaW50IClcblx0XHRcdC5hcHBseU1hdHJpeDQoIHRoaXMuaW52TWF0cml4IClcblx0XHRcdC5jbGFtcCggdGhpcy5taW4sIHRoaXMubWF4IClcblx0XHRcdC5hcHBseU1hdHJpeDQoIHRoaXMubWF0cml4ICk7XG5cblx0XHRyZXR1cm4gdGFyZ2V0MTtcblxuXHR9O1xuXG59ICkoKTtcblxuLyoqXG4gKiBSZXR1cm5zIHRoZSBkaXN0YW5jZSB0byB0aGUgcHJvdmlkZWQgcG9pbnQuXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7VmVjdG9yM30gcG9pbnRcbiAqIEByZXR1cm5zIHtudW1iZXJ9XG4gKi9cbk9yaWVudGVkQm94LnByb3RvdHlwZS5kaXN0YW5jZVRvUG9pbnQgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCB0YXJnZXQgPSBuZXcgVmVjdG9yMygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gZGlzdGFuY2VUb1BvaW50KCBwb2ludCApIHtcblxuXHRcdHRoaXMuY2xvc2VzdFBvaW50VG9Qb2ludCggcG9pbnQsIHRhcmdldCApO1xuXHRcdHJldHVybiBwb2ludC5kaXN0YW5jZVRvKCB0YXJnZXQgKTtcblxuXHR9O1xuXG59ICkoKTtcblxuLyoqXG4gKiBSZXR1cm5zIHRoZSBkaXN0YW5jZSB0byB0aGUgcHJvdmlkZWQgYm94LiBgdGhyZXNob2xkYCBpcyBhbiBvcHRpb25hbCBkaXN0YW5jZSB0byByZXR1cm4gZWFybHlcbiAqIGlmIHRoZSBkaXN0YW5jZSBpcyBmb3VuZCB0byBiZSB3aXRoaW4gaXQuIGB0YXJnZXQxYCBhbmQgYHRhcmdldDJgIGFyZSBzZXQgdG8gdGhlIHBvaW50cyBvbiB0aGVcbiAqIHN1cmZhY2Ugb2YgdGhpcyBib3ggYW5kIHRoZSBgYm94YCBhcmd1bWVudCByZXNwZWN0aXZlbHkuXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7Qm94M30gYm94XG4gKiBAcGFyYW0ge251bWJlcn0gW3RocmVzaG9sZD0wXVxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0MV1cbiAqIEBwYXJhbSB7VmVjdG9yM30gW3RhcmdldDJdXG4gKiBAcmV0dXJucyB7bnVtYmVyfVxuICovXG5PcmllbnRlZEJveC5wcm90b3R5cGUuZGlzdGFuY2VUb0JveCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHh5ekZpZWxkcyA9IFsgJ3gnLCAneScsICd6JyBdO1xuXHRjb25zdCBzZWdtZW50czEgPSAvKiBAX19QVVJFX18gKi8gbmV3IEFycmF5KCAxMiApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBMaW5lMygpICk7XG5cdGNvbnN0IHNlZ21lbnRzMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQXJyYXkoIDEyICkuZmlsbCgpLm1hcCggKCkgPT4gbmV3IExpbmUzKCkgKTtcblxuXHRjb25zdCBwb2ludDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgcG9pbnQyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cblx0Ly8gZWFybHkgb3V0IGlmIHdlIGZpbmQgYSB2YWx1ZSBiZWxvdyB0aHJlc2hvbGRcblx0cmV0dXJuIGZ1bmN0aW9uIGRpc3RhbmNlVG9Cb3goIGJveCwgdGhyZXNob2xkID0gMCwgdGFyZ2V0MSA9IG51bGwsIHRhcmdldDIgPSBudWxsICkge1xuXG5cdFx0aWYgKCB0aGlzLm5lZWRzVXBkYXRlICkge1xuXG5cdFx0XHR0aGlzLnVwZGF0ZSgpO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCB0aGlzLmludGVyc2VjdHNCb3goIGJveCApICkge1xuXG5cdFx0XHRpZiAoIHRhcmdldDEgfHwgdGFyZ2V0MiApIHtcblxuXHRcdFx0XHRib3guZ2V0Q2VudGVyKCBwb2ludDIgKTtcblx0XHRcdFx0dGhpcy5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludDIsIHBvaW50MSApO1xuXHRcdFx0XHRib3guY2xvc2VzdFBvaW50VG9Qb2ludCggcG9pbnQxLCBwb2ludDIgKTtcblxuXHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHBvaW50MiApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiAwO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3QgdGhyZXNob2xkMiA9IHRocmVzaG9sZCAqIHRocmVzaG9sZDtcblx0XHRjb25zdCBtaW4gPSBib3gubWluO1xuXHRcdGNvbnN0IG1heCA9IGJveC5tYXg7XG5cdFx0Y29uc3QgcG9pbnRzID0gdGhpcy5wb2ludHM7XG5cblxuXHRcdC8vIGl0ZXJhdGUgb3ZlciBldmVyeSBlZGdlIGFuZCBjb21wYXJlIGRpc3RhbmNlc1xuXHRcdGxldCBjbG9zZXN0RGlzdGFuY2VTcSA9IEluZmluaXR5O1xuXG5cdFx0Ly8gY2hlY2sgb3ZlciBhbGwgdGhlc2UgcG9pbnRzXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgODsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgcCA9IHBvaW50c1sgaSBdO1xuXHRcdFx0cG9pbnQyLmNvcHkoIHAgKS5jbGFtcCggbWluLCBtYXggKTtcblxuXHRcdFx0Y29uc3QgZGlzdCA9IHAuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50MiApO1xuXHRcdFx0aWYgKCBkaXN0IDwgY2xvc2VzdERpc3RhbmNlU3EgKSB7XG5cblx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0O1xuXHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHAgKTtcblx0XHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDIgKTtcblxuXHRcdFx0XHRpZiAoIGRpc3QgPCB0aHJlc2hvbGQyICkgcmV0dXJuIE1hdGguc3FydCggZGlzdCApO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHQvLyBnZW5lcmF0ZSBhbmQgY2hlY2sgYWxsIGxpbmUgc2VnbWVudCBkaXN0YW5jZXNcblx0XHRsZXQgY291bnQgPSAwO1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGZvciAoIGxldCBpMSA9IDA7IGkxIDw9IDE7IGkxICsrICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCBpMiA9IDA7IGkyIDw9IDE7IGkyICsrICkge1xuXG5cdFx0XHRcdFx0Y29uc3QgbmV4dEluZGV4ID0gKCBpICsgMSApICUgMztcblx0XHRcdFx0XHRjb25zdCBuZXh0SW5kZXgyID0gKCBpICsgMiApICUgMztcblxuXHRcdFx0XHRcdC8vIGdldCBvYmIgbGluZSBzZWdtZW50c1xuXHRcdFx0XHRcdGNvbnN0IGluZGV4ID0gaTEgPDwgbmV4dEluZGV4IHwgaTIgPDwgbmV4dEluZGV4Mjtcblx0XHRcdFx0XHRjb25zdCBpbmRleDIgPSAxIDw8IGkgfCBpMSA8PCBuZXh0SW5kZXggfCBpMiA8PCBuZXh0SW5kZXgyO1xuXHRcdFx0XHRcdGNvbnN0IHAxID0gcG9pbnRzWyBpbmRleCBdO1xuXHRcdFx0XHRcdGNvbnN0IHAyID0gcG9pbnRzWyBpbmRleDIgXTtcblx0XHRcdFx0XHRjb25zdCBsaW5lMSA9IHNlZ21lbnRzMVsgY291bnQgXTtcblx0XHRcdFx0XHRsaW5lMS5zZXQoIHAxLCBwMiApO1xuXG5cblx0XHRcdFx0XHQvLyBnZXQgYWFiYiBsaW5lIHNlZ21lbnRzXG5cdFx0XHRcdFx0Y29uc3QgZjEgPSB4eXpGaWVsZHNbIGkgXTtcblx0XHRcdFx0XHRjb25zdCBmMiA9IHh5ekZpZWxkc1sgbmV4dEluZGV4IF07XG5cdFx0XHRcdFx0Y29uc3QgZjMgPSB4eXpGaWVsZHNbIG5leHRJbmRleDIgXTtcblx0XHRcdFx0XHRjb25zdCBsaW5lMiA9IHNlZ21lbnRzMlsgY291bnQgXTtcblx0XHRcdFx0XHRjb25zdCBzdGFydCA9IGxpbmUyLnN0YXJ0O1xuXHRcdFx0XHRcdGNvbnN0IGVuZCA9IGxpbmUyLmVuZDtcblxuXHRcdFx0XHRcdHN0YXJ0WyBmMSBdID0gbWluWyBmMSBdO1xuXHRcdFx0XHRcdHN0YXJ0WyBmMiBdID0gaTEgPyBtaW5bIGYyIF0gOiBtYXhbIGYyIF07XG5cdFx0XHRcdFx0c3RhcnRbIGYzIF0gPSBpMiA/IG1pblsgZjMgXSA6IG1heFsgZjMgXTtcblxuXHRcdFx0XHRcdGVuZFsgZjEgXSA9IG1heFsgZjEgXTtcblx0XHRcdFx0XHRlbmRbIGYyIF0gPSBpMSA/IG1pblsgZjIgXSA6IG1heFsgZjIgXTtcblx0XHRcdFx0XHRlbmRbIGYzIF0gPSBpMiA/IG1pblsgZjMgXSA6IG1heFsgZjMgXTtcblxuXHRcdFx0XHRcdGNvdW50ICsrO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gY2hlY2sgYWxsIHRoZSBvdGhlciBib3hlcyBwb2ludFxuXHRcdGZvciAoIGxldCB4ID0gMDsgeCA8PSAxOyB4ICsrICkge1xuXG5cdFx0XHRmb3IgKCBsZXQgeSA9IDA7IHkgPD0gMTsgeSArKyApIHtcblxuXHRcdFx0XHRmb3IgKCBsZXQgeiA9IDA7IHogPD0gMTsgeiArKyApIHtcblxuXHRcdFx0XHRcdHBvaW50Mi54ID0geCA/IG1heC54IDogbWluLng7XG5cdFx0XHRcdFx0cG9pbnQyLnkgPSB5ID8gbWF4LnkgOiBtaW4ueTtcblx0XHRcdFx0XHRwb2ludDIueiA9IHogPyBtYXgueiA6IG1pbi56O1xuXG5cdFx0XHRcdFx0dGhpcy5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludDIsIHBvaW50MSApO1xuXHRcdFx0XHRcdGNvbnN0IGRpc3QgPSBwb2ludDIuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50MSApO1xuXHRcdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3Q7XG5cdFx0XHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0XHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDIgKTtcblxuXHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgdGhyZXNob2xkMiApIHJldHVybiBNYXRoLnNxcnQoIGRpc3QgKTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDEyOyBpICsrICkge1xuXG5cdFx0XHRjb25zdCBsMSA9IHNlZ21lbnRzMVsgaSBdO1xuXHRcdFx0Zm9yICggbGV0IGkyID0gMDsgaTIgPCAxMjsgaTIgKysgKSB7XG5cblx0XHRcdFx0Y29uc3QgbDIgPSBzZWdtZW50czJbIGkyIF07XG5cdFx0XHRcdGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50KCBsMSwgbDIsIHBvaW50MSwgcG9pbnQyICk7XG5cdFx0XHRcdGNvbnN0IGRpc3QgPSBwb2ludDEuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50MiApO1xuXHRcdFx0XHRpZiAoIGRpc3QgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdDtcblx0XHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggcG9pbnQyICk7XG5cblx0XHRcdFx0XHRpZiAoIGRpc3QgPCB0aHJlc2hvbGQyICkgcmV0dXJuIE1hdGguc3FydCggZGlzdCApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIE1hdGguc3FydCggY2xvc2VzdERpc3RhbmNlU3EgKTtcblxuXHR9O1xuXG59ICkoKTtcbiIsICJpbXBvcnQgeyBWZWN0b3IzIH0gZnJvbSAndGhyZWUnO1xuXG5leHBvcnQgY2xhc3MgU2VwYXJhdGluZ0F4aXNCb3VuZHMge1xuXG5cdGNvbnN0cnVjdG9yKCkge1xuXG5cdFx0dGhpcy5taW4gPSBJbmZpbml0eTtcblx0XHR0aGlzLm1heCA9IC0gSW5maW5pdHk7XG5cblx0fVxuXG5cdHNldEZyb21Qb2ludHNGaWVsZCggcG9pbnRzLCBmaWVsZCApIHtcblxuXHRcdGxldCBtaW4gPSBJbmZpbml0eTtcblx0XHRsZXQgbWF4ID0gLSBJbmZpbml0eTtcblx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSBwb2ludHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgcCA9IHBvaW50c1sgaSBdO1xuXHRcdFx0Y29uc3QgdmFsID0gcFsgZmllbGQgXTtcblx0XHRcdG1pbiA9IHZhbCA8IG1pbiA/IHZhbCA6IG1pbjtcblx0XHRcdG1heCA9IHZhbCA+IG1heCA/IHZhbCA6IG1heDtcblxuXHRcdH1cblxuXHRcdHRoaXMubWluID0gbWluO1xuXHRcdHRoaXMubWF4ID0gbWF4O1xuXG5cdH1cblxuXHRzZXRGcm9tUG9pbnRzKCBheGlzLCBwb2ludHMgKSB7XG5cblx0XHRsZXQgbWluID0gSW5maW5pdHk7XG5cdFx0bGV0IG1heCA9IC0gSW5maW5pdHk7XG5cdFx0Zm9yICggbGV0IGkgPSAwLCBsID0gcG9pbnRzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHAgPSBwb2ludHNbIGkgXTtcblx0XHRcdGNvbnN0IHZhbCA9IGF4aXMuZG90KCBwICk7XG5cdFx0XHRtaW4gPSB2YWwgPCBtaW4gPyB2YWwgOiBtaW47XG5cdFx0XHRtYXggPSB2YWwgPiBtYXggPyB2YWwgOiBtYXg7XG5cblx0XHR9XG5cblx0XHR0aGlzLm1pbiA9IG1pbjtcblx0XHR0aGlzLm1heCA9IG1heDtcblxuXHR9XG5cblx0aXNTZXBhcmF0ZWQoIG90aGVyICkge1xuXG5cdFx0cmV0dXJuIHRoaXMubWluID4gb3RoZXIubWF4IHx8IG90aGVyLm1pbiA+IHRoaXMubWF4O1xuXG5cdH1cblxufVxuXG5TZXBhcmF0aW5nQXhpc0JvdW5kcy5wcm90b3R5cGUuc2V0RnJvbUJveCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdGNvbnN0IHAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIHNldEZyb21Cb3goIGF4aXMsIGJveCApIHtcblxuXHRcdGNvbnN0IGJveE1pbiA9IGJveC5taW47XG5cdFx0Y29uc3QgYm94TWF4ID0gYm94Lm1heDtcblx0XHRsZXQgbWluID0gSW5maW5pdHk7XG5cdFx0bGV0IG1heCA9IC0gSW5maW5pdHk7XG5cdFx0Zm9yICggbGV0IHggPSAwOyB4IDw9IDE7IHggKysgKSB7XG5cblx0XHRcdGZvciAoIGxldCB5ID0gMDsgeSA8PSAxOyB5ICsrICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCB6ID0gMDsgeiA8PSAxOyB6ICsrICkge1xuXG5cdFx0XHRcdFx0cC54ID0gYm94TWluLnggKiB4ICsgYm94TWF4LnggKiAoIDEgLSB4ICk7XG5cdFx0XHRcdFx0cC55ID0gYm94TWluLnkgKiB5ICsgYm94TWF4LnkgKiAoIDEgLSB5ICk7XG5cdFx0XHRcdFx0cC56ID0gYm94TWluLnogKiB6ICsgYm94TWF4LnogKiAoIDEgLSB6ICk7XG5cblx0XHRcdFx0XHRjb25zdCB2YWwgPSBheGlzLmRvdCggcCApO1xuXHRcdFx0XHRcdG1pbiA9IE1hdGgubWluKCB2YWwsIG1pbiApO1xuXHRcdFx0XHRcdG1heCA9IE1hdGgubWF4KCB2YWwsIG1heCApO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0dGhpcy5taW4gPSBtaW47XG5cdFx0dGhpcy5tYXggPSBtYXg7XG5cblx0fTtcblxufSApKCk7XG5cbmV4cG9ydCBjb25zdCBhcmVJbnRlcnNlY3RpbmcgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCBjYWNoZVNhdEJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2VwYXJhdGluZ0F4aXNCb3VuZHMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIGFyZUludGVyc2VjdGluZyggc2hhcGUxLCBzaGFwZTIgKSB7XG5cblx0XHRjb25zdCBwb2ludHMxID0gc2hhcGUxLnBvaW50cztcblx0XHRjb25zdCBzYXRBeGVzMSA9IHNoYXBlMS5zYXRBeGVzO1xuXHRcdGNvbnN0IHNhdEJvdW5kczEgPSBzaGFwZTEuc2F0Qm91bmRzO1xuXG5cdFx0Y29uc3QgcG9pbnRzMiA9IHNoYXBlMi5wb2ludHM7XG5cdFx0Y29uc3Qgc2F0QXhlczIgPSBzaGFwZTIuc2F0QXhlcztcblx0XHRjb25zdCBzYXRCb3VuZHMyID0gc2hhcGUyLnNhdEJvdW5kcztcblxuXHRcdC8vIGNoZWNrIGF4ZXMgb2YgdGhlIGZpcnN0IHNoYXBlXG5cdFx0Zm9yICggbGV0IGkgPSAwOyBpIDwgMzsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHMxWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHNhdEF4ZXMxWyBpIF07XG5cdFx0XHRjYWNoZVNhdEJvdW5kcy5zZXRGcm9tUG9pbnRzKCBzYSwgcG9pbnRzMiApO1xuXHRcdFx0aWYgKCBzYi5pc1NlcGFyYXRlZCggY2FjaGVTYXRCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdC8vIGNoZWNrIGF4ZXMgb2YgdGhlIHNlY29uZCBzaGFwZVxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHNiID0gc2F0Qm91bmRzMlsgaSBdO1xuXHRcdFx0Y29uc3Qgc2EgPSBzYXRBeGVzMlsgaSBdO1xuXHRcdFx0Y2FjaGVTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggc2EsIHBvaW50czEgKTtcblx0XHRcdGlmICggc2IuaXNTZXBhcmF0ZWQoIGNhY2hlU2F0Qm91bmRzICkgKSByZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0fTtcblxufSApKCk7XG4iLCAiLyoqIEBpbXBvcnQgeyBTcGhlcmUgfSBmcm9tICd0aHJlZScgKi9cbmltcG9ydCB7IFRyaWFuZ2xlLCBWZWN0b3IzLCBWZWN0b3IyLCBMaW5lMywgUGxhbmUgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBTZXBhcmF0aW5nQXhpc0JvdW5kcyB9IGZyb20gJy4vU2VwYXJhdGluZ0F4aXNCb3VuZHMuanMnO1xuaW1wb3J0IHsgY2xvc2VzdFBvaW50c1NlZ21lbnRUb1NlZ21lbnQsIHNwaGVyZUludGVyc2VjdFRyaWFuZ2xlIH0gZnJvbSAnLi9NYXRoVXRpbGl0aWVzLmpzJztcblxuY29uc3QgY29tcG9uZW50S2V5cyA9IFsgJ3gnLCAneScsICd6JyBdO1xuY29uc3QgWkVST19FUFNJTE9OID0gMWUtMTU7XG5jb25zdCBaRVJPX0VQU0lMT05fU1FSID0gWkVST19FUFNJTE9OICogWkVST19FUFNJTE9OO1xuZnVuY3Rpb24gaXNOZWFyWmVybyggdmFsdWUgKSB7XG5cblx0cmV0dXJuIE1hdGguYWJzKCB2YWx1ZSApIDwgWkVST19FUFNJTE9OO1xuXG59XG5cbi8qKlxuICogQW4gZXh0ZW5kZWQgdmVyc2lvbiBvZiB0aHJlZS5qcycgVHJpYW5nbGUgY2xhc3MuIEEgdmFyaWV0eSBvZiBkZXJpdmF0aXZlIHZhbHVlcyBhcmUgY2FjaGVkIG9uXG4gKiB0aGUgb2JqZWN0IHRvIGFjY2VsZXJhdGUgdGhlIGludGVyc2VjdGlvbiBmdW5jdGlvbnMuIGAubmVlZHNVcGRhdGVgIG11c3QgYmUgc2V0IHRvIHRydWUgd2hlblxuICogbW9kaWZ5aW5nIHRoZSB0cmlhbmdsZSBwYXJhbWV0ZXJzLlxuICogQGV4dGVuZHMgVHJpYW5nbGVcbiAqL1xuZXhwb3J0IGNsYXNzIEV4dGVuZGVkVHJpYW5nbGUgZXh0ZW5kcyBUcmlhbmdsZSB7XG5cblx0Y29uc3RydWN0b3IoIC4uLmFyZ3MgKSB7XG5cblx0XHRzdXBlciggLi4uYXJncyApO1xuXG5cdFx0dGhpcy5pc0V4dGVuZGVkVHJpYW5nbGUgPSB0cnVlO1xuXHRcdHRoaXMuc2F0QXhlcyA9IG5ldyBBcnJheSggNCApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBWZWN0b3IzKCkgKTtcblx0XHR0aGlzLnNhdEJvdW5kcyA9IG5ldyBBcnJheSggNCApLmZpbGwoKS5tYXAoICgpID0+IG5ldyBTZXBhcmF0aW5nQXhpc0JvdW5kcygpICk7XG5cdFx0dGhpcy5wb2ludHMgPSBbIHRoaXMuYSwgdGhpcy5iLCB0aGlzLmMgXTtcblx0XHR0aGlzLnBsYW5lID0gbmV3IFBsYW5lKCk7XG5cdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCA9IGZhbHNlO1xuXHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1BvaW50ID0gZmFsc2U7XG5cdFx0dGhpcy5kZWdlbmVyYXRlU2VnbWVudCA9IG5ldyBMaW5lMygpO1xuXG5cdFx0LyoqXG5cdFx0ICogSW5kaWNhdGVzIHRoYXQgdGhlIHRyaWFuZ2xlIGZpZWxkcyBoYXZlIGNoYW5nZWQgc28gY2FjaGVkIHZhcmlhYmxlcyB0byBhY2NlbGVyYXRlIG90aGVyXG5cdFx0ICogZnVuY3Rpb24gZXhlY3V0aW9uIGNhbiBiZSB1cGRhdGVkLiBNdXN0IGJlIHNldCB0byB0cnVlIGFmdGVyIG1vZGlmeWluZyB0aGUgdHJpYW5nbGVcblx0XHQgKiBgYWAsIGBiYCwgYGNgIGZpZWxkcy5cblx0XHQgKiBAdHlwZSB7Ym9vbGVhbn1cblx0XHQgKi9cblx0XHR0aGlzLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHR9XG5cblx0LyoqXG5cdCAqIFJldHVybnMgd2hldGhlciB0aGUgdHJpYW5nbGUgaW50ZXJzZWN0cyB0aGUgZ2l2ZW4gc3BoZXJlLlxuXHQgKiBAcGFyYW0ge1NwaGVyZX0gc3BoZXJlXG5cdCAqIEByZXR1cm5zIHtib29sZWFufVxuXHQgKi9cblx0aW50ZXJzZWN0c1NwaGVyZSggc3BoZXJlICkge1xuXG5cdFx0cmV0dXJuIHNwaGVyZUludGVyc2VjdFRyaWFuZ2xlKCBzcGhlcmUsIHRoaXMgKTtcblxuXHR9XG5cblx0dXBkYXRlKCkge1xuXG5cdFx0Y29uc3QgYSA9IHRoaXMuYTtcblx0XHRjb25zdCBiID0gdGhpcy5iO1xuXHRcdGNvbnN0IGMgPSB0aGlzLmM7XG5cdFx0Y29uc3QgcG9pbnRzID0gdGhpcy5wb2ludHM7XG5cblx0XHRjb25zdCBzYXRBeGVzID0gdGhpcy5zYXRBeGVzO1xuXHRcdGNvbnN0IHNhdEJvdW5kcyA9IHRoaXMuc2F0Qm91bmRzO1xuXG5cdFx0Y29uc3QgYXhpczAgPSBzYXRBeGVzWyAwIF07XG5cdFx0Y29uc3Qgc2FiMCA9IHNhdEJvdW5kc1sgMCBdO1xuXHRcdHRoaXMuZ2V0Tm9ybWFsKCBheGlzMCApO1xuXHRcdHNhYjAuc2V0RnJvbVBvaW50cyggYXhpczAsIHBvaW50cyApO1xuXG5cdFx0Y29uc3QgYXhpczEgPSBzYXRBeGVzWyAxIF07XG5cdFx0Y29uc3Qgc2FiMSA9IHNhdEJvdW5kc1sgMSBdO1xuXHRcdGF4aXMxLnN1YlZlY3RvcnMoIGEsIGIgKTtcblx0XHRzYWIxLnNldEZyb21Qb2ludHMoIGF4aXMxLCBwb2ludHMgKTtcblxuXHRcdGNvbnN0IGF4aXMyID0gc2F0QXhlc1sgMiBdO1xuXHRcdGNvbnN0IHNhYjIgPSBzYXRCb3VuZHNbIDIgXTtcblx0XHRheGlzMi5zdWJWZWN0b3JzKCBiLCBjICk7XG5cdFx0c2FiMi5zZXRGcm9tUG9pbnRzKCBheGlzMiwgcG9pbnRzICk7XG5cblx0XHRjb25zdCBheGlzMyA9IHNhdEF4ZXNbIDMgXTtcblx0XHRjb25zdCBzYWIzID0gc2F0Qm91bmRzWyAzIF07XG5cdFx0YXhpczMuc3ViVmVjdG9ycyggYywgYSApO1xuXHRcdHNhYjMuc2V0RnJvbVBvaW50cyggYXhpczMsIHBvaW50cyApO1xuXG5cdFx0Y29uc3QgbGVuZ3RoQUIgPSBheGlzMS5sZW5ndGgoKTtcblx0XHRjb25zdCBsZW5ndGhCQyA9IGF4aXMyLmxlbmd0aCgpO1xuXHRcdGNvbnN0IGxlbmd0aENBID0gYXhpczMubGVuZ3RoKCk7XG5cblx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9Qb2ludCA9IGZhbHNlO1xuXHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgPSBmYWxzZTtcblxuXHRcdGlmICggbGVuZ3RoQUIgPCBaRVJPX0VQU0lMT04gKSB7XG5cblx0XHRcdGlmICggbGVuZ3RoQkMgPCBaRVJPX0VQU0lMT04gfHwgbGVuZ3RoQ0EgPCBaRVJPX0VQU0lMT04gKSB7XG5cblx0XHRcdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgPSB0cnVlO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHRoaXMuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgPSB0cnVlO1xuXHRcdFx0XHR0aGlzLmRlZ2VuZXJhdGVTZWdtZW50LnN0YXJ0LmNvcHkoIGEgKTtcblx0XHRcdFx0dGhpcy5kZWdlbmVyYXRlU2VnbWVudC5lbmQuY29weSggYyApO1xuXG5cdFx0XHR9XG5cblx0XHR9IGVsc2UgaWYgKCBsZW5ndGhCQyA8IFpFUk9fRVBTSUxPTiApIHtcblxuXHRcdFx0aWYgKCBsZW5ndGhDQSA8IFpFUk9fRVBTSUxPTiApIHtcblxuXHRcdFx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9Qb2ludCA9IHRydWU7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0dGhpcy5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCA9IHRydWU7XG5cdFx0XHRcdHRoaXMuZGVnZW5lcmF0ZVNlZ21lbnQuc3RhcnQuY29weSggYiApO1xuXHRcdFx0XHR0aGlzLmRlZ2VuZXJhdGVTZWdtZW50LmVuZC5jb3B5KCBhICk7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSBpZiAoIGxlbmd0aENBIDwgWkVST19FUFNJTE9OICkge1xuXG5cdFx0XHR0aGlzLmlzRGVnZW5lcmF0ZUludG9TZWdtZW50ID0gdHJ1ZTtcblx0XHRcdHRoaXMuZGVnZW5lcmF0ZVNlZ21lbnQuc3RhcnQuY29weSggYyApO1xuXHRcdFx0dGhpcy5kZWdlbmVyYXRlU2VnbWVudC5lbmQuY29weSggYiApO1xuXG5cdFx0fVxuXG5cdFx0dGhpcy5wbGFuZS5zZXRGcm9tTm9ybWFsQW5kQ29wbGFuYXJQb2ludCggYXhpczAsIGEgKTtcblxuXHRcdHRoaXMubmVlZHNVcGRhdGUgPSBmYWxzZTtcblxuXHR9XG5cbn1cblxuLyoqXG4gKiBSZXR1cm5zIHRoZSBkaXN0YW5jZSB0byB0aGUgcHJvdmlkZWQgbGluZSBzZWdtZW50LiBgdGFyZ2V0MWAgYW5kIGB0YXJnZXQyYCBhcmUgc2V0IHRvIHRoZVxuICogY2xvc2VzdCBwb2ludHMgb24gdGhlIHRyaWFuZ2xlIGFuZCBzZWdtZW50IHJlc3BlY3RpdmVseS5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtMaW5lM30gc2VnbWVudFxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0MV1cbiAqIEBwYXJhbSB7VmVjdG9yM30gW3RhcmdldDJdXG4gKiBAcmV0dXJucyB7bnVtYmVyfVxuICovXG5FeHRlbmRlZFRyaWFuZ2xlLnByb3RvdHlwZS5jbG9zZXN0UG9pbnRUb1NlZ21lbnQgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCBwb2ludDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgcG9pbnQyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IGVkZ2UgPSAvKiBAX19QVVJFX18gKi8gbmV3IExpbmUzKCk7XG5cblx0cmV0dXJuIGZ1bmN0aW9uIGRpc3RhbmNlVG9TZWdtZW50KCBzZWdtZW50LCB0YXJnZXQxID0gbnVsbCwgdGFyZ2V0MiA9IG51bGwgKSB7XG5cblx0XHRpZiAoIHRoaXMubmVlZHNVcGRhdGUgKSB7XG5cblx0XHRcdHRoaXMudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHRjb25zdCB7IHN0YXJ0LCBlbmQgfSA9IHNlZ21lbnQ7XG5cdFx0Y29uc3QgcG9pbnRzID0gdGhpcy5wb2ludHM7XG5cdFx0bGV0IGRpc3RTcTtcblx0XHRsZXQgY2xvc2VzdERpc3RhbmNlU3EgPSBJbmZpbml0eTtcblxuXHRcdGNvbnN0IHN0YXJ0RGlzdCA9IHRoaXMucGxhbmUuZGlzdGFuY2VUb1BvaW50KCBzdGFydCApO1xuXHRcdGNvbnN0IGVuZERpc3QgPSB0aGlzLnBsYW5lLmRpc3RhbmNlVG9Qb2ludCggZW5kICk7XG5cdFx0aWYgKFxuXHRcdFx0c3RhcnREaXN0ICogZW5kRGlzdCA8IDAgJiZcblx0XHRcdHRoaXMucGxhbmUuaW50ZXJzZWN0TGluZSggc2VnbWVudCwgcG9pbnQxICkgIT09IG51bGwgJiZcblx0XHRcdHRoaXMuY29udGFpbnNQb2ludCggcG9pbnQxIClcblx0XHQpIHtcblxuXHRcdFx0aWYgKCB0YXJnZXQxICkgdGFyZ2V0MS5jb3B5KCBwb2ludDEgKTtcblx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggcG9pbnQxICk7XG5cdFx0XHRyZXR1cm4gMDtcblxuXHRcdH1cblxuXHRcdC8vIGNoZWNrIHRoZSB0cmlhbmdsZSBlZGdlc1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IG5leHRpID0gKCBpICsgMSApICUgMztcblx0XHRcdGVkZ2Uuc3RhcnQuY29weSggcG9pbnRzWyBpIF0gKTtcblx0XHRcdGVkZ2UuZW5kLmNvcHkoIHBvaW50c1sgbmV4dGkgXSApO1xuXG5cdFx0XHRjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCggZWRnZSwgc2VnbWVudCwgcG9pbnQxLCBwb2ludDIgKTtcblxuXHRcdFx0ZGlzdFNxID0gcG9pbnQxLmRpc3RhbmNlVG9TcXVhcmVkKCBwb2ludDIgKTtcblx0XHRcdGlmICggZGlzdFNxIDwgY2xvc2VzdERpc3RhbmNlU3EgKSB7XG5cblx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0U3E7XG5cdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggcG9pbnQxICk7XG5cdFx0XHRcdGlmICggdGFyZ2V0MiApIHRhcmdldDIuY29weSggcG9pbnQyICk7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdC8vIGNoZWNrIGVuZCBwb2ludHNcblx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHN0YXJ0LCBwb2ludDEgKTtcblx0XHRkaXN0U3EgPSBzdGFydC5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQxICk7XG5cdFx0aWYgKCBkaXN0U3EgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0U3E7XG5cdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBzdGFydCApO1xuXG5cdFx0fVxuXG5cdFx0dGhpcy5jbG9zZXN0UG9pbnRUb1BvaW50KCBlbmQsIHBvaW50MSApO1xuXHRcdGRpc3RTcSA9IGVuZC5kaXN0YW5jZVRvU3F1YXJlZCggcG9pbnQxICk7XG5cdFx0aWYgKCBkaXN0U3EgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0Y2xvc2VzdERpc3RhbmNlU3EgPSBkaXN0U3E7XG5cdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50MSApO1xuXHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBlbmQgKTtcblxuXHRcdH1cblxuXHRcdHJldHVybiBNYXRoLnNxcnQoIGNsb3Nlc3REaXN0YW5jZVNxICk7XG5cblx0fTtcblxufSApKCk7XG5cbi8qKlxuICogUmV0dXJucyB3aGV0aGVyIHRoZSB0cmlhbmdsZXMgaW50ZXJzZWN0LiBgdGFyZ2V0YCBpcyBzZXQgdG8gdGhlIGxpbmUgc2VnbWVudCByZXByZXNlbnRpbmdcbiAqIHRoZSBpbnRlcnNlY3Rpb24uXG4gKiBAZnVuY3Rpb25cbiAqIEBwYXJhbSB7VHJpYW5nbGV9IG90aGVyXG4gKiBAcGFyYW0ge0xpbmUzfSBbdGFyZ2V0XVxuICogQHBhcmFtIHtib29sZWFufSBbc3VwcHJlc3NMb2c9ZmFsc2VdXG4gKiBAcmV0dXJucyB7Ym9vbGVhbn1cbiAqL1xuRXh0ZW5kZWRUcmlhbmdsZS5wcm90b3R5cGUuaW50ZXJzZWN0c1RyaWFuZ2xlID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Y29uc3Qgc2FUcmkyID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCk7XG5cdGNvbnN0IGNhY2hlZFNhdEJvdW5kcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2VwYXJhdGluZ0F4aXNCb3VuZHMoKTtcblx0Y29uc3QgY2FjaGVkU2F0Qm91bmRzMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2VwYXJhdGluZ0F4aXNCb3VuZHMoKTtcblx0Y29uc3QgdG1wVmVjID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IGRpcjEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgZGlyMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCB0ZW1wRGlyID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IGVkZ2UxID0gLyogQF9fUFVSRV9fICovIG5ldyBMaW5lMygpO1xuXHRjb25zdCBlZGdlMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTGluZTMoKTtcblx0Y29uc3QgdGVtcFBvaW50ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IGJvdW5kczEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjIoKTtcblx0Y29uc3QgYm91bmRzMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuXG5cdGZ1bmN0aW9uIGNvcGxhbmFySW50ZXJzZWN0c1RyaWFuZ2xlKCBzZWxmLCBvdGhlciwgdGFyZ2V0LCBzdXBwcmVzc0xvZyApIHtcblxuXHRcdC8vIFBlcmZvcm0gc2VwYXJhdGluZyBheGlzIGludGVyc2VjdGlvbiB0ZXN0IG9ubHkgZm9yIGNvcGxhbmFyIHRyaWFuZ2xlc1xuXHRcdC8vIFRoZXJlIHNob3VsZCBiZSBhdCBsZWFzdCBvbmUgbm9uLWRlZ2VuZXJhdGUgdHJpYW5nbGUgd2hlbiBjYWxsaW5nIHRoaXNcblx0XHQvLyBPdGhlcndpc2Ugd2Ugd29uJ3Qga25vdyB0aGUgcGxhbmUgbm9ybWFsXG5cdFx0Y29uc3QgcGxhbmVOb3JtYWwgPSB0bXBWZWM7XG5cdFx0aWYgKCAhIHNlbGYuaXNEZWdlbmVyYXRlSW50b1BvaW50ICYmICEgc2VsZi5pc0RlZ2VuZXJhdGVJbnRvU2VnbWVudCApIHtcblxuXHRcdFx0cGxhbmVOb3JtYWwuY29weSggc2VsZi5wbGFuZS5ub3JtYWwgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHBsYW5lTm9ybWFsLmNvcHkoIG90aGVyLnBsYW5lLm5vcm1hbCApO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3Qgc2F0Qm91bmRzMSA9IHNlbGYuc2F0Qm91bmRzO1xuXHRcdGNvbnN0IHNhdEF4ZXMxID0gc2VsZi5zYXRBeGVzO1xuXHRcdGZvciAoIGxldCBpID0gMTsgaSA8IDQ7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IHNiID0gc2F0Qm91bmRzMVsgaSBdO1xuXHRcdFx0Y29uc3Qgc2EgPSBzYXRBeGVzMVsgaSBdO1xuXHRcdFx0Y2FjaGVkU2F0Qm91bmRzLnNldEZyb21Qb2ludHMoIHNhLCBvdGhlci5wb2ludHMgKTtcblx0XHRcdGlmICggc2IuaXNTZXBhcmF0ZWQoIGNhY2hlZFNhdEJvdW5kcyApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0XHR0ZW1wRGlyLmNvcHkoIHBsYW5lTm9ybWFsICkuY3Jvc3MoIHNhICk7XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggdGVtcERpciwgc2VsZi5wb2ludHMgKTtcblx0XHRcdGNhY2hlZFNhdEJvdW5kczIuc2V0RnJvbVBvaW50cyggdGVtcERpciwgb3RoZXIucG9pbnRzICk7XG5cdFx0XHRpZiAoIGNhY2hlZFNhdEJvdW5kcy5pc1NlcGFyYXRlZCggY2FjaGVkU2F0Qm91bmRzMiApICkgcmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0Y29uc3Qgc2F0Qm91bmRzMiA9IG90aGVyLnNhdEJvdW5kcztcblx0XHRjb25zdCBzYXRBeGVzMiA9IG90aGVyLnNhdEF4ZXM7XG5cdFx0Zm9yICggbGV0IGkgPSAxOyBpIDwgNDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3Qgc2IgPSBzYXRCb3VuZHMyWyBpIF07XG5cdFx0XHRjb25zdCBzYSA9IHNhdEF4ZXMyWyBpIF07XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMuc2V0RnJvbVBvaW50cyggc2EsIHNlbGYucG9pbnRzICk7XG5cdFx0XHRpZiAoIHNiLmlzU2VwYXJhdGVkKCBjYWNoZWRTYXRCb3VuZHMgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdFx0dGVtcERpci5jcm9zc1ZlY3RvcnMoIHBsYW5lTm9ybWFsLCBzYSApO1xuXHRcdFx0Y2FjaGVkU2F0Qm91bmRzLnNldEZyb21Qb2ludHMoIHRlbXBEaXIsIHNlbGYucG9pbnRzICk7XG5cdFx0XHRjYWNoZWRTYXRCb3VuZHMyLnNldEZyb21Qb2ludHMoIHRlbXBEaXIsIG90aGVyLnBvaW50cyApO1xuXHRcdFx0aWYgKCBjYWNoZWRTYXRCb3VuZHMuaXNTZXBhcmF0ZWQoIGNhY2hlZFNhdEJvdW5kczIgKSApIHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHQvLyBUT0RPIGZpbmQgdHdvIHBvaW50cyB0aGF0IGludGVyc2VjdCBvbiB0aGUgZWRnZXMgYW5kIG1ha2UgdGhhdCB0aGUgcmVzdWx0XG5cdFx0XHRpZiAoICEgc3VwcHJlc3NMb2cgKSB7XG5cblx0XHRcdFx0Y29uc29sZS53YXJuKCAnRXh0ZW5kZWRUcmlhbmdsZS5pbnRlcnNlY3RzVHJpYW5nbGU6IFRyaWFuZ2xlcyBhcmUgY29wbGFuYXIgd2hpY2ggZG9lcyBub3Qgc3VwcG9ydCBhbiBvdXRwdXQgZWRnZS4gU2V0dGluZyBlZGdlIHRvIDAsIDAsIDAuJyApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHRhcmdldC5zdGFydC5zZXQoIDAsIDAsIDAgKTtcblx0XHRcdHRhcmdldC5lbmQuc2V0KCAwLCAwLCAwICk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblxuXHR9XG5cblx0ZnVuY3Rpb24gZmluZFNpbmdsZUJvdW5kcyggYSwgYiwgYywgYVByb2osIGJQcm9qLCBjUHJvaiwgYURpc3QsIGJEaXN0LCBjRGlzdCwgYm91bmRzLCBlZGdlICkge1xuXG5cdFx0bGV0IHQgPSBhRGlzdCAvICggYURpc3QgLSBiRGlzdCApO1xuXHRcdGJvdW5kcy54ID0gYVByb2ogKyAoIGJQcm9qIC0gYVByb2ogKSAqIHQ7XG5cdFx0ZWRnZS5zdGFydC5zdWJWZWN0b3JzKCBiLCBhICkubXVsdGlwbHlTY2FsYXIoIHQgKS5hZGQoIGEgKTtcblxuXHRcdHQgPSBhRGlzdCAvICggYURpc3QgLSBjRGlzdCApO1xuXHRcdGJvdW5kcy55ID0gYVByb2ogKyAoIGNQcm9qIC0gYVByb2ogKSAqIHQ7XG5cdFx0ZWRnZS5lbmQuc3ViVmVjdG9ycyggYywgYSApLm11bHRpcGx5U2NhbGFyKCB0ICkuYWRkKCBhICk7XG5cblx0fVxuXG5cdC8qKlxuXHQgKiBDYWxjdWxhdGVzIGludGVyc2VjdGlvbiBzZWdtZW50IG9mIGEgdHJpYW5nbGUgd2l0aCBpbnRlcnNlY3Rpb24gbGluZS5cblx0ICogSW50ZXJzZWN0aW9uIGxpbmUgaXMgc25hcHBlZCB0byBpdHMgYmlnZ2VzdCBjb21wb25lbnQuXG5cdCAqIEFuZCB0cmlhbmdsZSBwb2ludHMgYXJlIHBhc3NlZCBhcyBhIHByb2plY3Rpb24gb24gdGhhdCBjb21wb25lbnQuXG5cdCAqIEByZXR1cm5zIHtib29sZWFufSB3aGV0aGVyIHRoaXMgaXMgYSBjb3BsYW5hciBjYXNlIG9yIG5vdFxuXHQgKi9cblx0ZnVuY3Rpb24gZmluZEludGVyc2VjdGlvbkxpbmVCb3VuZHMoIHNlbGYsIGFQcm9qLCBiUHJvaiwgY1Byb2osIGFiRGlzdCwgYWNEaXN0LCBhRGlzdCwgYkRpc3QsIGNEaXN0LCBib3VuZHMsIGVkZ2UgKSB7XG5cblx0XHRpZiAoIGFiRGlzdCA+IDAgKSB7XG5cblx0XHRcdC8vIHRoZW4gYmNEaXN0IDwgMFxuXHRcdFx0ZmluZFNpbmdsZUJvdW5kcyggc2VsZi5jLCBzZWxmLmEsIHNlbGYuYiwgY1Byb2osIGFQcm9qLCBiUHJvaiwgY0Rpc3QsIGFEaXN0LCBiRGlzdCwgYm91bmRzLCBlZGdlICk7XG5cblx0XHR9IGVsc2UgaWYgKCBhY0Rpc3QgPiAwICkge1xuXG5cdFx0XHRmaW5kU2luZ2xlQm91bmRzKCBzZWxmLmIsIHNlbGYuYSwgc2VsZi5jLCBiUHJvaiwgYVByb2osIGNQcm9qLCBiRGlzdCwgYURpc3QsIGNEaXN0LCBib3VuZHMsIGVkZ2UgKTtcblxuXHRcdH0gZWxzZSBpZiAoIGJEaXN0ICogY0Rpc3QgPiAwIHx8IGFEaXN0ICE9IDAgKSB7XG5cblx0XHRcdGZpbmRTaW5nbGVCb3VuZHMoIHNlbGYuYSwgc2VsZi5iLCBzZWxmLmMsIGFQcm9qLCBiUHJvaiwgY1Byb2osIGFEaXN0LCBiRGlzdCwgY0Rpc3QsIGJvdW5kcywgZWRnZSApO1xuXG5cdFx0fSBlbHNlIGlmICggYkRpc3QgIT0gMCApIHtcblxuXHRcdFx0ZmluZFNpbmdsZUJvdW5kcyggc2VsZi5iLCBzZWxmLmEsIHNlbGYuYywgYlByb2osIGFQcm9qLCBjUHJvaiwgYkRpc3QsIGFEaXN0LCBjRGlzdCwgYm91bmRzLCBlZGdlICk7XG5cblx0XHR9IGVsc2UgaWYgKCBjRGlzdCAhPSAwICkge1xuXG5cdFx0XHRmaW5kU2luZ2xlQm91bmRzKCBzZWxmLmMsIHNlbGYuYSwgc2VsZi5iLCBjUHJvaiwgYVByb2osIGJQcm9qLCBjRGlzdCwgYURpc3QsIGJEaXN0LCBib3VuZHMsIGVkZ2UgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXG5cdH1cblxuXHRmdW5jdGlvbiBpbnRlcnNlY3RUcmlhbmdsZVNlZ21lbnQoIHRyaWFuZ2xlLCBkZWdlbmVyYXRlVHJpYW5nbGUsIHRhcmdldCwgc3VwcHJlc3NMb2cgKSB7XG5cblx0XHRjb25zdCBzZWdtZW50ID0gZGVnZW5lcmF0ZVRyaWFuZ2xlLmRlZ2VuZXJhdGVTZWdtZW50O1xuXHRcdGNvbnN0IHN0YXJ0RGlzdCA9IHRyaWFuZ2xlLnBsYW5lLmRpc3RhbmNlVG9Qb2ludCggc2VnbWVudC5zdGFydCApO1xuXHRcdGNvbnN0IGVuZERpc3QgPSB0cmlhbmdsZS5wbGFuZS5kaXN0YW5jZVRvUG9pbnQoIHNlZ21lbnQuZW5kICk7XG5cdFx0aWYgKCBpc05lYXJaZXJvKCBzdGFydERpc3QgKSApIHtcblxuXHRcdFx0aWYgKCBpc05lYXJaZXJvKCBlbmREaXN0ICkgKSB7XG5cblx0XHRcdFx0cmV0dXJuIGNvcGxhbmFySW50ZXJzZWN0c1RyaWFuZ2xlKCB0cmlhbmdsZSwgZGVnZW5lcmF0ZVRyaWFuZ2xlLCB0YXJnZXQsIHN1cHByZXNzTG9nICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0Ly8gSXMgdGhpcyBmaW5lIHRvIG1vZGlmeSB0YXJnZXQgZXZlbiBpZiB0aGVyZSBtaWdodCBiZSBubyBpbnRlcnNlY3Rpb24/XG5cdFx0XHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHNlZ21lbnQuc3RhcnQgKTtcblx0XHRcdFx0XHR0YXJnZXQuZW5kLmNvcHkoIHNlZ21lbnQuc3RhcnQgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmV0dXJuIHRyaWFuZ2xlLmNvbnRhaW5zUG9pbnQoIHNlZ21lbnQuc3RhcnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIGlmICggaXNOZWFyWmVybyggZW5kRGlzdCApICkge1xuXG5cdFx0XHRpZiAoIHRhcmdldCApIHtcblxuXHRcdFx0XHR0YXJnZXQuc3RhcnQuY29weSggc2VnbWVudC5lbmQgKTtcblx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCBzZWdtZW50LmVuZCApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB0cmlhbmdsZS5jb250YWluc1BvaW50KCBzZWdtZW50LmVuZCApO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0aWYgKCB0cmlhbmdsZS5wbGFuZS5pbnRlcnNlY3RMaW5lKCBzZWdtZW50LCB0bXBWZWMgKSAhPSBudWxsICkge1xuXG5cdFx0XHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHRtcFZlYyApO1xuXHRcdFx0XHRcdHRhcmdldC5lbmQuY29weSggdG1wVmVjICk7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiB0cmlhbmdsZS5jb250YWluc1BvaW50KCB0bXBWZWMgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9XG5cblx0ZnVuY3Rpb24gaW50ZXJzZWN0VHJpYW5nbGVQb2ludCggdHJpYW5nbGUsIGRlZ2VuZXJhdGVUcmlhbmdsZSwgdGFyZ2V0ICkge1xuXG5cdFx0Y29uc3QgcG9pbnQgPSBkZWdlbmVyYXRlVHJpYW5nbGUuYTtcblxuXHRcdGlmICggaXNOZWFyWmVybyggdHJpYW5nbGUucGxhbmUuZGlzdGFuY2VUb1BvaW50KCBwb2ludCApICkgJiYgdHJpYW5nbGUuY29udGFpbnNQb2ludCggcG9pbnQgKSApIHtcblxuXHRcdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHBvaW50ICk7XG5cdFx0XHRcdHRhcmdldC5lbmQuY29weSggcG9pbnQgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHR9XG5cblx0ZnVuY3Rpb24gaW50ZXJzZWN0U2VnbWVudFBvaW50KCBzZWdtZW50VHJpLCBwb2ludFRyaSwgdGFyZ2V0ICkge1xuXG5cdFx0Y29uc3Qgc2VnbWVudCA9IHNlZ21lbnRUcmkuZGVnZW5lcmF0ZVNlZ21lbnQ7XG5cdFx0Y29uc3QgcG9pbnQgPSBwb2ludFRyaS5hO1xuXG5cdFx0c2VnbWVudC5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludCwgdHJ1ZSwgdG1wVmVjICk7XG5cblx0XHRpZiAoIHBvaW50LmRpc3RhbmNlVG9TcXVhcmVkKCB0bXBWZWMgKSA8IFpFUk9fRVBTSUxPTl9TUVIgKSB7XG5cblx0XHRcdGlmICggdGFyZ2V0ICkge1xuXG5cdFx0XHRcdHRhcmdldC5zdGFydC5jb3B5KCBwb2ludCApO1xuXHRcdFx0XHR0YXJnZXQuZW5kLmNvcHkoIHBvaW50ICk7XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0fVxuXG5cdGZ1bmN0aW9uIGhhbmRsZURlZ2VuZXJhdGVDYXNlcyggc2VsZiwgb3RoZXIsIHRhcmdldCwgc3VwcHJlc3NMb2cgKSB7XG5cblx0XHRpZiAoIHNlbGYuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgKSB7XG5cblx0XHRcdGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgKSB7XG5cblx0XHRcdFx0Ly8gVE9ETzogcmVwbGFjZSB3aXRoIExpbmUuZGlzdGFuY2VTcVRvTGluZTMgYWZ0ZXIgcjE3OVxuXHRcdFx0XHRjb25zdCBzZWdtZW50MSA9IHNlbGYuZGVnZW5lcmF0ZVNlZ21lbnQ7XG5cdFx0XHRcdGNvbnN0IHNlZ21lbnQyID0gb3RoZXIuZGVnZW5lcmF0ZVNlZ21lbnQ7XG5cdFx0XHRcdGNvbnN0IGRlbHRhMSA9IGRpcjE7XG5cdFx0XHRcdGNvbnN0IGRlbHRhMiA9IGRpcjI7XG5cdFx0XHRcdHNlZ21lbnQxLmRlbHRhKCBkZWx0YTEgKTtcblx0XHRcdFx0c2VnbWVudDIuZGVsdGEoIGRlbHRhMiApO1xuXHRcdFx0XHRjb25zdCBzdGFydERlbHRhID0gdG1wVmVjLnN1YlZlY3RvcnMoIHNlZ21lbnQyLnN0YXJ0LCBzZWdtZW50MS5zdGFydCApO1xuXG5cdFx0XHRcdGNvbnN0IGRlbm9tID0gZGVsdGExLnggKiBkZWx0YTIueSAtIGRlbHRhMS55ICogZGVsdGEyLng7XG5cdFx0XHRcdGlmICggaXNOZWFyWmVybyggZGVub20gKSApIHtcblxuXHRcdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y29uc3QgdCA9ICggc3RhcnREZWx0YS54ICogZGVsdGEyLnkgLSBzdGFydERlbHRhLnkgKiBkZWx0YTIueCApIC8gZGVub207XG5cdFx0XHRcdGNvbnN0IHUgPSAtICggZGVsdGExLnggKiBzdGFydERlbHRhLnkgLSBkZWx0YTEueSAqIHN0YXJ0RGVsdGEueCApIC8gZGVub207XG5cblx0XHRcdFx0aWYgKCB0IDwgMCB8fCB0ID4gMSB8fCB1IDwgMCB8fCB1ID4gMSApIHtcblxuXHRcdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y29uc3QgejEgPSBzZWdtZW50MS5zdGFydC56ICsgZGVsdGExLnogKiB0O1xuXHRcdFx0XHRjb25zdCB6MiA9IHNlZ21lbnQyLnN0YXJ0LnogKyBkZWx0YTIueiAqIHU7XG5cblx0XHRcdFx0aWYgKCBpc05lYXJaZXJvKCB6MSAtIHoyICkgKSB7XG5cblx0XHRcdFx0XHRpZiAoIHRhcmdldCApIHtcblxuXHRcdFx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIHNlZ21lbnQxLnN0YXJ0ICkuYWRkU2NhbGVkVmVjdG9yKCBkZWx0YTEsIHQgKTtcblx0XHRcdFx0XHRcdHRhcmdldC5lbmQuY29weSggc2VnbWVudDEuc3RhcnQgKS5hZGRTY2FsZWRWZWN0b3IoIGRlbHRhMSwgdCApO1xuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH0gZWxzZSBpZiAoIG90aGVyLmlzRGVnZW5lcmF0ZUludG9Qb2ludCApIHtcblxuXHRcdFx0XHRyZXR1cm4gaW50ZXJzZWN0U2VnbWVudFBvaW50KCBzZWxmLCBvdGhlciwgdGFyZ2V0ICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cmV0dXJuIGludGVyc2VjdFRyaWFuZ2xlU2VnbWVudCggb3RoZXIsIHNlbGYsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIGlmICggc2VsZi5pc0RlZ2VuZXJhdGVJbnRvUG9pbnQgKSB7XG5cblx0XHRcdGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1BvaW50ICkge1xuXG5cdFx0XHRcdGlmICggb3RoZXIuYS5kaXN0YW5jZVRvU3F1YXJlZCggc2VsZi5hICkgPCBaRVJPX0VQU0lMT05fU1FSICkge1xuXG5cdFx0XHRcdFx0aWYgKCB0YXJnZXQgKSB7XG5cblx0XHRcdFx0XHRcdHRhcmdldC5zdGFydC5jb3B5KCBzZWxmLmEgKTtcblx0XHRcdFx0XHRcdHRhcmdldC5lbmQuY29weSggc2VsZi5hICk7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSBlbHNlIGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1NlZ21lbnQgKSB7XG5cblx0XHRcdFx0cmV0dXJuIGludGVyc2VjdFNlZ21lbnRQb2ludCggb3RoZXIsIHNlbGYsIHRhcmdldCApO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHJldHVybiBpbnRlcnNlY3RUcmlhbmdsZVBvaW50KCBvdGhlciwgc2VsZiwgdGFyZ2V0ICk7XG5cblx0XHRcdH1cblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGlmICggb3RoZXIuaXNEZWdlbmVyYXRlSW50b1BvaW50ICkge1xuXG5cdFx0XHRcdHJldHVybiBpbnRlcnNlY3RUcmlhbmdsZVBvaW50KCBzZWxmLCBvdGhlciwgdGFyZ2V0ICk7XG5cblx0XHRcdH0gZWxzZSBpZiAoIG90aGVyLmlzRGVnZW5lcmF0ZUludG9TZWdtZW50ICkge1xuXG5cdFx0XHRcdHJldHVybiBpbnRlcnNlY3RUcmlhbmdsZVNlZ21lbnQoIHNlbGYsIG90aGVyLCB0YXJnZXQsIHN1cHByZXNzTG9nICk7XG5cblx0XHRcdH0gLyogZWxzZSB0aGlzIGlzIGEgZ2VuZXJhbCB0cmlhbmdsZS10cmFpbmdsZSBjYXNlLCBzbyByZXR1cm4gdW5kZWZpbmVkICovXG5cblx0XHR9XG5cblx0fVxuXG5cdC8qIFRPRE86IElmIHRoZSB0cmlhbmdsZXMgYXJlIGNvcGxhbmFyIGFuZCBpbnRlcnNlY3RpbmcgdGhlIHRhcmdldCBpcyBub25zZW5zaWNhbC4gSXQgc2hvdWxkIGF0IGxlYXN0XG5cdCAqIGJlIGEgbGluZSBjb250YWluZWQgYnkgYm90aCB0cmlhbmdsZXMgaWYgbm90IGEgZGlmZmVyZW50IHNwZWNpYWwgY2FzZSBzb21laG93IHJlcHJlc2VudGVkIGluIHRoZSByZXR1cm4gcmVzdWx0LlxuXHQgKlxuXHQgKiBHZW5lcmFsIHRyaWFuZ2xlIGludGVyc2VjdGlvbiBjb2RlIGlzIGJhc2VkIG9uIE1vbGxlcidzIGFsZ29yaXRobSBmcm9tIGhlcmU6IGh0dHBzOi8vd2ViLnN0YW5mb3JkLmVkdS9jbGFzcy9jczI3Ny9yZXNvdXJjZXMvcGFwZXJzL01vbGxlcjE5OTdiLnBkZlxuXHQgKiBSZWZlcmVuY2UgaW1wbGVtZW50YXRpb24gZnJvbSBoZXJlOiBodHRwczovL2dpdGh1Yi5jb20vZXJpY2g2NjYvamd0LWNvZGUvYmxvYi9tYXN0ZXIvVm9sdW1lXzA4L051bWJlcl8xL1NoZW4yMDAzL3RyaV90cmlfdGVzdC9pbmNsdWRlL01vbGxlcjk3LmMjTDU3MFxuXHQgKiBBbGwgZGVnZW5lcmFjaWVzIGFyZSBoYW5kbGVkIGJlZm9yZSB0aGUgZ2VuZXJhbCBhbGdvcml0aG0uXG5cdCAqIENvcGxhbmFyIGNoZWNrIGlzIGRpZmZlcmVudCBmcm9tIE1vbGxlcidzIGFuZCBiYXNlZCBvbiBTQVQgdGVzdHMuXG5cdCAqL1xuXHRyZXR1cm4gZnVuY3Rpb24gaW50ZXJzZWN0c1RyaWFuZ2xlKCBvdGhlciwgdGFyZ2V0ID0gbnVsbCwgc3VwcHJlc3NMb2cgPSBmYWxzZSApIHtcblxuXHRcdGlmICggdGhpcy5uZWVkc1VwZGF0ZSApIHtcblxuXHRcdFx0dGhpcy51cGRhdGUoKTtcblxuXHRcdH1cblxuXHRcdGlmICggISBvdGhlci5pc0V4dGVuZGVkVHJpYW5nbGUgKSB7XG5cblx0XHRcdHNhVHJpMi5jb3B5KCBvdGhlciApO1xuXHRcdFx0c2FUcmkyLnVwZGF0ZSgpO1xuXHRcdFx0b3RoZXIgPSBzYVRyaTI7XG5cblx0XHR9IGVsc2UgaWYgKCBvdGhlci5uZWVkc1VwZGF0ZSApIHtcblxuXHRcdFx0b3RoZXIudXBkYXRlKCk7XG5cblx0XHR9XG5cblx0XHRjb25zdCByZXMgPSBoYW5kbGVEZWdlbmVyYXRlQ2FzZXMoIHRoaXMsIG90aGVyLCB0YXJnZXQsIHN1cHByZXNzTG9nICk7XG5cdFx0aWYgKCByZXMgIT09IHVuZGVmaW5lZCApIHtcblxuXHRcdFx0cmV0dXJuIHJlcztcblxuXHRcdH1cblxuXHRcdGNvbnN0IHBsYW5lMSA9IHRoaXMucGxhbmU7XG5cdFx0Y29uc3QgcGxhbmUyID0gb3RoZXIucGxhbmU7XG5cblx0XHRsZXQgYTFEaXN0ID0gcGxhbmUyLmRpc3RhbmNlVG9Qb2ludCggdGhpcy5hICk7XG5cdFx0bGV0IGIxRGlzdCA9IHBsYW5lMi5kaXN0YW5jZVRvUG9pbnQoIHRoaXMuYiApO1xuXHRcdGxldCBjMURpc3QgPSBwbGFuZTIuZGlzdGFuY2VUb1BvaW50KCB0aGlzLmMgKTtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYTFEaXN0ICkgKVxuXHRcdFx0YTFEaXN0ID0gMDtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYjFEaXN0ICkgKVxuXHRcdFx0YjFEaXN0ID0gMDtcblxuXHRcdGlmICggaXNOZWFyWmVybyggYzFEaXN0ICkgKVxuXHRcdFx0YzFEaXN0ID0gMDtcblxuXHRcdGNvbnN0IGExYjFEaXN0ID0gYTFEaXN0ICogYjFEaXN0O1xuXHRcdGNvbnN0IGExYzFEaXN0ID0gYTFEaXN0ICogYzFEaXN0O1xuXHRcdGlmICggYTFiMURpc3QgPiAwICYmIGExYzFEaXN0ID4gMCApIHtcblxuXHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0fVxuXG5cdFx0bGV0IGEyRGlzdCA9IHBsYW5lMS5kaXN0YW5jZVRvUG9pbnQoIG90aGVyLmEgKTtcblx0XHRsZXQgYjJEaXN0ID0gcGxhbmUxLmRpc3RhbmNlVG9Qb2ludCggb3RoZXIuYiApO1xuXHRcdGxldCBjMkRpc3QgPSBwbGFuZTEuZGlzdGFuY2VUb1BvaW50KCBvdGhlci5jICk7XG5cblx0XHRpZiAoIGlzTmVhclplcm8oIGEyRGlzdCApIClcblx0XHRcdGEyRGlzdCA9IDA7XG5cblx0XHRpZiAoIGlzTmVhclplcm8oIGIyRGlzdCApIClcblx0XHRcdGIyRGlzdCA9IDA7XG5cblx0XHRpZiAoIGlzTmVhclplcm8oIGMyRGlzdCApIClcblx0XHRcdGMyRGlzdCA9IDA7XG5cblx0XHRjb25zdCBhMmIyRGlzdCA9IGEyRGlzdCAqIGIyRGlzdDtcblx0XHRjb25zdCBhMmMyRGlzdCA9IGEyRGlzdCAqIGMyRGlzdDtcblx0XHRpZiAoIGEyYjJEaXN0ID4gMCAmJiBhMmMyRGlzdCA+IDAgKSB7XG5cblx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdH1cblxuXHRcdGRpcjEuY29weSggcGxhbmUxLm5vcm1hbCApO1xuXHRcdGRpcjIuY29weSggcGxhbmUyLm5vcm1hbCApO1xuXHRcdGNvbnN0IGludGVyc2VjdGlvbkxpbmUgPSBkaXIxLmNyb3NzKCBkaXIyICk7XG5cblx0XHRsZXQgY29tcG9uZW50SW5kZXggPSAwO1xuXHRcdGxldCBtYXhDb21wb25lbnQgPSBNYXRoLmFicyggaW50ZXJzZWN0aW9uTGluZS54ICk7XG5cdFx0Y29uc3QgY29tcDEgPSBNYXRoLmFicyggaW50ZXJzZWN0aW9uTGluZS55ICk7XG5cdFx0aWYgKCBjb21wMSA+IG1heENvbXBvbmVudCApIHtcblxuXHRcdFx0bWF4Q29tcG9uZW50ID0gY29tcDE7XG5cdFx0XHRjb21wb25lbnRJbmRleCA9IDE7XG5cblx0XHR9XG5cblx0XHRjb25zdCBjb21wMiA9IE1hdGguYWJzKCBpbnRlcnNlY3Rpb25MaW5lLnogKTtcblx0XHRpZiAoIGNvbXAyID4gbWF4Q29tcG9uZW50ICkge1xuXG5cdFx0XHRjb21wb25lbnRJbmRleCA9IDI7XG5cblx0XHR9XG5cblx0XHRjb25zdCBrZXkgPSBjb21wb25lbnRLZXlzWyBjb21wb25lbnRJbmRleCBdO1xuXHRcdGNvbnN0IGExUHJvaiA9IHRoaXMuYVsga2V5IF07XG5cdFx0Y29uc3QgYjFQcm9qID0gdGhpcy5iWyBrZXkgXTtcblx0XHRjb25zdCBjMVByb2ogPSB0aGlzLmNbIGtleSBdO1xuXG5cdFx0Y29uc3QgYTJQcm9qID0gb3RoZXIuYVsga2V5IF07XG5cdFx0Y29uc3QgYjJQcm9qID0gb3RoZXIuYlsga2V5IF07XG5cdFx0Y29uc3QgYzJQcm9qID0gb3RoZXIuY1sga2V5IF07XG5cblx0XHRpZiAoIGZpbmRJbnRlcnNlY3Rpb25MaW5lQm91bmRzKCB0aGlzLCBhMVByb2osIGIxUHJvaiwgYzFQcm9qLCBhMWIxRGlzdCwgYTFjMURpc3QsIGExRGlzdCwgYjFEaXN0LCBjMURpc3QsIGJvdW5kczEsIGVkZ2UxICkgKSB7XG5cblx0XHRcdHJldHVybiBjb3BsYW5hckludGVyc2VjdHNUcmlhbmdsZSggdGhpcywgb3RoZXIsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblxuXHRcdH1cblxuXHRcdGlmICggZmluZEludGVyc2VjdGlvbkxpbmVCb3VuZHMoIG90aGVyLCBhMlByb2osIGIyUHJvaiwgYzJQcm9qLCBhMmIyRGlzdCwgYTJjMkRpc3QsIGEyRGlzdCwgYjJEaXN0LCBjMkRpc3QsIGJvdW5kczIsIGVkZ2UyICkgKSB7XG5cblx0XHRcdHJldHVybiBjb3BsYW5hckludGVyc2VjdHNUcmlhbmdsZSggdGhpcywgb3RoZXIsIHRhcmdldCwgc3VwcHJlc3NMb2cgKTtcblxuXHRcdH1cblxuXHRcdGlmICggYm91bmRzMS55IDwgYm91bmRzMS54ICkge1xuXG5cdFx0XHRjb25zdCB0bXAgPSBib3VuZHMxLnk7XG5cdFx0XHRib3VuZHMxLnkgPSBib3VuZHMxLng7XG5cdFx0XHRib3VuZHMxLnggPSB0bXA7XG5cblx0XHRcdHRlbXBQb2ludC5jb3B5KCBlZGdlMS5zdGFydCApO1xuXHRcdFx0ZWRnZTEuc3RhcnQuY29weSggZWRnZTEuZW5kICk7XG5cdFx0XHRlZGdlMS5lbmQuY29weSggdGVtcFBvaW50ICk7XG5cblx0XHR9XG5cblx0XHRpZiAoIGJvdW5kczIueSA8IGJvdW5kczIueCApIHtcblxuXHRcdFx0Y29uc3QgdG1wID0gYm91bmRzMi55O1xuXHRcdFx0Ym91bmRzMi55ID0gYm91bmRzMi54O1xuXHRcdFx0Ym91bmRzMi54ID0gdG1wO1xuXG5cdFx0XHR0ZW1wUG9pbnQuY29weSggZWRnZTIuc3RhcnQgKTtcblx0XHRcdGVkZ2UyLnN0YXJ0LmNvcHkoIGVkZ2UyLmVuZCApO1xuXHRcdFx0ZWRnZTIuZW5kLmNvcHkoIHRlbXBQb2ludCApO1xuXG5cdFx0fVxuXG5cdFx0aWYgKCBib3VuZHMxLnkgPCBib3VuZHMyLnggfHwgYm91bmRzMi55IDwgYm91bmRzMS54ICkge1xuXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHR9XG5cblx0XHRpZiAoIHRhcmdldCApIHtcblxuXHRcdFx0aWYgKCBib3VuZHMyLnggPiBib3VuZHMxLnggKSB7XG5cblx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIGVkZ2UyLnN0YXJ0ICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0dGFyZ2V0LnN0YXJ0LmNvcHkoIGVkZ2UxLnN0YXJ0ICk7XG5cblx0XHRcdH1cblxuXHRcdFx0aWYgKCBib3VuZHMyLnkgPCBib3VuZHMxLnkgKSB7XG5cblx0XHRcdFx0dGFyZ2V0LmVuZC5jb3B5KCBlZGdlMi5lbmQgKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHR0YXJnZXQuZW5kLmNvcHkoIGVkZ2UxLmVuZCApO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gdHJ1ZTtcblxuXHR9O1xuXG59ICkoKTtcblxuXG4vKipcbiAqIFJldHVybnMgdGhlIGRpc3RhbmNlIHRvIHRoZSBwcm92aWRlZCBwb2ludC5cbiAqIEBmdW5jdGlvblxuICogQHBhcmFtIHtWZWN0b3IzfSBwb2ludFxuICogQHJldHVybnMge251bWJlcn1cbiAqL1xuRXh0ZW5kZWRUcmlhbmdsZS5wcm90b3R5cGUuZGlzdGFuY2VUb1BvaW50ID0gKCBmdW5jdGlvbiAoKSB7XG5cblx0Y29uc3QgdGFyZ2V0ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdHJldHVybiBmdW5jdGlvbiBkaXN0YW5jZVRvUG9pbnQoIHBvaW50ICkge1xuXG5cdFx0dGhpcy5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludCwgdGFyZ2V0ICk7XG5cdFx0cmV0dXJuIHBvaW50LmRpc3RhbmNlVG8oIHRhcmdldCApO1xuXG5cdH07XG5cbn0gKSgpO1xuXG5cbi8qKlxuICogUmV0dXJucyB0aGUgZGlzdGFuY2UgdG8gdGhlIHByb3ZpZGVkIHRyaWFuZ2xlLlxuICogQGZ1bmN0aW9uXG4gKiBAcGFyYW0ge1RyaWFuZ2xlfSBvdGhlclxuICogQHBhcmFtIHtWZWN0b3IzfSBbdGFyZ2V0MV1cbiAqIEBwYXJhbSB7VmVjdG9yM30gW3RhcmdldDJdXG4gKiBAcmV0dXJucyB7bnVtYmVyfVxuICovXG5FeHRlbmRlZFRyaWFuZ2xlLnByb3RvdHlwZS5kaXN0YW5jZVRvVHJpYW5nbGUgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHRjb25zdCBwb2ludCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBwb2ludDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgY29ybmVyRmllbGRzID0gWyAnYScsICdiJywgJ2MnIF07XG5cdGNvbnN0IGxpbmUxID0gLyogQF9fUFVSRV9fICovIG5ldyBMaW5lMygpO1xuXHRjb25zdCBsaW5lMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTGluZTMoKTtcblxuXHRyZXR1cm4gZnVuY3Rpb24gZGlzdGFuY2VUb1RyaWFuZ2xlKCBvdGhlciwgdGFyZ2V0MSA9IG51bGwsIHRhcmdldDIgPSBudWxsICkge1xuXG5cdFx0Y29uc3QgbGluZVRhcmdldCA9IHRhcmdldDEgfHwgdGFyZ2V0MiA/IGxpbmUxIDogbnVsbDtcblx0XHQvLyBgaW50ZXJzZWN0c1RyaWFuZ2xlYCByZXR1cm5zIGEgemVyby1sZW5ndGggc2VnbWVudCBmb3IgY29wbGFuYXJcblx0XHQvLyBpbnRlcnNlY3RpbmcgdHJpYW5nbGVzLCB3aGljaCBpcyBmaW5lIGZvciBvdXIgcHVycG9zZXMgaGVyZS4gV2Vcblx0XHQvLyBkb24ndCBuZWVkIHRoZSBzZWdtZW50IGl0c2VsZiBpbiB0aGlzIGZ1bmN0aW9uLiBTbyB3ZSBjYW4gc3VwcHJlc3Ncblx0XHQvLyB0aGUgd2FybmluZyBhYm91dCBjb3BsYW5hciB0cmlhbmdsZXMuXG5cdFx0aWYgKCB0aGlzLmludGVyc2VjdHNUcmlhbmdsZSggb3RoZXIsIGxpbmVUYXJnZXQsIHRydWUgKSApIHtcblxuXHRcdFx0aWYgKCB0YXJnZXQxIHx8IHRhcmdldDIgKSB7XG5cblx0XHRcdFx0aWYgKCB0YXJnZXQxICkgbGluZVRhcmdldC5nZXRDZW50ZXIoIHRhcmdldDEgKTtcblx0XHRcdFx0aWYgKCB0YXJnZXQyICkgbGluZVRhcmdldC5nZXRDZW50ZXIoIHRhcmdldDIgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gMDtcblxuXHRcdH1cblxuXHRcdGxldCBjbG9zZXN0RGlzdGFuY2VTcSA9IEluZmluaXR5O1xuXG5cdFx0Ly8gY2hlY2sgYWxsIHBvaW50IGRpc3RhbmNlc1xuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGxldCBkaXN0O1xuXHRcdFx0Y29uc3QgZmllbGQgPSBjb3JuZXJGaWVsZHNbIGkgXTtcblx0XHRcdGNvbnN0IG90aGVyVmVjID0gb3RoZXJbIGZpZWxkIF07XG5cdFx0XHR0aGlzLmNsb3Nlc3RQb2ludFRvUG9pbnQoIG90aGVyVmVjLCBwb2ludCApO1xuXG5cdFx0XHRkaXN0ID0gb3RoZXJWZWMuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50ICk7XG5cblx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdDtcblx0XHRcdFx0aWYgKCB0YXJnZXQxICkgdGFyZ2V0MS5jb3B5KCBwb2ludCApO1xuXHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIG90aGVyVmVjICk7XG5cblx0XHRcdH1cblxuXG5cdFx0XHRjb25zdCB0aGlzVmVjID0gdGhpc1sgZmllbGQgXTtcblx0XHRcdG90aGVyLmNsb3Nlc3RQb2ludFRvUG9pbnQoIHRoaXNWZWMsIHBvaW50ICk7XG5cblx0XHRcdGRpc3QgPSB0aGlzVmVjLmRpc3RhbmNlVG9TcXVhcmVkKCBwb2ludCApO1xuXG5cdFx0XHRpZiAoIGRpc3QgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VTcSA9IGRpc3Q7XG5cdFx0XHRcdGlmICggdGFyZ2V0MSApIHRhcmdldDEuY29weSggdGhpc1ZlYyApO1xuXHRcdFx0XHRpZiAoIHRhcmdldDIgKSB0YXJnZXQyLmNvcHkoIHBvaW50ICk7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdGNvbnN0IGYxMSA9IGNvcm5lckZpZWxkc1sgaSBdO1xuXHRcdFx0Y29uc3QgZjEyID0gY29ybmVyRmllbGRzWyAoIGkgKyAxICkgJSAzIF07XG5cdFx0XHRsaW5lMS5zZXQoIHRoaXNbIGYxMSBdLCB0aGlzWyBmMTIgXSApO1xuXHRcdFx0Zm9yICggbGV0IGkyID0gMDsgaTIgPCAzOyBpMiArKyApIHtcblxuXHRcdFx0XHRjb25zdCBmMjEgPSBjb3JuZXJGaWVsZHNbIGkyIF07XG5cdFx0XHRcdGNvbnN0IGYyMiA9IGNvcm5lckZpZWxkc1sgKCBpMiArIDEgKSAlIDMgXTtcblx0XHRcdFx0bGluZTIuc2V0KCBvdGhlclsgZjIxIF0sIG90aGVyWyBmMjIgXSApO1xuXG5cdFx0XHRcdGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50KCBsaW5lMSwgbGluZTIsIHBvaW50LCBwb2ludDIgKTtcblxuXHRcdFx0XHRjb25zdCBkaXN0ID0gcG9pbnQuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50MiApO1xuXHRcdFx0XHRpZiAoIGRpc3QgPCBjbG9zZXN0RGlzdGFuY2VTcSApIHtcblxuXHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdDtcblx0XHRcdFx0XHRpZiAoIHRhcmdldDEgKSB0YXJnZXQxLmNvcHkoIHBvaW50ICk7XG5cdFx0XHRcdFx0aWYgKCB0YXJnZXQyICkgdGFyZ2V0Mi5jb3B5KCBwb2ludDIgKTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdHJldHVybiBNYXRoLnNxcnQoIGNsb3Nlc3REaXN0YW5jZVNxICk7XG5cblx0fTtcblxufSApKCk7XG4iLCAiaW1wb3J0IHsgVmVjdG9yMywgVmVjdG9yMiwgUGxhbmUsIExpbmUzIH0gZnJvbSAndGhyZWUnO1xuXG5leHBvcnQgY29uc3QgY2xvc2VzdFBvaW50TGluZVRvTGluZSA9ICggZnVuY3Rpb24gKCkge1xuXG5cdC8vIGh0dHBzOi8vZ2l0aHViLmNvbS9qdWovTWF0aEdlb0xpYi9ibG9iL21hc3Rlci9zcmMvR2VvbWV0cnkvTGluZS5jcHAjTDU2XG5cdGNvbnN0IGRpcjEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgZGlyMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCB2MDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIGNsb3Nlc3RQb2ludExpbmVUb0xpbmUoIGwxLCBsMiwgcmVzdWx0ICkge1xuXG5cdFx0Y29uc3QgdjAgPSBsMS5zdGFydDtcblx0XHRjb25zdCB2MTAgPSBkaXIxO1xuXHRcdGNvbnN0IHYyID0gbDIuc3RhcnQ7XG5cdFx0Y29uc3QgdjMyID0gZGlyMjtcblxuXHRcdHYwMi5zdWJWZWN0b3JzKCB2MCwgdjIgKTtcblx0XHRkaXIxLnN1YlZlY3RvcnMoIGwxLmVuZCwgbDEuc3RhcnQgKTtcblx0XHRkaXIyLnN1YlZlY3RvcnMoIGwyLmVuZCwgbDIuc3RhcnQgKTtcblxuXHRcdC8vIGZsb2F0IGQwMjMyID0gdjAyLkRvdCh2MzIpO1xuXHRcdGNvbnN0IGQwMjMyID0gdjAyLmRvdCggdjMyICk7XG5cblx0XHQvLyBmbG9hdCBkMzIxMCA9IHYzMi5Eb3QodjEwKTtcblx0XHRjb25zdCBkMzIxMCA9IHYzMi5kb3QoIHYxMCApO1xuXG5cdFx0Ly8gZmxvYXQgZDMyMzIgPSB2MzIuRG90KHYzMik7XG5cdFx0Y29uc3QgZDMyMzIgPSB2MzIuZG90KCB2MzIgKTtcblxuXHRcdC8vIGZsb2F0IGQwMjEwID0gdjAyLkRvdCh2MTApO1xuXHRcdGNvbnN0IGQwMjEwID0gdjAyLmRvdCggdjEwICk7XG5cblx0XHQvLyBmbG9hdCBkMTAxMCA9IHYxMC5Eb3QodjEwKTtcblx0XHRjb25zdCBkMTAxMCA9IHYxMC5kb3QoIHYxMCApO1xuXG5cdFx0Ly8gZmxvYXQgZGVub20gPSBkMTAxMCpkMzIzMiAtIGQzMjEwKmQzMjEwO1xuXHRcdGNvbnN0IGRlbm9tID0gZDEwMTAgKiBkMzIzMiAtIGQzMjEwICogZDMyMTA7XG5cblx0XHRsZXQgZCwgZDI7XG5cdFx0aWYgKCBkZW5vbSAhPT0gMCApIHtcblxuXHRcdFx0ZCA9ICggZDAyMzIgKiBkMzIxMCAtIGQwMjEwICogZDMyMzIgKSAvIGRlbm9tO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0ZCA9IDA7XG5cblx0XHR9XG5cblx0XHRkMiA9ICggZDAyMzIgKyBkICogZDMyMTAgKSAvIGQzMjMyO1xuXG5cdFx0cmVzdWx0LnggPSBkO1xuXHRcdHJlc3VsdC55ID0gZDI7XG5cblx0fTtcblxufSApKCk7XG5cbmV4cG9ydCBjb25zdCBjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCA9ICggZnVuY3Rpb24gKCkge1xuXG5cdC8vIGh0dHBzOi8vZ2l0aHViLmNvbS9qdWovTWF0aEdlb0xpYi9ibG9iL21hc3Rlci9zcmMvR2VvbWV0cnkvTGluZVNlZ21lbnQuY3BwI0wxODdcblx0Y29uc3QgcGFyYW1SZXN1bHQgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjIoKTtcblx0Y29uc3QgdGVtcDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0Y29uc3QgdGVtcDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblx0cmV0dXJuIGZ1bmN0aW9uIGNsb3Nlc3RQb2ludHNTZWdtZW50VG9TZWdtZW50KCBsMSwgbDIsIHRhcmdldDEsIHRhcmdldDIgKSB7XG5cblx0XHRjbG9zZXN0UG9pbnRMaW5lVG9MaW5lKCBsMSwgbDIsIHBhcmFtUmVzdWx0ICk7XG5cblx0XHRsZXQgZCA9IHBhcmFtUmVzdWx0Lng7XG5cdFx0bGV0IGQyID0gcGFyYW1SZXN1bHQueTtcblx0XHRpZiAoIGQgPj0gMCAmJiBkIDw9IDEgJiYgZDIgPj0gMCAmJiBkMiA8PSAxICkge1xuXG5cdFx0XHRsMS5hdCggZCwgdGFyZ2V0MSApO1xuXHRcdFx0bDIuYXQoIGQyLCB0YXJnZXQyICk7XG5cblx0XHRcdHJldHVybjtcblxuXHRcdH0gZWxzZSBpZiAoIGQgPj0gMCAmJiBkIDw9IDEgKSB7XG5cblx0XHRcdC8vIE9ubHkgZDIgaXMgb3V0IG9mIGJvdW5kcy5cblx0XHRcdGlmICggZDIgPCAwICkge1xuXG5cdFx0XHRcdGwyLmF0KCAwLCB0YXJnZXQyICk7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0bDIuYXQoIDEsIHRhcmdldDIgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRsMS5jbG9zZXN0UG9pbnRUb1BvaW50KCB0YXJnZXQyLCB0cnVlLCB0YXJnZXQxICk7XG5cdFx0XHRyZXR1cm47XG5cblx0XHR9IGVsc2UgaWYgKCBkMiA+PSAwICYmIGQyIDw9IDEgKSB7XG5cblx0XHRcdC8vIE9ubHkgZCBpcyBvdXQgb2YgYm91bmRzLlxuXHRcdFx0aWYgKCBkIDwgMCApIHtcblxuXHRcdFx0XHRsMS5hdCggMCwgdGFyZ2V0MSApO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdGwxLmF0KCAxLCB0YXJnZXQxICk7XG5cblx0XHRcdH1cblxuXHRcdFx0bDIuY2xvc2VzdFBvaW50VG9Qb2ludCggdGFyZ2V0MSwgdHJ1ZSwgdGFyZ2V0MiApO1xuXHRcdFx0cmV0dXJuO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0Ly8gQm90aCB1IGFuZCB1MiBhcmUgb3V0IG9mIGJvdW5kcy5cblx0XHRcdGxldCBwO1xuXHRcdFx0aWYgKCBkIDwgMCApIHtcblxuXHRcdFx0XHRwID0gbDEuc3RhcnQ7XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0cCA9IGwxLmVuZDtcblxuXHRcdFx0fVxuXG5cdFx0XHRsZXQgcDI7XG5cdFx0XHRpZiAoIGQyIDwgMCApIHtcblxuXHRcdFx0XHRwMiA9IGwyLnN0YXJ0O1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHAyID0gbDIuZW5kO1xuXG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGNsb3Nlc3RQb2ludCA9IHRlbXAxO1xuXHRcdFx0Y29uc3QgY2xvc2VzdFBvaW50MiA9IHRlbXAyO1xuXHRcdFx0bDEuY2xvc2VzdFBvaW50VG9Qb2ludCggcDIsIHRydWUsIHRlbXAxICk7XG5cdFx0XHRsMi5jbG9zZXN0UG9pbnRUb1BvaW50KCBwLCB0cnVlLCB0ZW1wMiApO1xuXG5cdFx0XHRpZiAoIGNsb3Nlc3RQb2ludC5kaXN0YW5jZVRvU3F1YXJlZCggcDIgKSA8PSBjbG9zZXN0UG9pbnQyLmRpc3RhbmNlVG9TcXVhcmVkKCBwICkgKSB7XG5cblx0XHRcdFx0dGFyZ2V0MS5jb3B5KCBjbG9zZXN0UG9pbnQgKTtcblx0XHRcdFx0dGFyZ2V0Mi5jb3B5KCBwMiApO1xuXHRcdFx0XHRyZXR1cm47XG5cblx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0dGFyZ2V0MS5jb3B5KCBwICk7XG5cdFx0XHRcdHRhcmdldDIuY29weSggY2xvc2VzdFBvaW50MiApO1xuXHRcdFx0XHRyZXR1cm47XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHR9O1xuXG59ICkoKTtcblxuXG5leHBvcnQgY29uc3Qgc3BoZXJlSW50ZXJzZWN0VHJpYW5nbGUgPSAoIGZ1bmN0aW9uICgpIHtcblxuXHQvLyBodHRwczovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8zNDA0Mzk1NS9kZXRlY3QtY29sbGlzaW9uLWJldHdlZW4tc3BoZXJlLWFuZC10cmlhbmdsZS1pbi10aHJlZS1qc1xuXHRjb25zdCBjbG9zZXN0UG9pbnRUZW1wID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cdGNvbnN0IHByb2plY3RlZFBvaW50VGVtcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXHRjb25zdCBwbGFuZVRlbXAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFBsYW5lKCk7XG5cdGNvbnN0IGxpbmVUZW1wID0gLyogQF9fUFVSRV9fICovIG5ldyBMaW5lMygpO1xuXHRyZXR1cm4gZnVuY3Rpb24gc3BoZXJlSW50ZXJzZWN0VHJpYW5nbGUoIHNwaGVyZSwgdHJpYW5nbGUgKSB7XG5cblx0XHRjb25zdCB7IHJhZGl1cywgY2VudGVyIH0gPSBzcGhlcmU7XG5cdFx0Y29uc3QgeyBhLCBiLCBjIH0gPSB0cmlhbmdsZTtcblxuXHRcdC8vIHBoYXNlIDFcblx0XHRsaW5lVGVtcC5zdGFydCA9IGE7XG5cdFx0bGluZVRlbXAuZW5kID0gYjtcblx0XHRjb25zdCBjbG9zZXN0UG9pbnQxID0gbGluZVRlbXAuY2xvc2VzdFBvaW50VG9Qb2ludCggY2VudGVyLCB0cnVlLCBjbG9zZXN0UG9pbnRUZW1wICk7XG5cdFx0aWYgKCBjbG9zZXN0UG9pbnQxLmRpc3RhbmNlVG8oIGNlbnRlciApIDw9IHJhZGl1cyApIHJldHVybiB0cnVlO1xuXG5cdFx0bGluZVRlbXAuc3RhcnQgPSBhO1xuXHRcdGxpbmVUZW1wLmVuZCA9IGM7XG5cdFx0Y29uc3QgY2xvc2VzdFBvaW50MiA9IGxpbmVUZW1wLmNsb3Nlc3RQb2ludFRvUG9pbnQoIGNlbnRlciwgdHJ1ZSwgY2xvc2VzdFBvaW50VGVtcCApO1xuXHRcdGlmICggY2xvc2VzdFBvaW50Mi5kaXN0YW5jZVRvKCBjZW50ZXIgKSA8PSByYWRpdXMgKSByZXR1cm4gdHJ1ZTtcblxuXHRcdGxpbmVUZW1wLnN0YXJ0ID0gYjtcblx0XHRsaW5lVGVtcC5lbmQgPSBjO1xuXHRcdGNvbnN0IGNsb3Nlc3RQb2ludDMgPSBsaW5lVGVtcC5jbG9zZXN0UG9pbnRUb1BvaW50KCBjZW50ZXIsIHRydWUsIGNsb3Nlc3RQb2ludFRlbXAgKTtcblx0XHRpZiAoIGNsb3Nlc3RQb2ludDMuZGlzdGFuY2VUbyggY2VudGVyICkgPD0gcmFkaXVzICkgcmV0dXJuIHRydWU7XG5cblx0XHQvLyBwaGFzZSAyXG5cdFx0Y29uc3QgcGxhbmUgPSB0cmlhbmdsZS5nZXRQbGFuZSggcGxhbmVUZW1wICk7XG5cdFx0Y29uc3QgZHAgPSBNYXRoLmFicyggcGxhbmUuZGlzdGFuY2VUb1BvaW50KCBjZW50ZXIgKSApO1xuXHRcdGlmICggZHAgPD0gcmFkaXVzICkge1xuXG5cdFx0XHRjb25zdCBwcCA9IHBsYW5lLnByb2plY3RQb2ludCggY2VudGVyLCBwcm9qZWN0ZWRQb2ludFRlbXAgKTtcblx0XHRcdGNvbnN0IGNwID0gdHJpYW5nbGUuY29udGFpbnNQb2ludCggcHAgKTtcblx0XHRcdGlmICggY3AgKSByZXR1cm4gdHJ1ZTtcblxuXHRcdH1cblxuXHRcdHJldHVybiBmYWxzZTtcblxuXHR9O1xuXG59ICkoKTtcbiIsICJpbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlIH0gZnJvbSAnLi4vbWF0aC9FeHRlbmRlZFRyaWFuZ2xlLmpzJztcbmltcG9ydCB7IFByaW1pdGl2ZVBvb2wgfSBmcm9tICcuL1ByaW1pdGl2ZVBvb2wuanMnO1xuXG5jbGFzcyBFeHRlbmRlZFRyaWFuZ2xlUG9vbEJhc2UgZXh0ZW5kcyBQcmltaXRpdmVQb29sIHtcblxuXHRjb25zdHJ1Y3RvcigpIHtcblxuXHRcdHN1cGVyKCAoKSA9PiBuZXcgRXh0ZW5kZWRUcmlhbmdsZSgpICk7XG5cblx0fVxuXG59XG5cbmV4cG9ydCBjb25zdCBFeHRlbmRlZFRyaWFuZ2xlUG9vbCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRXh0ZW5kZWRUcmlhbmdsZVBvb2xCYXNlKCk7XG4iLCAiaW1wb3J0IHsgVmVjdG9yMyB9IGZyb20gJ3RocmVlJztcblxuY29uc3QgdGVtcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcDEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNsb3Nlc3RQb2ludFRvUG9pbnQoXG5cdGJ2aCxcblx0cG9pbnQsXG5cdHRhcmdldCA9IHsgfSxcblx0bWluVGhyZXNob2xkID0gMCxcblx0bWF4VGhyZXNob2xkID0gSW5maW5pdHksXG4pIHtcblxuXHQvLyBlYXJseSBvdXQgaWYgdW5kZXIgbWluVGhyZXNob2xkXG5cdC8vIHNraXAgY2hlY2tpbmcgaWYgb3ZlciBtYXhUaHJlc2hvbGRcblx0Ly8gc2V0IG1pblRocmVzaG9sZCA9IG1heFRocmVzaG9sZCB0byBxdWlja2x5IGNoZWNrIGlmIGEgcG9pbnQgaXMgd2l0aGluIGEgdGhyZXNob2xkXG5cdC8vIHJldHVybnMgSW5maW5pdHkgaWYgbm8gdmFsdWUgZm91bmRcblx0Y29uc3QgbWluVGhyZXNob2xkU3EgPSBtaW5UaHJlc2hvbGQgKiBtaW5UaHJlc2hvbGQ7XG5cdGNvbnN0IG1heFRocmVzaG9sZFNxID0gbWF4VGhyZXNob2xkICogbWF4VGhyZXNob2xkO1xuXHRsZXQgY2xvc2VzdERpc3RhbmNlU3EgPSBJbmZpbml0eTtcblx0bGV0IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gbnVsbDtcblx0YnZoLnNoYXBlY2FzdChcblxuXHRcdHtcblxuXHRcdFx0Ym91bmRzVHJhdmVyc2VPcmRlcjogYm94ID0+IHtcblxuXHRcdFx0XHR0ZW1wLmNvcHkoIHBvaW50ICkuY2xhbXAoIGJveC5taW4sIGJveC5tYXggKTtcblx0XHRcdFx0cmV0dXJuIHRlbXAuZGlzdGFuY2VUb1NxdWFyZWQoIHBvaW50ICk7XG5cblx0XHRcdH0sXG5cblx0XHRcdGludGVyc2VjdHNCb3VuZHM6ICggYm94LCBpc0xlYWYsIHNjb3JlICkgPT4ge1xuXG5cdFx0XHRcdHJldHVybiBzY29yZSA8IGNsb3Nlc3REaXN0YW5jZVNxICYmIHNjb3JlIDwgbWF4VGhyZXNob2xkU3E7XG5cblx0XHRcdH0sXG5cblx0XHRcdGludGVyc2VjdHNUcmlhbmdsZTogKCB0cmksIHRyaUluZGV4ICkgPT4ge1xuXG5cdFx0XHRcdHRyaS5jbG9zZXN0UG9pbnRUb1BvaW50KCBwb2ludCwgdGVtcCApO1xuXHRcdFx0XHRjb25zdCBkaXN0U3EgPSBwb2ludC5kaXN0YW5jZVRvU3F1YXJlZCggdGVtcCApO1xuXHRcdFx0XHRpZiAoIGRpc3RTcSA8IGNsb3Nlc3REaXN0YW5jZVNxICkge1xuXG5cdFx0XHRcdFx0dGVtcDEuY29weSggdGVtcCApO1xuXHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVNxID0gZGlzdFNxO1xuXHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gdHJpSW5kZXg7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmICggZGlzdFNxIDwgbWluVGhyZXNob2xkU3EgKSB7XG5cblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSxcblxuXHRcdH1cblxuXHQpO1xuXG5cdGlmICggY2xvc2VzdERpc3RhbmNlU3EgPT09IEluZmluaXR5ICkgcmV0dXJuIG51bGw7XG5cblx0Y29uc3QgY2xvc2VzdERpc3RhbmNlID0gTWF0aC5zcXJ0KCBjbG9zZXN0RGlzdGFuY2VTcSApO1xuXG5cdGlmICggISB0YXJnZXQucG9pbnQgKSB0YXJnZXQucG9pbnQgPSB0ZW1wMS5jbG9uZSgpO1xuXHRlbHNlIHRhcmdldC5wb2ludC5jb3B5KCB0ZW1wMSApO1xuXHR0YXJnZXQuZGlzdGFuY2UgPSBjbG9zZXN0RGlzdGFuY2UsXG5cdHRhcmdldC5mYWNlSW5kZXggPSBjbG9zZXN0RGlzdGFuY2VUcmlJbmRleDtcblxuXHRyZXR1cm4gdGFyZ2V0O1xuXG59XG4iLCAiaW1wb3J0IHsgVmVjdG9yMywgVmVjdG9yMiwgVHJpYW5nbGUsIERvdWJsZVNpZGUsIEJhY2tTaWRlLCBSRVZJU0lPTiB9IGZyb20gJ3RocmVlJztcblxuY29uc3QgSVNfR1RfUkVWSVNJT05fMTY5ID0gcGFyc2VJbnQoIFJFVklTSU9OICkgPj0gMTY5O1xuY29uc3QgSVNfTFRfUkVWSVNJT05fMTYxID0gcGFyc2VJbnQoIFJFVklTSU9OICkgPD0gMTYxO1xuXG4vLyBSaXBwZWQgYW5kIG1vZGlmaWVkIEZyb20gVEhSRUUuanMgTWVzaCByYXljYXN0XG4vLyBodHRwczovL2dpdGh1Yi5jb20vbXJkb29iL3RocmVlLmpzL2Jsb2IvMGFhODdjOTk5ZmU2MWUyMTZjMTEzM2ZiYTdhOTU3NzJiNTAzZWRkZi9zcmMvb2JqZWN0cy9NZXNoLmpzI0wxMTVcbmNvbnN0IF92QSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgX3ZCID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCBfdkMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcblxuY29uc3QgX3V2QSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuY29uc3QgX3V2QiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuY29uc3QgX3V2QyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuXG5jb25zdCBfbm9ybWFsQSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgX25vcm1hbEIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IF9ub3JtYWxDID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cbmNvbnN0IF9pbnRlcnNlY3Rpb25Qb2ludCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuZnVuY3Rpb24gY2hlY2tJbnRlcnNlY3Rpb24oIHJheSwgcEEsIHBCLCBwQywgcG9pbnQsIHNpZGUsIG5lYXIsIGZhciApIHtcblxuXHRsZXQgaW50ZXJzZWN0O1xuXHRpZiAoIHNpZGUgPT09IEJhY2tTaWRlICkge1xuXG5cdFx0aW50ZXJzZWN0ID0gcmF5LmludGVyc2VjdFRyaWFuZ2xlKCBwQywgcEIsIHBBLCB0cnVlLCBwb2ludCApO1xuXG5cdH0gZWxzZSB7XG5cblx0XHRpbnRlcnNlY3QgPSByYXkuaW50ZXJzZWN0VHJpYW5nbGUoIHBBLCBwQiwgcEMsIHNpZGUgIT09IERvdWJsZVNpZGUsIHBvaW50ICk7XG5cblx0fVxuXG5cdGlmICggaW50ZXJzZWN0ID09PSBudWxsICkgcmV0dXJuIG51bGw7XG5cblx0Y29uc3QgZGlzdGFuY2UgPSByYXkub3JpZ2luLmRpc3RhbmNlVG8oIHBvaW50ICk7XG5cblx0aWYgKCBkaXN0YW5jZSA8IG5lYXIgfHwgZGlzdGFuY2UgPiBmYXIgKSByZXR1cm4gbnVsbDtcblxuXHRyZXR1cm4ge1xuXG5cdFx0ZGlzdGFuY2U6IGRpc3RhbmNlLFxuXHRcdHBvaW50OiBwb2ludC5jbG9uZSgpLFxuXG5cdH07XG5cbn1cblxuZnVuY3Rpb24gY2hlY2tCdWZmZXJHZW9tZXRyeUludGVyc2VjdGlvbiggcmF5LCBwb3NpdGlvbiwgbm9ybWFsLCB1diwgdXYxLCBhLCBiLCBjLCBzaWRlLCBuZWFyLCBmYXIgKSB7XG5cblx0X3ZBLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHBvc2l0aW9uLCBhICk7XG5cdF92Qi5mcm9tQnVmZmVyQXR0cmlidXRlKCBwb3NpdGlvbiwgYiApO1xuXHRfdkMuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggcG9zaXRpb24sIGMgKTtcblxuXHRjb25zdCBpbnRlcnNlY3Rpb24gPSBjaGVja0ludGVyc2VjdGlvbiggcmF5LCBfdkEsIF92QiwgX3ZDLCBfaW50ZXJzZWN0aW9uUG9pbnQsIHNpZGUsIG5lYXIsIGZhciApO1xuXG5cdGlmICggaW50ZXJzZWN0aW9uICkge1xuXG5cdFx0aWYgKCB1diApIHtcblxuXHRcdFx0X3V2QS5mcm9tQnVmZmVyQXR0cmlidXRlKCB1diwgYSApO1xuXHRcdFx0X3V2Qi5mcm9tQnVmZmVyQXR0cmlidXRlKCB1diwgYiApO1xuXHRcdFx0X3V2Qy5mcm9tQnVmZmVyQXR0cmlidXRlKCB1diwgYyApO1xuXG5cdFx0XHRpbnRlcnNlY3Rpb24udXYgPSBuZXcgVmVjdG9yMigpO1xuXHRcdFx0Y29uc3QgcmVzID0gVHJpYW5nbGUuZ2V0SW50ZXJwb2xhdGlvbiggX2ludGVyc2VjdGlvblBvaW50LCBfdkEsIF92QiwgX3ZDLCBfdXZBLCBfdXZCLCBfdXZDLCBpbnRlcnNlY3Rpb24udXYgKTtcblx0XHRcdGlmICggISBJU19HVF9SRVZJU0lPTl8xNjkgKSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0aW9uLnV2ID0gcmVzO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRpZiAoIHV2MSApIHtcblxuXHRcdFx0X3V2QS5mcm9tQnVmZmVyQXR0cmlidXRlKCB1djEsIGEgKTtcblx0XHRcdF91dkIuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggdXYxLCBiICk7XG5cdFx0XHRfdXZDLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2MSwgYyApO1xuXG5cdFx0XHRpbnRlcnNlY3Rpb24udXYxID0gbmV3IFZlY3RvcjIoKTtcblx0XHRcdGNvbnN0IHJlcyA9IFRyaWFuZ2xlLmdldEludGVycG9sYXRpb24oIF9pbnRlcnNlY3Rpb25Qb2ludCwgX3ZBLCBfdkIsIF92QywgX3V2QSwgX3V2QiwgX3V2QywgaW50ZXJzZWN0aW9uLnV2MSApO1xuXHRcdFx0aWYgKCAhIElTX0dUX1JFVklTSU9OXzE2OSApIHtcblxuXHRcdFx0XHRpbnRlcnNlY3Rpb24udXYxID0gcmVzO1xuXG5cdFx0XHR9XG5cblx0XHRcdGlmICggSVNfTFRfUkVWSVNJT05fMTYxICkge1xuXG5cdFx0XHRcdGludGVyc2VjdGlvbi51djIgPSBpbnRlcnNlY3Rpb24udXYxO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0XHRpZiAoIG5vcm1hbCApIHtcblxuXHRcdFx0X25vcm1hbEEuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggbm9ybWFsLCBhICk7XG5cdFx0XHRfbm9ybWFsQi5mcm9tQnVmZmVyQXR0cmlidXRlKCBub3JtYWwsIGIgKTtcblx0XHRcdF9ub3JtYWxDLmZyb21CdWZmZXJBdHRyaWJ1dGUoIG5vcm1hbCwgYyApO1xuXG5cdFx0XHRpbnRlcnNlY3Rpb24ubm9ybWFsID0gbmV3IFZlY3RvcjMoKTtcblx0XHRcdGNvbnN0IHJlcyA9IFRyaWFuZ2xlLmdldEludGVycG9sYXRpb24oIF9pbnRlcnNlY3Rpb25Qb2ludCwgX3ZBLCBfdkIsIF92QywgX25vcm1hbEEsIF9ub3JtYWxCLCBfbm9ybWFsQywgaW50ZXJzZWN0aW9uLm5vcm1hbCApO1xuXHRcdFx0aWYgKCBpbnRlcnNlY3Rpb24ubm9ybWFsLmRvdCggcmF5LmRpcmVjdGlvbiApID4gMCApIHtcblxuXHRcdFx0XHRpbnRlcnNlY3Rpb24ubm9ybWFsLm11bHRpcGx5U2NhbGFyKCAtIDEgKTtcblxuXHRcdFx0fVxuXG5cdFx0XHRpZiAoICEgSVNfR1RfUkVWSVNJT05fMTY5ICkge1xuXG5cdFx0XHRcdGludGVyc2VjdGlvbi5ub3JtYWwgPSByZXM7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdGNvbnN0IGZhY2UgPSB7XG5cdFx0XHRhOiBhLFxuXHRcdFx0YjogYixcblx0XHRcdGM6IGMsXG5cdFx0XHRub3JtYWw6IG5ldyBWZWN0b3IzKCksXG5cdFx0XHRtYXRlcmlhbEluZGV4OiAwXG5cdFx0fTtcblxuXHRcdFRyaWFuZ2xlLmdldE5vcm1hbCggX3ZBLCBfdkIsIF92QywgZmFjZS5ub3JtYWwgKTtcblxuXHRcdGludGVyc2VjdGlvbi5mYWNlID0gZmFjZTtcblx0XHRpbnRlcnNlY3Rpb24uZmFjZUluZGV4ID0gYTtcblxuXHRcdGlmICggSVNfR1RfUkVWSVNJT05fMTY5ICkge1xuXG5cdFx0XHRjb25zdCBiYXJ5Y29vcmQgPSBuZXcgVmVjdG9yMygpO1xuXHRcdFx0VHJpYW5nbGUuZ2V0QmFyeWNvb3JkKCBfaW50ZXJzZWN0aW9uUG9pbnQsIF92QSwgX3ZCLCBfdkMsIGJhcnljb29yZCApO1xuXG5cdFx0XHRpbnRlcnNlY3Rpb24uYmFyeWNvb3JkID0gYmFyeWNvb3JkO1xuXG5cdFx0fVxuXG5cdH1cblxuXHRyZXR1cm4gaW50ZXJzZWN0aW9uO1xuXG59XG5cbmZ1bmN0aW9uIGdldFNpZGUoIG1hdGVyaWFsT3JTaWRlICkge1xuXG5cdHJldHVybiBtYXRlcmlhbE9yU2lkZSAmJiBtYXRlcmlhbE9yU2lkZS5pc01hdGVyaWFsID8gbWF0ZXJpYWxPclNpZGUuc2lkZSA6IG1hdGVyaWFsT3JTaWRlO1xuXG59XG5cbi8vIGh0dHBzOi8vZ2l0aHViLmNvbS9tcmRvb2IvdGhyZWUuanMvYmxvYi8wYWE4N2M5OTlmZTYxZTIxNmMxMTMzZmJhN2E5NTc3MmI1MDNlZGRmL3NyYy9vYmplY3RzL01lc2guanMjTDI1OFxuZXhwb3J0IGZ1bmN0aW9uIGludGVyc2VjdFRyaSggZ2VvbWV0cnksIG1hdGVyaWFsT3JTaWRlLCByYXksIHRyaSwgaW50ZXJzZWN0aW9ucywgbmVhciwgZmFyICkge1xuXG5cdGNvbnN0IHRyaU9mZnNldCA9IHRyaSAqIDM7XG5cdGxldCBhID0gdHJpT2Zmc2V0ICsgMDtcblx0bGV0IGIgPSB0cmlPZmZzZXQgKyAxO1xuXHRsZXQgYyA9IHRyaU9mZnNldCArIDI7XG5cblx0Y29uc3QgeyBpbmRleCwgZ3JvdXBzIH0gPSBnZW9tZXRyeTtcblx0aWYgKCBnZW9tZXRyeS5pbmRleCApIHtcblxuXHRcdGEgPSBpbmRleC5nZXRYKCBhICk7XG5cdFx0YiA9IGluZGV4LmdldFgoIGIgKTtcblx0XHRjID0gaW5kZXguZ2V0WCggYyApO1xuXG5cdH1cblxuXHRjb25zdCB7IHBvc2l0aW9uLCBub3JtYWwsIHV2LCB1djEgfSA9IGdlb21ldHJ5LmF0dHJpYnV0ZXM7XG5cdGlmICggQXJyYXkuaXNBcnJheSggbWF0ZXJpYWxPclNpZGUgKSApIHtcblxuXHRcdC8vIGNoZWNrIHdoaWNoIGdyb3VwcyBhIHRyaWFuZ2xlIGlzIHByZXNlbnQgaW4gYW5kIHJ1biB0aGUgaW50ZXJzZWN0aW9uc1xuXHRcdC8vIFRPRE86IHdlIHNob3VsZG4ndCBuZWVkIHRvIHJ1biBhbmQgaW50ZXJzZWN0aW9uIHRlc3QgbXVsdGlwbGUgdGltZXNcblx0XHRjb25zdCBmaXJzdEluZGV4ID0gdHJpICogMztcblx0XHRmb3IgKCBsZXQgaSA9IDAsIGwgPSBncm91cHMubGVuZ3RoOyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0Y29uc3QgeyBzdGFydCwgY291bnQsIG1hdGVyaWFsSW5kZXggfSA9IGdyb3Vwc1sgaSBdO1xuXHRcdFx0aWYgKCBmaXJzdEluZGV4ID49IHN0YXJ0ICYmIGZpcnN0SW5kZXggPCBzdGFydCArIGNvdW50ICkge1xuXG5cdFx0XHRcdGNvbnN0IHNpZGUgPSBnZXRTaWRlKCBtYXRlcmlhbE9yU2lkZVsgbWF0ZXJpYWxJbmRleCBdICk7XG5cdFx0XHRcdGNvbnN0IGludGVyc2VjdGlvbiA9IGNoZWNrQnVmZmVyR2VvbWV0cnlJbnRlcnNlY3Rpb24oIHJheSwgcG9zaXRpb24sIG5vcm1hbCwgdXYsIHV2MSwgYSwgYiwgYywgc2lkZSwgbmVhciwgZmFyICk7XG5cdFx0XHRcdGlmICggaW50ZXJzZWN0aW9uICkge1xuXG5cdFx0XHRcdFx0aW50ZXJzZWN0aW9uLmZhY2VJbmRleCA9IHRyaTtcblx0XHRcdFx0XHRpbnRlcnNlY3Rpb24uZmFjZS5tYXRlcmlhbEluZGV4ID0gbWF0ZXJpYWxJbmRleDtcblxuXHRcdFx0XHRcdGlmICggaW50ZXJzZWN0aW9ucyApIHtcblxuXHRcdFx0XHRcdFx0aW50ZXJzZWN0aW9ucy5wdXNoKCBpbnRlcnNlY3Rpb24gKTtcblxuXHRcdFx0XHRcdH0gZWxzZSB7XG5cblx0XHRcdFx0XHRcdHJldHVybiBpbnRlcnNlY3Rpb247XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fSBlbHNlIHtcblxuXHRcdC8vIHJ1biB0aGUgaW50ZXJzZWN0aW9uIGZvciB0aGUgc2luZ2xlIG1hdGVyaWFsXG5cdFx0Y29uc3Qgc2lkZSA9IGdldFNpZGUoIG1hdGVyaWFsT3JTaWRlICk7XG5cdFx0Y29uc3QgaW50ZXJzZWN0aW9uID0gY2hlY2tCdWZmZXJHZW9tZXRyeUludGVyc2VjdGlvbiggcmF5LCBwb3NpdGlvbiwgbm9ybWFsLCB1diwgdXYxLCBhLCBiLCBjLCBzaWRlLCBuZWFyLCBmYXIgKTtcblx0XHRpZiAoIGludGVyc2VjdGlvbiApIHtcblxuXHRcdFx0aW50ZXJzZWN0aW9uLmZhY2VJbmRleCA9IHRyaTtcblx0XHRcdGludGVyc2VjdGlvbi5mYWNlLm1hdGVyaWFsSW5kZXggPSAwO1xuXG5cdFx0XHRpZiAoIGludGVyc2VjdGlvbnMgKSB7XG5cblx0XHRcdFx0aW50ZXJzZWN0aW9ucy5wdXNoKCBpbnRlcnNlY3Rpb24gKTtcblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRyZXR1cm4gaW50ZXJzZWN0aW9uO1xuXG5cdFx0XHR9XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiBudWxsO1xuXG59XG4iLCAiLyoqIEBpbXBvcnQgeyBCdWZmZXJHZW9tZXRyeSB9IGZyb20gJ3RocmVlJyAqL1xuaW1wb3J0IHsgVmVjdG9yMiwgVmVjdG9yMywgVHJpYW5nbGUgfSBmcm9tICd0aHJlZSc7XG5cbi8vIHNldHMgdGhlIHZlcnRpY2VzIG9mIHRyaWFuZ2xlIGB0cmlgIHdpdGggdGhlIDMgdmVydGljZXMgYWZ0ZXIgaVxuZXhwb3J0IGZ1bmN0aW9uIHNldFRyaWFuZ2xlKCB0cmksIGksIGluZGV4LCBwb3MgKSB7XG5cblx0Y29uc3QgdGEgPSB0cmkuYTtcblx0Y29uc3QgdGIgPSB0cmkuYjtcblx0Y29uc3QgdGMgPSB0cmkuYztcblxuXHRsZXQgaTAgPSBpO1xuXHRsZXQgaTEgPSBpICsgMTtcblx0bGV0IGkyID0gaSArIDI7XG5cdGlmICggaW5kZXggKSB7XG5cblx0XHRpMCA9IGluZGV4LmdldFgoIGkwICk7XG5cdFx0aTEgPSBpbmRleC5nZXRYKCBpMSApO1xuXHRcdGkyID0gaW5kZXguZ2V0WCggaTIgKTtcblxuXHR9XG5cblx0dGEueCA9IHBvcy5nZXRYKCBpMCApO1xuXHR0YS55ID0gcG9zLmdldFkoIGkwICk7XG5cdHRhLnogPSBwb3MuZ2V0WiggaTAgKTtcblxuXHR0Yi54ID0gcG9zLmdldFgoIGkxICk7XG5cdHRiLnkgPSBwb3MuZ2V0WSggaTEgKTtcblx0dGIueiA9IHBvcy5nZXRaKCBpMSApO1xuXG5cdHRjLnggPSBwb3MuZ2V0WCggaTIgKTtcblx0dGMueSA9IHBvcy5nZXRZKCBpMiApO1xuXHR0Yy56ID0gcG9zLmdldFooIGkyICk7XG5cbn1cblxuY29uc3QgdGVtcFYxID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wVjIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXBWMyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcFVWMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuY29uc3QgdGVtcFVWMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuY29uc3QgdGVtcFVWMyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMigpO1xuXG4vKipcbiAqIEB0eXBlZGVmIHtPYmplY3R9IEhpdFRyaWFuZ2xlSW5mb1xuICogQHByb3BlcnR5IHt7IGE6IG51bWJlciwgYjogbnVtYmVyLCBjOiBudW1iZXIsIG1hdGVyaWFsSW5kZXg6IG51bWJlciwgbm9ybWFsOiBWZWN0b3IzIH19IGZhY2VcbiAqICAgVHJpYW5nbGUgdmVydGV4IGluZGljZXMsIG1hdGVyaWFsIGluZGV4LCBhbmQgZmFjZSBub3JtYWwuXG4gKiBAcHJvcGVydHkge1ZlY3RvcjJ8bnVsbH0gdXYgLSBVViBjb29yZGluYXRlcyBhdCB0aGUgaGl0IHBvaW50LCBvciBgbnVsbGAgaWYgbm8gVVYgYXR0cmlidXRlIGlzIHByZXNlbnQuXG4gKiBAcHJvcGVydHkge1ZlY3RvcjN9IGJhcnljb29yZCAtIEJhcnljZW50cmljIGNvb3JkaW5hdGVzIG9mIHRoZSBoaXQgcG9pbnQgd2l0aGluIHRoZSB0cmlhbmdsZS5cbiAqL1xuXG4vKipcbiAqIENvbXB1dGVzIGhpdC1wb2ludCBpbmZvcm1hdGlvbiBmb3IgYSBwb2ludCBvbiBhIHRyaWFuZ2xlIHdpdGhpbiBhIGBCdWZmZXJHZW9tZXRyeWAuIFJldHVybnNcbiAqIHRoZSBmYWNlIHZlcnRleCBpbmRpY2VzLCBmYWNlIG5vcm1hbCwgbWF0ZXJpYWwgaW5kZXgsIFVWIGNvb3JkaW5hdGVzLCBhbmQgYmFyeWNlbnRyaWMgY29vcmRpbmF0ZXMuXG4gKiBVc2VmdWwgZm9yIHJldHJpZXZpbmcgZGV0YWlsZWQgaGl0IGRhdGEgYWZ0ZXIgYSBjYWxsIHRvIGBNZXNoQlZILmNsb3Nlc3RQb2ludFRvUG9pbnRgIG9yXG4gKiBgTWVzaEJWSC5jbG9zZXN0UG9pbnRUb0dlb21ldHJ5YC5cbiAqXG4gKiBAc2VjdGlvbiBGdW5jdGlvbnNcbiAqIEBwYXJhbSB7VmVjdG9yM30gcG9pbnQgLSBUaGUgcG9pbnQgb24gdGhlIHRyaWFuZ2xlIHN1cmZhY2UgKGluIHRoZSBnZW9tZXRyeSdzIGxvY2FsIHNwYWNlKS5cbiAqIEBwYXJhbSB7QnVmZmVyR2VvbWV0cnl9IGdlb21ldHJ5IC0gVGhlIGdlb21ldHJ5IGNvbnRhaW5pbmcgdGhlIHRyaWFuZ2xlLlxuICogQHBhcmFtIHtudW1iZXJ9IHRyaWFuZ2xlSW5kZXggLSBUaGUgaW5kZXggb2YgdGhlIHRyaWFuZ2xlIHdpdGhpbiB0aGUgZ2VvbWV0cnkuXG4gKiBAcGFyYW0ge0hpdFRyaWFuZ2xlSW5mb30gW3RhcmdldF0gLSBPcHRpb25hbCBvYmplY3QgdG8gd3JpdGUgcmVzdWx0cyBpbnRvLiBSZXVzZXMgZXhpc3RpbmdcbiAqICAgYGZhY2VgLCBgdXZgLCBhbmQgYGJhcnljb29yZGAgc3ViLW9iamVjdHMgaWYgcHJlc2VudC5cbiAqIEByZXR1cm5zIHtIaXRUcmlhbmdsZUluZm99XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRUcmlhbmdsZUhpdFBvaW50SW5mbyggcG9pbnQsIGdlb21ldHJ5LCB0cmlhbmdsZUluZGV4LCB0YXJnZXQgKSB7XG5cblx0Y29uc3QgaW5kaWNlcyA9IGdlb21ldHJ5LmdldEluZGV4KCkuYXJyYXk7XG5cdGNvbnN0IHBvc2l0aW9ucyA9IGdlb21ldHJ5LmdldEF0dHJpYnV0ZSggJ3Bvc2l0aW9uJyApO1xuXHRjb25zdCB1dnMgPSBnZW9tZXRyeS5nZXRBdHRyaWJ1dGUoICd1dicgKTtcblxuXHRjb25zdCBhID0gaW5kaWNlc1sgdHJpYW5nbGVJbmRleCAqIDMgXTtcblx0Y29uc3QgYiA9IGluZGljZXNbIHRyaWFuZ2xlSW5kZXggKiAzICsgMSBdO1xuXHRjb25zdCBjID0gaW5kaWNlc1sgdHJpYW5nbGVJbmRleCAqIDMgKyAyIF07XG5cblx0dGVtcFYxLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHBvc2l0aW9ucywgYSApO1xuXHR0ZW1wVjIuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggcG9zaXRpb25zLCBiICk7XG5cdHRlbXBWMy5mcm9tQnVmZmVyQXR0cmlidXRlKCBwb3NpdGlvbnMsIGMgKTtcblxuXHQvLyBmaW5kIHRoZSBhc3NvY2lhdGVkIG1hdGVyaWFsIGluZGV4XG5cdGxldCBtYXRlcmlhbEluZGV4ID0gMDtcblx0Y29uc3QgZ3JvdXBzID0gZ2VvbWV0cnkuZ3JvdXBzO1xuXHRjb25zdCBmaXJzdFZlcnRleEluZGV4ID0gdHJpYW5nbGVJbmRleCAqIDM7XG5cdGZvciAoIGxldCBpID0gMCwgbCA9IGdyb3Vwcy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0Y29uc3QgZ3JvdXAgPSBncm91cHNbIGkgXTtcblx0XHRjb25zdCB7IHN0YXJ0LCBjb3VudCB9ID0gZ3JvdXA7XG5cdFx0aWYgKCBmaXJzdFZlcnRleEluZGV4ID49IHN0YXJ0ICYmIGZpcnN0VmVydGV4SW5kZXggPCBzdGFydCArIGNvdW50ICkge1xuXG5cdFx0XHRtYXRlcmlhbEluZGV4ID0gZ3JvdXAubWF0ZXJpYWxJbmRleDtcblx0XHRcdGJyZWFrO1xuXG5cdFx0fVxuXG5cdH1cblxuXHQvLyBleHRyYWN0IGJhcnljb29yZFxuXHRjb25zdCBiYXJ5Y29vcmQgPSB0YXJnZXQgJiYgdGFyZ2V0LmJhcnljb29yZCA/IHRhcmdldC5iYXJ5Y29vcmQgOiBuZXcgVmVjdG9yMygpO1xuXHRUcmlhbmdsZS5nZXRCYXJ5Y29vcmQoIHBvaW50LCB0ZW1wVjEsIHRlbXBWMiwgdGVtcFYzLCBiYXJ5Y29vcmQgKTtcblxuXHQvLyBleHRyYWN0IHV2c1xuXHRsZXQgdXYgPSBudWxsO1xuXHRpZiAoIHV2cyApIHtcblxuXHRcdHRlbXBVVjEuZnJvbUJ1ZmZlckF0dHJpYnV0ZSggdXZzLCBhICk7XG5cdFx0dGVtcFVWMi5mcm9tQnVmZmVyQXR0cmlidXRlKCB1dnMsIGIgKTtcblx0XHR0ZW1wVVYzLmZyb21CdWZmZXJBdHRyaWJ1dGUoIHV2cywgYyApO1xuXG5cdFx0aWYgKCB0YXJnZXQgJiYgdGFyZ2V0LnV2ICkgdXYgPSB0YXJnZXQudXY7XG5cdFx0ZWxzZSB1diA9IG5ldyBWZWN0b3IyKCk7XG5cblx0XHRUcmlhbmdsZS5nZXRJbnRlcnBvbGF0aW9uKCBwb2ludCwgdGVtcFYxLCB0ZW1wVjIsIHRlbXBWMywgdGVtcFVWMSwgdGVtcFVWMiwgdGVtcFVWMywgdXYgKTtcblxuXHR9XG5cblx0Ly8gYWRqdXN0IHRoZSBwcm92aWRlZCB0YXJnZXQgb3IgY3JlYXRlIGEgbmV3IG9uZVxuXHRpZiAoIHRhcmdldCApIHtcblxuXHRcdGlmICggISB0YXJnZXQuZmFjZSApIHRhcmdldC5mYWNlID0geyB9O1xuXHRcdHRhcmdldC5mYWNlLmEgPSBhO1xuXHRcdHRhcmdldC5mYWNlLmIgPSBiO1xuXHRcdHRhcmdldC5mYWNlLmMgPSBjO1xuXHRcdHRhcmdldC5mYWNlLm1hdGVyaWFsSW5kZXggPSBtYXRlcmlhbEluZGV4O1xuXHRcdGlmICggISB0YXJnZXQuZmFjZS5ub3JtYWwgKSB0YXJnZXQuZmFjZS5ub3JtYWwgPSBuZXcgVmVjdG9yMygpO1xuXHRcdFRyaWFuZ2xlLmdldE5vcm1hbCggdGVtcFYxLCB0ZW1wVjIsIHRlbXBWMywgdGFyZ2V0LmZhY2Uubm9ybWFsICk7XG5cblx0XHRpZiAoIHV2ICkgdGFyZ2V0LnV2ID0gdXY7XG5cdFx0dGFyZ2V0LmJhcnljb29yZCA9IGJhcnljb29yZDtcblxuXHRcdHJldHVybiB0YXJnZXQ7XG5cblx0fSBlbHNlIHtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRmYWNlOiB7XG5cdFx0XHRcdGE6IGEsXG5cdFx0XHRcdGI6IGIsXG5cdFx0XHRcdGM6IGMsXG5cdFx0XHRcdG1hdGVyaWFsSW5kZXg6IG1hdGVyaWFsSW5kZXgsXG5cdFx0XHRcdG5vcm1hbDogVHJpYW5nbGUuZ2V0Tm9ybWFsKCB0ZW1wVjEsIHRlbXBWMiwgdGVtcFYzLCBuZXcgVmVjdG9yMygpIClcblx0XHRcdH0sXG5cdFx0XHR1djogdXYsXG5cdFx0XHRiYXJ5Y29vcmQ6IGJhcnljb29yZCxcblx0XHR9O1xuXG5cdH1cblxufVxuIiwgImltcG9ydCB7IGludGVyc2VjdFRyaSB9IGZyb20gJy4uLy4uL3V0aWxzL1RocmVlUmF5SW50ZXJzZWN0VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcIml0ZXJhdGlvblV0aWxzLnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuZnVuY3Rpb24gaW50ZXJzZWN0VHJpcyggYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBvZmZzZXQsIGNvdW50LCBpbnRlcnNlY3Rpb25zLCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSwgX2luZGlyZWN0QnVmZmVyIH0gPSBidmg7XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBlbmQgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGVuZDsgaSArKyApIHtcblxuXG5cdFx0aW50ZXJzZWN0VHJpKCBnZW9tZXRyeSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaSwgaW50ZXJzZWN0aW9ucywgbmVhciwgZmFyICk7XG5cblxuXHR9XG5cbn1cblxuZnVuY3Rpb24gaW50ZXJzZWN0Q2xvc2VzdFRyaSggYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBvZmZzZXQsIGNvdW50LCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSwgX2luZGlyZWN0QnVmZmVyIH0gPSBidmg7XG5cdGxldCBkaXN0ID0gSW5maW5pdHk7XG5cdGxldCByZXMgPSBudWxsO1xuXHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgZW5kID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBlbmQ7IGkgKysgKSB7XG5cblx0XHRsZXQgaW50ZXJzZWN0aW9uO1xuXG5cdFx0aW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0VHJpKCBnZW9tZXRyeSwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaSwgbnVsbCwgbmVhciwgZmFyICk7XG5cblxuXHRcdGlmICggaW50ZXJzZWN0aW9uICYmIGludGVyc2VjdGlvbi5kaXN0YW5jZSA8IGRpc3QgKSB7XG5cblx0XHRcdHJlcyA9IGludGVyc2VjdGlvbjtcblx0XHRcdGRpc3QgPSBpbnRlcnNlY3Rpb24uZGlzdGFuY2U7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiByZXM7XG5cbn1cblxuZnVuY3Rpb24gaXRlcmF0ZU92ZXJUcmlhbmdsZXMoXG5cdG9mZnNldCxcblx0Y291bnQsXG5cdGJ2aCxcblx0aW50ZXJzZWN0c1RyaWFuZ2xlRnVuYyxcblx0Y29udGFpbmVkLFxuXHRkZXB0aCxcblx0dHJpYW5nbGVcbikge1xuXG5cdGNvbnN0IHsgZ2VvbWV0cnkgfSA9IGJ2aDtcblx0Y29uc3QgeyBpbmRleCB9ID0gZ2VvbWV0cnk7XG5cdGNvbnN0IHBvcyA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gY291bnQgKyBvZmZzZXQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0bGV0IHRyaTtcblxuXHRcdHRyaSA9IGk7XG5cblx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUsIHRyaSAqIDMsIGluZGV4LCBwb3MgKTtcblx0XHR0cmlhbmdsZS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRpZiAoIGludGVyc2VjdHNUcmlhbmdsZUZ1bmMoIHRyaWFuZ2xlLCB0cmksIGNvbnRhaW5lZCwgZGVwdGggKSApIHtcblxuXHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiBmYWxzZTtcblxufVxuXG5leHBvcnQgeyBpbnRlcnNlY3RDbG9zZXN0VHJpLCBpbnRlcnNlY3RUcmlzLCBpdGVyYXRlT3ZlclRyaWFuZ2xlcyB9O1xuIiwgImltcG9ydCB7IFVJTlQzMl9QRVJfTk9ERSwgQllURVNfUEVSX05PREUgfSBmcm9tICcuLi9Db25zdGFudHMuanMnO1xuaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJyZWZpdC50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmZ1bmN0aW9uIHJlZml0KCBidmgsIG5vZGVJbmRpY2VzID0gbnVsbCApIHtcblxuXHRpZiAoIG5vZGVJbmRpY2VzICYmIEFycmF5LmlzQXJyYXkoIG5vZGVJbmRpY2VzICkgKSB7XG5cblx0XHRub2RlSW5kaWNlcyA9IG5ldyBTZXQoIG5vZGVJbmRpY2VzICk7XG5cblx0fVxuXG5cdGNvbnN0IGdlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRjb25zdCBpbmRleEFyciA9IGdlb21ldHJ5LmluZGV4ID8gZ2VvbWV0cnkuaW5kZXguYXJyYXkgOiBudWxsO1xuXHRjb25zdCBwb3NBdHRyID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblxuXHRsZXQgYnVmZmVyLCB1aW50MzJBcnJheSwgdWludDE2QXJyYXksIGZsb2F0MzJBcnJheTtcblx0bGV0IGJ5dGVPZmZzZXQgPSAwO1xuXHRjb25zdCByb290cyA9IGJ2aC5fcm9vdHM7XG5cdGZvciAoIGxldCBpID0gMCwgbCA9IHJvb3RzLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRidWZmZXIgPSByb290c1sgaSBdO1xuXHRcdHVpbnQzMkFycmF5ID0gbmV3IFVpbnQzMkFycmF5KCBidWZmZXIgKTtcblx0XHR1aW50MTZBcnJheSA9IG5ldyBVaW50MTZBcnJheSggYnVmZmVyICk7XG5cdFx0ZmxvYXQzMkFycmF5ID0gbmV3IEZsb2F0MzJBcnJheSggYnVmZmVyICk7XG5cblx0XHRfdHJhdmVyc2UoIDAsIGJ5dGVPZmZzZXQgKTtcblx0XHRieXRlT2Zmc2V0ICs9IGJ1ZmZlci5ieXRlTGVuZ3RoO1xuXG5cdH1cblxuXHRmdW5jdGlvbiBfdHJhdmVyc2UoIG5vZGVJbmRleDMyLCBieXRlT2Zmc2V0LCBmb3JjZSA9IGZhbHNlICkge1xuXG5cdFx0Y29uc3Qgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cdFx0aWYgKCBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKSApIHtcblxuXHRcdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cdFx0XHRsZXQgbWlueCA9IEluZmluaXR5O1xuXHRcdFx0bGV0IG1pbnkgPSBJbmZpbml0eTtcblx0XHRcdGxldCBtaW56ID0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eCA9IC0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eSA9IC0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWF4eiA9IC0gSW5maW5pdHk7XG5cblxuXHRcdFx0Zm9yICggbGV0IGkgPSAzICogb2Zmc2V0LCBsID0gMyAqICggb2Zmc2V0ICsgY291bnQgKTsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdFx0bGV0IGluZGV4ID0gaW5kZXhBcnJbIGkgXTtcblx0XHRcdFx0Y29uc3QgeCA9IHBvc0F0dHIuZ2V0WCggaW5kZXggKTtcblx0XHRcdFx0Y29uc3QgeSA9IHBvc0F0dHIuZ2V0WSggaW5kZXggKTtcblx0XHRcdFx0Y29uc3QgeiA9IHBvc0F0dHIuZ2V0WiggaW5kZXggKTtcblxuXHRcdFx0XHRpZiAoIHggPCBtaW54ICkgbWlueCA9IHg7XG5cdFx0XHRcdGlmICggeCA+IG1heHggKSBtYXh4ID0geDtcblxuXHRcdFx0XHRpZiAoIHkgPCBtaW55ICkgbWlueSA9IHk7XG5cdFx0XHRcdGlmICggeSA+IG1heHkgKSBtYXh5ID0geTtcblxuXHRcdFx0XHRpZiAoIHogPCBtaW56ICkgbWlueiA9IHo7XG5cdFx0XHRcdGlmICggeiA+IG1heHogKSBtYXh6ID0gejtcblxuXHRcdFx0fVxuXG5cblx0XHRcdGlmIChcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDAgXSAhPT0gbWlueCB8fFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMSBdICE9PSBtaW55IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAyIF0gIT09IG1pbnogfHxcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMyBdICE9PSBtYXh4IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyA0IF0gIT09IG1heHkgfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDUgXSAhPT0gbWF4elxuXHRcdFx0KSB7XG5cblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDAgXSA9IG1pbng7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAxIF0gPSBtaW55O1xuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMiBdID0gbWluejtcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMyBdID0gbWF4eDtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDQgXSA9IG1heHk7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyA1IF0gPSBtYXh6O1xuXG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0Y29uc3QgbGVmdCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRcdGNvbnN0IHJpZ2h0ID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHRcdC8vIHRoZSBpZGVudGlmeWluZyBub2RlIGluZGljZXMgcHJvdmlkZWQgYnkgdGhlIHNoYXBlY2FzdCBmdW5jdGlvbiBpbmNsdWRlIG9mZnNldHMgb2YgYWxsXG5cdFx0XHQvLyByb290IGJ1ZmZlcnMgdG8gZ3VhcmFudGVlIHRoZXkncmUgdW5pcXVlIGJldHdlZW4gcm9vdHMgc28gb2Zmc2V0IGxlZnQgYW5kIHJpZ2h0IGluZGljZXMgaGVyZS5cblx0XHRcdGxldCBmb3JjZUNoaWxkcmVuID0gZm9yY2U7XG5cdFx0XHRsZXQgaW5jbHVkZXNMZWZ0ID0gZmFsc2U7XG5cdFx0XHRsZXQgaW5jbHVkZXNSaWdodCA9IGZhbHNlO1xuXG5cdFx0XHRpZiAoIG5vZGVJbmRpY2VzICkge1xuXG5cdFx0XHRcdC8vIGlmIHdlIHNlZSB0aGF0IG5laXRoZXIgdGhlIGxlZnQgb3IgcmlnaHQgY2hpbGQgYXJlIGluY2x1ZGVkIGluIHRoZSBzZXQgdGhhdCBuZWVkIHRvIGJlIHVwZGF0ZWRcblx0XHRcdFx0Ly8gdGhlbiB3ZSBhc3N1bWUgdGhhdCBhbGwgY2hpbGRyZW4gbmVlZCB0byBiZSB1cGRhdGVkLlxuXHRcdFx0XHRpZiAoICEgZm9yY2VDaGlsZHJlbiApIHtcblxuXHRcdFx0XHRcdGNvbnN0IGxlZnROb2RlSWQgPSBsZWZ0IC8gVUlOVDMyX1BFUl9OT0RFICsgYnl0ZU9mZnNldCAvIEJZVEVTX1BFUl9OT0RFO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0Tm9kZUlkID0gcmlnaHQgLyBVSU5UMzJfUEVSX05PREUgKyBieXRlT2Zmc2V0IC8gQllURVNfUEVSX05PREU7XG5cdFx0XHRcdFx0aW5jbHVkZXNMZWZ0ID0gbm9kZUluZGljZXMuaGFzKCBsZWZ0Tm9kZUlkICk7XG5cdFx0XHRcdFx0aW5jbHVkZXNSaWdodCA9IG5vZGVJbmRpY2VzLmhhcyggcmlnaHROb2RlSWQgKTtcblx0XHRcdFx0XHRmb3JjZUNoaWxkcmVuID0gISBpbmNsdWRlc0xlZnQgJiYgISBpbmNsdWRlc1JpZ2h0O1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRpbmNsdWRlc0xlZnQgPSB0cnVlO1xuXHRcdFx0XHRpbmNsdWRlc1JpZ2h0ID0gdHJ1ZTtcblxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB0cmF2ZXJzZUxlZnQgPSBmb3JjZUNoaWxkcmVuIHx8IGluY2x1ZGVzTGVmdDtcblx0XHRcdGNvbnN0IHRyYXZlcnNlUmlnaHQgPSBmb3JjZUNoaWxkcmVuIHx8IGluY2x1ZGVzUmlnaHQ7XG5cblx0XHRcdGxldCBsZWZ0Q2hhbmdlID0gZmFsc2U7XG5cdFx0XHRpZiAoIHRyYXZlcnNlTGVmdCApIHtcblxuXHRcdFx0XHRsZWZ0Q2hhbmdlID0gX3RyYXZlcnNlKCBsZWZ0LCBieXRlT2Zmc2V0LCBmb3JjZUNoaWxkcmVuICk7XG5cblx0XHRcdH1cblxuXHRcdFx0bGV0IHJpZ2h0Q2hhbmdlID0gZmFsc2U7XG5cdFx0XHRpZiAoIHRyYXZlcnNlUmlnaHQgKSB7XG5cblx0XHRcdFx0cmlnaHRDaGFuZ2UgPSBfdHJhdmVyc2UoIHJpZ2h0LCBieXRlT2Zmc2V0LCBmb3JjZUNoaWxkcmVuICk7XG5cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZGlkQ2hhbmdlID0gbGVmdENoYW5nZSB8fCByaWdodENoYW5nZTtcblx0XHRcdGlmICggZGlkQ2hhbmdlICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBsZWZ0X2kgPSBsZWZ0ICsgaTtcblx0XHRcdFx0XHRjb25zdCByaWdodF9pID0gcmlnaHQgKyBpO1xuXHRcdFx0XHRcdGNvbnN0IG1pbkxlZnRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgbGVmdF9pIF07XG5cdFx0XHRcdFx0Y29uc3QgbWF4TGVmdFZhbHVlID0gZmxvYXQzMkFycmF5WyBsZWZ0X2kgKyAzIF07XG5cdFx0XHRcdFx0Y29uc3QgbWluUmlnaHRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgcmlnaHRfaSBdO1xuXHRcdFx0XHRcdGNvbnN0IG1heFJpZ2h0VmFsdWUgPSBmbG9hdDMyQXJyYXlbIHJpZ2h0X2kgKyAzIF07XG5cblx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSBdID0gbWluTGVmdFZhbHVlIDwgbWluUmlnaHRWYWx1ZSA/IG1pbkxlZnRWYWx1ZSA6IG1pblJpZ2h0VmFsdWU7XG5cdFx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIGkgKyAzIF0gPSBtYXhMZWZ0VmFsdWUgPiBtYXhSaWdodFZhbHVlID8gbWF4TGVmdFZhbHVlIDogbWF4UmlnaHRWYWx1ZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGRpZENoYW5nZTtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuZXhwb3J0IHsgcmVmaXQgfTtcbiIsICJcbmV4cG9ydCBmdW5jdGlvbiBpbnRlcnNlY3RzTm9kZUJvdW5kcyggbm9kZUluZGV4MzIsIGFycmF5LCByYXksIG5lYXIsIGZhciApIHtcblxuXHQvLyBUaGlzIGZ1bmN0aW9uIHBlcmZvcm1zIGludGVyc2VjdGlvbiB0ZXN0cyBzaW1pbGFyIHRvIFJheS5pbnRlcnNlY3RCb3ggaW4gdGhyZWUuanMsXG5cdC8vIHdpdGggdGhlIGRpZmZlcmVuY2UgdGhhdCB0aGUgYm94IHZhbHVlcyBhcmUgcmVhZCBmcm9tIGFuIGFycmF5IHRvIGltcHJvdmUgcGVyZm9ybWFuY2UuXG5cblx0bGV0IHRtaW4sIHRtYXgsIHR5bWluLCB0eW1heCwgdHptaW4sIHR6bWF4O1xuXG5cdGNvbnN0IGludmRpcnggPSAxIC8gcmF5LmRpcmVjdGlvbi54LFxuXHRcdGludmRpcnkgPSAxIC8gcmF5LmRpcmVjdGlvbi55LFxuXHRcdGludmRpcnogPSAxIC8gcmF5LmRpcmVjdGlvbi56O1xuXG5cdGNvbnN0IG94ID0gcmF5Lm9yaWdpbi54O1xuXHRjb25zdCBveSA9IHJheS5vcmlnaW4ueTtcblx0Y29uc3Qgb3ogPSByYXkub3JpZ2luLno7XG5cblx0bGV0IG1pbnggPSBhcnJheVsgbm9kZUluZGV4MzIgXTtcblx0bGV0IG1heHggPSBhcnJheVsgbm9kZUluZGV4MzIgKyAzIF07XG5cblx0bGV0IG1pbnkgPSBhcnJheVsgbm9kZUluZGV4MzIgKyAxIF07XG5cdGxldCBtYXh5ID0gYXJyYXlbIG5vZGVJbmRleDMyICsgMyArIDEgXTtcblxuXHRsZXQgbWlueiA9IGFycmF5WyBub2RlSW5kZXgzMiArIDIgXTtcblx0bGV0IG1heHogPSBhcnJheVsgbm9kZUluZGV4MzIgKyAzICsgMiBdO1xuXG5cdGlmICggaW52ZGlyeCA+PSAwICkge1xuXG5cdFx0dG1pbiA9ICggbWlueCAtIG94ICkgKiBpbnZkaXJ4O1xuXHRcdHRtYXggPSAoIG1heHggLSBveCApICogaW52ZGlyeDtcblxuXHR9IGVsc2Uge1xuXG5cdFx0dG1pbiA9ICggbWF4eCAtIG94ICkgKiBpbnZkaXJ4O1xuXHRcdHRtYXggPSAoIG1pbnggLSBveCApICogaW52ZGlyeDtcblxuXHR9XG5cblx0aWYgKCBpbnZkaXJ5ID49IDAgKSB7XG5cblx0XHR0eW1pbiA9ICggbWlueSAtIG95ICkgKiBpbnZkaXJ5O1xuXHRcdHR5bWF4ID0gKCBtYXh5IC0gb3kgKSAqIGludmRpcnk7XG5cblx0fSBlbHNlIHtcblxuXHRcdHR5bWluID0gKCBtYXh5IC0gb3kgKSAqIGludmRpcnk7XG5cdFx0dHltYXggPSAoIG1pbnkgLSBveSApICogaW52ZGlyeTtcblxuXHR9XG5cblx0aWYgKCAoIHRtaW4gPiB0eW1heCApIHx8ICggdHltaW4gPiB0bWF4ICkgKSByZXR1cm4gZmFsc2U7XG5cblx0aWYgKCB0eW1pbiA+IHRtaW4gfHwgaXNOYU4oIHRtaW4gKSApIHRtaW4gPSB0eW1pbjtcblxuXHRpZiAoIHR5bWF4IDwgdG1heCB8fCBpc05hTiggdG1heCApICkgdG1heCA9IHR5bWF4O1xuXG5cdGlmICggaW52ZGlyeiA+PSAwICkge1xuXG5cdFx0dHptaW4gPSAoIG1pbnogLSBveiApICogaW52ZGlyejtcblx0XHR0em1heCA9ICggbWF4eiAtIG96ICkgKiBpbnZkaXJ6O1xuXG5cdH0gZWxzZSB7XG5cblx0XHR0em1pbiA9ICggbWF4eiAtIG96ICkgKiBpbnZkaXJ6O1xuXHRcdHR6bWF4ID0gKCBtaW56IC0gb3ogKSAqIGludmRpcno7XG5cblx0fVxuXG5cdGlmICggKCB0bWluID4gdHptYXggKSB8fCAoIHR6bWluID4gdG1heCApICkgcmV0dXJuIGZhbHNlO1xuXG5cdGlmICggdHptaW4gPiB0bWluIHx8IHRtaW4gIT09IHRtaW4gKSB0bWluID0gdHptaW47XG5cblx0aWYgKCB0em1heCA8IHRtYXggfHwgdG1heCAhPT0gdG1heCApIHRtYXggPSB0em1heDtcblxuXHQvL3JldHVybiBwb2ludCBjbG9zZXN0IHRvIHRoZSByYXkgKHBvc2l0aXZlIHNpZGUpXG5cblx0cmV0dXJuIHRtaW4gPD0gZmFyICYmIHRtYXggPj0gbmVhcjtcblxufVxuIiwgImltcG9ydCB7IGludGVyc2VjdFRyaSB9IGZyb20gJy4uLy4uL3V0aWxzL1RocmVlUmF5SW50ZXJzZWN0VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcIml0ZXJhdGlvblV0aWxzLnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuZnVuY3Rpb24gaW50ZXJzZWN0VHJpc19pbmRpcmVjdCggYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBvZmZzZXQsIGNvdW50LCBpbnRlcnNlY3Rpb25zLCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSwgX2luZGlyZWN0QnVmZmVyIH0gPSBidmg7XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBlbmQgPSBvZmZzZXQgKyBjb3VudDsgaSA8IGVuZDsgaSArKyApIHtcblxuXHRcdGxldCB2aSA9IF9pbmRpcmVjdEJ1ZmZlciA/IF9pbmRpcmVjdEJ1ZmZlclsgaSBdIDogaTtcblx0XHRpbnRlcnNlY3RUcmkoIGdlb21ldHJ5LCBtYXRlcmlhbE9yU2lkZSwgcmF5LCB2aSwgaW50ZXJzZWN0aW9ucywgbmVhciwgZmFyICk7XG5cblxuXHR9XG5cbn1cblxuZnVuY3Rpb24gaW50ZXJzZWN0Q2xvc2VzdFRyaV9pbmRpcmVjdCggYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBvZmZzZXQsIGNvdW50LCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBnZW9tZXRyeSwgX2luZGlyZWN0QnVmZmVyIH0gPSBidmg7XG5cdGxldCBkaXN0ID0gSW5maW5pdHk7XG5cdGxldCByZXMgPSBudWxsO1xuXHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgZW5kID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBlbmQ7IGkgKysgKSB7XG5cblx0XHRsZXQgaW50ZXJzZWN0aW9uO1xuXHRcdGludGVyc2VjdGlvbiA9IGludGVyc2VjdFRyaSggZ2VvbWV0cnksIG1hdGVyaWFsT3JTaWRlLCByYXksIF9pbmRpcmVjdEJ1ZmZlciA/IF9pbmRpcmVjdEJ1ZmZlclsgaSBdIDogaSwgbnVsbCwgbmVhciwgZmFyICk7XG5cblxuXHRcdGlmICggaW50ZXJzZWN0aW9uICYmIGludGVyc2VjdGlvbi5kaXN0YW5jZSA8IGRpc3QgKSB7XG5cblx0XHRcdHJlcyA9IGludGVyc2VjdGlvbjtcblx0XHRcdGRpc3QgPSBpbnRlcnNlY3Rpb24uZGlzdGFuY2U7XG5cblx0XHR9XG5cblx0fVxuXG5cdHJldHVybiByZXM7XG5cbn1cblxuZnVuY3Rpb24gaXRlcmF0ZU92ZXJUcmlhbmdsZXNfaW5kaXJlY3QoXG5cdG9mZnNldCxcblx0Y291bnQsXG5cdGJ2aCxcblx0aW50ZXJzZWN0c1RyaWFuZ2xlRnVuYyxcblx0Y29udGFpbmVkLFxuXHRkZXB0aCxcblx0dHJpYW5nbGVcbikge1xuXG5cdGNvbnN0IHsgZ2VvbWV0cnkgfSA9IGJ2aDtcblx0Y29uc3QgeyBpbmRleCB9ID0gZ2VvbWV0cnk7XG5cdGNvbnN0IHBvcyA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gY291bnQgKyBvZmZzZXQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0bGV0IHRyaTtcblx0XHR0cmkgPSBidmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkgKTtcblxuXHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgdHJpICogMywgaW5kZXgsIHBvcyApO1xuXHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdGlmICggaW50ZXJzZWN0c1RyaWFuZ2xlRnVuYyggdHJpYW5nbGUsIHRyaSwgY29udGFpbmVkLCBkZXB0aCApICkge1xuXG5cdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdH1cblxuXHR9XG5cblx0cmV0dXJuIGZhbHNlO1xuXG59XG5cbmV4cG9ydCB7IGludGVyc2VjdENsb3Nlc3RUcmlfaW5kaXJlY3QsIGludGVyc2VjdFRyaXNfaW5kaXJlY3QsIGl0ZXJhdGVPdmVyVHJpYW5nbGVzX2luZGlyZWN0IH07XG4iLCAiaW1wb3J0IHsgaW50ZXJzZWN0c05vZGVCb3VuZHMgfSBmcm9tICcuLi91dGlscy9pbnRlcnNlY3RVdGlscy5qcyc7XG5pbXBvcnQgeyBJU19MRUFGLCBPRkZTRVQsIENPVU5ULCBMRUZUX05PREUsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RUcmlzIH0gZnJvbSAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHMuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHNfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcInJheWNhc3QudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmZ1bmN0aW9uIHJheWNhc3QoIGJ2aCwgcm9vdCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICkge1xuXG5cdEJ1ZmZlclN0YWNrLnNldEJ1ZmZlciggYnZoLl9yb290c1sgcm9vdCBdICk7XG5cdGlmICggaW50ZXJzZWN0c05vZGVCb3VuZHMoIDAsIEJ1ZmZlclN0YWNrLmZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdF9yYXljYXN0KCAwLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdH1cblxuXHRCdWZmZXJTdGFjay5jbGVhckJ1ZmZlcigpO1xuXG59XG5cbmZ1bmN0aW9uIF9yYXljYXN0KCBub2RlSW5kZXgzMiwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKSB7XG5cblx0Y29uc3QgeyBmbG9hdDMyQXJyYXksIHVpbnQxNkFycmF5LCB1aW50MzJBcnJheSB9ID0gQnVmZmVyU3RhY2s7XG5cdGNvbnN0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRjb25zdCBvZmZzZXQgPSBPRkZTRVQoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdGNvbnN0IGNvdW50ID0gQ09VTlQoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXG5cblx0XHRpbnRlcnNlY3RUcmlzKCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cblx0fSBlbHNlIHtcblxuXHRcdGNvbnN0IGxlZnRJbmRleCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCBsZWZ0SW5kZXgsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdFx0X3JheWNhc3QoIGxlZnRJbmRleCwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHJpZ2h0SW5kZXggPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCByaWdodEluZGV4LCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICkgKSB7XG5cblx0XHRcdF9yYXljYXN0KCByaWdodEluZGV4LCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5leHBvcnQgeyByYXljYXN0IH07XG4iLCAiaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgU1BMSVRfQVhJUywgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcbmltcG9ydCB7IEJ1ZmZlclN0YWNrIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyU3RhY2suanMnO1xuaW1wb3J0IHsgaW50ZXJzZWN0c05vZGVCb3VuZHMgfSBmcm9tICcuLi91dGlscy9pbnRlcnNlY3RVdGlscy5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RDbG9zZXN0VHJpIH0gZnJvbSAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHMuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHNfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwicmF5Y2FzdEZpcnN0LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmNvbnN0IF94eXpGaWVsZHMgPSBbICd4JywgJ3knLCAneicgXTtcblxuZnVuY3Rpb24gcmF5Y2FzdEZpcnN0KCBidmgsIHJvb3QsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIHtcblxuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXG5cdGxldCByZXN1bHQgPSBudWxsO1xuXHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCAwLCBCdWZmZXJTdGFjay5mbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICkgKSB7XG5cblx0XHRyZXN1bHQgPSBfcmF5Y2FzdEZpcnN0KCAwLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApO1xuXG5cdH1cblxuXHRCdWZmZXJTdGFjay5jbGVhckJ1ZmZlcigpO1xuXG5cdHJldHVybiByZXN1bHQ7XG5cbn1cblxuZnVuY3Rpb24gX3JheWNhc3RGaXJzdCggbm9kZUluZGV4MzIsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkge1xuXG5cdGNvbnN0IHsgZmxvYXQzMkFycmF5LCB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRsZXQgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdGlmICggaXNMZWFmICkge1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXVucmVhY2hhYmxlXG5cdFx0cmV0dXJuIGludGVyc2VjdENsb3Nlc3RUcmkoIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgb2Zmc2V0LCBjb3VudCwgbmVhciwgZmFyICk7XG5cblxuXHR9IGVsc2Uge1xuXG5cdFx0Ly8gY29uc2lkZXIgdGhlIHBvc2l0aW9uIG9mIHRoZSBzcGxpdCBwbGFuZSB3aXRoIHJlc3BlY3QgdG8gdGhlIG9uY29taW5nIHJheTsgd2hpY2hldmVyIGRpcmVjdGlvblxuXHRcdC8vIHRoZSByYXkgaXMgY29taW5nIGZyb20sIGxvb2sgZm9yIGFuIGludGVyc2VjdGlvbiBhbW9uZyB0aGF0IHNpZGUgb2YgdGhlIHRyZWUgZmlyc3Rcblx0XHRjb25zdCBzcGxpdEF4aXMgPSBTUExJVF9BWElTKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCB4eXpBeGlzID0gX3h5ekZpZWxkc1sgc3BsaXRBeGlzIF07XG5cdFx0Y29uc3QgcmF5RGlyID0gcmF5LmRpcmVjdGlvblsgeHl6QXhpcyBdO1xuXHRcdGNvbnN0IGxlZnRUb1JpZ2h0ID0gcmF5RGlyID49IDA7XG5cblx0XHQvLyBjMSBpcyB0aGUgY2hpbGQgdG8gY2hlY2sgZmlyc3Rcblx0XHRsZXQgYzEsIGMyO1xuXHRcdGlmICggbGVmdFRvUmlnaHQgKSB7XG5cblx0XHRcdGMxID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdFx0YzIgPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGMxID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRjMiA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IGMxSW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c05vZGVCb3VuZHMoIGMxLCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICk7XG5cdFx0Y29uc3QgYzFSZXN1bHQgPSBjMUludGVyc2VjdGlvbiA/IF9yYXljYXN0Rmlyc3QoIGMxLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIDogbnVsbDtcblxuXHRcdC8vIGlmIHdlIGdvdCBhbiBpbnRlcnNlY3Rpb24gaW4gdGhlIGZpcnN0IG5vZGUgYW5kIGl0J3MgY2xvc2VyIHRoYW4gdGhlIHNlY29uZCBub2RlJ3MgYm91bmRpbmdcblx0XHQvLyBib3gsIHdlIGRvbid0IG5lZWQgdG8gY29uc2lkZXIgdGhlIHNlY29uZCBub2RlIGJlY2F1c2UgaXQgY291bGRuJ3QgcG9zc2libHkgYmUgYSBiZXR0ZXIgcmVzdWx0XG5cdFx0aWYgKCBjMVJlc3VsdCApIHtcblxuXHRcdFx0Ly8gY2hlY2sgaWYgdGhlIHBvaW50IGlzIHdpdGhpbiB0aGUgc2Vjb25kIGJvdW5kc1xuXHRcdFx0Ly8gXCJwb2ludFwiIGlzIGluIHRoZSBsb2NhbCBmcmFtZSBvZiB0aGUgYnZoXG5cdFx0XHRjb25zdCBwb2ludCA9IGMxUmVzdWx0LnBvaW50WyB4eXpBeGlzIF07XG5cdFx0XHRjb25zdCBpc091dHNpZGUgPSBsZWZ0VG9SaWdodCA/XG5cdFx0XHRcdHBvaW50IDw9IGZsb2F0MzJBcnJheVsgYzIgKyBzcGxpdEF4aXMgXSA6IC8vIG1pbiBib3VuZGluZyBkYXRhXG5cdFx0XHRcdHBvaW50ID49IGZsb2F0MzJBcnJheVsgYzIgKyBzcGxpdEF4aXMgKyAzIF07IC8vIG1heCBib3VuZGluZyBkYXRhXG5cblx0XHRcdGlmICggaXNPdXRzaWRlICkge1xuXG5cdFx0XHRcdHJldHVybiBjMVJlc3VsdDtcblxuXHRcdFx0fVxuXG5cdFx0fVxuXG5cdFx0Ly8gZWl0aGVyIHRoZXJlIHdhcyBubyBpbnRlcnNlY3Rpb24gaW4gdGhlIGZpcnN0IG5vZGUsIG9yIHRoZXJlIGNvdWxkIHN0aWxsIGJlIGEgY2xvc2VyXG5cdFx0Ly8gaW50ZXJzZWN0aW9uIGluIHRoZSBzZWNvbmQsIHNvIGNoZWNrIHRoZSBzZWNvbmQgbm9kZSBhbmQgdGhlbiB0YWtlIHRoZSBiZXR0ZXIgb2YgdGhlIHR3b1xuXHRcdGNvbnN0IGMySW50ZXJzZWN0aW9uID0gaW50ZXJzZWN0c05vZGVCb3VuZHMoIGMyLCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICk7XG5cdFx0Y29uc3QgYzJSZXN1bHQgPSBjMkludGVyc2VjdGlvbiA/IF9yYXljYXN0Rmlyc3QoIGMyLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIDogbnVsbDtcblxuXHRcdGlmICggYzFSZXN1bHQgJiYgYzJSZXN1bHQgKSB7XG5cblx0XHRcdHJldHVybiBjMVJlc3VsdC5kaXN0YW5jZSA8PSBjMlJlc3VsdC5kaXN0YW5jZSA/IGMxUmVzdWx0IDogYzJSZXN1bHQ7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRyZXR1cm4gYzFSZXN1bHQgfHwgYzJSZXN1bHQgfHwgbnVsbDtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuZXhwb3J0IHsgcmF5Y2FzdEZpcnN0IH07XG4iLCAiaW1wb3J0IHsgQm94MywgTWF0cml4NCB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yaWVudGVkQm94IH0gZnJvbSAnLi4vLi4vbWF0aC9PcmllbnRlZEJveC5qcyc7XG5pbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vbWF0aC9FeHRlbmRlZFRyaWFuZ2xlLmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgYXJyYXlUb0JveCB9IGZyb20gJy4uLy4uL3V0aWxzL0FycmF5Qm94VXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IElTX0xFQUYsIE9GRlNFVCwgQ09VTlQsIEJPVU5ESU5HX0RBVEFfSU5ERVgsIExFRlRfTk9ERSwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBCdWZmZXJTdGFjayB9IGZyb20gJy4uL3V0aWxzL0J1ZmZlclN0YWNrLmpzJztcbmltcG9ydCB7IGdldFRyaUNvdW50IH0gZnJvbSAnLi4vYnVpbGQvZ2VvbWV0cnlVdGlscy5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcImludGVyc2VjdHNHZW9tZXRyeS50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogZXNsaW50LWRpc2FibGUgaW5kZW50ICovXG5cbmNvbnN0IGJvdW5kaW5nQm94ID0gLyogQF9fUFVSRV9fICovIG5ldyBCb3gzKCk7XG5jb25zdCB0cmlhbmdsZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRXh0ZW5kZWRUcmlhbmdsZSgpO1xuY29uc3QgdHJpYW5nbGUyID0gLyogQF9fUFVSRV9fICovIG5ldyBFeHRlbmRlZFRyaWFuZ2xlKCk7XG5jb25zdCBpbnZlcnRlZE1hdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWF0cml4NCgpO1xuXG5jb25zdCBvYmIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE9yaWVudGVkQm94KCk7XG5jb25zdCBvYmIyID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuXG5mdW5jdGlvbiBpbnRlcnNlY3RzR2VvbWV0cnkoIGJ2aCwgcm9vdCwgb3RoZXJHZW9tZXRyeSwgZ2VvbWV0cnlUb0J2aCApIHtcblxuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXHRjb25zdCByZXN1bHQgPSBfaW50ZXJzZWN0c0dlb21ldHJ5KCAwLCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmggKTtcblx0QnVmZmVyU3RhY2suY2xlYXJCdWZmZXIoKTtcblxuXHRyZXR1cm4gcmVzdWx0O1xuXG59XG5cbmZ1bmN0aW9uIF9pbnRlcnNlY3RzR2VvbWV0cnkoIG5vZGVJbmRleDMyLCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiA9IG51bGwgKSB7XG5cblx0Y29uc3QgeyBmbG9hdDMyQXJyYXksIHVpbnQxNkFycmF5LCB1aW50MzJBcnJheSB9ID0gQnVmZmVyU3RhY2s7XG5cdGxldCBub2RlSW5kZXgxNiA9IG5vZGVJbmRleDMyICogMjtcblxuXHRpZiAoIGNhY2hlZE9iYiA9PT0gbnVsbCApIHtcblxuXHRcdGlmICggISBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94ICkge1xuXG5cdFx0XHRvdGhlckdlb21ldHJ5LmNvbXB1dGVCb3VuZGluZ0JveCgpO1xuXG5cdFx0fVxuXG5cdFx0b2JiLnNldCggb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveC5taW4sIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWF4LCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0Y2FjaGVkT2JiID0gb2JiO1xuXG5cdH1cblxuXHRjb25zdCBpc0xlYWYgPSBJU19MRUFGKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblx0aWYgKCBpc0xlYWYgKSB7XG5cblx0XHRjb25zdCB0aGlzR2VvbWV0cnkgPSBidmguZ2VvbWV0cnk7XG5cdFx0Y29uc3QgdGhpc0luZGV4ID0gdGhpc0dlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IHRoaXNQb3MgPSB0aGlzR2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblxuXHRcdGNvbnN0IG90aGVySW5kZXggPSBvdGhlckdlb21ldHJ5LmluZGV4O1xuXHRcdGNvbnN0IG90aGVyUG9zID0gb3RoZXJHZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdC8vIGdldCB0aGUgaW52ZXJzZSBvZiB0aGUgZ2VvbWV0cnkgbWF0cml4IHNvIHdlIGNhbiB0cmFuc2Zvcm0gb3VyIHRyaWFuZ2xlcyBpbnRvIHRoZVxuXHRcdC8vIGdlb21ldHJ5IHNwYWNlIHdlJ3JlIHRyeWluZyB0byB0ZXN0LiBXZSBhc3N1bWUgdGhlcmUgYXJlIGZld2VyIHRyaWFuZ2xlcyBiZWluZyBjaGVja2VkXG5cdFx0Ly8gaGVyZS5cblx0XHRpbnZlcnRlZE1hdC5jb3B5KCBnZW9tZXRyeVRvQnZoICkuaW52ZXJ0KCk7XG5cblx0XHRpZiAoIG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZSApIHtcblxuXHRcdFx0Ly8gaWYgdGhlcmUncyBhIGJvdW5kcyB0cmVlXG5cdFx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBub2RlSW5kZXgzMiApLCBmbG9hdDMyQXJyYXksIG9iYjIgKTtcblx0XHRcdG9iYjIubWF0cml4LmNvcHkoIGludmVydGVkTWF0ICk7XG5cdFx0XHRvYmIyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0Ly8gVE9ETzogdXNlIGEgdHJpYW5nbGUgaXRlcmF0aW9uIGZ1bmN0aW9uIGhlcmVcblx0XHRcdGNvbnN0IHJlcyA9IG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZS5zaGFwZWNhc3QoIHtcblxuXHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzOiBib3ggPT4gb2JiMi5pbnRlcnNlY3RzQm94KCBib3ggKSxcblxuXHRcdFx0XHRpbnRlcnNlY3RzVHJpYW5nbGU6IHRyaSA9PiB7XG5cblx0XHRcdFx0XHR0cmkuYS5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkuYi5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkuYy5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHR0cmkubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cblx0XHRcdFx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCAqIDMsIGwgPSAoIGNvdW50ICsgb2Zmc2V0ICkgKiAzOyBpIDwgbDsgaSArPSAzICkge1xuXG5cdFx0XHRcdFx0XHQvLyB0aGlzIHRyaWFuZ2xlIG5lZWRzIHRvIGJlIHRyYW5zZm9ybWVkIGludG8gdGhlIGN1cnJlbnQgQlZIIGNvb3JkaW5hdGUgZnJhbWVcblx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIGksIHRoaXNJbmRleCwgdGhpc1BvcyApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblx0XHRcdFx0XHRcdGlmICggdHJpLmludGVyc2VjdHNUcmlhbmdsZSggdHJpYW5nbGUyICkgKSB7XG5cblx0XHRcdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdH1cblxuXG5cdFx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSApO1xuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0Ly8gaWYgd2UncmUganVzdCBkZWFsaW5nIHdpdGggcmF3IGdlb21ldHJ5XG5cdFx0XHRjb25zdCBvdGhlclRyaWFuZ2xlQ291bnQgPSBnZXRUcmlDb3VudCggb3RoZXJHZW9tZXRyeSApO1xuXG5cblx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0ICogMywgbCA9ICggY291bnQgKyBvZmZzZXQgKSAqIDM7IGkgPCBsOyBpICs9IDMgKSB7XG5cblx0XHRcdFx0Ly8gdGhpcyB0cmlhbmdsZSBuZWVkcyB0byBiZSB0cmFuc2Zvcm1lZCBpbnRvIHRoZSBjdXJyZW50IEJWSCBjb29yZGluYXRlIGZyYW1lXG5cdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgaSwgdGhpc0luZGV4LCB0aGlzUG9zICk7XG5cblxuXHRcdFx0XHR0cmlhbmdsZS5hLmFwcGx5TWF0cml4NCggaW52ZXJ0ZWRNYXQgKTtcblx0XHRcdFx0dHJpYW5nbGUuYi5hcHBseU1hdHJpeDQoIGludmVydGVkTWF0ICk7XG5cdFx0XHRcdHRyaWFuZ2xlLmMuYXBwbHlNYXRyaXg0KCBpbnZlcnRlZE1hdCApO1xuXHRcdFx0XHR0cmlhbmdsZS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkyID0gMCwgbDIgPSBvdGhlclRyaWFuZ2xlQ291bnQgKiAzOyBpMiA8IGwyOyBpMiArPSAzICkge1xuXG5cdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgaTIsIG90aGVySW5kZXgsIG90aGVyUG9zICk7XG5cdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdGlmICggdHJpYW5nbGUuaW50ZXJzZWN0c1RyaWFuZ2xlKCB0cmlhbmdsZTIgKSApIHtcblxuXHRcdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cblx0XHRcdH1cblxuXG5cdFx0fVxuXG5cdH0gZWxzZSB7XG5cblx0XHRjb25zdCBsZWZ0ID0gTEVGVF9OT0RFKCBub2RlSW5kZXgzMiApO1xuXHRcdGNvbnN0IHJpZ2h0ID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCBsZWZ0ICksIGZsb2F0MzJBcnJheSwgYm91bmRpbmdCb3ggKTtcblx0XHRjb25zdCBsZWZ0SW50ZXJzZWN0aW9uID1cblx0XHRcdGNhY2hlZE9iYi5pbnRlcnNlY3RzQm94KCBib3VuZGluZ0JveCApICYmXG5cdFx0XHRfaW50ZXJzZWN0c0dlb21ldHJ5KCBsZWZ0LCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiApO1xuXG5cdFx0aWYgKCBsZWZ0SW50ZXJzZWN0aW9uICkgcmV0dXJuIHRydWU7XG5cblx0XHRhcnJheVRvQm94KCBCT1VORElOR19EQVRBX0lOREVYKCByaWdodCApLCBmbG9hdDMyQXJyYXksIGJvdW5kaW5nQm94ICk7XG5cdFx0Y29uc3QgcmlnaHRJbnRlcnNlY3Rpb24gPVxuXHRcdFx0Y2FjaGVkT2JiLmludGVyc2VjdHNCb3goIGJvdW5kaW5nQm94ICkgJiZcblx0XHRcdF9pbnRlcnNlY3RzR2VvbWV0cnkoIHJpZ2h0LCBidmgsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmgsIGNhY2hlZE9iYiApO1xuXG5cdFx0aWYgKCByaWdodEludGVyc2VjdGlvbiApIHJldHVybiB0cnVlO1xuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXG5cdH1cblxufVxuXG5leHBvcnQgeyBpbnRlcnNlY3RzR2VvbWV0cnkgfTtcbiIsICJpbXBvcnQgeyBNYXRyaXg0LCBWZWN0b3IzIH0gZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JpZW50ZWRCb3ggfSBmcm9tICcuLi8uLi9tYXRoL09yaWVudGVkQm94LmpzJztcbmltcG9ydCB7IHNldFRyaWFuZ2xlIH0gZnJvbSAnLi4vLi4vdXRpbHMvVHJpYW5nbGVVdGlsaXRpZXMuanMnO1xuaW1wb3J0IHsgZ2V0VHJpQ291bnQgfSBmcm9tICcuLi9idWlsZC9nZW9tZXRyeVV0aWxzLmpzJztcbmltcG9ydCB7IEV4dGVuZGVkVHJpYW5nbGVQb29sIH0gZnJvbSAnLi4vLi4vdXRpbHMvRXh0ZW5kZWRUcmlhbmdsZVBvb2wuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwiY2xvc2VzdFBvaW50VG9HZW9tZXRyeS50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuY29uc3QgdGVtcE1hdHJpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWF0cml4NCgpO1xuY29uc3Qgb2JiID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuY29uc3Qgb2JiMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcbmNvbnN0IHRlbXAxID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcDMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXA0ID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5cbmZ1bmN0aW9uIGNsb3Nlc3RQb2ludFRvR2VvbWV0cnkoXG5cdGJ2aCxcblx0b3RoZXJHZW9tZXRyeSxcblx0Z2VvbWV0cnlUb0J2aCxcblx0dGFyZ2V0MSA9IHsgfSxcblx0dGFyZ2V0MiA9IHsgfSxcblx0bWluVGhyZXNob2xkID0gMCxcblx0bWF4VGhyZXNob2xkID0gSW5maW5pdHksXG4pIHtcblxuXHRpZiAoICEgb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveCApIHtcblxuXHRcdG90aGVyR2VvbWV0cnkuY29tcHV0ZUJvdW5kaW5nQm94KCk7XG5cblx0fVxuXG5cdG9iYi5zZXQoIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWluLCBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94Lm1heCwgZ2VvbWV0cnlUb0J2aCApO1xuXHRvYmIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdGNvbnN0IGdlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRjb25zdCBwb3MgPSBnZW9tZXRyeS5hdHRyaWJ1dGVzLnBvc2l0aW9uO1xuXHRjb25zdCBpbmRleCA9IGdlb21ldHJ5LmluZGV4O1xuXHRjb25zdCBvdGhlclBvcyA9IG90aGVyR2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0Y29uc3Qgb3RoZXJJbmRleCA9IG90aGVyR2VvbWV0cnkuaW5kZXg7XG5cdGNvbnN0IHRyaWFuZ2xlID0gRXh0ZW5kZWRUcmlhbmdsZVBvb2wuZ2V0UHJpbWl0aXZlKCk7XG5cdGNvbnN0IHRyaWFuZ2xlMiA9IEV4dGVuZGVkVHJpYW5nbGVQb29sLmdldFByaW1pdGl2ZSgpO1xuXG5cdGxldCB0ZW1wVGFyZ2V0MSA9IHRlbXAxO1xuXHRsZXQgdGVtcFRhcmdldERlc3QxID0gdGVtcDI7XG5cdGxldCB0ZW1wVGFyZ2V0MiA9IG51bGw7XG5cdGxldCB0ZW1wVGFyZ2V0RGVzdDIgPSBudWxsO1xuXG5cdGlmICggdGFyZ2V0MiApIHtcblxuXHRcdHRlbXBUYXJnZXQyID0gdGVtcDM7XG5cdFx0dGVtcFRhcmdldERlc3QyID0gdGVtcDQ7XG5cblx0fVxuXG5cdGxldCBjbG9zZXN0RGlzdGFuY2UgPSBJbmZpbml0eTtcblx0bGV0IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4ID0gbnVsbDtcblx0bGV0IGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXggPSBudWxsO1xuXHR0ZW1wTWF0cml4LmNvcHkoIGdlb21ldHJ5VG9CdmggKS5pbnZlcnQoKTtcblx0b2JiMi5tYXRyaXguY29weSggdGVtcE1hdHJpeCApO1xuXHRidmguc2hhcGVjYXN0KFxuXHRcdHtcblxuXHRcdFx0Ym91bmRzVHJhdmVyc2VPcmRlcjogYm94ID0+IHtcblxuXHRcdFx0XHRyZXR1cm4gb2JiLmRpc3RhbmNlVG9Cb3goIGJveCApO1xuXG5cdFx0XHR9LFxuXG5cdFx0XHRpbnRlcnNlY3RzQm91bmRzOiAoIGJveCwgaXNMZWFmLCBzY29yZSApID0+IHtcblxuXHRcdFx0XHRpZiAoIHNjb3JlIDwgY2xvc2VzdERpc3RhbmNlICYmIHNjb3JlIDwgbWF4VGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0Ly8gaWYgd2Uga25vdyB0aGUgdHJpYW5nbGVzIG9mIHRoaXMgYm91bmRzIHdpbGwgYmUgaW50ZXJzZWN0ZWQgbmV4dCB0aGVuXG5cdFx0XHRcdFx0Ly8gc2F2ZSB0aGUgYm91bmRzIHRvIHVzZSBkdXJpbmcgdHJpYW5nbGUgY2hlY2tzLlxuXHRcdFx0XHRcdGlmICggaXNMZWFmICkge1xuXG5cdFx0XHRcdFx0XHRvYmIyLm1pbi5jb3B5KCBib3gubWluICk7XG5cdFx0XHRcdFx0XHRvYmIyLm1heC5jb3B5KCBib3gubWF4ICk7XG5cdFx0XHRcdFx0XHRvYmIyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdH0sXG5cblx0XHRcdGludGVyc2VjdHNSYW5nZTogKCBvZmZzZXQsIGNvdW50ICkgPT4ge1xuXG5cdFx0XHRcdGlmICggb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlICkge1xuXG5cdFx0XHRcdFx0Ly8gaWYgdGhlIG90aGVyIGdlb21ldHJ5IGhhcyBhIGJ2aCB0aGVuIHVzZSB0aGUgYWNjZWxlcmF0ZWQgcGF0aCB3aGVyZSB3ZSB1c2Ugc2hhcGVjYXN0IHRvIGZpbmRcblx0XHRcdFx0XHQvLyB0aGUgY2xvc2VzdCBib3VuZHMgaW4gdGhlIG90aGVyIGdlb21ldHJ5IHRvIGNoZWNrLlxuXHRcdFx0XHRcdGNvbnN0IG90aGVyQnZoID0gb3RoZXJHZW9tZXRyeS5ib3VuZHNUcmVlO1xuXHRcdFx0XHRcdHJldHVybiBvdGhlckJ2aC5zaGFwZWNhc3QoIHtcblx0XHRcdFx0XHRcdGJvdW5kc1RyYXZlcnNlT3JkZXI6IGJveCA9PiB7XG5cblx0XHRcdFx0XHRcdFx0cmV0dXJuIG9iYjIuZGlzdGFuY2VUb0JveCggYm94ICk7XG5cblx0XHRcdFx0XHRcdH0sXG5cblx0XHRcdFx0XHRcdGludGVyc2VjdHNCb3VuZHM6ICggYm94LCBpc0xlYWYsIHNjb3JlICkgPT4ge1xuXG5cdFx0XHRcdFx0XHRcdHJldHVybiBzY29yZSA8IGNsb3Nlc3REaXN0YW5jZSAmJiBzY29yZSA8IG1heFRocmVzaG9sZDtcblxuXHRcdFx0XHRcdFx0fSxcblxuXHRcdFx0XHRcdFx0aW50ZXJzZWN0c1JhbmdlOiAoIG90aGVyT2Zmc2V0LCBvdGhlckNvdW50ICkgPT4ge1xuXG5cdFx0XHRcdFx0XHRcdGZvciAoIGxldCBpMiA9IG90aGVyT2Zmc2V0LCBsMiA9IG90aGVyT2Zmc2V0ICsgb3RoZXJDb3VudDsgaTIgPCBsMjsgaTIgKysgKSB7XG5cblxuXHRcdFx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIDMgKiBpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblxuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5hLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5iLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5jLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdFx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgbCA9IG9mZnNldCArIGNvdW50OyBpIDwgbDsgaSArKyApIHtcblxuXG5cdFx0XHRcdFx0XHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUsIDMgKiBpLCBpbmRleCwgcG9zICk7XG5cblx0XHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0Y29uc3QgZGlzdCA9IHRyaWFuZ2xlLmRpc3RhbmNlVG9UcmlhbmdsZSggdHJpYW5nbGUyLCB0ZW1wVGFyZ2V0MSwgdGVtcFRhcmdldDIgKTtcblx0XHRcdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZSApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHR0ZW1wVGFyZ2V0RGVzdDEuY29weSggdGVtcFRhcmdldDEgKTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRpZiAoIHRlbXBUYXJnZXREZXN0MiApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0Mi5jb3B5KCB0ZW1wVGFyZ2V0MiApO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2UgPSBkaXN0O1xuXHRcdFx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VUcmlJbmRleCA9IGk7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXggPSBpMjtcblxuXHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0XHQvLyBzdG9wIHRyYXZlcnNhbCBpZiB3ZSBmaW5kIGEgcG9pbnQgdGhhdCdzIHVuZGVyIHRoZSBnaXZlbiB0aHJlc2hvbGRcblx0XHRcdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IG1pblRocmVzaG9sZCApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9ICk7XG5cblx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdC8vIElmIG5vIGJvdW5kcyB0cmVlIHRoZW4gd2UnbGwganVzdCBjaGVjayBldmVyeSB0cmlhbmdsZS5cblx0XHRcdFx0XHRjb25zdCB0cmlDb3VudCA9IGdldFRyaUNvdW50KCBvdGhlckdlb21ldHJ5ICk7XG5cdFx0XHRcdFx0Zm9yICggbGV0IGkyID0gMCwgbDIgPSB0cmlDb3VudDsgaTIgPCBsMjsgaTIgKysgKSB7XG5cblx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIDMgKiBpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5hLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLmIuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIuYy5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cblx0XHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlLCAzICogaSwgaW5kZXgsIHBvcyApO1xuXG5cdFx0XHRcdFx0XHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRjb25zdCBkaXN0ID0gdHJpYW5nbGUuZGlzdGFuY2VUb1RyaWFuZ2xlKCB0cmlhbmdsZTIsIHRlbXBUYXJnZXQxLCB0ZW1wVGFyZ2V0MiApO1xuXHRcdFx0XHRcdFx0XHRpZiAoIGRpc3QgPCBjbG9zZXN0RGlzdGFuY2UgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHR0ZW1wVGFyZ2V0RGVzdDEuY29weSggdGVtcFRhcmdldDEgKTtcblxuXHRcdFx0XHRcdFx0XHRcdGlmICggdGVtcFRhcmdldERlc3QyICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0XHR0ZW1wVGFyZ2V0RGVzdDIuY29weSggdGVtcFRhcmdldDIgKTtcblxuXHRcdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZSA9IGRpc3Q7XG5cdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlVHJpSW5kZXggPSBpO1xuXHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXggPSBpMjtcblxuXHRcdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdFx0Ly8gc3RvcCB0cmF2ZXJzYWwgaWYgd2UgZmluZCBhIHBvaW50IHRoYXQncyB1bmRlciB0aGUgZ2l2ZW4gdGhyZXNob2xkXG5cdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IG1pblRocmVzaG9sZCApIHtcblxuXHRcdFx0XHRcdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSxcblxuXHRcdH1cblxuXHQpO1xuXG5cdEV4dGVuZGVkVHJpYW5nbGVQb29sLnJlbGVhc2VQcmltaXRpdmUoIHRyaWFuZ2xlICk7XG5cdEV4dGVuZGVkVHJpYW5nbGVQb29sLnJlbGVhc2VQcmltaXRpdmUoIHRyaWFuZ2xlMiApO1xuXG5cdGlmICggY2xvc2VzdERpc3RhbmNlID09PSBJbmZpbml0eSApIHtcblxuXHRcdHJldHVybiBudWxsO1xuXG5cdH1cblxuXHRpZiAoICEgdGFyZ2V0MS5wb2ludCApIHtcblxuXHRcdHRhcmdldDEucG9pbnQgPSB0ZW1wVGFyZ2V0RGVzdDEuY2xvbmUoKTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0dGFyZ2V0MS5wb2ludC5jb3B5KCB0ZW1wVGFyZ2V0RGVzdDEgKTtcblxuXHR9XG5cblx0dGFyZ2V0MS5kaXN0YW5jZSA9IGNsb3Nlc3REaXN0YW5jZSxcblx0dGFyZ2V0MS5mYWNlSW5kZXggPSBjbG9zZXN0RGlzdGFuY2VUcmlJbmRleDtcblxuXHRpZiAoIHRhcmdldDIgKSB7XG5cblx0XHRpZiAoICEgdGFyZ2V0Mi5wb2ludCApIHRhcmdldDIucG9pbnQgPSB0ZW1wVGFyZ2V0RGVzdDIuY2xvbmUoKTtcblx0XHRlbHNlIHRhcmdldDIucG9pbnQuY29weSggdGVtcFRhcmdldERlc3QyICk7XG5cdFx0dGFyZ2V0Mi5wb2ludC5hcHBseU1hdHJpeDQoIHRlbXBNYXRyaXggKTtcblx0XHR0ZW1wVGFyZ2V0RGVzdDEuYXBwbHlNYXRyaXg0KCB0ZW1wTWF0cml4ICk7XG5cdFx0dGFyZ2V0Mi5kaXN0YW5jZSA9IHRlbXBUYXJnZXREZXN0MS5zdWIoIHRhcmdldDIucG9pbnQgKS5sZW5ndGgoKTtcblx0XHR0YXJnZXQyLmZhY2VJbmRleCA9IGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXg7XG5cblx0fVxuXG5cdHJldHVybiB0YXJnZXQxO1xuXG59XG5cbmV4cG9ydCB7IGNsb3Nlc3RQb2ludFRvR2VvbWV0cnkgfTtcbiIsICJpbXBvcnQgeyBVSU5UMzJfUEVSX05PREUsIEJZVEVTX1BFUl9OT0RFIH0gZnJvbSAnLi4vQ29uc3RhbnRzLmpzJztcbmltcG9ydCB7IElTX0xFQUYsIE9GRlNFVCwgQ09VTlQsIExFRlRfTk9ERSwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwicmVmaXQudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG5mdW5jdGlvbiByZWZpdF9pbmRpcmVjdCggYnZoLCBub2RlSW5kaWNlcyA9IG51bGwgKSB7XG5cblx0aWYgKCBub2RlSW5kaWNlcyAmJiBBcnJheS5pc0FycmF5KCBub2RlSW5kaWNlcyApICkge1xuXG5cdFx0bm9kZUluZGljZXMgPSBuZXcgU2V0KCBub2RlSW5kaWNlcyApO1xuXG5cdH1cblxuXHRjb25zdCBnZW9tZXRyeSA9IGJ2aC5nZW9tZXRyeTtcblx0Y29uc3QgaW5kZXhBcnIgPSBnZW9tZXRyeS5pbmRleCA/IGdlb21ldHJ5LmluZGV4LmFycmF5IDogbnVsbDtcblx0Y29uc3QgcG9zQXR0ciA9IGdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cblx0bGV0IGJ1ZmZlciwgdWludDMyQXJyYXksIHVpbnQxNkFycmF5LCBmbG9hdDMyQXJyYXk7XG5cdGxldCBieXRlT2Zmc2V0ID0gMDtcblx0Y29uc3Qgcm9vdHMgPSBidmguX3Jvb3RzO1xuXHRmb3IgKCBsZXQgaSA9IDAsIGwgPSByb290cy5sZW5ndGg7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0YnVmZmVyID0gcm9vdHNbIGkgXTtcblx0XHR1aW50MzJBcnJheSA9IG5ldyBVaW50MzJBcnJheSggYnVmZmVyICk7XG5cdFx0dWludDE2QXJyYXkgPSBuZXcgVWludDE2QXJyYXkoIGJ1ZmZlciApO1xuXHRcdGZsb2F0MzJBcnJheSA9IG5ldyBGbG9hdDMyQXJyYXkoIGJ1ZmZlciApO1xuXG5cdFx0X3RyYXZlcnNlKCAwLCBieXRlT2Zmc2V0ICk7XG5cdFx0Ynl0ZU9mZnNldCArPSBidWZmZXIuYnl0ZUxlbmd0aDtcblxuXHR9XG5cblx0ZnVuY3Rpb24gX3RyYXZlcnNlKCBub2RlSW5kZXgzMiwgYnl0ZU9mZnNldCwgZm9yY2UgPSBmYWxzZSApIHtcblxuXHRcdGNvbnN0IG5vZGVJbmRleDE2ID0gbm9kZUluZGV4MzIgKiAyO1xuXHRcdGlmICggSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICkgKSB7XG5cblx0XHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdFx0bGV0IG1pbnggPSBJbmZpbml0eTtcblx0XHRcdGxldCBtaW55ID0gSW5maW5pdHk7XG5cdFx0XHRsZXQgbWlueiA9IEluZmluaXR5O1xuXHRcdFx0bGV0IG1heHggPSAtIEluZmluaXR5O1xuXHRcdFx0bGV0IG1heHkgPSAtIEluZmluaXR5O1xuXHRcdFx0bGV0IG1heHogPSAtIEluZmluaXR5O1xuXG5cdFx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgbCA9IG9mZnNldCArIGNvdW50OyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0XHRjb25zdCB0ID0gMyAqIGJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaSApO1xuXHRcdFx0XHRmb3IgKCBsZXQgaiA9IDA7IGogPCAzOyBqICsrICkge1xuXG5cdFx0XHRcdFx0bGV0IGluZGV4ID0gdCArIGo7XG5cdFx0XHRcdFx0aW5kZXggPSBpbmRleEFyciA/IGluZGV4QXJyWyBpbmRleCBdIDogaW5kZXg7XG5cblx0XHRcdFx0XHRjb25zdCB4ID0gcG9zQXR0ci5nZXRYKCBpbmRleCApO1xuXHRcdFx0XHRcdGNvbnN0IHkgPSBwb3NBdHRyLmdldFkoIGluZGV4ICk7XG5cdFx0XHRcdFx0Y29uc3QgeiA9IHBvc0F0dHIuZ2V0WiggaW5kZXggKTtcblxuXHRcdFx0XHRcdGlmICggeCA8IG1pbnggKSBtaW54ID0geDtcblx0XHRcdFx0XHRpZiAoIHggPiBtYXh4ICkgbWF4eCA9IHg7XG5cblx0XHRcdFx0XHRpZiAoIHkgPCBtaW55ICkgbWlueSA9IHk7XG5cdFx0XHRcdFx0aWYgKCB5ID4gbWF4eSApIG1heHkgPSB5O1xuXG5cdFx0XHRcdFx0aWYgKCB6IDwgbWlueiApIG1pbnogPSB6O1xuXHRcdFx0XHRcdGlmICggeiA+IG1heHogKSBtYXh6ID0gejtcblxuXG5cdFx0XHRcdH1cblxuXHRcdFx0fVxuXG5cblx0XHRcdGlmIChcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDAgXSAhPT0gbWlueCB8fFxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMSBdICE9PSBtaW55IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAyIF0gIT09IG1pbnogfHxcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMyBdICE9PSBtYXh4IHx8XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyA0IF0gIT09IG1heHkgfHxcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDUgXSAhPT0gbWF4elxuXHRcdFx0KSB7XG5cblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDAgXSA9IG1pbng7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyAxIF0gPSBtaW55O1xuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMiBdID0gbWluejtcblxuXHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgMyBdID0gbWF4eDtcblx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIDQgXSA9IG1heHk7XG5cdFx0XHRcdGZsb2F0MzJBcnJheVsgbm9kZUluZGV4MzIgKyA1IF0gPSBtYXh6O1xuXG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHJldHVybiBmYWxzZTtcblxuXHRcdFx0fVxuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0Y29uc3QgbGVmdCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRcdGNvbnN0IHJpZ2h0ID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHRcdC8vIHRoZSBpZGVudGlmeWluZyBub2RlIGluZGljZXMgcHJvdmlkZWQgYnkgdGhlIHNoYXBlY2FzdCBmdW5jdGlvbiBpbmNsdWRlIG9mZnNldHMgb2YgYWxsXG5cdFx0XHQvLyByb290IGJ1ZmZlcnMgdG8gZ3VhcmFudGVlIHRoZXkncmUgdW5pcXVlIGJldHdlZW4gcm9vdHMgc28gb2Zmc2V0IGxlZnQgYW5kIHJpZ2h0IGluZGljZXMgaGVyZS5cblx0XHRcdGxldCBmb3JjZUNoaWxkcmVuID0gZm9yY2U7XG5cdFx0XHRsZXQgaW5jbHVkZXNMZWZ0ID0gZmFsc2U7XG5cdFx0XHRsZXQgaW5jbHVkZXNSaWdodCA9IGZhbHNlO1xuXG5cdFx0XHRpZiAoIG5vZGVJbmRpY2VzICkge1xuXG5cdFx0XHRcdC8vIGlmIHdlIHNlZSB0aGF0IG5laXRoZXIgdGhlIGxlZnQgb3IgcmlnaHQgY2hpbGQgYXJlIGluY2x1ZGVkIGluIHRoZSBzZXQgdGhhdCBuZWVkIHRvIGJlIHVwZGF0ZWRcblx0XHRcdFx0Ly8gdGhlbiB3ZSBhc3N1bWUgdGhhdCBhbGwgY2hpbGRyZW4gbmVlZCB0byBiZSB1cGRhdGVkLlxuXHRcdFx0XHRpZiAoICEgZm9yY2VDaGlsZHJlbiApIHtcblxuXHRcdFx0XHRcdGNvbnN0IGxlZnROb2RlSWQgPSBsZWZ0IC8gVUlOVDMyX1BFUl9OT0RFICsgYnl0ZU9mZnNldCAvIEJZVEVTX1BFUl9OT0RFO1xuXHRcdFx0XHRcdGNvbnN0IHJpZ2h0Tm9kZUlkID0gcmlnaHQgLyBVSU5UMzJfUEVSX05PREUgKyBieXRlT2Zmc2V0IC8gQllURVNfUEVSX05PREU7XG5cdFx0XHRcdFx0aW5jbHVkZXNMZWZ0ID0gbm9kZUluZGljZXMuaGFzKCBsZWZ0Tm9kZUlkICk7XG5cdFx0XHRcdFx0aW5jbHVkZXNSaWdodCA9IG5vZGVJbmRpY2VzLmhhcyggcmlnaHROb2RlSWQgKTtcblx0XHRcdFx0XHRmb3JjZUNoaWxkcmVuID0gISBpbmNsdWRlc0xlZnQgJiYgISBpbmNsdWRlc1JpZ2h0O1xuXG5cdFx0XHRcdH1cblxuXHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRpbmNsdWRlc0xlZnQgPSB0cnVlO1xuXHRcdFx0XHRpbmNsdWRlc1JpZ2h0ID0gdHJ1ZTtcblxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB0cmF2ZXJzZUxlZnQgPSBmb3JjZUNoaWxkcmVuIHx8IGluY2x1ZGVzTGVmdDtcblx0XHRcdGNvbnN0IHRyYXZlcnNlUmlnaHQgPSBmb3JjZUNoaWxkcmVuIHx8IGluY2x1ZGVzUmlnaHQ7XG5cblx0XHRcdGxldCBsZWZ0Q2hhbmdlID0gZmFsc2U7XG5cdFx0XHRpZiAoIHRyYXZlcnNlTGVmdCApIHtcblxuXHRcdFx0XHRsZWZ0Q2hhbmdlID0gX3RyYXZlcnNlKCBsZWZ0LCBieXRlT2Zmc2V0LCBmb3JjZUNoaWxkcmVuICk7XG5cblx0XHRcdH1cblxuXHRcdFx0bGV0IHJpZ2h0Q2hhbmdlID0gZmFsc2U7XG5cdFx0XHRpZiAoIHRyYXZlcnNlUmlnaHQgKSB7XG5cblx0XHRcdFx0cmlnaHRDaGFuZ2UgPSBfdHJhdmVyc2UoIHJpZ2h0LCBieXRlT2Zmc2V0LCBmb3JjZUNoaWxkcmVuICk7XG5cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZGlkQ2hhbmdlID0gbGVmdENoYW5nZSB8fCByaWdodENoYW5nZTtcblx0XHRcdGlmICggZGlkQ2hhbmdlICkge1xuXG5cdFx0XHRcdGZvciAoIGxldCBpID0gMDsgaSA8IDM7IGkgKysgKSB7XG5cblx0XHRcdFx0XHRjb25zdCBsZWZ0X2kgPSBsZWZ0ICsgaTtcblx0XHRcdFx0XHRjb25zdCByaWdodF9pID0gcmlnaHQgKyBpO1xuXHRcdFx0XHRcdGNvbnN0IG1pbkxlZnRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgbGVmdF9pIF07XG5cdFx0XHRcdFx0Y29uc3QgbWF4TGVmdFZhbHVlID0gZmxvYXQzMkFycmF5WyBsZWZ0X2kgKyAzIF07XG5cdFx0XHRcdFx0Y29uc3QgbWluUmlnaHRWYWx1ZSA9IGZsb2F0MzJBcnJheVsgcmlnaHRfaSBdO1xuXHRcdFx0XHRcdGNvbnN0IG1heFJpZ2h0VmFsdWUgPSBmbG9hdDMyQXJyYXlbIHJpZ2h0X2kgKyAzIF07XG5cblx0XHRcdFx0XHRmbG9hdDMyQXJyYXlbIG5vZGVJbmRleDMyICsgaSBdID0gbWluTGVmdFZhbHVlIDwgbWluUmlnaHRWYWx1ZSA/IG1pbkxlZnRWYWx1ZSA6IG1pblJpZ2h0VmFsdWU7XG5cdFx0XHRcdFx0ZmxvYXQzMkFycmF5WyBub2RlSW5kZXgzMiArIGkgKyAzIF0gPSBtYXhMZWZ0VmFsdWUgPiBtYXhSaWdodFZhbHVlID8gbWF4TGVmdFZhbHVlIDogbWF4UmlnaHRWYWx1ZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGRpZENoYW5nZTtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuZXhwb3J0IHsgcmVmaXRfaW5kaXJlY3QgfTtcbiIsICJpbXBvcnQgeyBpbnRlcnNlY3RzTm9kZUJvdW5kcyB9IGZyb20gJy4uL3V0aWxzL2ludGVyc2VjdFV0aWxzLmpzJztcbmltcG9ydCB7IElTX0xFQUYsIE9GRlNFVCwgQ09VTlQsIExFRlRfTk9ERSwgUklHSFRfTk9ERSB9IGZyb20gJy4uL3V0aWxzL25vZGVCdWZmZXJVdGlscy5qcyc7XG5pbXBvcnQgeyBCdWZmZXJTdGFjayB9IGZyb20gJy4uL3V0aWxzL0J1ZmZlclN0YWNrLmpzJztcbmltcG9ydCAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHMuZ2VuZXJhdGVkLmpzJztcbmltcG9ydCB7IGludGVyc2VjdFRyaXNfaW5kaXJlY3QgfSBmcm9tICcuLi91dGlscy9pdGVyYXRpb25VdGlsc19pbmRpcmVjdC5nZW5lcmF0ZWQuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwicmF5Y2FzdC50ZW1wbGF0ZS5qc1wiLiAqL1xuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuZnVuY3Rpb24gcmF5Y2FzdF9pbmRpcmVjdCggYnZoLCByb290LCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKSB7XG5cblx0QnVmZmVyU3RhY2suc2V0QnVmZmVyKCBidmguX3Jvb3RzWyByb290IF0gKTtcblx0aWYgKCBpbnRlcnNlY3RzTm9kZUJvdW5kcyggMCwgQnVmZmVyU3RhY2suZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApICkge1xuXG5cdFx0X3JheWNhc3QoIDAsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgaW50ZXJzZWN0cywgbmVhciwgZmFyICk7XG5cblx0fVxuXG5cdEJ1ZmZlclN0YWNrLmNsZWFyQnVmZmVyKCk7XG5cbn1cblxuZnVuY3Rpb24gX3JheWNhc3QoIG5vZGVJbmRleDMyLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApIHtcblxuXHRjb25zdCB7IGZsb2F0MzJBcnJheSwgdWludDE2QXJyYXksIHVpbnQzMkFycmF5IH0gPSBCdWZmZXJTdGFjaztcblx0Y29uc3Qgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cdGNvbnN0IGlzTGVhZiA9IElTX0xFQUYoIG5vZGVJbmRleDE2LCB1aW50MTZBcnJheSApO1xuXHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblx0XHRpbnRlcnNlY3RUcmlzX2luZGlyZWN0KCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cblx0fSBlbHNlIHtcblxuXHRcdGNvbnN0IGxlZnRJbmRleCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCBsZWZ0SW5kZXgsIGZsb2F0MzJBcnJheSwgcmF5LCBuZWFyLCBmYXIgKSApIHtcblxuXHRcdFx0X3JheWNhc3QoIGxlZnRJbmRleCwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBpbnRlcnNlY3RzLCBuZWFyLCBmYXIgKTtcblxuXHRcdH1cblxuXHRcdGNvbnN0IHJpZ2h0SW5kZXggPSBSSUdIVF9OT0RFKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCByaWdodEluZGV4LCBmbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICkgKSB7XG5cblx0XHRcdF9yYXljYXN0KCByaWdodEluZGV4LCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIGludGVyc2VjdHMsIG5lYXIsIGZhciApO1xuXG5cdFx0fVxuXG5cdH1cblxufVxuXG5leHBvcnQgeyByYXljYXN0X2luZGlyZWN0IH07XG4iLCAiaW1wb3J0IHsgSVNfTEVBRiwgT0ZGU0VULCBDT1VOVCwgU1BMSVRfQVhJUywgTEVGVF9OT0RFLCBSSUdIVF9OT0RFIH0gZnJvbSAnLi4vdXRpbHMvbm9kZUJ1ZmZlclV0aWxzLmpzJztcbmltcG9ydCB7IEJ1ZmZlclN0YWNrIH0gZnJvbSAnLi4vdXRpbHMvQnVmZmVyU3RhY2suanMnO1xuaW1wb3J0IHsgaW50ZXJzZWN0c05vZGVCb3VuZHMgfSBmcm9tICcuLi91dGlscy9pbnRlcnNlY3RVdGlscy5qcyc7XG5pbXBvcnQgJy4uL3V0aWxzL2l0ZXJhdGlvblV0aWxzLmdlbmVyYXRlZC5qcyc7XG5pbXBvcnQgeyBpbnRlcnNlY3RDbG9zZXN0VHJpX2luZGlyZWN0IH0gZnJvbSAnLi4vdXRpbHMvaXRlcmF0aW9uVXRpbHNfaW5kaXJlY3QuZ2VuZXJhdGVkLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuLyogVGhpcyBmaWxlIGlzIGdlbmVyYXRlZCBmcm9tIFwicmF5Y2FzdEZpcnN0LnRlbXBsYXRlLmpzXCIuICovXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmNvbnN0IF94eXpGaWVsZHMgPSBbICd4JywgJ3knLCAneicgXTtcblxuZnVuY3Rpb24gcmF5Y2FzdEZpcnN0X2luZGlyZWN0KCBidmgsIHJvb3QsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApIHtcblxuXHRCdWZmZXJTdGFjay5zZXRCdWZmZXIoIGJ2aC5fcm9vdHNbIHJvb3QgXSApO1xuXG5cdGxldCByZXN1bHQgPSBudWxsO1xuXHRpZiAoIGludGVyc2VjdHNOb2RlQm91bmRzKCAwLCBCdWZmZXJTdGFjay5mbG9hdDMyQXJyYXksIHJheSwgbmVhciwgZmFyICkgKSB7XG5cblx0XHRyZXN1bHQgPSBfcmF5Y2FzdEZpcnN0KCAwLCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG5lYXIsIGZhciApO1xuXG5cdH1cblxuXHRCdWZmZXJTdGFjay5jbGVhckJ1ZmZlcigpO1xuXG5cdHJldHVybiByZXN1bHQ7XG5cbn1cblxuZnVuY3Rpb24gX3JheWNhc3RGaXJzdCggbm9kZUluZGV4MzIsIGJ2aCwgbWF0ZXJpYWxPclNpZGUsIHJheSwgbmVhciwgZmFyICkge1xuXG5cdGNvbnN0IHsgZmxvYXQzMkFycmF5LCB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRsZXQgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdGlmICggaXNMZWFmICkge1xuXG5cdFx0Y29uc3Qgb2Zmc2V0ID0gT0ZGU0VUKCBub2RlSW5kZXgzMiwgdWludDMyQXJyYXkgKTtcblx0XHRjb25zdCBjb3VudCA9IENPVU5UKCBub2RlSW5kZXgxNiwgdWludDE2QXJyYXkgKTtcblxuXHRcdHJldHVybiBpbnRlcnNlY3RDbG9zZXN0VHJpX2luZGlyZWN0KCBidmgsIG1hdGVyaWFsT3JTaWRlLCByYXksIG9mZnNldCwgY291bnQsIG5lYXIsIGZhciApO1xuXG5cblx0fSBlbHNlIHtcblxuXHRcdC8vIGNvbnNpZGVyIHRoZSBwb3NpdGlvbiBvZiB0aGUgc3BsaXQgcGxhbmUgd2l0aCByZXNwZWN0IHRvIHRoZSBvbmNvbWluZyByYXk7IHdoaWNoZXZlciBkaXJlY3Rpb25cblx0XHQvLyB0aGUgcmF5IGlzIGNvbWluZyBmcm9tLCBsb29rIGZvciBhbiBpbnRlcnNlY3Rpb24gYW1vbmcgdGhhdCBzaWRlIG9mIHRoZSB0cmVlIGZpcnN0XG5cdFx0Y29uc3Qgc3BsaXRBeGlzID0gU1BMSVRfQVhJUyggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0Y29uc3QgeHl6QXhpcyA9IF94eXpGaWVsZHNbIHNwbGl0QXhpcyBdO1xuXHRcdGNvbnN0IHJheURpciA9IHJheS5kaXJlY3Rpb25bIHh5ekF4aXMgXTtcblx0XHRjb25zdCBsZWZ0VG9SaWdodCA9IHJheURpciA+PSAwO1xuXG5cdFx0Ly8gYzEgaXMgdGhlIGNoaWxkIHRvIGNoZWNrIGZpcnN0XG5cdFx0bGV0IGMxLCBjMjtcblx0XHRpZiAoIGxlZnRUb1JpZ2h0ICkge1xuXG5cdFx0XHRjMSA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRcdGMyID0gUklHSFRfTk9ERSggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHRjMSA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXHRcdFx0YzIgPSBMRUZUX05PREUoIG5vZGVJbmRleDMyICk7XG5cblx0XHR9XG5cblx0XHRjb25zdCBjMUludGVyc2VjdGlvbiA9IGludGVyc2VjdHNOb2RlQm91bmRzKCBjMSwgZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApO1xuXHRcdGNvbnN0IGMxUmVzdWx0ID0gYzFJbnRlcnNlY3Rpb24gPyBfcmF5Y2FzdEZpcnN0KCBjMSwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBuZWFyLCBmYXIgKSA6IG51bGw7XG5cblx0XHQvLyBpZiB3ZSBnb3QgYW4gaW50ZXJzZWN0aW9uIGluIHRoZSBmaXJzdCBub2RlIGFuZCBpdCdzIGNsb3NlciB0aGFuIHRoZSBzZWNvbmQgbm9kZSdzIGJvdW5kaW5nXG5cdFx0Ly8gYm94LCB3ZSBkb24ndCBuZWVkIHRvIGNvbnNpZGVyIHRoZSBzZWNvbmQgbm9kZSBiZWNhdXNlIGl0IGNvdWxkbid0IHBvc3NpYmx5IGJlIGEgYmV0dGVyIHJlc3VsdFxuXHRcdGlmICggYzFSZXN1bHQgKSB7XG5cblx0XHRcdC8vIGNoZWNrIGlmIHRoZSBwb2ludCBpcyB3aXRoaW4gdGhlIHNlY29uZCBib3VuZHNcblx0XHRcdC8vIFwicG9pbnRcIiBpcyBpbiB0aGUgbG9jYWwgZnJhbWUgb2YgdGhlIGJ2aFxuXHRcdFx0Y29uc3QgcG9pbnQgPSBjMVJlc3VsdC5wb2ludFsgeHl6QXhpcyBdO1xuXHRcdFx0Y29uc3QgaXNPdXRzaWRlID0gbGVmdFRvUmlnaHQgP1xuXHRcdFx0XHRwb2ludCA8PSBmbG9hdDMyQXJyYXlbIGMyICsgc3BsaXRBeGlzIF0gOiAvLyBtaW4gYm91bmRpbmcgZGF0YVxuXHRcdFx0XHRwb2ludCA+PSBmbG9hdDMyQXJyYXlbIGMyICsgc3BsaXRBeGlzICsgMyBdOyAvLyBtYXggYm91bmRpbmcgZGF0YVxuXG5cdFx0XHRpZiAoIGlzT3V0c2lkZSApIHtcblxuXHRcdFx0XHRyZXR1cm4gYzFSZXN1bHQ7XG5cblx0XHRcdH1cblxuXHRcdH1cblxuXHRcdC8vIGVpdGhlciB0aGVyZSB3YXMgbm8gaW50ZXJzZWN0aW9uIGluIHRoZSBmaXJzdCBub2RlLCBvciB0aGVyZSBjb3VsZCBzdGlsbCBiZSBhIGNsb3NlclxuXHRcdC8vIGludGVyc2VjdGlvbiBpbiB0aGUgc2Vjb25kLCBzbyBjaGVjayB0aGUgc2Vjb25kIG5vZGUgYW5kIHRoZW4gdGFrZSB0aGUgYmV0dGVyIG9mIHRoZSB0d29cblx0XHRjb25zdCBjMkludGVyc2VjdGlvbiA9IGludGVyc2VjdHNOb2RlQm91bmRzKCBjMiwgZmxvYXQzMkFycmF5LCByYXksIG5lYXIsIGZhciApO1xuXHRcdGNvbnN0IGMyUmVzdWx0ID0gYzJJbnRlcnNlY3Rpb24gPyBfcmF5Y2FzdEZpcnN0KCBjMiwgYnZoLCBtYXRlcmlhbE9yU2lkZSwgcmF5LCBuZWFyLCBmYXIgKSA6IG51bGw7XG5cblx0XHRpZiAoIGMxUmVzdWx0ICYmIGMyUmVzdWx0ICkge1xuXG5cdFx0XHRyZXR1cm4gYzFSZXN1bHQuZGlzdGFuY2UgPD0gYzJSZXN1bHQuZGlzdGFuY2UgPyBjMVJlc3VsdCA6IGMyUmVzdWx0O1xuXG5cdFx0fSBlbHNlIHtcblxuXHRcdFx0cmV0dXJuIGMxUmVzdWx0IHx8IGMyUmVzdWx0IHx8IG51bGw7XG5cblx0XHR9XG5cblx0fVxuXG59XG5cbmV4cG9ydCB7IHJheWNhc3RGaXJzdF9pbmRpcmVjdCB9O1xuIiwgImltcG9ydCB7IEJveDMsIE1hdHJpeDQgfSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmllbnRlZEJveCB9IGZyb20gJy4uLy4uL21hdGgvT3JpZW50ZWRCb3guanMnO1xuaW1wb3J0IHsgRXh0ZW5kZWRUcmlhbmdsZSB9IGZyb20gJy4uLy4uL21hdGgvRXh0ZW5kZWRUcmlhbmdsZS5qcyc7XG5pbXBvcnQgeyBzZXRUcmlhbmdsZSB9IGZyb20gJy4uLy4uL3V0aWxzL1RyaWFuZ2xlVXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IGFycmF5VG9Cb3ggfSBmcm9tICcuLi8uLi91dGlscy9BcnJheUJveFV0aWxpdGllcy5qcyc7XG5pbXBvcnQgeyBJU19MRUFGLCBPRkZTRVQsIENPVU5ULCBCT1VORElOR19EQVRBX0lOREVYLCBMRUZUX05PREUsIFJJR0hUX05PREUgfSBmcm9tICcuLi91dGlscy9ub2RlQnVmZmVyVXRpbHMuanMnO1xuaW1wb3J0IHsgQnVmZmVyU3RhY2sgfSBmcm9tICcuLi91dGlscy9CdWZmZXJTdGFjay5qcyc7XG5pbXBvcnQgeyBnZXRUcmlDb3VudCB9IGZyb20gJy4uL2J1aWxkL2dlb21ldHJ5VXRpbHMuanMnO1xuXG4vKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG4vKiBUaGlzIGZpbGUgaXMgZ2VuZXJhdGVkIGZyb20gXCJpbnRlcnNlY3RzR2VvbWV0cnkudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIGVzbGludC1kaXNhYmxlIGluZGVudCAqL1xuXG5jb25zdCBib3VuZGluZ0JveCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgQm94MygpO1xuY29uc3QgdHJpYW5nbGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IEV4dGVuZGVkVHJpYW5nbGUoKTtcbmNvbnN0IHRyaWFuZ2xlMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgRXh0ZW5kZWRUcmlhbmdsZSgpO1xuY29uc3QgaW52ZXJ0ZWRNYXQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hdHJpeDQoKTtcblxuY29uc3Qgb2JiID0gLyogQF9fUFVSRV9fICovIG5ldyBPcmllbnRlZEJveCgpO1xuY29uc3Qgb2JiMiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcblxuZnVuY3Rpb24gaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0KCBidmgsIHJvb3QsIG90aGVyR2VvbWV0cnksIGdlb21ldHJ5VG9CdmggKSB7XG5cblx0QnVmZmVyU3RhY2suc2V0QnVmZmVyKCBidmguX3Jvb3RzWyByb290IF0gKTtcblx0Y29uc3QgcmVzdWx0ID0gX2ludGVyc2VjdHNHZW9tZXRyeSggMCwgYnZoLCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoICk7XG5cdEJ1ZmZlclN0YWNrLmNsZWFyQnVmZmVyKCk7XG5cblx0cmV0dXJuIHJlc3VsdDtcblxufVxuXG5mdW5jdGlvbiBfaW50ZXJzZWN0c0dlb21ldHJ5KCBub2RlSW5kZXgzMiwgYnZoLCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoLCBjYWNoZWRPYmIgPSBudWxsICkge1xuXG5cdGNvbnN0IHsgZmxvYXQzMkFycmF5LCB1aW50MTZBcnJheSwgdWludDMyQXJyYXkgfSA9IEJ1ZmZlclN0YWNrO1xuXHRsZXQgbm9kZUluZGV4MTYgPSBub2RlSW5kZXgzMiAqIDI7XG5cblx0aWYgKCBjYWNoZWRPYmIgPT09IG51bGwgKSB7XG5cblx0XHRpZiAoICEgb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveCApIHtcblxuXHRcdFx0b3RoZXJHZW9tZXRyeS5jb21wdXRlQm91bmRpbmdCb3goKTtcblxuXHRcdH1cblxuXHRcdG9iYi5zZXQoIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3gubWluLCBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94Lm1heCwgZ2VvbWV0cnlUb0J2aCApO1xuXHRcdGNhY2hlZE9iYiA9IG9iYjtcblxuXHR9XG5cblx0Y29uc3QgaXNMZWFmID0gSVNfTEVBRiggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cdGlmICggaXNMZWFmICkge1xuXG5cdFx0Y29uc3QgdGhpc0dlb21ldHJ5ID0gYnZoLmdlb21ldHJ5O1xuXHRcdGNvbnN0IHRoaXNJbmRleCA9IHRoaXNHZW9tZXRyeS5pbmRleDtcblx0XHRjb25zdCB0aGlzUG9zID0gdGhpc0dlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cblx0XHRjb25zdCBvdGhlckluZGV4ID0gb3RoZXJHZW9tZXRyeS5pbmRleDtcblx0XHRjb25zdCBvdGhlclBvcyA9IG90aGVyR2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblxuXHRcdGNvbnN0IG9mZnNldCA9IE9GRlNFVCggbm9kZUluZGV4MzIsIHVpbnQzMkFycmF5ICk7XG5cdFx0Y29uc3QgY291bnQgPSBDT1VOVCggbm9kZUluZGV4MTYsIHVpbnQxNkFycmF5ICk7XG5cblx0XHQvLyBnZXQgdGhlIGludmVyc2Ugb2YgdGhlIGdlb21ldHJ5IG1hdHJpeCBzbyB3ZSBjYW4gdHJhbnNmb3JtIG91ciB0cmlhbmdsZXMgaW50byB0aGVcblx0XHQvLyBnZW9tZXRyeSBzcGFjZSB3ZSdyZSB0cnlpbmcgdG8gdGVzdC4gV2UgYXNzdW1lIHRoZXJlIGFyZSBmZXdlciB0cmlhbmdsZXMgYmVpbmcgY2hlY2tlZFxuXHRcdC8vIGhlcmUuXG5cdFx0aW52ZXJ0ZWRNYXQuY29weSggZ2VvbWV0cnlUb0J2aCApLmludmVydCgpO1xuXG5cdFx0aWYgKCBvdGhlckdlb21ldHJ5LmJvdW5kc1RyZWUgKSB7XG5cblx0XHRcdC8vIGlmIHRoZXJlJ3MgYSBib3VuZHMgdHJlZVxuXHRcdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggbm9kZUluZGV4MzIgKSwgZmxvYXQzMkFycmF5LCBvYmIyICk7XG5cdFx0XHRvYmIyLm1hdHJpeC5jb3B5KCBpbnZlcnRlZE1hdCApO1xuXHRcdFx0b2JiMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdC8vIFRPRE86IHVzZSBhIHRyaWFuZ2xlIGl0ZXJhdGlvbiBmdW5jdGlvbiBoZXJlXG5cdFx0XHRjb25zdCByZXMgPSBvdGhlckdlb21ldHJ5LmJvdW5kc1RyZWUuc2hhcGVjYXN0KCB7XG5cblx0XHRcdFx0aW50ZXJzZWN0c0JvdW5kczogYm94ID0+IG9iYjIuaW50ZXJzZWN0c0JveCggYm94ICksXG5cblx0XHRcdFx0aW50ZXJzZWN0c1RyaWFuZ2xlOiB0cmkgPT4ge1xuXG5cdFx0XHRcdFx0dHJpLmEuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0dHJpLmIuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0dHJpLmMuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0dHJpLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gY291bnQgKyBvZmZzZXQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdFx0XHQvLyB0aGlzIHRyaWFuZ2xlIG5lZWRzIHRvIGJlIHRyYW5zZm9ybWVkIGludG8gdGhlIGN1cnJlbnQgQlZIIGNvb3JkaW5hdGUgZnJhbWVcblx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIDMgKiBidmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkgKSwgdGhpc0luZGV4LCB0aGlzUG9zICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIubmVlZHNVcGRhdGUgPSB0cnVlO1xuXHRcdFx0XHRcdFx0aWYgKCB0cmkuaW50ZXJzZWN0c1RyaWFuZ2xlKCB0cmlhbmdsZTIgKSApIHtcblxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0fVxuXG5cblx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9ICk7XG5cblx0XHRcdHJldHVybiByZXM7XG5cblx0XHR9IGVsc2Uge1xuXG5cdFx0XHQvLyBpZiB3ZSdyZSBqdXN0IGRlYWxpbmcgd2l0aCByYXcgZ2VvbWV0cnlcblx0XHRcdGNvbnN0IG90aGVyVHJpYW5nbGVDb3VudCA9IGdldFRyaUNvdW50KCBvdGhlckdlb21ldHJ5ICk7XG5cblx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gY291bnQgKyBvZmZzZXQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdC8vIHRoaXMgdHJpYW5nbGUgbmVlZHMgdG8gYmUgdHJhbnNmb3JtZWQgaW50byB0aGUgY3VycmVudCBCVkggY29vcmRpbmF0ZSBmcmFtZVxuXHRcdFx0XHRjb25zdCB0aSA9IGJ2aC5yZXNvbHZlVHJpYW5nbGVJbmRleCggaSApO1xuXHRcdFx0XHRzZXRUcmlhbmdsZSggdHJpYW5nbGUsIDMgKiB0aSwgdGhpc0luZGV4LCB0aGlzUG9zICk7XG5cblxuXHRcdFx0XHR0cmlhbmdsZS5hLmFwcGx5TWF0cml4NCggaW52ZXJ0ZWRNYXQgKTtcblx0XHRcdFx0dHJpYW5nbGUuYi5hcHBseU1hdHJpeDQoIGludmVydGVkTWF0ICk7XG5cdFx0XHRcdHRyaWFuZ2xlLmMuYXBwbHlNYXRyaXg0KCBpbnZlcnRlZE1hdCApO1xuXHRcdFx0XHR0cmlhbmdsZS5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0Zm9yICggbGV0IGkyID0gMCwgbDIgPSBvdGhlclRyaWFuZ2xlQ291bnQgKiAzOyBpMiA8IGwyOyBpMiArPSAzICkge1xuXG5cdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgaTIsIG90aGVySW5kZXgsIG90aGVyUG9zICk7XG5cdFx0XHRcdFx0dHJpYW5nbGUyLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdGlmICggdHJpYW5nbGUuaW50ZXJzZWN0c1RyaWFuZ2xlKCB0cmlhbmdsZTIgKSApIHtcblxuXHRcdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9XG5cblxuXHRcdH1cblxuXHR9IGVsc2Uge1xuXG5cdFx0Y29uc3QgbGVmdCA9IExFRlRfTk9ERSggbm9kZUluZGV4MzIgKTtcblx0XHRjb25zdCByaWdodCA9IFJJR0hUX05PREUoIG5vZGVJbmRleDMyLCB1aW50MzJBcnJheSApO1xuXG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggbGVmdCApLCBmbG9hdDMyQXJyYXksIGJvdW5kaW5nQm94ICk7XG5cdFx0Y29uc3QgbGVmdEludGVyc2VjdGlvbiA9XG5cdFx0XHRjYWNoZWRPYmIuaW50ZXJzZWN0c0JveCggYm91bmRpbmdCb3ggKSAmJlxuXHRcdFx0X2ludGVyc2VjdHNHZW9tZXRyeSggbGVmdCwgYnZoLCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoLCBjYWNoZWRPYmIgKTtcblxuXHRcdGlmICggbGVmdEludGVyc2VjdGlvbiApIHJldHVybiB0cnVlO1xuXG5cdFx0YXJyYXlUb0JveCggQk9VTkRJTkdfREFUQV9JTkRFWCggcmlnaHQgKSwgZmxvYXQzMkFycmF5LCBib3VuZGluZ0JveCApO1xuXHRcdGNvbnN0IHJpZ2h0SW50ZXJzZWN0aW9uID1cblx0XHRcdGNhY2hlZE9iYi5pbnRlcnNlY3RzQm94KCBib3VuZGluZ0JveCApICYmXG5cdFx0XHRfaW50ZXJzZWN0c0dlb21ldHJ5KCByaWdodCwgYnZoLCBvdGhlckdlb21ldHJ5LCBnZW9tZXRyeVRvQnZoLCBjYWNoZWRPYmIgKTtcblxuXHRcdGlmICggcmlnaHRJbnRlcnNlY3Rpb24gKSByZXR1cm4gdHJ1ZTtcblxuXHRcdHJldHVybiBmYWxzZTtcblxuXHR9XG5cbn1cblxuZXhwb3J0IHsgaW50ZXJzZWN0c0dlb21ldHJ5X2luZGlyZWN0IH07XG4iLCAiaW1wb3J0IHsgTWF0cml4NCwgVmVjdG9yMyB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yaWVudGVkQm94IH0gZnJvbSAnLi4vLi4vbWF0aC9PcmllbnRlZEJveC5qcyc7XG5pbXBvcnQgeyBzZXRUcmlhbmdsZSB9IGZyb20gJy4uLy4uL3V0aWxzL1RyaWFuZ2xlVXRpbGl0aWVzLmpzJztcbmltcG9ydCB7IGdldFRyaUNvdW50IH0gZnJvbSAnLi4vYnVpbGQvZ2VvbWV0cnlVdGlscy5qcyc7XG5pbXBvcnQgeyBFeHRlbmRlZFRyaWFuZ2xlUG9vbCB9IGZyb20gJy4uLy4uL3V0aWxzL0V4dGVuZGVkVHJpYW5nbGVQb29sLmpzJztcblxuLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cbi8qIFRoaXMgZmlsZSBpcyBnZW5lcmF0ZWQgZnJvbSBcImNsb3Nlc3RQb2ludFRvR2VvbWV0cnkudGVtcGxhdGUuanNcIi4gKi9cbi8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbmNvbnN0IHRlbXBNYXRyaXggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hdHJpeDQoKTtcbmNvbnN0IG9iYiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgT3JpZW50ZWRCb3goKTtcbmNvbnN0IG9iYjIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE9yaWVudGVkQm94KCk7XG5jb25zdCB0ZW1wMSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuY29uc3QgdGVtcDIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFZlY3RvcjMoKTtcbmNvbnN0IHRlbXAzID0gLyogQF9fUFVSRV9fICovIG5ldyBWZWN0b3IzKCk7XG5jb25zdCB0ZW1wNCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgVmVjdG9yMygpO1xuXG5mdW5jdGlvbiBjbG9zZXN0UG9pbnRUb0dlb21ldHJ5X2luZGlyZWN0KFxuXHRidmgsXG5cdG90aGVyR2VvbWV0cnksXG5cdGdlb21ldHJ5VG9CdmgsXG5cdHRhcmdldDEgPSB7IH0sXG5cdHRhcmdldDIgPSB7IH0sXG5cdG1pblRocmVzaG9sZCA9IDAsXG5cdG1heFRocmVzaG9sZCA9IEluZmluaXR5LFxuKSB7XG5cblx0aWYgKCAhIG90aGVyR2VvbWV0cnkuYm91bmRpbmdCb3ggKSB7XG5cblx0XHRvdGhlckdlb21ldHJ5LmNvbXB1dGVCb3VuZGluZ0JveCgpO1xuXG5cdH1cblxuXHRvYmIuc2V0KCBvdGhlckdlb21ldHJ5LmJvdW5kaW5nQm94Lm1pbiwgb3RoZXJHZW9tZXRyeS5ib3VuZGluZ0JveC5tYXgsIGdlb21ldHJ5VG9CdmggKTtcblx0b2JiLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRjb25zdCBnZW9tZXRyeSA9IGJ2aC5nZW9tZXRyeTtcblx0Y29uc3QgcG9zID0gZ2VvbWV0cnkuYXR0cmlidXRlcy5wb3NpdGlvbjtcblx0Y29uc3QgaW5kZXggPSBnZW9tZXRyeS5pbmRleDtcblx0Y29uc3Qgb3RoZXJQb3MgPSBvdGhlckdlb21ldHJ5LmF0dHJpYnV0ZXMucG9zaXRpb247XG5cdGNvbnN0IG90aGVySW5kZXggPSBvdGhlckdlb21ldHJ5LmluZGV4O1xuXHRjb25zdCB0cmlhbmdsZSA9IEV4dGVuZGVkVHJpYW5nbGVQb29sLmdldFByaW1pdGl2ZSgpO1xuXHRjb25zdCB0cmlhbmdsZTIgPSBFeHRlbmRlZFRyaWFuZ2xlUG9vbC5nZXRQcmltaXRpdmUoKTtcblxuXHRsZXQgdGVtcFRhcmdldDEgPSB0ZW1wMTtcblx0bGV0IHRlbXBUYXJnZXREZXN0MSA9IHRlbXAyO1xuXHRsZXQgdGVtcFRhcmdldDIgPSBudWxsO1xuXHRsZXQgdGVtcFRhcmdldERlc3QyID0gbnVsbDtcblxuXHRpZiAoIHRhcmdldDIgKSB7XG5cblx0XHR0ZW1wVGFyZ2V0MiA9IHRlbXAzO1xuXHRcdHRlbXBUYXJnZXREZXN0MiA9IHRlbXA0O1xuXG5cdH1cblxuXHRsZXQgY2xvc2VzdERpc3RhbmNlID0gSW5maW5pdHk7XG5cdGxldCBjbG9zZXN0RGlzdGFuY2VUcmlJbmRleCA9IG51bGw7XG5cdGxldCBjbG9zZXN0RGlzdGFuY2VPdGhlclRyaUluZGV4ID0gbnVsbDtcblx0dGVtcE1hdHJpeC5jb3B5KCBnZW9tZXRyeVRvQnZoICkuaW52ZXJ0KCk7XG5cdG9iYjIubWF0cml4LmNvcHkoIHRlbXBNYXRyaXggKTtcblx0YnZoLnNoYXBlY2FzdChcblx0XHR7XG5cblx0XHRcdGJvdW5kc1RyYXZlcnNlT3JkZXI6IGJveCA9PiB7XG5cblx0XHRcdFx0cmV0dXJuIG9iYi5kaXN0YW5jZVRvQm94KCBib3ggKTtcblxuXHRcdFx0fSxcblxuXHRcdFx0aW50ZXJzZWN0c0JvdW5kczogKCBib3gsIGlzTGVhZiwgc2NvcmUgKSA9PiB7XG5cblx0XHRcdFx0aWYgKCBzY29yZSA8IGNsb3Nlc3REaXN0YW5jZSAmJiBzY29yZSA8IG1heFRocmVzaG9sZCApIHtcblxuXHRcdFx0XHRcdC8vIGlmIHdlIGtub3cgdGhlIHRyaWFuZ2xlcyBvZiB0aGlzIGJvdW5kcyB3aWxsIGJlIGludGVyc2VjdGVkIG5leHQgdGhlblxuXHRcdFx0XHRcdC8vIHNhdmUgdGhlIGJvdW5kcyB0byB1c2UgZHVyaW5nIHRyaWFuZ2xlIGNoZWNrcy5cblx0XHRcdFx0XHRpZiAoIGlzTGVhZiApIHtcblxuXHRcdFx0XHRcdFx0b2JiMi5taW4uY29weSggYm94Lm1pbiApO1xuXHRcdFx0XHRcdFx0b2JiMi5tYXguY29weSggYm94Lm1heCApO1xuXHRcdFx0XHRcdFx0b2JiMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHR9XG5cblx0XHRcdFx0cmV0dXJuIGZhbHNlO1xuXG5cdFx0XHR9LFxuXG5cdFx0XHRpbnRlcnNlY3RzUmFuZ2U6ICggb2Zmc2V0LCBjb3VudCApID0+IHtcblxuXHRcdFx0XHRpZiAoIG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZSApIHtcblxuXHRcdFx0XHRcdC8vIGlmIHRoZSBvdGhlciBnZW9tZXRyeSBoYXMgYSBidmggdGhlbiB1c2UgdGhlIGFjY2VsZXJhdGVkIHBhdGggd2hlcmUgd2UgdXNlIHNoYXBlY2FzdCB0byBmaW5kXG5cdFx0XHRcdFx0Ly8gdGhlIGNsb3Nlc3QgYm91bmRzIGluIHRoZSBvdGhlciBnZW9tZXRyeSB0byBjaGVjay5cblx0XHRcdFx0XHRjb25zdCBvdGhlckJ2aCA9IG90aGVyR2VvbWV0cnkuYm91bmRzVHJlZTtcblx0XHRcdFx0XHRyZXR1cm4gb3RoZXJCdmguc2hhcGVjYXN0KCB7XG5cdFx0XHRcdFx0XHRib3VuZHNUcmF2ZXJzZU9yZGVyOiBib3ggPT4ge1xuXG5cdFx0XHRcdFx0XHRcdHJldHVybiBvYmIyLmRpc3RhbmNlVG9Cb3goIGJveCApO1xuXG5cdFx0XHRcdFx0XHR9LFxuXG5cdFx0XHRcdFx0XHRpbnRlcnNlY3RzQm91bmRzOiAoIGJveCwgaXNMZWFmLCBzY29yZSApID0+IHtcblxuXHRcdFx0XHRcdFx0XHRyZXR1cm4gc2NvcmUgPCBjbG9zZXN0RGlzdGFuY2UgJiYgc2NvcmUgPCBtYXhUaHJlc2hvbGQ7XG5cblx0XHRcdFx0XHRcdH0sXG5cblx0XHRcdFx0XHRcdGludGVyc2VjdHNSYW5nZTogKCBvdGhlck9mZnNldCwgb3RoZXJDb3VudCApID0+IHtcblxuXHRcdFx0XHRcdFx0XHRmb3IgKCBsZXQgaTIgPSBvdGhlck9mZnNldCwgbDIgPSBvdGhlck9mZnNldCArIG90aGVyQ291bnQ7IGkyIDwgbDI7IGkyICsrICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0Y29uc3QgdGkyID0gb3RoZXJCdmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkyICk7XG5cdFx0XHRcdFx0XHRcdFx0c2V0VHJpYW5nbGUoIHRyaWFuZ2xlMiwgMyAqIHRpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblxuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5hLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5iLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5jLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdFx0XHRmb3IgKCBsZXQgaSA9IG9mZnNldCwgbCA9IG9mZnNldCArIGNvdW50OyBpIDwgbDsgaSArKyApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0Y29uc3QgdGkgPSBidmgucmVzb2x2ZVRyaWFuZ2xlSW5kZXgoIGkgKTtcblx0XHRcdFx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgMyAqIHRpLCBpbmRleCwgcG9zICk7XG5cblx0XHRcdFx0XHRcdFx0XHRcdHRyaWFuZ2xlLm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0Y29uc3QgZGlzdCA9IHRyaWFuZ2xlLmRpc3RhbmNlVG9UcmlhbmdsZSggdHJpYW5nbGUyLCB0ZW1wVGFyZ2V0MSwgdGVtcFRhcmdldDIgKTtcblx0XHRcdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZSApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHR0ZW1wVGFyZ2V0RGVzdDEuY29weSggdGVtcFRhcmdldDEgKTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRpZiAoIHRlbXBUYXJnZXREZXN0MiApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0Mi5jb3B5KCB0ZW1wVGFyZ2V0MiApO1xuXG5cdFx0XHRcdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2UgPSBkaXN0O1xuXHRcdFx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VUcmlJbmRleCA9IGk7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNsb3Nlc3REaXN0YW5jZU90aGVyVHJpSW5kZXggPSBpMjtcblxuXHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0XHQvLyBzdG9wIHRyYXZlcnNhbCBpZiB3ZSBmaW5kIGEgcG9pbnQgdGhhdCdzIHVuZGVyIHRoZSBnaXZlbiB0aHJlc2hvbGRcblx0XHRcdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IG1pblRocmVzaG9sZCApIHtcblxuXHRcdFx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblxuXHRcdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9ICk7XG5cblx0XHRcdFx0fSBlbHNlIHtcblxuXHRcdFx0XHRcdC8vIElmIG5vIGJvdW5kcyB0cmVlIHRoZW4gd2UnbGwganVzdCBjaGVjayBldmVyeSB0cmlhbmdsZS5cblx0XHRcdFx0XHRjb25zdCB0cmlDb3VudCA9IGdldFRyaUNvdW50KCBvdGhlckdlb21ldHJ5ICk7XG5cdFx0XHRcdFx0Zm9yICggbGV0IGkyID0gMCwgbDIgPSB0cmlDb3VudDsgaTIgPCBsMjsgaTIgKysgKSB7XG5cblx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZTIsIDMgKiBpMiwgb3RoZXJJbmRleCwgb3RoZXJQb3MgKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5hLmFwcGx5TWF0cml4NCggZ2VvbWV0cnlUb0J2aCApO1xuXHRcdFx0XHRcdFx0dHJpYW5nbGUyLmIuYXBwbHlNYXRyaXg0KCBnZW9tZXRyeVRvQnZoICk7XG5cdFx0XHRcdFx0XHR0cmlhbmdsZTIuYy5hcHBseU1hdHJpeDQoIGdlb21ldHJ5VG9CdmggKTtcblx0XHRcdFx0XHRcdHRyaWFuZ2xlMi5uZWVkc1VwZGF0ZSA9IHRydWU7XG5cblx0XHRcdFx0XHRcdGZvciAoIGxldCBpID0gb2Zmc2V0LCBsID0gb2Zmc2V0ICsgY291bnQ7IGkgPCBsOyBpICsrICkge1xuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IHRpID0gYnZoLnJlc29sdmVUcmlhbmdsZUluZGV4KCBpICk7XG5cdFx0XHRcdFx0XHRcdHNldFRyaWFuZ2xlKCB0cmlhbmdsZSwgMyAqIHRpLCBpbmRleCwgcG9zICk7XG5cblx0XHRcdFx0XHRcdFx0dHJpYW5nbGUubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IGRpc3QgPSB0cmlhbmdsZS5kaXN0YW5jZVRvVHJpYW5nbGUoIHRyaWFuZ2xlMiwgdGVtcFRhcmdldDEsIHRlbXBUYXJnZXQyICk7XG5cdFx0XHRcdFx0XHRcdGlmICggZGlzdCA8IGNsb3Nlc3REaXN0YW5jZSApIHtcblxuXHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0MS5jb3B5KCB0ZW1wVGFyZ2V0MSApO1xuXG5cdFx0XHRcdFx0XHRcdFx0aWYgKCB0ZW1wVGFyZ2V0RGVzdDIgKSB7XG5cblx0XHRcdFx0XHRcdFx0XHRcdHRlbXBUYXJnZXREZXN0Mi5jb3B5KCB0ZW1wVGFyZ2V0MiApO1xuXG5cdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlID0gZGlzdDtcblx0XHRcdFx0XHRcdFx0XHRjbG9zZXN0RGlzdGFuY2VUcmlJbmRleCA9IGk7XG5cdFx0XHRcdFx0XHRcdFx0Y2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleCA9IGkyO1xuXG5cdFx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0XHQvLyBzdG9wIHRyYXZlcnNhbCBpZiB3ZSBmaW5kIGEgcG9pbnQgdGhhdCdzIHVuZGVyIHRoZSBnaXZlbiB0aHJlc2hvbGRcblx0XHRcdFx0XHRcdFx0aWYgKCBkaXN0IDwgbWluVGhyZXNob2xkICkge1xuXG5cdFx0XHRcdFx0XHRcdFx0cmV0dXJuIHRydWU7XG5cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0fVxuXG5cdFx0XHR9LFxuXG5cdFx0fVxuXG5cdCk7XG5cblx0RXh0ZW5kZWRUcmlhbmdsZVBvb2wucmVsZWFzZVByaW1pdGl2ZSggdHJpYW5nbGUgKTtcblx0RXh0ZW5kZWRUcmlhbmdsZVBvb2wucmVsZWFzZVByaW1pdGl2ZSggdHJpYW5nbGUyICk7XG5cblx0aWYgKCBjbG9zZXN0RGlzdGFuY2UgPT09IEluZmluaXR5ICkge1xuXG5cdFx0cmV0dXJuIG51bGw7XG5cblx0fVxuXG5cdGlmICggISB0YXJnZXQxLnBvaW50ICkge1xuXG5cdFx0dGFyZ2V0MS5wb2ludCA9IHRlbXBUYXJnZXREZXN0MS5jbG9uZSgpO1xuXG5cdH0gZWxzZSB7XG5cblx0XHR0YXJnZXQxLnBvaW50LmNvcHkoIHRlbXBUYXJnZXREZXN0MSApO1xuXG5cdH1cblxuXHR0YXJnZXQxLmRpc3RhbmNlID0gY2xvc2VzdERpc3RhbmNlLFxuXHR0YXJnZXQxLmZhY2VJbmRleCA9IGNsb3Nlc3REaXN0YW5jZVRyaUluZGV4O1xuXG5cdGlmICggdGFyZ2V0MiApIHtcblxuXHRcdGlmICggISB0YXJnZXQyLnBvaW50ICkgdGFyZ2V0Mi5wb2ludCA9IHRlbXBUYXJnZXREZXN0Mi5jbG9uZSgpO1xuXHRcdGVsc2UgdGFyZ2V0Mi5wb2ludC5jb3B5KCB0ZW1wVGFyZ2V0RGVzdDIgKTtcblx0XHR0YXJnZXQyLnBvaW50LmFwcGx5TWF0cml4NCggdGVtcE1hdHJpeCApO1xuXHRcdHRlbXBUYXJnZXREZXN0MS5hcHBseU1hdHJpeDQoIHRlbXBNYXRyaXggKTtcblx0XHR0YXJnZXQyLmRpc3RhbmNlID0gdGVtcFRhcmdldERlc3QxLnN1YiggdGFyZ2V0Mi5wb2ludCApLmxlbmd0aCgpO1xuXHRcdHRhcmdldDIuZmFjZUluZGV4ID0gY2xvc2VzdERpc3RhbmNlT3RoZXJUcmlJbmRleDtcblxuXHR9XG5cblx0cmV0dXJuIHRhcmdldDE7XG5cbn1cblxuZXhwb3J0IHsgY2xvc2VzdFBvaW50VG9HZW9tZXRyeV9pbmRpcmVjdCB9O1xuIiwgIi8vIGNvbnZlcnRzIHRoZSBnaXZlbiBCVkggcmF5Y2FzdCBpbnRlcnNlY3Rpb24gdG8gYWxpZ24gd2l0aCB0aGUgdGhyZWUuanMgcmF5Y2FzdFxuLy8gc3RydWN0dXJlIChpbmNsdWRlIG9iamVjdCwgd29ybGQgc3BhY2UgZGlzdGFuY2UgYW5kIHBvaW50KS5cbmV4cG9ydCBmdW5jdGlvbiBjb252ZXJ0UmF5Y2FzdEludGVyc2VjdCggaGl0LCBvYmplY3QsIHJheWNhc3RlciApIHtcblxuXHRpZiAoIGhpdCA9PT0gbnVsbCApIHtcblxuXHRcdHJldHVybiBudWxsO1xuXG5cdH1cblxuXHRoaXQucG9pbnQuYXBwbHlNYXRyaXg0KCBvYmplY3QubWF0cml4V29ybGQgKTtcblx0aGl0LmRpc3RhbmNlID0gaGl0LnBvaW50LmRpc3RhbmNlVG8oIHJheWNhc3Rlci5yYXkub3JpZ2luICk7XG5cdGhpdC5vYmplY3QgPSBvYmplY3Q7XG5cblx0cmV0dXJuIGhpdDtcblxufVxuIiwgIi8qKiBAaW1wb3J0IHsgUmF5Y2FzdGVyLCBJbnRlcnNlY3Rpb24gfSBmcm9tICd0aHJlZScgKi9cbi8qKiBAaW1wb3J0IHsgR2VvbWV0cnlCVkggfSBmcm9tICcuLi9jb3JlL0dlb21ldHJ5QlZILmpzJyAqL1xuaW1wb3J0IHsgTWVzaCwgUG9pbnRzLCBMaW5lLCBMaW5lTG9vcCwgTGluZVNlZ21lbnRzLCBTcGhlcmUsIEJhdGNoZWRNZXNoLCBSRVZJU0lPTiB9IGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE1lc2hCVkggfSBmcm9tICcuLi9jb3JlL01lc2hCVkguanMnO1xuXG5jb25zdCBJU19SRVZJU0lPTl8xNjYgPSBwYXJzZUludCggUkVWSVNJT04gKSA+PSAxNjY7XG5cbi8vIFRPRE86IGhvdyBjYW4gd2UgZXhwYW5kIHRoZXNlIHJheWNhc3QgZnVuY3Rpb25zP1xuY29uc3QgX3JheWNhc3RGdW5jdGlvbnMgPSB7XG5cdCdNZXNoJzogTWVzaC5wcm90b3R5cGUucmF5Y2FzdCxcblx0J0xpbmUnOiBMaW5lLnByb3RvdHlwZS5yYXljYXN0LFxuXHQnTGluZVNlZ21lbnRzJzogTGluZVNlZ21lbnRzLnByb3RvdHlwZS5yYXljYXN0LFxuXHQnTGluZUxvb3AnOiBMaW5lTG9vcC5wcm90b3R5cGUucmF5Y2FzdCxcblx0J1BvaW50cyc6IFBvaW50cy5wcm90b3R5cGUucmF5Y2FzdCxcblx0J0JhdGNoZWRNZXNoJzogQmF0Y2hlZE1lc2gucHJvdG90eXBlLnJheWNhc3QsXG59O1xuXG5jb25zdCBfbWVzaCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWVzaCgpO1xuY29uc3QgX2JhdGNoSW50ZXJzZWN0cyA9IFtdO1xuXG4vKipcbiAqIEFuIGFjY2VsZXJhdGVkIHJheWNhc3QgZnVuY3Rpb24gd2l0aCB0aGUgc2FtZSBzaWduYXR1cmUgYXMgYFRIUkVFLk1lc2gucmF5Y2FzdGAuIFVzZXMgdGhlIEJWSFxuICogZm9yIHJheWNhc3RpbmcgaWYgaXQncyBhdmFpbGFibGUgb3RoZXJ3aXNlIGl0IGZhbGxzIGJhY2sgdG8gdGhlIGJ1aWx0LWluIGFwcHJvYWNoLiBUaGUgcmVzdWx0c1xuICogb2YgdGhlIGZ1bmN0aW9uIGFyZSBkZXNpZ25lZCB0byBiZSBpZGVudGljYWwgdG8gdGhlIHJlc3VsdHMgb2YgdGhlIGNvbnZlbnRpb25hbFxuICogYFRIUkVFLk1lc2gucmF5Y2FzdGAgcmVzdWx0cy5cbiAqXG4gKiBJZiB0aGUgcmF5Y2FzdGVyIG9iamVjdCBiZWluZyB1c2VkIGhhcyBhIHByb3BlcnR5IGBmaXJzdEhpdE9ubHlgIHNldCB0byBgdHJ1ZWAsIHRoZW4gdGhlXG4gKiByYXljYXN0aW5nIHdpbGwgdGVybWluYXRlIGFzIHNvb24gYXMgaXQgZmluZHMgdGhlIGNsb3Nlc3QgaW50ZXJzZWN0aW9uIHRvIHRoZSByYXkncyBvcmlnaW4gYW5kXG4gKiByZXR1cm4gb25seSB0aGF0IGludGVyc2VjdGlvbi4gVGhpcyBpcyB0eXBpY2FsbHkgc2V2ZXJhbCB0aW1lcyBmYXN0ZXIgdGhhbiBzZWFyY2hpbmcgZm9yIGFsbFxuICogaW50ZXJzZWN0aW9ucy5cbiAqXG4gKiBAc2VjdGlvbiBFeHRlbnNpb24gVXRpbGl0aWVzXG4gKiBAcGFyYW0ge1JheWNhc3Rlcn0gcmF5Y2FzdGVyXG4gKiBAcGFyYW0ge0FycmF5PEludGVyc2VjdGlvbj59IGludGVyc2VjdHNcbiAqIEByZXR1cm5zIHt2b2lkfVxuICovXG5leHBvcnQgZnVuY3Rpb24gYWNjZWxlcmF0ZWRSYXljYXN0KCByYXljYXN0ZXIsIGludGVyc2VjdHMgKSB7XG5cblx0aWYgKCB0aGlzLmlzQmF0Y2hlZE1lc2ggKSB7XG5cblx0XHRhY2NlbGVyYXRlZEJhdGNoZWRNZXNoUmF5Y2FzdC5jYWxsKCB0aGlzLCByYXljYXN0ZXIsIGludGVyc2VjdHMgKTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0Y29uc3QgeyBnZW9tZXRyeSB9ID0gdGhpcztcblx0XHRpZiAoIGdlb21ldHJ5LmJvdW5kc1RyZWUgKSB7XG5cblx0XHRcdGdlb21ldHJ5LmJvdW5kc1RyZWUucmF5Y2FzdE9iamVjdDNEKCB0aGlzLCByYXljYXN0ZXIsIGludGVyc2VjdHMgKTtcblxuXHRcdH0gZWxzZSB7XG5cblx0XHRcdGxldCByYXljYXN0RnVuY3Rpb247XG5cdFx0XHRpZiAoIHRoaXMgaW5zdGFuY2VvZiBNZXNoICkge1xuXG5cdFx0XHRcdHJheWNhc3RGdW5jdGlvbiA9IF9yYXljYXN0RnVuY3Rpb25zLk1lc2g7XG5cblx0XHRcdH0gZWxzZSBpZiAoIHRoaXMgaW5zdGFuY2VvZiBMaW5lU2VnbWVudHMgKSB7XG5cblx0XHRcdFx0cmF5Y2FzdEZ1bmN0aW9uID0gX3JheWNhc3RGdW5jdGlvbnMuTGluZVNlZ21lbnRzO1xuXG5cdFx0XHR9IGVsc2UgaWYgKCB0aGlzIGluc3RhbmNlb2YgTGluZUxvb3AgKSB7XG5cblx0XHRcdFx0cmF5Y2FzdEZ1bmN0aW9uID0gX3JheWNhc3RGdW5jdGlvbnMuTGluZUxvb3A7XG5cblx0XHRcdH0gZWxzZSBpZiAoIHRoaXMgaW5zdGFuY2VvZiBMaW5lICkge1xuXG5cdFx0XHRcdHJheWNhc3RGdW5jdGlvbiA9IF9yYXljYXN0RnVuY3Rpb25zLkxpbmU7XG5cblx0XHRcdH0gZWxzZSBpZiAoIHRoaXMgaW5zdGFuY2VvZiBQb2ludHMgKSB7XG5cblx0XHRcdFx0cmF5Y2FzdEZ1bmN0aW9uID0gX3JheWNhc3RGdW5jdGlvbnMuUG9pbnRzO1xuXG5cdFx0XHR9IGVsc2Uge1xuXG5cdFx0XHRcdHRocm93IG5ldyBFcnJvciggJ0JWSDogRmFsbGJhY2sgcmF5Y2FzdCBmdW5jdGlvbiBub3QgZm91bmQuJyApO1xuXG5cdFx0XHR9XG5cblx0XHRcdHJheWNhc3RGdW5jdGlvbi5jYWxsKCB0aGlzLCByYXljYXN0ZXIsIGludGVyc2VjdHMgKTtcblxuXHRcdH1cblxuXHR9XG5cbn1cblxuZnVuY3Rpb24gYWNjZWxlcmF0ZWRCYXRjaGVkTWVzaFJheWNhc3QoIHJheWNhc3RlciwgaW50ZXJzZWN0cyApIHtcblxuXHRpZiAoIHRoaXMuYm91bmRzVHJlZXMgKSB7XG5cblx0XHQvLyBUT0RPOiByZW1vdmUgdXNlIG9mIGdlb21ldHJ5IGluZm8sIGluc3RhbmNlIGluZm8gd2hlbiByMTcwIGlzIG1pbmltdW0gdmVyc2lvblxuXHRcdGNvbnN0IGJvdW5kc1RyZWVzID0gdGhpcy5ib3VuZHNUcmVlcztcblx0XHRjb25zdCBkcmF3SW5mbyA9IHRoaXMuX2RyYXdJbmZvIHx8IHRoaXMuX2luc3RhbmNlSW5mbztcblx0XHRjb25zdCBkcmF3UmFuZ2VzID0gdGhpcy5fZHJhd1JhbmdlcyB8fCB0aGlzLl9nZW9tZXRyeUluZm87XG5cdFx0Y29uc3QgbWF0cml4V29ybGQgPSB0aGlzLm1hdHJpeFdvcmxkO1xuXG5cdFx0X21lc2gubWF0ZXJpYWwgPSB0aGlzLm1hdGVyaWFsO1xuXHRcdF9tZXNoLmdlb21ldHJ5ID0gdGhpcy5nZW9tZXRyeTtcblxuXHRcdGNvbnN0IG9sZEJvdW5kc1RyZWUgPSBfbWVzaC5nZW9tZXRyeS5ib3VuZHNUcmVlO1xuXHRcdGNvbnN0IG9sZERyYXdSYW5nZSA9IF9tZXNoLmdlb21ldHJ5LmRyYXdSYW5nZTtcblxuXHRcdGlmICggX21lc2guZ2VvbWV0cnkuYm91bmRpbmdTcGhlcmUgPT09IG51bGwgKSB7XG5cblx0XHRcdF9tZXNoLmdlb21ldHJ5LmJvdW5kaW5nU3BoZXJlID0gbmV3IFNwaGVyZSgpO1xuXG5cdFx0fVxuXG5cdFx0Ly8gVE9ETzogcHJvdmlkZSBuZXcgbWV0aG9kIHRvIGdldCBpbnN0YW5jZXMgY291bnQgaW5zdGVhZCBvZiAnZHJhd0luZm8ubGVuZ3RoJ1xuXHRcdGZvciAoIGxldCBpID0gMCwgbCA9IGRyYXdJbmZvLmxlbmd0aDsgaSA8IGw7IGkgKysgKSB7XG5cblx0XHRcdGlmICggISB0aGlzLmdldFZpc2libGVBdCggaSApICkge1xuXG5cdFx0XHRcdGNvbnRpbnVlO1xuXG5cdFx0XHR9XG5cblx0XHRcdC8vIFRPRE86IHVzZSBnZXRHZW9tZXRyeUluZGV4XG5cdFx0XHRjb25zdCBnZW9tZXRyeUlkID0gZHJhd0luZm9bIGkgXS5nZW9tZXRyeUluZGV4O1xuXG5cdFx0XHRfbWVzaC5nZW9tZXRyeS5ib3VuZHNUcmVlID0gYm91bmRzVHJlZXNbIGdlb21ldHJ5SWQgXTtcblxuXHRcdFx0dGhpcy5nZXRNYXRyaXhBdCggaSwgX21lc2gubWF0cml4V29ybGQgKS5wcmVtdWx0aXBseSggbWF0cml4V29ybGQgKTtcblxuXHRcdFx0aWYgKCAhIF9tZXNoLmdlb21ldHJ5LmJvdW5kc1RyZWUgKSB7XG5cblx0XHRcdFx0dGhpcy5nZXRCb3VuZGluZ0JveEF0KCBnZW9tZXRyeUlkLCBfbWVzaC5nZW9tZXRyeS5ib3VuZGluZ0JveCApO1xuXHRcdFx0XHR0aGlzLmdldEJvdW5kaW5nU3BoZXJlQXQoIGdlb21ldHJ5SWQsIF9tZXNoLmdlb21ldHJ5LmJvdW5kaW5nU3BoZXJlICk7XG5cblx0XHRcdFx0Y29uc3QgZHJhd1JhbmdlID0gZHJhd1Jhbmdlc1sgZ2VvbWV0cnlJZCBdO1xuXHRcdFx0XHRfbWVzaC5nZW9tZXRyeS5zZXREcmF3UmFuZ2UoIGRyYXdSYW5nZS5zdGFydCwgZHJhd1JhbmdlLmNvdW50ICk7XG5cblx0XHRcdH1cblxuXHRcdFx0X21lc2gucmF5Y2FzdCggcmF5Y2FzdGVyLCBfYmF0Y2hJbnRlcnNlY3RzICk7XG5cblx0XHRcdGZvciAoIGxldCBqID0gMCwgbCA9IF9iYXRjaEludGVyc2VjdHMubGVuZ3RoOyBqIDwgbDsgaiArKyApIHtcblxuXHRcdFx0XHRjb25zdCBpbnRlcnNlY3QgPSBfYmF0Y2hJbnRlcnNlY3RzWyBqIF07XG5cdFx0XHRcdGludGVyc2VjdC5vYmplY3QgPSB0aGlzO1xuXHRcdFx0XHRpbnRlcnNlY3QuYmF0Y2hJZCA9IGk7XG5cdFx0XHRcdGludGVyc2VjdHMucHVzaCggaW50ZXJzZWN0ICk7XG5cblx0XHRcdH1cblxuXHRcdFx0X2JhdGNoSW50ZXJzZWN0cy5sZW5ndGggPSAwO1xuXG5cdFx0fVxuXG5cdFx0X21lc2guZ2VvbWV0cnkuYm91bmRzVHJlZSA9IG9sZEJvdW5kc1RyZWU7XG5cdFx0X21lc2guZ2VvbWV0cnkuZHJhd1JhbmdlID0gb2xkRHJhd1JhbmdlO1xuXHRcdF9tZXNoLm1hdGVyaWFsID0gbnVsbDtcblx0XHRfbWVzaC5nZW9tZXRyeSA9IG51bGw7XG5cblx0fSBlbHNlIHtcblxuXHRcdF9yYXljYXN0RnVuY3Rpb25zLkJhdGNoZWRNZXNoLmNhbGwoIHRoaXMsIHJheWNhc3RlciwgaW50ZXJzZWN0cyApO1xuXG5cdH1cblxufVxuXG4vKipcbiAqIEEgcHJlLW1hZGUgQnVmZmVyR2VvbWV0cnkgZXh0ZW5zaW9uIGZ1bmN0aW9uIHRoYXQgYnVpbGRzIGEgbmV3IEJWSCwgYXNzaWducyBpdCB0byBgYm91bmRzVHJlZWBcbiAqIGZvciBCdWZmZXJHZW9tZXRyeSwgYW5kIGFwcGxpZXMgdGhlIG5ldyBpbmRleCBidWZmZXIgdG8gdGhlIGdlb21ldHJ5LiBDb21wYXJhYmxlIHRvXG4gKiBgY29tcHV0ZUJvdW5kaW5nQm94YCBhbmQgYGNvbXB1dGVCb3VuZGluZ1NwaGVyZWAuXG4gKlxuICogYGBganNcbiAqIFRIUkVFLkJ1ZmZlckdlb21ldHJ5LnByb3RvdHlwZS5jb21wdXRlQm91bmRzVHJlZSA9IGNvbXB1dGVCb3VuZHNUcmVlO1xuICogYGBgXG4gKlxuICogQHNlY3Rpb24gRXh0ZW5zaW9uIFV0aWxpdGllc1xuICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXVxuICogQHJldHVybnMge0dlb21ldHJ5QlZIfVxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUJvdW5kc1RyZWUoIG9wdGlvbnMgPSB7fSApIHtcblxuXHRjb25zdCB7IHR5cGUgPSBNZXNoQlZIIH0gPSBvcHRpb25zO1xuXHR0aGlzLmJvdW5kc1RyZWUgPSBuZXcgdHlwZSggdGhpcywgb3B0aW9ucyApO1xuXHRyZXR1cm4gdGhpcy5ib3VuZHNUcmVlO1xuXG59XG5cbi8qKlxuICogQSBCdWZmZXJHZW9tZXRyeSBleHRlbnNpb24gZnVuY3Rpb24gdGhhdCBkaXNwb3NlcyBvZiB0aGUgQlZILlxuICpcbiAqIGBgYGpzXG4gKiBUSFJFRS5CdWZmZXJHZW9tZXRyeS5wcm90b3R5cGUuZGlzcG9zZUJvdW5kc1RyZWUgPSBkaXNwb3NlQm91bmRzVHJlZTtcbiAqIGBgYFxuICpcbiAqIEBzZWN0aW9uIEV4dGVuc2lvbiBVdGlsaXRpZXNcbiAqIEByZXR1cm5zIHt2b2lkfVxuICovXG5leHBvcnQgZnVuY3Rpb24gZGlzcG9zZUJvdW5kc1RyZWUoKSB7XG5cblx0dGhpcy5ib3VuZHNUcmVlID0gbnVsbDtcblxufVxuXG4vKipcbiAqIEVxdWl2YWxlbnQgb2YgYGNvbXB1dGVCb3VuZHNUcmVlYCBmb3IgYEJhdGNoZWRNZXNoYC4gQ3JlYXRlcyB0aGVcbiAqIGBCYXRjaGVkTWVzaC5ib3VuZHNUcmVlc2AgYXJyYXkgaWYgaXQgZG9lcyBub3QgZXhpc3QuIElmIGBpbmRleGAgaXMgYC0xYFxuICogQlZIcyBmb3IgYWxsIGF2YWlsYWJsZSBnZW9tZXRyaWVzIGFyZSBnZW5lcmF0ZWQgYW5kIHRoZSBmdWxsIGFycmF5IGlzXG4gKiByZXR1cm5lZDsgb3RoZXJ3aXNlIG9ubHkgdGhlIEJWSCBhdCB0aGF0IGdlb21ldHJ5IGluZGV4IGlzIGdlbmVyYXRlZCBhbmRcbiAqIHJldHVybmVkLlxuICpcbiAqIGBgYGpzXG4gKiBUSFJFRS5CYXRjaGVkTWVzaC5wcm90b3R5cGUuY29tcHV0ZUJvdW5kc1RyZWUgPSBjb21wdXRlQmF0Y2hlZEJvdW5kc1RyZWU7XG4gKiBgYGBcbiAqXG4gKiBAc2VjdGlvbiBFeHRlbnNpb24gVXRpbGl0aWVzXG4gKiBAcGFyYW0ge251bWJlcn0gW2luZGV4PS0xXVxuICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXVxuICogQHJldHVybnMge0dlb21ldHJ5QlZIIHwgQXJyYXk8R2VvbWV0cnlCVkg+IHwgbnVsbH1cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVCYXRjaGVkQm91bmRzVHJlZSggaW5kZXggPSAtIDEsIG9wdGlvbnMgPSB7fSApIHtcblxuXHRpZiAoICEgSVNfUkVWSVNJT05fMTY2ICkge1xuXG5cdFx0dGhyb3cgbmV3IEVycm9yKCAnQmF0Y2hlZE1lc2g6IFRocmVlIHIxNjYrIGlzIHJlcXVpcmVkIHRvIGNvbXB1dGUgYm91bmRzIHRyZWVzLicgKTtcblxuXHR9XG5cblx0b3B0aW9ucyA9IHtcblx0XHQuLi5vcHRpb25zLFxuXHRcdHJhbmdlOiBudWxsXG5cdH07XG5cblx0Y29uc3QgZHJhd1JhbmdlcyA9IHRoaXMuX2RyYXdSYW5nZXMgfHwgdGhpcy5fZ2VvbWV0cnlJbmZvO1xuXHRjb25zdCBnZW9tZXRyeUNvdW50ID0gdGhpcy5fZ2VvbWV0cnlDb3VudDtcblx0aWYgKCAhIHRoaXMuYm91bmRzVHJlZXMgKSB7XG5cblx0XHR0aGlzLmJvdW5kc1RyZWVzID0gbmV3IEFycmF5KCBnZW9tZXRyeUNvdW50ICkuZmlsbCggbnVsbCApO1xuXG5cdH1cblxuXHRjb25zdCBib3VuZHNUcmVlcyA9IHRoaXMuYm91bmRzVHJlZXM7XG5cdHdoaWxlICggYm91bmRzVHJlZXMubGVuZ3RoIDwgZ2VvbWV0cnlDb3VudCApIHtcblxuXHRcdGJvdW5kc1RyZWVzLnB1c2goIG51bGwgKTtcblxuXHR9XG5cblx0aWYgKCBpbmRleCA8IDAgKSB7XG5cblx0XHRmb3IgKCBsZXQgaSA9IDA7IGkgPCBnZW9tZXRyeUNvdW50OyBpICsrICkge1xuXG5cdFx0XHRvcHRpb25zLnJhbmdlID0gZHJhd1Jhbmdlc1sgaSBdO1xuXHRcdFx0Ym91bmRzVHJlZXNbIGkgXSA9IG5ldyBNZXNoQlZIKCB0aGlzLmdlb21ldHJ5LCBvcHRpb25zICk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gYm91bmRzVHJlZXM7XG5cblx0fSBlbHNlIHtcblxuXHRcdGlmICggaW5kZXggPCBkcmF3UmFuZ2VzLmxlbmd0aCApIHtcblxuXHRcdFx0b3B0aW9ucy5yYW5nZSA9IGRyYXdSYW5nZXNbIGluZGV4IF07XG5cdFx0XHRib3VuZHNUcmVlc1sgaW5kZXggXSA9IG5ldyBNZXNoQlZIKCB0aGlzLmdlb21ldHJ5LCBvcHRpb25zICk7XG5cblx0XHR9XG5cblx0XHRyZXR1cm4gYm91bmRzVHJlZXNbIGluZGV4IF0gfHwgbnVsbDtcblxuXHR9XG5cbn1cblxuLyoqXG4gKiBFcXVpdmFsZW50IG9mIGBkaXNwb3NlQm91bmRzVHJlZWAgZm9yIGBCYXRjaGVkTWVzaGAuIFNldHMgZW50cmllcyBpblxuICogYEJhdGNoZWRNZXNoLmJvdW5kc1RyZWVzYCB0byBgbnVsbGAuIElmIGBpbmRleGAgaXMgYC0xYCBhbGwgQlZIcyBhcmVcbiAqIGRpc3Bvc2VkOyBvdGhlcndpc2Ugb25seSB0aGUgQlZIIGF0IHRoYXQgZ2VvbWV0cnkgaW5kZXggaXMgZGlzcG9zZWQuXG4gKlxuICogYGBganNcbiAqIFRIUkVFLkJhdGNoZWRNZXNoLnByb3RvdHlwZS5kaXNwb3NlQm91bmRzVHJlZSA9IGRpc3Bvc2VCYXRjaGVkQm91bmRzVHJlZTtcbiAqIGBgYFxuICpcbiAqIEBzZWN0aW9uIEV4dGVuc2lvbiBVdGlsaXRpZXNcbiAqIEBwYXJhbSB7bnVtYmVyfSBbaW5kZXg9LTFdXG4gKiBAcmV0dXJucyB7dm9pZH1cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRpc3Bvc2VCYXRjaGVkQm91bmRzVHJlZSggaW5kZXggPSAtIDEgKSB7XG5cblx0aWYgKCBpbmRleCA8IDAgKSB7XG5cblx0XHR0aGlzLmJvdW5kc1RyZWVzLmZpbGwoIG51bGwgKTtcblxuXHR9IGVsc2Uge1xuXG5cdFx0aWYgKCBpbmRleCA8IHRoaXMuYm91bmRzVHJlZXMubGVuZ3RoICkge1xuXG5cdFx0XHR0aGlzLmJvdW5kc1RyZWVzWyBpbmRleCBdID0gbnVsbDtcblxuXHRcdH1cblxuXHR9XG5cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgdHlwZSB7IEVmZmVjdENvbXBvc2VyIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL0VmZmVjdENvbXBvc2VyLmpzJztcblxuZXhwb3J0IGludGVyZmFjZSBXYXJtdXBPcHRpb25zIHtcbiAgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgY2FtZXJhOiBUSFJFRS5DYW1lcmE7XG4gIGNvbXBvc2VyPzogRWZmZWN0Q29tcG9zZXI7XG4gIGRlZmVycmVkT2JqZWN0cz86IFRIUkVFLk9iamVjdDNEW107XG4gIHRleHR1cmVzPzogVEhSRUUuVGV4dHVyZVtdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gd2FybXVwU2hhZGVycyh7XG4gIHJlbmRlcmVyLFxuICBzY2VuZSxcbiAgY2FtZXJhLFxuICBjb21wb3NlcixcbiAgZGVmZXJyZWRPYmplY3RzID0gW10sXG4gIHRleHR1cmVzID0gW10sXG59OiBXYXJtdXBPcHRpb25zKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHNhdmVkU3RhdGU6IEFycmF5PHtcbiAgICBvYmo6IFRIUkVFLk9iamVjdDNEO1xuICAgIHZpc2libGU6IGJvb2xlYW47XG4gICAgZnJ1c3R1bUN1bGxlZDogYm9vbGVhbjtcbiAgfT4gPSBbXTtcblxuICBjb25zdCBsaXZlVmlzaWJsZUxpZ2h0cyA9IG5ldyBTZXQ8VEhSRUUuTGlnaHQ+KCk7XG4gIHNjZW5lLnRyYXZlcnNlVmlzaWJsZSgob2JqKSA9PiB7XG4gICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSBsaXZlVmlzaWJsZUxpZ2h0cy5hZGQob2JqKTtcbiAgfSk7XG5cbiAgY29uc3Qgc3RhZ2luZ0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHN0YWdpbmdHcm91cC5uYW1lID0gJ19TaGFkZXJXYXJtdXBTdGFnaW5nJztcbiAgZm9yIChjb25zdCBvYmogb2YgZGVmZXJyZWRPYmplY3RzKSB7XG4gICAgaWYgKCFvYmoucGFyZW50KSBzdGFnaW5nR3JvdXAuYWRkKG9iaik7XG4gIH1cbiAgaWYgKHN0YWdpbmdHcm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSBzY2VuZS5hZGQoc3RhZ2luZ0dyb3VwKTtcblxuICBjb25zdCBwcmV2VGFyZ2V0ID0gcmVuZGVyZXIuZ2V0UmVuZGVyVGFyZ2V0KCk7XG4gIGNvbnN0IHVzZXNPZmZzY3JlZW5QYXNzID1cbiAgICBjb21wb3NlciAhPT0gdW5kZWZpbmVkICYmXG4gICAgY29tcG9zZXIucGFzc2VzLmZpbHRlcigocGFzcykgPT4gcGFzcy5lbmFibGVkKS5sZW5ndGggPiAxO1xuXG4gIHRyeSB7XG4gICAgc2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLkxpZ2h0KSB7XG4gICAgICAgIGlmIChvYmoudmlzaWJsZSAmJiAhbGl2ZVZpc2libGVMaWdodHMuaGFzKG9iaikpIHtcbiAgICAgICAgICBzYXZlZFN0YXRlLnB1c2goe1xuICAgICAgICAgICAgb2JqLFxuICAgICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgICBmcnVzdHVtQ3VsbGVkOiBvYmouZnJ1c3R1bUN1bGxlZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBvYmoudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5DYW1lcmEpIHJldHVybjtcbiAgICAgIGlmICghb2JqLnZpc2libGUgfHwgb2JqLmZydXN0dW1DdWxsZWQpIHtcbiAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICBvYmosXG4gICAgICAgICAgdmlzaWJsZTogb2JqLnZpc2libGUsXG4gICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgIH0pO1xuICAgICAgICBvYmoudmlzaWJsZSA9IHRydWU7XG4gICAgICAgIG9iai5mcnVzdHVtQ3VsbGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHRleCBvZiB0ZXh0dXJlcykgcmVuZGVyZXIuaW5pdFRleHR1cmUodGV4KTtcblxuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcyAmJiBjb21wb3Nlcikge1xuICAgICAgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KGNvbXBvc2VyLnJlYWRCdWZmZXIpO1xuICAgIH1cbiAgICBhd2FpdCByZW5kZXJlci5jb21waWxlQXN5bmMoc2NlbmUsIGNhbWVyYSk7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG5cbiAgICBpZiAoY29tcG9zZXIpIGNvbXBvc2VyLnJlbmRlcigpO1xuICAgIGVsc2UgcmVuZGVyZXIucmVuZGVyKHNjZW5lLCBjYW1lcmEpO1xuXG4gICAgYXdhaXQgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiByZXNvbHZlKCkpKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MpIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChwcmV2VGFyZ2V0KTtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHNhdmVkU3RhdGUpIHtcbiAgICAgIGVudHJ5Lm9iai52aXNpYmxlID0gZW50cnkudmlzaWJsZTtcbiAgICAgIGVudHJ5Lm9iai5mcnVzdHVtQ3VsbGVkID0gZW50cnkuZnJ1c3R1bUN1bGxlZDtcbiAgICB9XG4gICAgaWYgKHN0YWdpbmdHcm91cC5wYXJlbnQpIHtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2YgWy4uLnN0YWdpbmdHcm91cC5jaGlsZHJlbl0pIHN0YWdpbmdHcm91cC5yZW1vdmUoY2hpbGQpO1xuICAgICAgc2NlbmUucmVtb3ZlKHN0YWdpbmdHcm91cCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAncGxhY2UnXG4gIHwgJ2J1bmRsZSdcbiAgfCAnYnJlYWsnXG4gIHwgJ3N0ZWFtJ1xuICB8ICdib2luZydcbiAgfCAndW5sb2NrJ1xuICB8ICdmaXJld29ya3MnO1xuXG5leHBvcnQgY2xhc3MgVmF1bHRBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjbG9ja3dvcmtfdmF1bHRfa2VlcGVyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9jbG9ja3dvcmsubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYWNlLndhdicsXG4gICAgICBidW5kbGU6ICdhc3NldHMvYXVkaW8vc2Z4X2J1bmRsZS53YXYnLFxuICAgICAgYnJlYWs6ICdhc3NldHMvYXVkaW8vc2Z4X2JyZWFrLndhdicsXG4gICAgICBzdGVhbTogJ2Fzc2V0cy9hdWRpby9zZnhfc3RlYW0ud2F2JyxcbiAgICAgIGJvaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9ib2luZy53YXYnLFxuICAgICAgdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2JyxcbiAgICAgIGZpcmV3b3JrczogJ2Fzc2V0cy9hdWRpby9zZnhfZmlyZXdvcmtzLndhdicsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43NSxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMS4wLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNCxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBCbG9ja0NvdW50cywgT3JkZXIsIE9yZGVyRXZhbHVhdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0FNUEFJR05fT1JERVJTOiBPcmRlcltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdHlwZTogJ2RlcG9zaXQnLFxuICAgIHRhcmdldDogMjQsXG4gICAgY3VzdG9tZXJOYW1lOiAnTGFkeSBDbGFyYScsXG4gICAgY3VzdG9tZXJUaXRsZTogJ0Nsb2NrbWFrZXInLFxuICAgIHByb21wdDogJ0RlcG9zaXQgMjQnLFxuICAgIHN1YkhpbnQ6ICdQbGFjZSAyIFRlbnMgYW5kIDQgT25lcyBvbiB0aGUgdGFibGUuJyxcbiAgICBpbml0aWFsQmxvY2tzOiB7IGh1bmRyZWRzOiAwLCB0ZW5zOiAwLCBvbmVzOiAwIH0sXG4gICAgcmVxdWlyZUNhbm9uaWNhbDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHR5cGU6ICdkZXBvc2l0JyxcbiAgICB0YXJnZXQ6IDMyLFxuICAgIGN1c3RvbWVyTmFtZTogJ1Byb2YuIEJhcm5hYnknLFxuICAgIGN1c3RvbWVyVGl0bGU6ICdBaXJzaGlwIENhcHRhaW4nLFxuICAgIHByb21wdDogJ1BhY2sgRGVwb3NpdDogMzInLFxuICAgIHN1YkhpbnQ6ICdCdW5kbGUgMTAgT25lcyBpbnRvIDEgVGVuIHRvIHBhY2sgbmVhdGx5IScsXG4gICAgaW5pdGlhbEJsb2NrczogeyBodW5kcmVkczogMCwgdGVuczogMiwgb25lczogMTIgfSxcbiAgICByZXF1aXJlQ2Fub25pY2FsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdHlwZTogJ3dpdGhkcmF3YWwnLFxuICAgIHRhcmdldDogMjYsXG4gICAgY3VzdG9tZXJOYW1lOiAnTWlzcyBQaXBwYScsXG4gICAgY3VzdG9tZXJUaXRsZTogJ0dlYXJ3cmlnaHQnLFxuICAgIHByb21wdDogJ1dpdGhkcmF3IDI2JyxcbiAgICBzdWJIaW50OiAnQnJlYWsgMSBUZW4gaW50byAxMCBPbmVzLCB0aGVuIHJlbW92ZSBleHRyYXMhJyxcbiAgICBpbml0aWFsQmxvY2tzOiB7IGh1bmRyZWRzOiAwLCB0ZW5zOiA0LCBvbmVzOiAwIH0sXG4gICAgcmVxdWlyZUNhbm9uaWNhbDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHR5cGU6ICdkZXBvc2l0JyxcbiAgICB0YXJnZXQ6IDE0NSxcbiAgICBjdXN0b21lck5hbWU6ICdCYXJvbiBGaW5jaCcsXG4gICAgY3VzdG9tZXJUaXRsZTogJ0JyYXNzIE1lcmNoYW50JyxcbiAgICBwcm9tcHQ6ICdEZXBvc2l0IDE0NScsXG4gICAgc3ViSGludDogJ1BsYWNlIDEgSHVuZHJlZCwgNCBUZW5zLCBhbmQgNSBPbmVzLicsXG4gICAgaW5pdGlhbEJsb2NrczogeyBodW5kcmVkczogMCwgdGVuczogMCwgb25lczogMCB9LFxuICAgIHJlcXVpcmVDYW5vbmljYWw6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0eXBlOiAnZGVwb3NpdCcsXG4gICAgdGFyZ2V0OiAyMzQsXG4gICAgY3VzdG9tZXJOYW1lOiAnRHIuIEF1cmVsaWEnLFxuICAgIGN1c3RvbWVyVGl0bGU6ICdTdGVhbSBDaGVtaXN0JyxcbiAgICBwcm9tcHQ6ICdQYWNrIERlcG9zaXQ6IDIzNCcsXG4gICAgc3ViSGludDogJ0J1bmRsZSAxMCBUZW5zIGludG8gMSBIdW5kcmVkIScsXG4gICAgaW5pdGlhbEJsb2NrczogeyBodW5kcmVkczogMSwgdGVuczogMTMsIG9uZXM6IDQgfSxcbiAgICByZXF1aXJlQ2Fub25pY2FsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdHlwZTogJ2RlcG9zaXQnLFxuICAgIHRhcmdldDogMjEzLFxuICAgIGN1c3RvbWVyTmFtZTogJ0NhcHQuIFN0ZXJsaW5nJyxcbiAgICBjdXN0b21lclRpdGxlOiAnVHJhaW4gQ29uZHVjdG9yJyxcbiAgICBwcm9tcHQ6ICdQYWNrIERlcG9zaXQ6IDIxMycsXG4gICAgc3ViSGludDogJ0J1bmRsZSAxMCBPbmVzIGZpcnN0LCB0aGVuIGJ1bmRsZSAxMCBUZW5zIScsXG4gICAgaW5pdGlhbEJsb2NrczogeyBodW5kcmVkczogMSwgdGVuczogMTAsIG9uZXM6IDEzIH0sXG4gICAgcmVxdWlyZUNhbm9uaWNhbDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIHR5cGU6ICd3aXRoZHJhd2FsJyxcbiAgICB0YXJnZXQ6IDEzNSxcbiAgICBjdXN0b21lck5hbWU6ICdEdWNoZXNzIE9wYWwnLFxuICAgIGN1c3RvbWVyVGl0bGU6ICdKZXdlbGVyJyxcbiAgICBwcm9tcHQ6ICdXaXRoZHJhdyAxMzUnLFxuICAgIHN1YkhpbnQ6ICdCcmVhayAxIEh1bmRyZWQgYW5kIDEgVGVuLCB0aGVuIGxlYXZlIDEzNSEnLFxuICAgIGluaXRpYWxCbG9ja3M6IHsgaHVuZHJlZHM6IDIsIHRlbnM6IDAsIG9uZXM6IDAgfSxcbiAgICByZXF1aXJlQ2Fub25pY2FsOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgdHlwZTogJ2RlcG9zaXQnLFxuICAgIHRhcmdldDogMzUyLFxuICAgIGN1c3RvbWVyTmFtZTogJ01heW9yIENvZ3N3b3J0aCcsXG4gICAgY3VzdG9tZXJUaXRsZTogJ1ZhdWx0IERpcmVjdG9yJyxcbiAgICBwcm9tcHQ6ICdQYWNrIERlcG9zaXQ6IDM1MicsXG4gICAgc3ViSGludDogJ1JlZ3JvdXAgT25lcyBhbmQgVGVucyBpbnRvIGNsZWFuIGJhc2UtMTAhJyxcbiAgICBpbml0aWFsQmxvY2tzOiB7IGh1bmRyZWRzOiAyLCB0ZW5zOiAxNCwgb25lczogMTIgfSxcbiAgICByZXF1aXJlQ2Fub25pY2FsOiB0cnVlLFxuICB9LFxuXTtcblxuY29uc3QgRU5ETEVTU19DVVNUT01FUlM6IEFycmF5PHsgbmFtZTogc3RyaW5nOyB0aXRsZTogc3RyaW5nIH0+ID0gW1xuICB7IG5hbWU6ICdMYWR5IENsYXJhJywgdGl0bGU6ICdDbG9ja21ha2VyJyB9LFxuICB7IG5hbWU6ICdQcm9mLiBCYXJuYWJ5JywgdGl0bGU6ICdBaXJzaGlwIENhcHRhaW4nIH0sXG4gIHsgbmFtZTogJ01pc3MgUGlwcGEnLCB0aXRsZTogJ0dlYXJ3cmlnaHQnIH0sXG4gIHsgbmFtZTogJ0Jhcm9uIEZpbmNoJywgdGl0bGU6ICdCcmFzcyBNZXJjaGFudCcgfSxcbiAgeyBuYW1lOiAnRHIuIEF1cmVsaWEnLCB0aXRsZTogJ1N0ZWFtIENoZW1pc3QnIH0sXG4gIHsgbmFtZTogJ0R1Y2hlc3MgT3BhbCcsIHRpdGxlOiAnSmV3ZWxlcicgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRPcmRlckZvclJvdW5kKHJvdW5kSW5kZXg6IG51bWJlcik6IE9yZGVyIHtcbiAgaWYgKHJvdW5kSW5kZXggPCBDQU1QQUlHTl9PUkRFUlMubGVuZ3RoKSB7XG4gICAgY29uc3QgYmFzZSA9IENBTVBBSUdOX09SREVSU1tyb3VuZEluZGV4XTtcbiAgICByZXR1cm4ge1xuICAgICAgLi4uYmFzZSxcbiAgICAgIGluaXRpYWxCbG9ja3M6IHsgLi4uYmFzZS5pbml0aWFsQmxvY2tzIH0sXG4gICAgfTtcbiAgfVxuICAvLyBFbmRsZXNzIHByb2NlZHVyYWwgb3JkZXJzIChkZXRlcm1pbmlzdGljIHNlZWQgZnJvbSByb3VuZEluZGV4KVxuICBjb25zdCBzZWVkID0gKHJvdW5kSW5kZXggKyAxKSAqIDc5MTk7XG4gIGNvbnN0IGN1c3QgPSBFTkRMRVNTX0NVU1RPTUVSU1tyb3VuZEluZGV4ICUgRU5ETEVTU19DVVNUT01FUlMubGVuZ3RoXTtcbiAgY29uc3QgaXNXaXRoZHJhd2FsID0gcm91bmRJbmRleCAlIDMgPT09IDA7XG4gIGNvbnN0IGggPSAxICsgKChzZWVkID4+IDIpICUgNCk7IC8vIDEuLjRcbiAgY29uc3QgdCA9IDEgKyAoKHNlZWQgPj4gNSkgJSA4KTsgLy8gMS4uOFxuICBjb25zdCBvID0gMSArICgoc2VlZCA+PiA4KSAlIDgpOyAvLyAxLi44XG4gIGNvbnN0IHRhcmdldCA9IGggKiAxMDAgKyB0ICogMTAgKyBvO1xuXG4gIGlmIChpc1dpdGhkcmF3YWwpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHJvdW5kSW5kZXggKyAxLFxuICAgICAgdHlwZTogJ3dpdGhkcmF3YWwnLFxuICAgICAgdGFyZ2V0LFxuICAgICAgY3VzdG9tZXJOYW1lOiBjdXN0Lm5hbWUsXG4gICAgICBjdXN0b21lclRpdGxlOiBjdXN0LnRpdGxlLFxuICAgICAgcHJvbXB0OiBgV2l0aGRyYXcgJHt0YXJnZXR9YCxcbiAgICAgIHN1YkhpbnQ6ICdCcmVhayBhcGFydCBsYXJnZXIgYmxvY2tzIGFuZCBsZWF2ZSB0aGUgZXhhY3QgYW1vdW50IScsXG4gICAgICBpbml0aWFsQmxvY2tzOiB7IGh1bmRyZWRzOiBoICsgMSwgdGVuczogMCwgb25lczogMCB9LFxuICAgICAgcmVxdWlyZUNhbm9uaWNhbDogdHJ1ZSxcbiAgICB9O1xuICB9XG4gIC8vIFVuYnVuZGxlZCBkZXBvc2l0XG4gIHJldHVybiB7XG4gICAgaWQ6IHJvdW5kSW5kZXggKyAxLFxuICAgIHR5cGU6ICdkZXBvc2l0JyxcbiAgICB0YXJnZXQsXG4gICAgY3VzdG9tZXJOYW1lOiBjdXN0Lm5hbWUsXG4gICAgY3VzdG9tZXJUaXRsZTogY3VzdC50aXRsZSxcbiAgICBwcm9tcHQ6IGBQYWNrIERlcG9zaXQ6ICR7dGFyZ2V0fWAsXG4gICAgc3ViSGludDogJ0J1bmRsZSBldmVyeSBncm91cCBvZiAxMCBpbnRvIHRoZSBuZXh0IHBsYWNlIHZhbHVlIScsXG4gICAgaW5pdGlhbEJsb2Nrczoge1xuICAgICAgaHVuZHJlZHM6IE1hdGgubWF4KDAsIGggLSAxKSxcbiAgICAgIHRlbnM6IHQgKyA5LFxuICAgICAgb25lczogbyArIDEwLFxuICAgIH0sXG4gICAgcmVxdWlyZUNhbm9uaWNhbDogdHJ1ZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUb3RhbChjb3VudHM6IEJsb2NrQ291bnRzKTogbnVtYmVyIHtcbiAgcmV0dXJuIGNvdW50cy5odW5kcmVkcyAqIDEwMCArIGNvdW50cy50ZW5zICogMTAgKyBjb3VudHMub25lcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQ2Fub25pY2FsQmFzZVRlbihjb3VudHM6IEJsb2NrQ291bnRzKTogYm9vbGVhbiB7XG4gIHJldHVybiBjb3VudHMub25lcyA8IDEwICYmIGNvdW50cy50ZW5zIDwgMTAgJiYgY291bnRzLmh1bmRyZWRzIDwgMTA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZU9yZGVyKG9yZGVyOiBPcmRlciwgY291bnRzOiBCbG9ja0NvdW50cyk6IE9yZGVyRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHRvdGFsID0gY29tcHV0ZVRvdGFsKGNvdW50cyk7XG4gIGNvbnN0IGNhbm9uaWNhbCA9IGlzQ2Fub25pY2FsQmFzZVRlbihjb3VudHMpO1xuXG4gIGlmICh0b3RhbCA8IG9yZGVyLnRhcmdldCkge1xuICAgIGNvbnN0IGRpZmYgPSBvcmRlci50YXJnZXQgLSB0b3RhbDtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgdG90YWwsXG4gICAgICBpc0Nhbm9uaWNhbDogY2Fub25pY2FsLFxuICAgICAgcmVhc29uOiAnd3JvbmdfdG90YWxfbG93JyxcbiAgICAgIGhpbnQ6IGBOZWVkICR7ZGlmZn0gbW9yZSEgVGFibGUgaGFzICR7dG90YWx9LCBuZWVkICR7b3JkZXIudGFyZ2V0fS5gLFxuICAgIH07XG4gIH1cbiAgaWYgKHRvdGFsID4gb3JkZXIudGFyZ2V0KSB7XG4gICAgY29uc3QgZGlmZiA9IHRvdGFsIC0gb3JkZXIudGFyZ2V0O1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICB0b3RhbCxcbiAgICAgIGlzQ2Fub25pY2FsOiBjYW5vbmljYWwsXG4gICAgICByZWFzb246ICd3cm9uZ190b3RhbF9oaWdoJyxcbiAgICAgIGhpbnQ6IGBUb28gaGlnaCBieSAke2RpZmZ9ISBSZW1vdmUgJHtkaWZmfSB0byByZWFjaCAke29yZGVyLnRhcmdldH0uYCxcbiAgICB9O1xuICB9XG4gIGlmIChvcmRlci5yZXF1aXJlQ2Fub25pY2FsICYmIGNvdW50cy5vbmVzID49IDEwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHRvdGFsLFxuICAgICAgaXNDYW5vbmljYWw6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnbm90X2Nhbm9uaWNhbF9vbmVzJyxcbiAgICAgIGhpbnQ6IGBUb3RhbCBpcyAke3RvdGFsfSwgYnV0IGJ1bmRsZSAxMCBPbmVzIGludG8gMSBUZW4gZmlyc3QhYCxcbiAgICB9O1xuICB9XG4gIGlmIChvcmRlci5yZXF1aXJlQ2Fub25pY2FsICYmIGNvdW50cy50ZW5zID49IDEwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHRvdGFsLFxuICAgICAgaXNDYW5vbmljYWw6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnbm90X2Nhbm9uaWNhbF90ZW5zJyxcbiAgICAgIGhpbnQ6IGBUb3RhbCBpcyAke3RvdGFsfSwgYnV0IGJ1bmRsZSAxMCBUZW5zIGludG8gMSBIdW5kcmVkIGZpcnN0IWAsXG4gICAgfTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgdmFsaWQ6IHRydWUsXG4gICAgdG90YWwsXG4gICAgaXNDYW5vbmljYWw6IHRydWUsXG4gICAgcmVhc29uOiAnb2snLFxuICAgIGhpbnQ6IGBWYXVsdCBVbmxvY2tlZCEgJHtvcmRlci50YXJnZXR9IHBhY2tlZCBjbGVhbmx5IWAsXG4gIH07XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQUEsWUFBWUEsWUFBVzs7O0FDQXZCLFlBQVlDLFlBQVc7QUFDdkIsU0FBUyxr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QVMsTUFBaUI7QUFDeEIsYUFBSyxTQUFTLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsWUFBWSxNQUFpQjtBQUMzQixhQUFLLFlBQVksSUFBSTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxPQUFPLE1BQXFCO0FBQzFCLGVBQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsV0FBVyxNQUF5QjtBQUNsQyxlQUFPLEtBQUssV0FBVyxJQUFJO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGNBQWM7QUFDWixlQUFPLEtBQUssWUFBWTtBQUFBLE1BQzFCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsYUFBSyxVQUFVO0FBQUEsTUFDakI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFDRjtBQUVBLElBQU0sT0FBTyxJQUFJLG1CQUFtQjtBQUNwQyxLQUFLLEtBQUssRUFBRSxNQUFNLENBQUMsUUFBUTtBQUN6QixVQUFRLE1BQU0sMENBQTBDLEdBQUc7QUFDN0QsQ0FBQzsiLAogICJuYW1lcyI6IFsiVEhSRUUiLCAiVEhSRUUiLCAiQm94MyIsICJvZmZzZXQiLCAiY291bnQiLCAibm9kZUluZGV4MzIiLCAidWludDE2QXJyYXkiLCAidWludDMyQXJyYXkiLCAibm9kZUluZGV4MTYiLCAidGVtcCIsICJCb3gzIiwgIkJveDMiLCAiQm94MyIsICJCb3gzIiwgIkJveDMiLCAiQnVmZmVyQXR0cmlidXRlIiwgIlZlY3RvcjMiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAiTGluZTMiLCAiVmVjdG9yMyIsICJWZWN0b3IyIiwgIkxpbmUzIiwgIlBsYW5lIiwgIlZlY3RvcjMiLCAiY2xvc2VzdFBvaW50TGluZVRvTGluZSIsICJ0ZW1wMSIsICJ0ZW1wMiIsICJjbG9zZXN0UG9pbnRzU2VnbWVudFRvU2VnbWVudCIsICJzcGhlcmVJbnRlcnNlY3RUcmlhbmdsZSIsICJ0cmlhbmdsZSIsICJWZWN0b3IzIiwgIlBsYW5lIiwgIkxpbmUzIiwgIlZlY3RvcjIiLCAidHJpYW5nbGUiLCAiVmVjdG9yMyIsICJNYXRyaXg0IiwgInRyaWFuZ2xlIiwgImNsb3Nlc3RQb2ludFRvUG9pbnQiLCAiTGluZTMiLCAiVmVjdG9yMyIsICJWZWN0b3IzIiwgIlZlY3RvcjIiLCAiVHJpYW5nbGUiLCAiVmVjdG9yMiIsICJWZWN0b3IzIiwgIlRyaWFuZ2xlIiwgInRyaWFuZ2xlIiwgIl90cmF2ZXJzZSIsICJieXRlT2Zmc2V0IiwgInRyaWFuZ2xlIiwgIkJveDMiLCAiTWF0cml4NCIsICJCb3gzIiwgIk1hdHJpeDQiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAib2JiIiwgIm9iYjIiLCAidGVtcDEiLCAiVmVjdG9yMyIsICJ0cmlhbmdsZSIsICJ0cmlhbmdsZTIiLCAiX3RyYXZlcnNlIiwgImJ5dGVPZmZzZXQiLCAiX3JheWNhc3QiLCAiX3h5ekZpZWxkcyIsICJfcmF5Y2FzdEZpcnN0IiwgIkJveDMiLCAiTWF0cml4NCIsICJib3VuZGluZ0JveCIsICJCb3gzIiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJpbnZlcnRlZE1hdCIsICJNYXRyaXg0IiwgIm9iYiIsICJvYmIyIiwgIl9pbnRlcnNlY3RzR2VvbWV0cnkiLCAiTWF0cml4NCIsICJWZWN0b3IzIiwgInRlbXBNYXRyaXgiLCAiTWF0cml4NCIsICJvYmIiLCAib2JiMiIsICJ0ZW1wMSIsICJWZWN0b3IzIiwgInRlbXAyIiwgInRlbXAzIiwgInRlbXA0IiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJWZWN0b3IzIiwgIk1hdHJpeDQiLCAiQnVmZmVyQXR0cmlidXRlIiwgInJvb3RzIiwgInRyaWFuZ2xlIiwgInRyaWFuZ2xlMiIsICJib3giLCAiUkVWSVNJT04iLCAiUkVWSVNJT04iLCAibCJdCn0K
