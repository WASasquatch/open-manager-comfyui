import { app } from "../../../../../../scripts/app.js";
import {
  KEY, BAR, snap, tiesOf, linkOf, prune, layout, route, tieAt, cut, outletOf, outletAt, reachOf,
  nextId,
} from "./model.mjs";
import { linkGirth, drawnLines } from "../../../noodles.mjs";
import { t } from "../../../i18n.mjs";

const NO_MARKER = 0;

const HIDDEN_LINK = -1;

const MARGIN = 20;

const OUTLET_DOT = 3;

const LANE_DOT = 0.42;

const OUTLET_LIT = 1.35;

const UP = 1;

const DOWN = 2;

const LEFT = 3;

const RIGHT = 4;

const DOUBLE_MS = 350;

const HIT_PX = 6;

const PLAIN = "#8c8c94";

const OUTLINE = "rgba(0, 0, 0, 0.6)";

const CUT_COLOUR = "#ff3b3b";

const TURN_PATH = "M18.5 12a6.5 6.5 0 1 1-1.9-4.6M16.6 3.4V7.4H12.6";

const TURN_SVG = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'>"
  + "<g fill='none' stroke-linecap='round' stroke-linejoin='round'>"
  + `<path d='${TURN_PATH}' stroke='#000' stroke-width='4'/>`
  + `<path d='${TURN_PATH}' stroke='#fff' stroke-width='2'/></g></svg>`;

const TURN = `url("data:image/svg+xml,${encodeURIComponent(TURN_SVG)}") 12 12, crosshair`;

const TURN_FROM_PX = 6;

const state = {
  live: false,
  zHeld: false,
  hovered: null,
  selected: new Set(),
  liveSelectBase: null,
  groupBox: new Map(),
  selectionPos: new Map(),
  anchorPos: new Map(),
  anchorPosFor: null,
  hidden: new Set(),
  tieLess: false,
  clips: [],
  copying: null,
  changing: 0,
  base: null,
  drag: null,
  slice: null,
  lastDown: { tie: null, at: 0 },
  quietMenu: false,
  nested: false,
  graph: null,
  index: new Map(),
  ends: new Map(),
  frame: null,
  sequence: new Map(),
  plans: new Map(),
  overlay: null,
  standIn: null,
  outlet: null,
  tap: null,
};

const quietPasses = new WeakMap();

function quietPass(pass) {
  if (!pass || typeof pass !== "object") return null;
  let quiet = quietPasses.get(pass);
  if (!quiet) {
    quiet = { ...pass, linkMarkerShape: NO_MARKER };
    quietPasses.set(pass, quiet);
  }
  return quiet;
}

function gap(canvas) {
  return Math.max(canvas.connections_width ?? 3, linkGirth(canvas)) + 2.5;
}

function commit(canvas) {
  canvas.setDirty?.(true, true);
  const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
  try {
    (tracker?.captureCanvasState ?? tracker?.checkState)?.call(tracker);
  } catch {}
}

function wantsAll() {
  return state.zHeld || !!state.slice;
}

function moved(before, after) {
  if (!before || !after) return before !== after;
  return Math.abs(before.a[0] - after.a[0]) > 0.5 || Math.abs(before.a[1] - after.a[1]) > 0.5
    || Math.abs(before.b[0] - after.b[0]) > 0.5 || Math.abs(before.b[1] - after.b[1]) > 0.5;
}

const LIFT = "rgba(255, 255, 255, 0.45)";

const SELECTED = "rgba(255, 255, 255, 0.7)";

function laneColour(canvas, link) {
  if (typeof link?.color === "string" && link.color) return link.color;
  const types = window.LGraphCanvas?.link_type_colors || {};
  return types[link?.type] || canvas.default_link_color || "#9a9";
}

function paintOutlets(ctx, canvas, tie, plan) {
  const radius = Math.max(1.5, Math.min(OUTLET_DOT, (plan.gap || OUTLET_DOT * 2) * LANE_DOT));
  for (const id of plan.order) {
    const [x, y] = outletOf(tie, plan, id);
    const lit = state.outlet?.tie === tie && state.outlet.id === id;
    ctx.beginPath();
    ctx.arc(x, y, lit ? radius * OUTLET_LIT : radius, 0, Math.PI * 2);
    ctx.fillStyle = laneColour(canvas, linkOf(canvas.graph, id));
    ctx.fill();
    ctx.stroke();
  }
}

function paintTies(ctx, ties, canvas, picked) {
  if (!ties.length) return;
  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = OUTLINE;
  for (const tie of ties) {
    if (state.hidden.has(tie)) continue;
    const plan = state.plans.get(tie);
    if (!plan) continue;
    const chosen = picked.has(tie);
    const active = tie === state.hovered || state.drag?.tie === tie || chosen;
    const colour = typeof tie.color === "string" && tie.color ? tie.color : PLAIN;
    ctx.save();
    ctx.translate(tie.pos[0], tie.pos[1]);
    ctx.rotate(plan.angle);
    ctx.beginPath();
    ctx.roundRect(-BAR, -plan.half, BAR * 2, plan.half * 2, BAR);
    ctx.fillStyle = colour;
    ctx.fill();
    if (active) {
      ctx.fillStyle = chosen ? SELECTED : LIFT;
      ctx.fill();
    }
    ctx.stroke();
    ctx.restore();
    if (active && !state.drag && tapsOn(canvas)) paintOutlets(ctx, canvas, tie, plan);
  }
  ctx.restore();
}

function boxOf(points) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of points) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}

function overlaps(box, area) {
  return box[0] <= area[0] + area[2] && box[0] + box[2] >= area[0]
    && box[1] <= area[1] + area[3] && box[1] + box[3] >= area[1];
}

function holds(group, tie) {
  const box = group.boundingRect;
  return tie.pos[0] >= box[0] && tie.pos[0] <= box[0] + box[2]
    && tie.pos[1] >= box[1] && tie.pos[1] <= box[1] + box[3];
}

