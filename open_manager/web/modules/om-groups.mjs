import { app } from "../../../scripts/app.js";
import { inOpenNodes } from "./host.mjs";

const KEY = "openManager.omGroups";
const LIGHTER = 0.25;
const BODY_ALPHA = 0.5;
const NODES2_RADIUS = 12;
const RADIUS_VAR = "--omn-node-radius";
const RADIUS_EVERY = 2000;
const FONT_MIN = 6;
const FONT_MAX = 240;
const READY_TRIES = 120;

let on = false;
let installed = false;
let radius = NODES2_RADIUS;
let radiusAt = 0;
const tones = new Map();
let probe = null;

function read(id, fallback) {
  try {
    const value = app.extensionManager?.setting?.get(id);
    return value === undefined || value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function channels(color) {
  probe ||= document.createElement("canvas").getContext("2d");
  probe.fillStyle = "#000000";
  probe.fillStyle = color;
  const text = String(probe.fillStyle);
  if (text.startsWith("#")) {
    const hex = text.slice(1);
    return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));
  }
  const parts = text.match(/[\d.]+/g)?.slice(0, 3).map(Number);
  return parts?.length === 3 ? parts : [51, 51, 85];
}

function toneOf(color) {
  let tone = tones.get(color);
  if (tone) return tone;
  const rgb = channels(color);
  const light = rgb.map((value) => Math.round(value + (255 - value) * LIGHTER));
  const lift = rgb.map((value, at) => (value + light[at]) / 2 / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * lift[0] + 0.7152 * lift[1] + 0.0722 * lift[2];
  tone = {
    base: `rgb(${rgb.join(",")})`,
    light: `rgb(${light.join(",")})`,
    text: lum > 0.4 ? "#111111" : "#ffffff",
  };
  if (tones.size > 256) tones.clear();
  tones.set(color, tone);
  return tone;
}

function cornerRadius() {
  const now = performance.now();
  if (now - radiusAt > RADIUS_EVERY) {
    radiusAt = now;
    const own = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(RADIUS_VAR));
    radius = Number.isFinite(own) && own >= 0 ? own : NODES2_RADIUS;
  }
  return radius;
}

function fontSize(group, LiteGraph) {
  const own = Number(group.font_size);
  return Number.isFinite(own) && own >= FONT_MIN && own <= FONT_MAX ? own : LiteGraph.GROUP_TEXT_SIZE;
}

function sweep(ctx, x, width, tone) {
  const fill = ctx.createLinearGradient(x, 0, x + width, 0);
  fill.addColorStop(0, tone.base);
  fill.addColorStop(1, tone.light);
  return fill;
}

function drawOm(group, canvas, ctx, LiteGraph, Group) {
  const [x, y] = group._pos;
  const [width, height] = group._size;
  const tone = toneOf(group.color || Group.defaultColour);
  const round = Math.min(cornerRadius(), width / 2, height / 2);
  const title = Math.min(height, group.titleHeight || LiteGraph.NODE_TITLE_HEIGHT);
  const alpha = canvas.editor_alpha ?? 1;
  const fill = sweep(ctx, x, width, tone);
  const lineWas = ctx.lineWidth;

  ctx.globalAlpha = BODY_ALPHA * alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, round);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, width, title, [round, round, 0, 0]);
  ctx.fill();

  ctx.strokeStyle = fill;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, width - 1, height - 1, Math.max(0, round - 0.5));
  ctx.stroke();

  const size = fontSize(group, LiteGraph);
  ctx.font = `${size}px ${LiteGraph.GROUP_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = tone.text;
  ctx.fillText(group.title + (group.pinned ? "📌" : ""), x + size / 2 + round / 3, y + title / 2 + 1);
  ctx.textBaseline = "alphabetic";

  if (LiteGraph.highlight_selected_group && group.selected) {
    const pad = Group.padding ?? 4;
    ctx.strokeStyle = LiteGraph.NODE_BOX_OUTLINE_COLOR || "#ffffff";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - pad, y - pad, width + pad * 2, height + pad * 2, round + pad);
    ctx.stroke();
  }
  ctx.lineWidth = lineWas;
}

function install() {
  const LiteGraph = window.LiteGraph;
  const Group = LiteGraph?.LGraphGroup;
  const proto = Group?.prototype;
  if (installed || typeof proto?.draw !== "function") return installed;
  if (typeof CanvasRenderingContext2D.prototype.roundRect !== "function") return false;
  const stock = proto.draw;
  proto.draw = function drawOmGroup(canvas, ctx) {
    if (!on || !(this._pos?.length >= 2) || !(this._size?.length >= 2)) return stock.call(this, canvas, ctx);
    try {
      return drawOm(this, canvas, ctx, LiteGraph, Group);
    } catch (error) {
      on = false;
      console.warn("[Open Manager] OM Groups: drawn as ComfyUI draws them", error);
      return stock.call(this, canvas, ctx);
    }
  };
  installed = true;
  return true;
}

function apply(value) {
  on = value === true;
  app.canvas?.setDirty?.(true, true);
}

export const omGroupSettings = [
  {
    id: KEY,
    name: "OM Groups",
    category: ["Open Manager", "Nodes", "omGroups"],
    type: "boolean",
    defaultValue: inOpenNodes,
    tooltip: "Groups with rounded corners, a header in the group's colour shading 25% lighter "
      + "to the right, and the body in the same colours at half strength.",
    onChange: (value) => apply(value),
  },
];

export function startOmGroups(tries = 0) {
  if (!install()) {
    if (tries < READY_TRIES) setTimeout(() => startOmGroups(tries + 1), 250);
    return;
  }
  apply(read(KEY, inOpenNodes));
}
