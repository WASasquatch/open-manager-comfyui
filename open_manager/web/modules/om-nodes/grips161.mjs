import { app } from "../../../../scripts/app.js";
import { GRIP_PROP, gripClamp, gripHeld, gripWidgets, gripsOn } from "../grips.mjs";
import { piniaStores } from "../qol/shared.mjs";
import { instancesOf } from "./gallery.mjs";
import { closeChange, contentHeight, currentGraph, nodeOf, openChange, rootOf, scale } from "./resize.mjs";

const HANDLE = '[data-testid="growable-region-handle"]';
const ROW = '[data-testid="node-widget"]';
const MARK = "data-om-grips";
const HELD = "data-om-held";
const RIGID = "data-om-rigid";
const GRID = "WidgetGrid";
const WRAPPED = "__omRows";

const seen = new WeakMap();
const queued = new Set();
let live = false;
let hooked = false;
let held = null;
let moving = false;
let mixin = null;
let flushing = false;

function vueApp() {
  return document.querySelector("#vue-app")?.__vue_app__ || null;
}

function markRows(root) {
  const node = nodeOf(root);
  const store = heights();
  if (!node || !store) return;
  const kept = gripHeld(node) || {};
  const alone = sole(root);
  let growing = 0;
  let pinned = 0;
  for (const row of root.querySelectorAll(`${ROW}:has(> ${HANDLE})`)) {
    const name = row.getAttribute("data-widget-name");
    const id = idOf(node, name);
    let height;
    try { height = id ? store.get(id)?.height : undefined; } catch {}
    const stays = typeof height === "number";
    row.toggleAttribute(HELD, stays);
    growing += 1;
    if (stays || (alone && row.querySelector("textarea") && typeof kept[name] === "number")) pinned += 1;
  }
  const rigid = gripsOn() && growing > 0 && pinned === growing && !root.querySelector("[data-media-region]");
  root.querySelector('[data-part="node-body"]')?.toggleAttribute(RIGID, rigid);
}

function markNode(node) {
  const root = rootOf(node);
  if (root) markRows(root);
}

function flushRows() {
  flushing = false;
  const batch = [...queued];
  queued.clear();
  for (const instance of batch) {
    if (instance.isUnmounted) continue;
    const el = instance.subTree?.el;
    const root = el instanceof Element ? el.closest(".lg-node[data-node-id]") : null;
    if (root) markRows(root);
  }
}

function queueRows(instance) {
  queued.add(instance);
  if (flushing) return;
  flushing = true;
  queueMicrotask(flushRows);
}

function wrapGrid(instance) {
  if (typeof instance?.render !== "function" || instance.render[WRAPPED]) return;
  const before = instance.render;
  const mine = function omRowsRender(...args) {
    const tree = before.apply(this, args);
    if (live) queueRows(instance);
    return tree;
  };
  mine[WRAPPED] = true;
  instance.render = mine;
}

function watchGrids() {
  const vue = vueApp();
  if (mixin || typeof vue?.mixin !== "function" || !Array.isArray(vue._context?.mixins)) return;
  mixin = {
    created() {
      if (this.$?.type?.__name === GRID) wrapGrid(this.$);
    },
  };
  vue.mixin(mixin);
  vue._context.optionsCache = new WeakMap();
  for (const instance of instancesOf(GRID)) {
    wrapGrid(instance);
    queueRows(instance);
  }
}

function unwatchGrids() {
  const vue = vueApp();
  const mixins = vue?._context?.mixins;
  const at = Array.isArray(mixins) ? mixins.indexOf(mixin) : -1;
  if (at >= 0) mixins.splice(at, 1);
  if (mixin && vue?._context) vue._context.optionsCache = new WeakMap();
  mixin = null;
  queued.clear();
}

function active() {
  return live && gripsOn();
}

function heights() {
  const store = piniaStores()?.get("widgetHeight");
  return typeof store?.get === "function" && typeof store?.set === "function" ? store : null;
}

function idOf(node, name) {
  const graph = node.graph?.rootGraph?.id ?? node.graph?.id;
  if (!graph || node.id === undefined || node.id === null || !name) return null;
  return [graph, encodeURIComponent(String(node.id)), encodeURIComponent(name)].join(":");
}

function stored(store, node, widget) {
  const id = idOf(node, widget.name);
  if (!id) return undefined;
  try { return store.get(id)?.height; } catch { return undefined; }
}

function seed(node, held) {
  const store = heights();
  const root = rootOf(node);
  if (!store || !root || !root.offsetHeight) return false;
  const row = soleRow(root);
  const only = row?.getAttribute("data-widget-name");
  let added = false;
  for (const widget of gripWidgets(node)) {
    const height = held[widget.name];
    const id = idOf(node, widget.name);
    if (widget.name === only || typeof height !== "number" || !id) continue;
    if (typeof stored(store, node, widget) === "number") continue;
    try { store.set(id, { height: gripClamp(height) }); added = true; } catch {}
  }
  if (only && typeof held[only] === "number") {
    const now = row.getBoundingClientRect().height / scale();
    if (!now) return false;
    const want = gripClamp(held[only]);
    if (Math.abs(want - now) >= 1) node.setSize([node.size[0], Math.max(1, node.size[1] + want - now)]);
  } else if (added) {
    requestAnimationFrame(() => {
      const least = contentHeight(root, node.size[0]);
      if (least > node.size[1]) node.setSize([node.size[0], least]);
      app.canvas?.setDirty?.(true, true);
    });
  }
  return true;
}