function groupFor(graph, tie, selectedOnly) {
  let found = null;
  for (const group of graph?._groups || graph?.groups || []) {
    if (selectedOnly && !group.selected) continue;
    if (!holds(group, tie)) continue;
    if (!found) {
      found = group;
      continue;
    }
    const before = found.boundingRect;
    const after = group.boundingRect;
    if (after[2] * after[3] < before[2] * before[3]) found = group;
  }
  return found;
}

function pixGroups(graph) {
  const groups = graph?.extra?.pixaromaGroups;
  return Array.isArray(groups) ? groups : [];
}

function pixBox(group) {
  const w = group.folded ? (group.wOpen || group.w) : group.w;
  const h = group.folded ? (group.hOpen || group.h) : group.h;
  return [Number(group.x) || 0, Number(group.y) || 0, Number(w) || 0, Number(h) || 0];
}

function pixInside(box, tie) {
  return tie.pos[0] >= box[0] && tie.pos[0] <= box[0] + box[2]
    && tie.pos[1] >= box[1] && tie.pos[1] <= box[1] + box[3];
}

function pixFor(graph, tie, selectedOnly, pixSelected) {
  const chosen = selectedOnly ? pixSelected : null;
  let found = null;
  let box = null;
  for (const group of pixGroups(graph)) {
    if (chosen && !chosen.has(group.id)) continue;
    const next = pixBox(group);
    if (!pixInside(next, tie)) continue;
    if (!found || next[2] * next[3] < box[2] * box[3]) {
      found = group;
      box = next;
    }
  }
  return found;
}

function visibleTies(graph) {
  const hidden = state.graph === graph ? state.hidden : foldHidden(graph);
  return tiesOf(graph).filter((tie) => !hidden.has(tie));
}

function foldHidden(graph) {
  const folded = pixGroups(graph).filter((group) => group.folded);
  const hidden = new Set();
  if (!folded.length) return hidden;
  for (const tie of tiesOf(graph)) {
    let box = null;
    for (const group of folded) {
      const next = pixBox(group);
      if (!pixInside(next, tie)) continue;
      if (!box || next[2] * next[3] < box[2] * box[3]) box = next;
    }
    if (box) hidden.add(tie);
  }
  return hidden;
}

function itemsOf(canvas, given) {
  if (given && typeof given[Symbol.iterator] === "function") return [...given];
  const items = canvas?.selectedItems;
  if (items && typeof items[Symbol.iterator] === "function") return [...items];
  const nodes = canvas?.selected_nodes;
  return nodes ? Object.values(nodes) : [];
}

function itemsForDrag(canvas, event) {
  const items = new Set();
  const nested = !event.ctrlKey && !event.metaKey;
  const add = (item) => {
    if (!item || item.pinned || items.has(item) || typeof item.move !== "function") return;
    items.add(item);
    if (nested) for (const child of item.children || []) add(child);
  };
  for (const item of itemsOf(canvas)) {
    if (nested) item.recomputeInsideNodes?.();
    add(item);
  }
  return [...items];
}

function selectionTies(graph, items, pixSelected) {
  if (!items.length && !pixSelected.size) return state.selected;
  const chosen = new Set(state.selected);
  const nodeIds = new Set();
  for (const item of items || []) {
    if (item && item.id != null && (Array.isArray(item.inputs) || Array.isArray(item.outputs))) {
      nodeIds.add(String(item.id));
    }
  }
  for (const tie of tiesOf(graph)) {
    if (state.hidden.has(tie) || chosen.has(tie)) continue;
    if (groupFor(graph, tie, true) || pixFor(graph, tie, true, pixSelected)) {
      chosen.add(tie);
      continue;
    }
    const links = tie.links.map((id) => linkOf(graph, id)).filter(Boolean);
    if (links.length && links.every((link) => nodeIds.has(String(link.origin_id))
        && nodeIds.has(String(link.target_id)))) chosen.add(tie);
  }
  return chosen;
}

function insideBox(p, box) {
  return p[0] >= box.pos[0] && p[0] <= box.pos[0] + box.size[0]
    && p[1] >= box.pos[1] && p[1] <= box.pos[1] + box.size[1];
}

function boxOfGroup(group) {
  const pos = group._pos || group.pos;
  const size = group._size || group.size;
  if (!pos || !size || pos.length < 2 || size.length < 2) return null;
  return { pos: [pos[0], pos[1]], size: [size[0], size[1]] };
}

function followGroups(canvas, graph, ties, moved) {
  const mods = canvas._lastDragModifiers;
  const frameOnly = canvas.isDragging && (mods?.ctrlKey || mods?.metaKey);
  const current = new Map();
  const carry = (group, box) => {
    current.set(group, box);
    const before = state.groupBox.get(group);
    if (!before || frameOnly) return;
    const dx = box.pos[0] - before.pos[0];
    const dy = box.pos[1] - before.pos[1];
    if (!dx && !dy) return;
    if (box.size[0] !== before.size[0] || box.size[1] !== before.size[1]) return;
    for (const tie of ties) {
      if (moved.has(tie) || tie === state.drag?.tie) continue;
      if (!insideBox(tie.pos, before)) continue;
      tie.pos = [tie.pos[0] + dx, tie.pos[1] + dy];
      moved.add(tie);
    }
  };
  for (const group of graph?._groups || graph?.groups || []) {
    const box = boxOfGroup(group);
    if (box) carry(group, box);
  }
  for (const group of pixGroups(graph)) {
    const [x, y, w, h] = pixBox(group);
    carry(group, { pos: [x, y], size: [w, h] });
  }
  state.groupBox = current;
}

function followSelection(canvas, moved) {
  const current = new Map();
  let delta = null;
  let same = true;
  for (const item of canvas.selectedItems ?? []) {
    if (!item?.pos) continue;
    const now = [item.pos[0], item.pos[1]];
    current.set(item, now);
    const before = state.selectionPos.get(item);
    if (!before) { same = false; continue; }
    const d = [now[0] - before[0], now[1] - before[1]];
    if (!delta) delta = d;
    else if (Math.abs(d[0] - delta[0]) > 0.01 || Math.abs(d[1] - delta[1]) > 0.01) same = false;
  }
  state.selectionPos = current;
  if (!state.selected.size || !same || !delta || (!delta[0] && !delta[1])) return;
  for (const tie of state.selected) {
    if (moved.has(tie) || tie === state.drag?.tie) continue;
    tie.pos = [tie.pos[0] + delta[0], tie.pos[1] + delta[1]];
    moved.add(tie);
  }
}

