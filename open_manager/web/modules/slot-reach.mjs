import { app } from "../../../scripts/app.js";

const REACH = 14;
const DOT = '[data-testid="slot-connection-dot"]';
const NODE = ".lg-node[data-node-id]";
const OFF_LIMITS = "input, textarea, select, button, a, label, [contenteditable], [role='switch'], "
  + "[role='combobox'], [role='slider'], [data-corner], .lg-node-header, .lg-node-widget, .om-row-grip";
const SLOT_PART = '[data-part="row-slot"], .lg-slot';

const seen = new WeakMap();
let forwarding = false;

function vueMode() {
  return !!window.LiteGraph?.vueNodesMode;
}

function zoom() {
  return app.canvas?.ds?.scale || 1;
}

function openTarget(target) {
  if (target.closest(SLOT_PART)) return true;
  return !target.closest(OFF_LIMITS);
}

function topRoot(x, y) {
  return document.elementFromPoint(x, y)?.closest?.(NODE) || null;
}

function candidates(target, event, probe) {
  const root = target.closest(NODE);
  if (root) return [root];
  if (!probe || target !== app.canvas?.canvas) return [];
  const found = new Set();
  for (const x of [event.clientX - REACH, event.clientX + REACH]) {
    const one = topRoot(x, event.clientY);
    if (one) found.add(one);
  }
  return [...found];
}

function nearestDot(roots, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const root of roots) {
    if (root.getAttribute("data-collapsed") !== null) continue;
    const box = root.getBoundingClientRect();
    const reach = Math.max(REACH, 12 * zoom());
    if (y < box.top - reach || y > box.bottom + reach) continue;
    if (x > box.left + 3 * reach && x < box.right - 3 * reach) continue;
    for (const dot of root.querySelectorAll(DOT)) {
      const rect = dot.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const half = Math.max(reach, rect.width / 2);
      const dx = x - (rect.left + rect.width / 2);
      const dy = y - (rect.top + rect.height / 2);
      if (Math.abs(dx) > half || Math.abs(dy) > half) continue;
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = dot;
      }
    }
  }
  return best;
}

export function slotNear(event) {
  if (seen.has(event)) return seen.get(event);
  let hit = null;
  const target = event.target;
  if (vueMode() && target instanceof Element) {
    const native = target.closest(DOT);
    if (native) hit = { dot: native, native: true };
    else if (openTarget(target)) {
      const dot = nearestDot(candidates(target, event, event.type === "pointerdown"), event.clientX, event.clientY);
      if (dot) hit = { dot, native: false };
    }
  }
  seen.set(event, hit);
  return hit;
}

function forward(event, dot) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const copy = new PointerEvent("pointerdown", {
    bubbles: true,
    cancelable: true,
    composed: true,
    view: window,
    clientX: event.clientX,
    clientY: event.clientY,
    screenX: event.screenX,
    screenY: event.screenY,
    button: event.button,
    buttons: event.buttons,
    pointerId: event.pointerId,
    pointerType: event.pointerType,
    isPrimary: event.isPrimary,
    width: event.width,
    height: event.height,
    pressure: event.pressure,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    altKey: event.altKey,
    metaKey: event.metaKey,
  });
  forwarding = true;
  try {
    dot.dispatchEvent(copy);
  } finally {
    forwarding = false;
  }
}

function onDown(event) {
  if (forwarding || event.button !== 0 || !vueMode()) return;
  const hit = slotNear(event);
  if (hit && !hit.native) forward(event, hit.dot);
}

function nodeSlotAt(node, x, y, reach) {
  let best = null;
  const check = (pos, input, index) => {
    if (!pos || !Number.isFinite(pos[0]) || !Number.isFinite(pos[1])) return;
    const dx = x - pos[0];
    const dy = y - pos[1];
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) return;
    const distance = dx * dx + dy * dy;
    if (!best || distance < best.distance) best = { node, pos, input, index, distance };
  };
  (node.inputs || []).forEach((_, index) => check(node.getInputPos?.(index), true, index));
  (node.outputs || []).forEach((_, index) => check(node.getOutputPos?.(index), false, index));
  return best;
}