function soleRow(root) {
  if (!sole(root)) return null;
  const row = root.querySelector(`${ROW}:has(> ${HANDLE})`);
  return row?.querySelector("textarea") ? row : null;
}

function keep(node, measure = false) {
  const store = heights();
  if (!store) return;
  const root = rootOf(node);
  const before = gripHeld(node) || {};
  const next = {};
  const row = root && soleRow(root);
  const name = row?.getAttribute("data-widget-name");
  for (const widget of gripWidgets(node)) {
    if (widget.name === name) continue;
    const height = stored(store, node, widget);
    if (typeof height === "number") next[widget.name] = height;
  }
  if (name) {
    if (measure) next[name] = gripClamp(row.getBoundingClientRect().height / scale());
    else if (typeof before[name] === "number") next[name] = before[name];
  }
  node.properties = node.properties || {};
  if (Object.keys(next).length) node.properties[GRIP_PROP] = next;
  else delete node.properties[GRIP_PROP];
  seen.set(node, gripHeld(node));
  if (root) markRows(root);
}

function sole(root) {
  return root.querySelectorAll(ROW).length < 2 && !root.querySelector("[data-media-region]");
}

function hit(event) {
  const handle = event.target instanceof Element ? event.target.closest(HANDLE) : null;
  const row = handle?.parentElement;
  const root = row?.closest(".lg-node[data-node-id]");
  const node = nodeOf(root);
  const name = row?.getAttribute("data-widget-name");
  if (!node || !name || !row.querySelector("textarea")) return null;
  return { node, root, name };
}

function onMove() {
  if (!held) return;
  moving = true;
  keep(held, true);
}

function onDown(event) {
  if (!active() || event.button !== 0) return;
  const found = hit(event);
  if (!found) return;
  held = found.node;
  moving = false;
  window.addEventListener("pointermove", onMove);
}

function onRelease(event) {
  const node = held || (active() ? hit(event)?.node : null);
  const moved = !!held && moving;
  held = null;
  moving = false;
  window.removeEventListener("pointermove", onMove);
  if (node && active()) keep(node, moved);
}

function onDouble(event) {
  if (!active()) return;
  const found = hit(event);
  const store = found && heights();
  if (!store) return;
  const id = idOf(found.node, found.name);
  if (!id) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openChange(found.node.graph);
  if (soleRow(found.root)) {
    const kept = { ...(gripHeld(found.node) || {}) };
    delete kept[found.name];
    if (Object.keys(kept).length) found.node.properties[GRIP_PROP] = kept;
    else delete found.node.properties[GRIP_PROP];
  } else {
    try { store.set(id, undefined); } catch {}
  }
  keep(found.node);
  closeChange(found.node.graph);
  app.canvas?.setDirty?.(true, true);
}

function tick() {
  if (!active()) return;
  const nodes = currentGraph()?._nodes;
  if (!nodes?.length) return;
  for (const node of nodes) {
    const held = gripHeld(node);
    if (!held || seen.get(node) === held) continue;
    if (seed(node, held)) seen.set(node, held);
  }
}

function hook() {
  if (hooked) return;
  const canvas = app.canvas;
  if (!canvas) {
    setTimeout(hook, 500);
    return;
  }
  hooked = true;
  const before = canvas.onDrawForeground;
  canvas.onDrawForeground = function (...args) {
    const result = before?.apply(this, args);
    try { tick(); } catch {}
    return result;
  };
}

function mark() {
  document.documentElement.toggleAttribute(MARK, live && gripsOn());
}

export function dropGripHeights(node) {
  const store = active() ? heights() : null;
  if (!store) return;
  for (const widget of gripWidgets(node)) {
    if (typeof stored(store, node, widget) !== "number") continue;
    try { store.set(idOf(node, widget.name), undefined); } catch {}
  }
  setTimeout(() => markNode(node), 0);
}

export function refreshNativeGrips() {
  if (!live) return;
  mark();
  tick();
}

export function startNativeGrips() {
  if (live) return;
  live = true;
  hook();
  watchGrids();
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("lostpointercapture", onRelease, true);
  document.addEventListener("dblclick", onDouble, true);
  mark();
  tick();
}

export function stopNativeGrips() {
  if (!live) return;
  live = false;
  held = null;
  unwatchGrids();
  window.removeEventListener("pointermove", onMove);
  document.removeEventListener("pointerdown", onDown, true);
  document.removeEventListener("lostpointercapture", onRelease, true);
  document.removeEventListener("dblclick", onDouble, true);
  mark();
}