function anchorsOf(graph, id) {
  const link = linkOf(graph, id);
  if (!link) return [];
  return [`n${link.origin_id}`, `n${link.target_id}`];
}

function anchorPosition(graph, anchor) {
  const node = graph.getNodeById?.(Number(anchor.slice(1)));
  return node?.pos ? [node.pos[0], node.pos[1]] : null;
}

function followAnchors(graph, ties, moved) {
  if (state.anchorPosFor !== ties) {
    state.anchorPosFor = ties;
    state.anchorPos.clear();
  }
  const current = new Map();
  const posOf = (anchor) => {
    if (!current.has(anchor)) current.set(anchor, anchorPosition(graph, anchor));
    return current.get(anchor);
  };
  for (const tie of ties) {
    let delta = null;
    let follow = tie !== state.drag?.tie && !moved.has(tie);
    for (const id of tie.links) {
      for (const anchor of anchorsOf(graph, id)) {
        const now = posOf(anchor);
        const before = state.anchorPos.get(anchor);
        if (!now || !before) { follow = false; continue; }
        const d = [now[0] - before[0], now[1] - before[1]];
        if (!delta) delta = d;
        else if (Math.abs(d[0] - delta[0]) > 0.01 || Math.abs(d[1] - delta[1]) > 0.01) follow = false;
      }
    }
    if (follow && delta && (delta[0] || delta[1])) tie.pos = [tie.pos[0] + delta[0], tie.pos[1] + delta[1]];
  }
  state.anchorPos = current;
}

function followMoves(canvas, graph) {
  const ties = tiesOf(graph);
  for (const tie of state.selected) if (!ties.includes(tie)) state.selected.delete(tie);
  const moved = new Set(state.drag?.ties || []);
  followGroups(canvas, graph, ties, moved);
  followSelection(canvas, moved);
  followAnchors(graph, ties, moved);
}

function standInFor(canvas, id, a, b) {
  const view = canvas.visible_area;
  if (!view || !state.index.has(id)) return null;
  const area = [view[0] - MARGIN, view[1] - MARGIN, view[2] + MARGIN * 2, view[3] + MARGIN * 2];
  if (overlaps(boxOf([a, b]), area)) return null;
  const reach = reachOf(state, id);
  if (!reach || !overlaps(boxOf([a, b, ...reach]), area)) return null;
  return [area[0] + area[2] / 2, area[1] + area[3] / 2];
}

function wrapDrawing(proto) {
  const drawConnections = proto.drawConnections;
  const renderLink = proto.renderLink;

  proto.drawConnections = function (ctx, ...rest) {
    const graph = this.graph;
    if (!state.live || this !== app.canvas || !graph) return drawConnections.call(this, ctx, ...rest);
    if (state.graph !== graph) {
      state.graph = graph;
      state.ends = new Map();
      state.hovered = null;
      state.selected = new Set();
      state.liveSelectBase = null;
      state.groupBox.clear();
      state.selectionPos.clear();
      state.anchorPos.clear();
      state.anchorPosFor = null;
      state.hidden = new Set();
      state.tieLess = false;
    }
    state.index = prune(graph);
    state.hidden = foldHidden(graph);
    let dropped = false;
    for (const tie of state.hidden) {
      state.selected.delete(tie);
      if (state.hovered === tie) state.hovered = null;
      if (state.drag?.tie === tie) { state.drag = null; dropped = true; }
    }
    if (state.hidden.size) {
      for (const [id, held] of state.index) {
        const kept = held.filter((tie) => !state.hidden.has(tie));
        if (kept.length) state.index.set(id, kept);
        else state.index.delete(id);
      }
    }
    if (dropped && this.canvas) this.canvas.style.cursor = "";
    const ties = visibleTies(graph);
    if (!tiesOf(graph).length && !wantsAll()) {
      state.selected.clear();
      state.tieLess = true;
      state.sequence = new Map();
      state.plans = new Map();
      state.frame = null;
      return drawConnections.call(this, ctx, ...rest);
    }
    if (state.tieLess) {
      state.tieLess = false;
      state.groupBox.clear();
      state.selectionPos.clear();
      state.anchorPos.clear();
      state.anchorPosFor = null;
    }
    followMoves(this, graph);
    if (!ties.length && !wantsAll()) {
      state.sequence = new Map();
      state.plans = new Map();
      state.frame = null;
      return drawConnections.call(this, ctx, ...rest);
    }
    const pixSelected = new Set(
      (window.PixaromaPixGroup?.getSelectedGroups?.() || []).map((group) => group.id));
    const picked = selectionTies(graph, itemsOf(this), pixSelected);
    const planned = layout(graph, state.index, state.ends, gap(this));
    state.sequence = planned.sequence;
    state.plans = planned.plans;
    state.frame = new Map();
    let result;
    try {
      result = drawConnections.call(this, ctx, ...rest);
    } finally {
      const frame = state.frame;
      state.frame = null;
      let shifted = false;
      for (const id of state.index.keys()) {
        const after = frame.get(id);
        if (after && moved(state.ends.get(id), after)) { shifted = true; break; }
      }
      if (wantsAll()) state.ends = frame;
      else {
        for (const [id, end] of frame) state.ends.set(id, end);
        for (const id of [...state.ends.keys()]) if (!state.index.has(id)) state.ends.delete(id);
      }
      try { paintTies(ctx, ties, this, picked); } catch {}
      if (shifted) requestAnimationFrame(() => this.setDirty?.(true, true));
    }
    return result;
  };

  proto.renderLink = function (ctx, a, b, link, skipBorder, flow, colour, sd, ed, options, ...more) {
    const standIn = state.standIn;
    if (standIn && link === standIn.link && !state.nested) {
      a = standIn.a;
      b = standIn.b;
    }
    const plain = () => renderLink.call(this, ctx, a, b, link, skipBorder, flow, colour, sd, ed,
      options, ...more);
    if (!state.live || state.nested || !state.frame || !link || link.parentId != null
        || this !== app.canvas
        || (options && (options.reroute || options.startControl || options.endControl))) {
      return plain();
    }
    const tied = state.index.has(link.id);
    if (tied || wantsAll()) state.frame.set(link.id, { a: [a[0], a[1]], b: [b[0], b[1]], sd, ed });
    if (!tied || !state.sequence.get(link.id)?.length) return plain();

    const held = state.index.get(link.id);
    const active = held.some((tie) => tie === state.hovered || state.drag?.tie === tie);
    const tint = colour ?? (active ? "#ffffff" : null);
    const parts = route(state, link.id, a, b, sd, ed);
    const marker = this.linkMarkerShape;
    const pass = this._passLinkRenderContext;
    const quiet = quietPass(pass);
    state.nested = true;
    try {
      this.linkMarkerShape = NO_MARKER;
      if (quiet) this._passLinkRenderContext = quiet;
      for (let at = 1; at < parts.length; at += 1) {
        const part = parts[at];
        renderLink.call(this, ctx, part.a, part.b, link, skipBorder, flow, tint, part.sd, part.ed,
          { ...options, startControl: part.startControl, endControl: part.endControl });
      }
      this.linkMarkerShape = marker;
      if (quiet) this._passLinkRenderContext = pass;
      const first = parts[0];
      renderLink.call(this, ctx, first.a, first.b, link, skipBorder, flow, tint, first.sd, first.ed,
        { ...options, startControl: first.startControl, endControl: first.endControl });
    } finally {
      this.linkMarkerShape = marker;
      if (quiet && this._passLinkRenderContext === quiet) this._passLinkRenderContext = pass;
      state.nested = false;
    }
    return undefined;
  };

  const segments = proto._renderAllLinkSegments;
  if (typeof segments === "function") {
    proto._renderAllLinkSegments = function (ctx, link, startPos, endPos, ...rest) {
      const stand = state.live && !state.nested && state.frame && this === app.canvas && link
        && link.parentId == null && startPos && endPos
        ? standInFor(this, link.id, startPos, endPos)
        : null;
      if (!stand) return segments.call(this, ctx, link, startPos, endPos, ...rest);
      state.standIn = { link, a: startPos, b: endPos };
      try {
        return segments.call(this, ctx, link, stand, stand, ...rest);
      } finally {
        state.standIn = null;
      }
    };
  }

  const ourDraw = proto.drawConnections;
  const ourLink = proto.renderLink;
  const ourSegments = proto._renderAllLinkSegments;
  return () => {
    if (proto.drawConnections === ourDraw) proto.drawConnections = drawConnections;
    if (proto.renderLink === ourLink) proto.renderLink = renderLink;
    if (segments && proto._renderAllLinkSegments === ourSegments) {
      proto._renderAllLinkSegments = segments;
    }
  };
}