function classicReach(canvas) {
  return REACH / (canvas?.ds?.scale || 1);
}

function inCorner(node, x, y) {
  const size = window.LiteGraph?.LGraphNode?.resizeHandleSize || 15;
  try {
    return node.resizable !== false && !!node.boundingRect?.findContainingCorner?.(x, y, size);
  } catch {
    return false;
  }
}

function usable(node, x, y) {
  if (!node || node.flags?.collapsed) return false;
  const inside = x >= node.pos[0] && x <= node.pos[0] + node.size[0]
    && y >= node.pos[1] && y <= node.pos[1] + node.size[1];
  if (y < node.pos[1] && x >= node.pos[0] && x <= node.pos[0] + node.size[0]) return false;
  if (inside && node.getWidgetOnPos?.(x, y, true)) return false;
  return !inCorner(node, x, y);
}

export function classicSlotAt(canvas, x, y, only = null) {
  const reach = classicReach(canvas);
  if (only) return usable(only, x, y) ? nodeSlotAt(only, x, y, reach) : null;
  const nodes = canvas?.visible_nodes || [];
  const top = canvas?.graph?.getNodeOnPos?.(x, y, nodes);
  if (top) return usable(top, x, y) ? nodeSlotAt(top, x, y, reach) : null;
  let best = null;
  for (const node of nodes) {
    if (!usable(node, x, y)) continue;
    const hit = nodeSlotAt(node, x, y, reach);
    if (hit && (!best || hit.distance < best.distance)) best = hit;
  }
  return best;
}

function patchClassic() {
  const CanvasClass = window.LGraphCanvas;
  if (!CanvasClass?.prototype?.adjustMouseEvent) {
    setTimeout(patchClassic, 500);
    return;
  }
  if (CanvasClass.prototype.omSlotReachPatched) return;
  CanvasClass.prototype.omSlotReachPatched = true;
  const adjust = CanvasClass.prototype.adjustMouseEvent;
  CanvasClass.prototype.adjustMouseEvent = function (event) {
    const result = adjust.apply(this, arguments);
    if (event?.type !== "pointerdown" || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey) return result;
    if (vueMode() || this.read_only || !this.graph) return result;
    const hit = classicSlotAt(this, event.canvasX, event.canvasY);
    if (hit) {
      event.canvasX = hit.pos[0];
      event.canvasY = hit.pos[1];
    }
    return result;
  };
}

let hoverFrame = 0;
let hoverEvent = null;
let crosshair = null;

function clearCrosshair() {
  if (!crosshair) return;
  if (crosshair.sheet.style.cursor === "crosshair") crosshair.sheet.style.cursor = crosshair.was;
  crosshair = null;
}

function hoverCheck() {
  hoverFrame = 0;
  const event = hoverEvent;
  hoverEvent = null;
  const canvas = app.canvas;
  const sheet = canvas?.canvas;
  if (!event || !sheet || event.target !== sheet || event.buttons) {
    clearCrosshair();
    return;
  }
  let near = false;
  if (vueMode()) {
    near = !!nearestDot(candidates(sheet, event, true), event.clientX, event.clientY);
  } else {
    const box = sheet.getBoundingClientRect();
    const scale = canvas.ds?.scale || 1;
    const offset = canvas.ds?.offset || [0, 0];
    const x = (event.clientX - box.left) / scale - offset[0];
    const y = (event.clientY - box.top) / scale - offset[1];
    near = !canvas.graph?.getNodeOnPos?.(x, y, canvas.visible_nodes) && !!classicSlotAt(canvas, x, y);
  }
  if (!near) {
    clearCrosshair();
    return;
  }
  if (crosshair?.sheet === sheet && sheet.style.cursor === "crosshair") return;
  crosshair = { sheet, was: sheet.style.cursor };
  sheet.style.cursor = "crosshair";
}

function onMove(event) {
  if (event.target !== app.canvas?.canvas && !crosshair) return;
  hoverEvent = event;
  if (!hoverFrame) hoverFrame = requestAnimationFrame(hoverCheck);
}

export function patchSlotReach() {
  patchClassic();
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("pointermove", onMove, { capture: true, passive: true });
}
