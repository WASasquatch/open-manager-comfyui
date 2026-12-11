import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";

const INSIDE = 8;

const OUTSIDE = 3;

const CORNER = 10;

const CURSORS = { left: "ew-resize", right: "ew-resize", bottom: "ns-resize" };

const NATIVE = "ComfyUI resizes groups from their edges itself";

let drag = null;

let shown = "";

function canvasOf() {
  const canvas = app.canvas;
  return canvas?.canvas && canvas.graph ? canvas : null;
}

function groupsOf(graph) {
  const list = graph?._groups ?? graph?.groups;
  return Array.isArray(list) ? list : [];
}

function edgeAt(canvas, event) {
  if (canvas.read_only) return null;
  const [x, y] = canvas.convertEventToCanvasOffset(event);
  const scale = canvas.ds?.scale || 1;
  const inside = INSIDE / scale;
  const outside = OUTSIDE / scale;
  const groups = groupsOf(canvas.graph);
  for (let at = groups.length - 1; at >= 0; at -= 1) {
    const group = groups[at];
    if (!group || group.pinned || group.flags?.pinned) continue;
    const [left, top] = group._pos || group.pos;
    const [width, height] = group._size || group.size;
    const right = left + width;
    const bottom = top + height;
    if (x < left - outside || x > right + outside || y < top || y > bottom + outside) continue;
    const corner = Math.min(CORNER, width / 4, height / 4);
    const title = group.titleHeight || window.LiteGraph?.NODE_TITLE_HEIGHT || 30;
    const nearLeft = Math.abs(x - left) <= (x < left ? outside : inside);
    const nearRight = Math.abs(x - right) <= (x > right ? outside : inside);
    const nearBottom = Math.abs(y - bottom) <= (y > bottom ? outside : inside);
    const cornerX = x - left < corner || right - x < corner;
    const cornerY = bottom - y < corner;
    if ((nearLeft || nearRight) && nearBottom) continue;
    let side = "";
    if ((nearLeft || nearRight) && y > top + title && !cornerY) side = nearLeft ? "left" : "right";
    else if (nearBottom && !cornerX) side = "bottom";
    if (!side) continue;
    if (canvas.graph.getNodeOnPos?.(x, y)) return null;
    return { group, side, x, y };
  }
  return null;
}

function cursor(canvas, kind) {
  if (typeof canvas._setCursor === "function") canvas._setCursor(kind);
  else canvas.canvas.style.cursor = kind;
}

function snapped(canvas, value) {
  const grid = Number(canvas._snapToGrid);
  return grid > 0 ? Math.round(value / grid) * grid : value;
}

function resize(canvas, event) {
  const [x, y] = canvas.convertEventToCanvasOffset(event);
  const { group, side, start } = drag;
  const Group = window.LiteGraph.LGraphGroup;
  const least = Number(Group.minWidth) || 140;
  const lowest = Number(Group.minHeight) || 80;
  let [left, top, width, height] = start;
  if (side === "left") {
    const edge = Math.min(snapped(canvas, left + x - drag.x), left + width - least);
    width = left + width - edge;
    left = edge;
  } else if (side === "right") {
    width = Math.max(least, snapped(canvas, left + width + x - drag.x) - left);
  } else {
    height = Math.max(lowest, snapped(canvas, top + height + y - drag.y) - top);
  }
  if (typeof group.setBounds === "function") group.setBounds(left, top, width, height);
  else {
    group.pos = [left, top];
    group.size = [width, height];
  }
  canvas.dirty_bgcanvas = true;
  canvas.setDirty(true, true);
}

function onMove(event) {
  const canvas = canvasOf();
  if (!canvas) return;
  if (drag) {
    event.preventDefault();
    event.stopImmediatePropagation();
    resize(canvas, event);
    return;
  }
}

function onHover(event, standDown) {
  const canvas = canvasOf();
  if (drag || !canvas || event.target !== canvas.canvas || event.buttons) return;
  const hit = edgeAt(canvas, event);
  if (!hit) {
    shown = "";
    return;
  }
  if (!shown && canvas.canvas.style.cursor === CURSORS[hit.side]) {
    standDown(NATIVE);
    return;
  }
  cursor(canvas, CURSORS[hit.side]);
  shown = hit.side;
}

function finish() {
  const canvas = canvasOf();
  const was = drag;
  drag = null;
  if (!was || !canvas) return;
  canvas.emitAfterChange?.();
  piniaStores()?.get("workflow")?.activeWorkflow?.changeTracker?.checkState?.();
}

function onUp(event) {
  if (!drag) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  finish();
}

export default {
  key: "qolGroupEdges",
  name: "Groups resize from their edges",
  tooltip: "Drag a group's left, right or bottom edge to resize it, as well as its corners.",
  issues: [],
  defaultValue: true,
  verified: "1.61.18",
  check() {
    const canvas = canvasOf();
    if (!canvas || typeof canvas.convertEventToCanvasOffset !== "function") return "the canvas is not ready";
    if (!window.LiteGraph?.LGraphGroup) return "ComfyUI's groups changed";
    return "";
  },
  on(track, standDown) {
    const hover = (event) => onHover(event, standDown);
    const onDown = (event) => {
      const canvas = canvasOf();
      if (!canvas || event.target !== canvas.canvas || event.button !== 0) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const hit = edgeAt(canvas, event);
      if (!hit) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const { group } = hit;
      const [left, top] = group._pos || group.pos;
      const [width, height] = group._size || group.size;
      canvas.emitBeforeChange?.();
      drag = { group, side: hit.side, x: hit.x, y: hit.y, start: [left, top, width, height] };
      cursor(canvas, CURSORS[hit.side]);
    };
    window.addEventListener("pointermove", hover);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    track(() => {
      window.removeEventListener("pointermove", hover);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      finish();
      shown = "";
    });
  },
};