function tapsOn(canvas) {
  return !!canvas && typeof canvas.linkConnector?.dragNewFromOutput === "function"
    && !canvas.read_only && canvas.links_render_mode !== HIDDEN_LINK;
}

function directionOf(t) {
  if (Math.abs(t[0]) >= Math.abs(t[1])) return t[0] >= 0 ? RIGHT : LEFT;
  return t[1] >= 0 ? DOWN : UP;
}

function pointAt(canvas, outlet) {
  const before = state.outlet;
  if (before?.tie === outlet?.tie && before?.id === outlet?.id) return;
  state.outlet = outlet;
  canvas.setDirty?.(true, true);
}

function tap(canvas, event) {
  if (!state.live || canvas !== app.canvas || event.button !== 0 || state.zHeld || state.drag
      || state.slice || event.ctrlKey || event.metaKey || event.altKey || canvas.pointer?.isDouble
      || !tapsOn(canvas)) {
    return false;
  }
  const graph = canvas.graph;
  const point = [event.canvasX, event.canvasY];
  if (!graph || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) return false;
  const hit = outletAt(state, visibleTies(graph), point, HIT_PX / (canvas.ds?.scale || 1));
  if (!hit) return false;
  const link = linkOf(graph, hit.id);
  const node = link ? graph.getNodeById?.(link.origin_id) : null;
  const output = node?.outputs?.[link.origin_slot];
  const connector = canvas.linkConnector;
  if (!output || connector.isConnecting) return false;
  const list = state.sequence.get(hit.id) || [];
  const upto = list.indexOf(hit.tie);
  const plan = state.plans.get(hit.tie);
  connector.dragNewFromOutput(graph, node, output);
  try {
    const made = connector.renderLinks?.at?.(-1) ?? null;
    if (made && plan) {
      made.fromPos = hit.at;
      made.fromDirection = directionOf(plan.t);
    }
    if (typeof canvas._linkConnectorDrop === "function") canvas._linkConnectorDrop();
    else {
      canvas.pointer.onDragEnd = (up) => connector.dropLinks(graph, up);
      canvas.pointer.finally = () => connector.reset(true);
    }
    state.tap = { graph, render: made, origin: link.origin_id, slot: link.origin_slot,
                  ties: upto >= 0 ? list.slice(0, upto + 1) : [hit.tie] };
  } catch (error) {
    connector.reset?.(true);
    throw error;
  }
  event.preventDefault?.();
  event.stopPropagation?.();
  canvas.setDirty?.(true, true);
  return true;
}

function onCreated(event) {
  const held = state.tap;
  const link = event?.detail;
  const canvas = app.canvas;
  if (!held || !link || link.id == null || !canvas) return;
  if (!held.render || !canvas.linkConnector?.renderLinks?.includes(held.render)) {
    state.tap = null;
    return;
  }
  if (canvas.graph !== held.graph || link.origin_id !== held.origin || link.origin_slot !== held.slot) {
    return;
  }
  const ties = tiesOf(held.graph);
  for (const tie of held.ties) {
    if (ties.includes(tie) && !tie.links.includes(link.id)) tie.links.push(link.id);
  }
  canvas.setDirty?.(true, true);
}

function hookCanvas(canvas) {
  const own = Object.hasOwn(canvas, "onMouse");
  const before = canvas.onMouse;
  const mine = function (event) {
    try {
      if (tap(this, event)) return true;
    } catch (error) {
      console.warn("[Open Manager] Zip ties: no link started from the tie", error);
    }
    return typeof before === "function" ? before.call(this, event) : undefined;
  };
  canvas.onMouse = mine;
  const events = canvas.linkConnector?.events;
  events?.addEventListener?.("link-created", onCreated);
  return () => {
    if (canvas.onMouse === mine) {
      if (own) canvas.onMouse = before;
      else delete canvas.onMouse;
    }
    events?.removeEventListener?.("link-created", onCreated);
    state.tap = null;
    state.outlet = null;
  };
}

function overlay() {
  if (state.overlay?.svg.isConnected) return state.overlay;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;"
    + "z-index:9999;display:none";
  const line = document.createElementNS(ns, "line");
  line.setAttribute("stroke", CUT_COLOUR);
  line.setAttribute("stroke-width", "2");
  line.setAttribute("stroke-linecap", "round");
  svg.appendChild(line);
  document.body.appendChild(svg);
  state.overlay = { svg, line };
  return state.overlay;
}

function showCut(x1, y1, x2, y2) {
  const { svg, line } = overlay();
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  svg.style.display = "block";
}

function hideCut() {
  if (state.overlay) state.overlay.svg.style.display = "none";
}

function toGraph(canvas, x, y) {
  const rect = canvas.canvas.getBoundingClientRect();
  return canvas.ds.convertCanvasToOffset([x - rect.left, y - rect.top]);
}

function graphPoint(canvas, event) {
  return toGraph(canvas, event.clientX, event.clientY);
}

function aim(slice) {
  const [x0, y0] = slice.client;
  const [x1, y1] = slice.last;
  if (!slice.straight) return [x1, y1];
  const angle = snap(Math.atan2(y1 - y0, x1 - x0));
  const reach = (x1 - x0) * Math.cos(angle) + (y1 - y0) * Math.sin(angle);
  return [x0 + Math.cos(angle) * reach, y0 + Math.sin(angle) * reach];
}

function drawSlice() {
  const slice = state.slice;
  if (!slice) return;
  const end = aim(slice);
  showCut(slice.client[0], slice.client[1], end[0], end[1]);
}

function turn(canvas, drag, event) {
  const point = graphPoint(canvas, event);
  const dx = point[0] - drag.tie.pos[0];
  const dy = point[1] - drag.tie.pos[1];
  if (Math.hypot(dx, dy) * (canvas.ds?.scale || 1) < TURN_FROM_PX) return;
  const angle = Math.atan2(dy, dx) - Math.PI / 2;
  drag.tie.angle = event.shiftKey ? snap(angle) : Math.atan2(Math.sin(angle), Math.cos(angle));
  drag.tie.fixed = true;
  drag.moved = true;
  canvas.setDirty?.(true, true);
}

function typing(event) {
  const target = event.target;
  return target instanceof HTMLElement
    && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

function hovered(canvas, tie) {
  if (state.hovered === tie) return;
  state.hovered = tie;
  canvas.setDirty?.(true, true);
}

function dropTies(graph, gone) {
  const kept = tiesOf(graph).filter((tie) => !gone.has(tie));
  if (kept.length) graph.extra[KEY] = kept;
  else if (graph.extra) delete graph.extra[KEY];
  if (gone.has(state.hovered)) state.hovered = null;
  for (const tie of gone) state.selected.delete(tie);
}

function removeTies(canvas, graph, gone) {
  dropTies(graph, new Set(gone));
  commit(canvas);
}

const COLOUR_NAMES = {
  red: () => t("Red"),
  brown: () => t("Brown"),
  green: () => t("Green"),
  blue: () => t("Blue"),
  pale_blue: () => t("Pale blue"),
  cyan: () => t("Cyan"),
  purple: () => t("Purple"),
  yellow: () => t("Yellow"),
  black: () => t("Black"),
};

function colourLabel(name) {
  if (Object.hasOwn(COLOUR_NAMES, name)) return COLOUR_NAMES[name]();
  const text = String(name).replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function openMenu(canvas, graph, tie, event) {
  const Menu = window.LiteGraph?.ContextMenu;
  if (typeof Menu !== "function") return;
  const chosen = state.selected.has(tie) ? [...state.selected] : [tie];
  const swatch = (colour, label) => "<span style='display:block;padding-left:6px;"
    + `border-left:10px solid ${colour}'>${label}</span>`;
  const values = [{ value: "", content: swatch("transparent", t("No colour")) }];
  for (const [name, option] of Object.entries(window.LGraphCanvas?.node_colors || {})) {
    const colour = option?.groupcolor || option?.color;
    if (colour) values.push({ value: colour, content: swatch(colour, colourLabel(name)) });
  }
  values.push(null);
  if (chosen.some((one) => one.fixed)) values.push({ value: "auto", content: t("Auto angle") });
  values.push({ value: "remove",
                 content: chosen.length > 1 ? t("Remove tie ({count})", { count: chosen.length }) : t("Remove tie") });
  new Menu(values, {
    event,
    title: t("Zip tie"),
    callback: (picked) => {
      if (!picked) return;
      if (picked.value === "remove") {
        removeTies(canvas, graph, chosen);
        return;
      }
      for (const one of chosen) {
        if (picked.value === "auto") delete one.fixed;
        else if (picked.value) one.color = picked.value;
        else delete one.color;
      }
      commit(canvas);
    },
  });
}

function onCanvas(event) {
  const canvas = app.canvas;
  return state.live && canvas?.graph && event.target === canvas.canvas ? canvas : null;
}

function listen() {
  const handlers = [];
  const on = (type, fn) => {
    window.addEventListener(type, fn, true);
    handlers.push([type, fn]);
  };

  const shifted = (event) => {
    if (event.key !== "Shift" || !state.slice) return;
    state.slice.straight = event.type === "keydown";
    drawSlice();
  };
  on("keydown", (event) => {
    shifted(event);
    if (event.code !== "KeyZ" || event.ctrlKey || event.metaKey || event.altKey || typing(event)) return;
    if (!state.zHeld) {
      state.zHeld = true;
      app.canvas?.setDirty?.(true, true);
    }
  });
  on("keyup", (event) => {
    shifted(event);
    if (event.code === "KeyZ") state.zHeld = false;
  });
  on("blur", () => { state.zHeld = false; });

  on("contextmenu", (event) => {
    if (!state.quietMenu) return;
    state.quietMenu = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  });

  on("pointerdown", (event) => {
    const canvas = onCanvas(event);
    if (!canvas) return;
    state.liveSelectBase = null;
    const graph = canvas.graph;
    const point = graphPoint(canvas, event);
    if (event.button === 0 && state.zHeld) {
      event.preventDefault();
      event.stopImmediatePropagation();
      state.slice = { start: point, client: [event.clientX, event.clientY], pointer: event.pointerId,
                      last: [event.clientX, event.clientY], straight: event.shiftKey };
      drawSlice();
      canvas.setDirty?.(true, true);
      return;
    }
    const pad = HIT_PX / (canvas.ds?.scale || 1);
    const ties = visibleTies(graph);
    if (event.button === 0 && tapsOn(canvas) && outletAt(state, ties, point, pad)) return;
    const tie = tieAt(state, ties, point, pad);
    if (!tie) {
      const held = itemsOf(canvas).some((item) => item?.boundingRect
        && overlaps(boxOf([point]), item.boundingRect));
      const sticky = event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || held;
      if (!sticky && state.selected.size) {
        state.selected = new Set();
        canvas.setDirty?.(true, true);
      }
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.button === 2) {
      if (!state.selected.has(tie)) {
        state.selected = new Set([tie]);
        canvas.setDirty?.(true, true);
      }
      state.quietMenu = true;
      openMenu(canvas, graph, tie, event);
      return;
    }
    if (event.button !== 0) return;
    if (event.shiftKey) {
      const picked = new Set(state.selected);
      if (picked.has(tie)) picked.delete(tie);
      else picked.add(tie);
      state.selected = picked;
    } else if (!state.selected.has(tie)) {
      canvas.deselectAll?.();
      state.selected = new Set([tie]);
    }
    canvas.setDirty?.(true, true);
    const now = performance.now();
    if (state.lastDown.tie === tie && now - state.lastDown.at < DOUBLE_MS) {
      state.lastDown = { tie: null, at: 0 };
      removeTies(canvas, graph, [tie]);
      return;
    }
    state.lastDown = { tie, at: now };
    const dragged = state.selected.has(tie) ? [...state.selected] : [tie];
    const items = itemsForDrag(canvas, event);
    state.drag = { tie, ties: dragged, items, itemDelta: [0, 0],
                   starts: new Map(dragged.map((one) => [one, [one.pos[0], one.pos[1]]])),
                   origin: point, pointer: event.pointerId, moved: false, turning: event.altKey };
    canvas.canvas.style.cursor = event.altKey ? TURN : "grabbing";
  });

  on("pointermove", (event) => {
    if (state.slice && event.pointerId === state.slice.pointer) {
      event.stopImmediatePropagation();
      state.slice.last = [event.clientX, event.clientY];
      state.slice.straight = event.shiftKey;
      drawSlice();
      return;
    }
    if (state.drag && event.pointerId === state.drag.pointer) {
      event.stopImmediatePropagation();
      const canvas = app.canvas;
      if (!canvas?.canvas) return;
      if (state.drag.turning) {
        turn(canvas, state.drag, event);
        return;
      }
      const point = graphPoint(canvas, event);
      const dx = point[0] - state.drag.origin[0];
      const dy = point[1] - state.drag.origin[1];
      for (const one of state.drag.ties) {
        const start = state.drag.starts.get(one);
        one.pos = [start[0] + dx, start[1] + dy];
      }
      const itemDx = dx - state.drag.itemDelta[0];
      const itemDy = dy - state.drag.itemDelta[1];
      for (const item of state.drag.items) item.move(itemDx, itemDy, true);
      state.drag.itemDelta = [dx, dy];
      state.drag.moved = true;
      canvas.setDirty?.(true, true);
      return;
    }
    const canvas = onCanvas(event);
    if (event.buttons) return;
    if (!canvas) return;
    const ties = visibleTies(canvas.graph);
    if (!ties.length) {
      if (state.outlet) pointAt(canvas, null);
      if (state.hovered) hovered(canvas, null);
      return;
    }
    const point = graphPoint(canvas, event);
    const pad = HIT_PX / (canvas.ds?.scale || 1);
    const outlet = tapsOn(canvas) ? outletAt(state, ties, point, pad) : null;
    const tie = outlet?.tie ?? tieAt(state, ties, point, pad);
    pointAt(canvas, outlet);
    hovered(canvas, tie);
    if (tie) {
      const cursor = outlet ? "crosshair" : event.altKey ? TURN : "grab";
      requestAnimationFrame(() => { canvas.canvas.style.cursor = cursor; });
    }
  });

  const finish = (event) => {
    const canvas = app.canvas;
    state.liveSelectBase = null;
    if (state.slice && event.pointerId === state.slice.pointer) {
      event.stopImmediatePropagation();
      const slice = state.slice;
      state.slice = null;
      hideCut();
      const graph = canvas?.graph;
      if (event.type !== "pointerup" || !graph) return;
      slice.last = [event.clientX, event.clientY];
      slice.straight = event.shiftKey;
      const aimed = aim(slice);
      const end = toGraph(canvas, aimed[0], aimed[1]);
      if (Math.hypot(end[0] - slice.start[0], end[1] - slice.start[1]) < 4 / (canvas.ds?.scale || 1)) {
        return;
      }
      const made = cut(state, graph, state.ends, canvas.links_render_mode, slice.start, end, drawnLines);
      if (made?.remove) removeTies(canvas, graph, made.remove);
      else if (made?.add) {
        if (slice.straight) {
          made.add.angle = snap(made.add.angle);
          made.add.fixed = true;
        }
        tiesOf(graph, true).push(made.add);
        commit(canvas);
      } else canvas.setDirty?.(true, true);
      return;
    }
    if (state.drag && event.pointerId === state.drag.pointer) {
      event.stopImmediatePropagation();
      const done = state.drag.moved;
      if (done && state.drag.items.length && canvas?.graph) followMoves(canvas, canvas.graph);
      state.drag = null;
      if (!canvas) return;
      if (canvas.canvas) canvas.canvas.style.cursor = "";
      if (done) commit(canvas);
      else canvas.setDirty?.(true, true);
    }
  };
  on("pointerup", finish);
  on("pointercancel", finish);

  return () => {
    for (const [type, fn] of handlers) window.removeEventListener(type, fn, true);
    state.zHeld = false;
    state.slice = null;
    state.drag = null;
    state.selected = new Set();
    state.liveSelectBase = null;
    state.groupBox.clear();
    state.selectionPos.clear();
    state.anchorPos.clear();
    state.anchorPosFor = null;
    state.hidden = new Set();
    state.tieLess = false;
    hideCut();
    state.overlay?.svg.remove();
    state.overlay = null;
  };
}

function selectTiesInRect(canvas, e, rect, base) {
  if (!rect || rect.length < 4 || !canvas.graph) return;
  const x = rect[2] < 0 ? rect[0] + rect[2] : rect[0];
  const y = rect[3] < 0 ? rect[1] + rect[3] : rect[1];
  const box = { pos: [x, y], size: [Math.abs(rect[2]), Math.abs(rect[3])] };
  const inRect = tiesOf(canvas.graph).filter((tie) => !state.hidden.has(tie) && insideBox(tie.pos, box));
  let next;
  if (e?.shiftKey) next = new Set([...base, ...inRect]);
  else if (e?.altKey) next = new Set([...base].filter((tie) => !inRect.includes(tie)));
  else next = new Set(inRect);
  state.selected = next;
  canvas.setDirty?.(true, true);
}

function installSelection(canvas) {
  const proto = Object.getPrototypeOf(canvas);
  const origDeselect = proto.deselectAll;
  const origLive = proto.handleLiveSelect;
  const origMulti = proto._handleMultiSelect;
  const origDelete = proto.deleteSelected;
  const ourDeselect = typeof origDeselect === "function" ? function (...args) {
    if (this === canvas) state.selected.clear();
    return origDeselect.apply(this, args);
  } : null;
  const ourLive = typeof origLive === "function" ? function (e, dragRect, ...rest) {
    if (this === canvas && this.graph && dragRect) {
      state.liveSelectBase ??= new Set(state.selected);
    }
    const result = origLive.call(this, e, dragRect, ...rest);
    if (this === canvas && this.graph && dragRect) {
      selectTiesInRect(this, e, dragRect, state.liveSelectBase);
    }
    return result;
  } : null;
  const ourMulti = typeof origMulti === "function" ? function (e, dragRect, ...rest) {
    const base = new Set(state.selected);
    const result = origMulti.call(this, e, dragRect, ...rest);
    if (this === canvas && this.graph && dragRect) selectTiesInRect(this, e, dragRect, base);
    return result;
  } : null;
  const ourDelete = typeof origDelete === "function" ? function (...args) {
    const graph = this.graph;
    if (this !== canvas || !graph || !state.selected.size) return origDelete.apply(this, args);
    graph.beforeChange?.();
    this.emitBeforeChange?.();
    try {
      dropTies(graph, new Set(state.selected));
      return origDelete.apply(this, args);
    } finally {
      graph.afterChange?.();
      this.emitAfterChange?.();
    }
  } : null;
  if (ourDeselect) proto.deselectAll = ourDeselect;
  if (ourLive) proto.handleLiveSelect = ourLive;
  if (ourMulti) proto._handleMultiSelect = ourMulti;
  if (ourDelete) proto.deleteSelected = ourDelete;
  return () => {
    if (proto.deselectAll === ourDeselect) proto.deselectAll = origDeselect;
    if (proto.handleLiveSelect === ourLive) proto.handleLiveSelect = origLive;
    if (proto._handleMultiSelect === ourMulti) proto._handleMultiSelect = origMulti;
    if (proto.deleteSelected === ourDelete) proto.deleteSelected = origDelete;
    state.liveSelectBase = null;
  };
}

const CLIP_KEY = "openManager.zipTiesClipboard";

const CLIP_KEEP = 8;

const SAME_PX = 1;

function nodesOf(graph) {
  return graph?._nodes || graph?.nodes || [];
}

function kindOf(node) {
  return node.isSubgraphNode?.() ? "\u0000subgraph" : String(node.type);
}

function clipOf(graph, nodes) {
  const byId = new Map();
  for (const node of nodes) if (node?.pos && node.id != null) byId.set(String(node.id), node);
  const kept = {};
  const ties = [];
  for (const tie of tiesOf(graph)) {
    if (state.graph === graph && state.hidden.has(tie)) continue;
    const links = [];
    const ends = [];
    for (const id of tie.links) {
      const link = linkOf(graph, id);
      const from = byId.get(String(link?.origin_id));
      const into = byId.get(String(link?.target_id));
      if (!from || !into) {
        links.length = 0;
        break;
      }
      links.push({ o: String(from.id), os: link.origin_slot, t: String(into.id), ts: link.target_slot,
                   name: into.inputs?.[link.target_slot]?.name ?? null });
      ends.push(from, into);
    }
    if (!links.length) continue;
    for (const node of ends) {
      kept[String(node.id)] ??= { kind: kindOf(node), pos: [node.pos[0], node.pos[1]] };
    }
    const saved = { pos: [tie.pos[0], tie.pos[1]], links };
    if (Number.isFinite(tie.angle)) saved.angle = tie.angle;
    if (tie.fixed) saved.fixed = true;
    if (typeof tie.color === "string" && tie.color) saved.color = tie.color;
    ties.push(saved);
  }
  return ties.length ? { nodes: kept, ties } : null;
}

function readClips() {
  try {
    const clips = JSON.parse(localStorage.getItem(CLIP_KEY) || "[]");
    if (!Array.isArray(clips)) return [];
    return clips.filter((clip) => clip && typeof clip.nodes === "object" && Array.isArray(clip.ties));
  } catch {
    return [];
  }
}

function sealCopy() {
  const copying = state.copying;
  state.copying = null;
  if (!copying) return;
  const { graph, nodes } = copying;
  const where = String(graph.id ?? "");
  const ids = new Set([...nodes].map((node) => String(node.id)));
  const clip = clipOf(graph, nodes);
  const older = state.clips.filter((one) => one.graph !== where
    || !Object.keys(one.nodes).every((id) => ids.has(id)));
  if (!clip && older.length === state.clips.length) return;
  if (clip) clip.graph = where;
  state.clips = (clip ? [clip, ...older] : older).slice(0, CLIP_KEEP);
  try { localStorage.setItem(CLIP_KEY, JSON.stringify(state.clips)); } catch {}
}

function noteCopied(node) {
  const graph = node?.graph;
  if (!state.live || !graph) return;
  if (state.copying?.graph !== graph) {
    if (state.copying) sealCopy();
    state.copying = { graph, nodes: new Set() };
    queueMicrotask(sealCopy);
  }
  state.copying.nodes.add(node);
}

function placeClip(clip, fresh) {
  const byKind = new Map();
  for (const node of fresh) {
    if (!node?.pos) continue;
    const kind = kindOf(node);
    if (!byKind.has(kind)) byKind.set(kind, []);
    byKind.get(kind).push(node);
  }
  const saved = Object.entries(clip.nodes);
  let best = null;
  for (const [, first] of saved) {
    for (const node of byKind.get(first.kind) || []) {
      const dx = node.pos[0] - first.pos[0];
      const dy = node.pos[1] - first.pos[1];
      const map = new Map();
      const used = new Set();
      for (const [id, want] of saved) {
        const hit = (byKind.get(want.kind) || []).find((one) => !used.has(one)
          && Math.abs(one.pos[0] - want.pos[0] - dx) < SAME_PX
          && Math.abs(one.pos[1] - want.pos[1] - dy) < SAME_PX);
        if (!hit) continue;
        map.set(id, hit);
        used.add(hit);
      }
      if (!best || map.size > best.map.size) best = { map, dx, dy };
      if (map.size === saved.length) return best;
    }
  }
  return best;
}

function linkBetween(graph, from, into, part) {
  let found = null;
  for (const [slot, input] of (into.inputs || []).entries()) {
    const link = input?.link != null ? linkOf(graph, input.link) : null;
    if (!link || String(link.origin_id) !== String(from.id) || link.origin_slot !== part.os) continue;
    if ((part.name != null && input.name === part.name) || slot === part.ts) return link;
    found ??= link;
  }
  return found;
}

function pasteTies(graph, fresh) {
  for (const clip of state.clips) {
    const placed = placeClip(clip, fresh);
    if (!placed) continue;
    const all = tiesOf(graph);
    const made = [];
    for (const saved of clip.ties) {
      const ids = [];
      for (const part of saved.links) {
        const from = placed.map.get(part.o);
        const into = placed.map.get(part.t);
        const link = from && into ? linkBetween(graph, from, into, part) : null;
        if (link?.id != null && !ids.includes(link.id)) ids.push(link.id);
      }
      if (!ids.length) continue;
      const tie = { id: nextId([...all, ...made]), links: ids,
                    pos: [saved.pos[0] + placed.dx, saved.pos[1] + placed.dy] };
      if (Number.isFinite(saved.angle)) tie.angle = saved.angle;
      if (saved.fixed) tie.fixed = true;
      if (typeof saved.color === "string" && saved.color) tie.color = saved.color;
      made.push(tie);
    }
    if (!made.length) continue;
    tiesOf(graph, true).push(...made);
    app.canvas?.setDirty?.(true, true);
    return;
  }
}

function onChange(event) {
  const canvas = app.canvas;
  if (!state.live || !canvas || event.target !== canvas.canvas) return;
  const kind = event.detail?.subType;
  if (kind === "before-change") {
    if (state.changing++) return;
    if (state.copying) sealCopy();
    const graph = canvas.graph;
    state.base = graph && state.clips.length ? { graph, nodes: new Set(nodesOf(graph)) } : null;
    return;
  }
  if (kind !== "after-change" || !state.changing || --state.changing) return;
  const base = state.base;
  state.base = null;
  if (!base || base.graph !== canvas.graph) return;
  const fresh = nodesOf(base.graph).filter((node) => !base.nodes.has(node));
  if (fresh.length) pasteTies(base.graph, fresh);
}

function installClipboard() {
  const proto = window.LiteGraph?.LGraphNode?.prototype;
  const clone = proto?.clone;
  const ours = typeof clone === "function" ? function (...args) {
    const made = clone.apply(this, args);
    if (made) noteCopied(this);
    return made;
  } : null;
  if (ours) proto.clone = ours;
  state.clips = readClips();
  const onStorage = (event) => {
    if (event.key === CLIP_KEY) state.clips = readClips();
  };
  window.addEventListener("litegraph:canvas", onChange, true);
  window.addEventListener("storage", onStorage);
  return () => {
    if (ours && proto.clone === ours) proto.clone = clone;
    window.removeEventListener("litegraph:canvas", onChange, true);
    window.removeEventListener("storage", onStorage);
    state.copying = null;
    state.changing = 0;
    state.base = null;
  };
}

function start() {
  const canvas = app.canvas;
  const proto = Object.getPrototypeOf(canvas);
  const unwrap = wrapDrawing(proto);
  const unclip = installClipboard();
  const unselect = installSelection(canvas);
  const unlisten = listen();
  const unhook = hookCanvas(canvas);
  state.live = true;
  canvas.setDirty?.(true, true);
  return () => {
    state.live = false;
    unhook();
    unlisten();
    unselect();
    unclip();
    unwrap();
    state.hovered = null;
    state.graph = null;
    state.ends = new Map();
    state.plans = new Map();
    state.sequence = new Map();
    state.groupBox.clear();
    state.selectionPos.clear();
    state.anchorPos.clear();
    state.anchorPosFor = null;
    state.hidden = new Set();
    state.tieLess = false;
    state.selected = new Set();
    app.canvas?.setDirty?.(true, true);
  };
}

export { start };
