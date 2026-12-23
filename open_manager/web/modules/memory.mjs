import { ICON_MEMORY } from "./base.mjs";
import { el, toast, liveTip, notify, chooseAction, factList } from "./ui.mjs";
import { asWindow, windowSize, createFloatingPanel, floatingPanel, closeFloatingPanel } from "./windows.mjs";
import { dlPost, bytesText, dlRemember, dlRecall } from "./net.mjs";
import { MEMORY_HISTORY, memoryHistory, readingAge, readingQuiet, quietText, monitorInterval, LINK_DEADLINE, link, readingHooks, dropMonitorCalls, linkLeased, linkMayPost, monPost, monGet, monRelease, pushStale, linkState, takeReading, linkTick, reviveSocket, LINK_SAY, buildLinkRow, meterText, MEMORY_CLIENT } from "./monitor.mjs";
import { libGet } from "./library.mjs";
import { restartAndRequeue, tdrStatus } from "./stall.mjs";

const GRAPH_SLIDE_MS = 420;

const GRAPH_EDGE = 8;

const GRAPH_TOP = 6;

function graphInk(canvas, fresh) {
  if (!canvas._omInk || fresh) {
    const style = getComputedStyle(canvas);
    canvas._omInk = {
      grid: style.getPropertyValue("--om-border").trim() || "#30363d",
      muted: style.getPropertyValue("--om-muted").trim() || "#8b949e",
      text: style.getPropertyValue("--om-text").trim() || "#e6edf3",
      back: style.getPropertyValue("--om-bg").trim() || "#0d1117",
    };
  }
  return canvas._omInk;
}

function traceCurve(pen, points, joined = false) {
  if (joined) pen.lineTo(points[0].x, points[0].y);
  else pen.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    const was = points[index - 1];
    const now = points[index];
    pen.quadraticCurveTo(was.x, was.y, (was.x + now.x) / 2, (was.y + now.y) / 2);
  }
  const last = points[points.length - 1];
  pen.lineTo(last.x, last.y);
}

function graphPill(pen, ink, text, x, y, width, colour) {
  pen.font = "600 11px system-ui, sans-serif";
  const wide = pen.measureText(text).width + 12;
  const left = Math.max(2, Math.min(x - wide / 2, width - wide - 2));
  const top = Math.max(2, y - 26);
  pen.save();
  pen.fillStyle = ink.back;
  pen.strokeStyle = colour;
  pen.globalAlpha = .92;
  pen.beginPath();
  pen.roundRect?.(left, top, wide, 18, 9);
  if (!pen.roundRect) pen.rect(left, top, wide, 18);
  pen.fill();
  pen.globalAlpha = 1;
  pen.stroke();
  pen.fillStyle = ink.text;
  pen.textBaseline = "middle";
  pen.fillText(text, left + 6, top + 9.5);
  pen.restore();
}

function drawGraph(canvas, series, colour, { shift = 0, fresh = true } = {}) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 260;
  const height = canvas.clientHeight || 54;
  if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
    canvas.width = width * ratio;
    canvas.height = height * ratio;
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);
  const ink = graphInk(canvas, fresh);

  pen.save();
  pen.strokeStyle = ink.grid;
  pen.globalAlpha = .6;
  pen.lineWidth = 1;
  pen.setLineDash([2, 5]);
  for (let line = 1; line < 4; line += 1) {
    const y = Math.round(GRAPH_TOP + ((height - GRAPH_TOP) / 4) * line) + 0.5;
    pen.beginPath();
    pen.moveTo(0, y);
    pen.lineTo(width, y);
    pen.stroke();
  }
  pen.restore();
  if (!series.length) return;

  const right = width - GRAPH_EDGE;
  const step = right / (MEMORY_HISTORY - 1);
  const count = series.length;
  const yOf = (value) => height - 1 - (Math.max(0, Math.min(100, value)) / 100) * (height - GRAPH_TOP - 1);
  const xOf = (index) => right - (count - 1 - index - shift) * step;
  let first = 0;
  while (first < count - 1 && xOf(first + 1) < 0) first += 1;
  const points = [];
  for (let index = first; index < count; index += 1) {
    points.push({ x: xOf(index), y: yOf(series[index]) });
  }

  const fill = pen.createLinearGradient(0, GRAPH_TOP, 0, height);
  fill.addColorStop(0, `${colour}66`);
  fill.addColorStop(.55, `${colour}1f`);
  fill.addColorStop(1, `${colour}00`);
  pen.beginPath();
  pen.moveTo(points[0].x, height);
  traceCurve(pen, points, true);
  pen.lineTo(points[points.length - 1].x, height);
  pen.closePath();
  pen.fillStyle = fill;
  pen.fill();

  pen.save();
  pen.shadowColor = `${colour}b3`;
  pen.shadowBlur = 10;
  pen.strokeStyle = colour;
  pen.lineWidth = 2;
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.beginPath();
  traceCurve(pen, points);
  pen.stroke();
  pen.restore();

  let peak = 0;
  for (const value of series) if (value > peak) peak = value;
  if (peak > 0 && height >= 48) {
    const y = Math.round(yOf(peak)) + 0.5;
    pen.save();
    pen.strokeStyle = colour;
    pen.globalAlpha = .4;
    pen.setLineDash([4, 4]);
    pen.beginPath();
    pen.moveTo(0, y);
    pen.lineTo(width, y);
    pen.stroke();
    pen.globalAlpha = .85;
    pen.fillStyle = ink.muted;
    pen.font = "10px system-ui, sans-serif";
    pen.textBaseline = y < 16 ? "top" : "bottom";
    pen.fillText(`peak ${Math.round(peak)}%`, 6, y < 16 ? y + 3 : y - 3);
    pen.restore();
  }

  const last = points[points.length - 1];
  if (last.x <= width) {
    pen.save();
    const halo = pen.createRadialGradient(last.x, last.y, 0, last.x, last.y, 9);
    halo.addColorStop(0, `${colour}aa`);
    halo.addColorStop(1, `${colour}00`);
    pen.fillStyle = halo;
    pen.beginPath();
    pen.arc(last.x, last.y, 9, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = colour;
    pen.strokeStyle = ink.back;
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.arc(last.x, last.y, 3.2, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.restore();
  }

  const hover = canvas._omHover;
  if (typeof hover === "number") {
    const index = Math.max(first, Math.min(count - 1,
      count - 1 - Math.round((right + shift * step - hover) / step)));
    const x = xOf(index);
    const y = yOf(series[index]);
    pen.save();
    pen.strokeStyle = ink.muted;
    pen.globalAlpha = .55;
    pen.beginPath();
    pen.moveTo(Math.round(x) + 0.5, 0);
    pen.lineTo(Math.round(x) + 0.5, height);
    pen.stroke();
    pen.globalAlpha = 1;
    pen.fillStyle = colour;
    pen.beginPath();
    pen.arc(x, y, 3.5, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
    graphPill(pen, ink, `${Math.round(series[index])}%`, x, y, width, colour);
  }
}

function memoryBar(label) {
  const bar = el("div", "om-mem-bar");
  bar.appendChild(el("span", "om-mem-bar-label", label));
  const value = el("span", "om-mem-bar-value", "");
  bar.appendChild(value);
  return { bar, value };
}

function buildGraphBlock(key, label, colour) {
  const box = el("div", "om-mem-graph");
  const head = memoryBar(label);
  head.value.textContent = "-";
  head.bar.classList.add("om-mem-bar-toggle");
  const chevron = el("span", "om-mem-bar-fold", "▾");
  head.bar.insertBefore(chevron, head.bar.firstChild);
  const dot = el("span", "om-mem-dot");
  dot.style.setProperty("--om-mem-ink", colour);
  head.bar.insertBefore(dot, chevron.nextSibling);
  box.appendChild(head.bar);
  const canvas = el("canvas", "om-mem-canvas");
  const redraw = () => drawGraph(canvas, memoryHistory[key] || [], colour, { fresh: false });
  canvas.addEventListener("pointermove", (event) => {
    canvas._omHover = event.offsetX;
    redraw();
  });
  canvas.addEventListener("pointerleave", () => {
    canvas._omHover = null;
    redraw();
  });
  box.appendChild(canvas);
  const detail = el("div", "om-mem-graph-detail", "");
  box.appendChild(detail);

  const setFolded = (folded) => {
    box.classList.toggle("om-mem-folded", folded);
    chevron.textContent = folded ? "▸" : "▾";
    head.bar.title = folded ? `Show the ${label} graph` : `Hide the ${label} graph`;
    dlRemember(`om-mem-fold-${key}`, folded ? "1" : "0");
  };
  head.bar.onclick = () => setFolded(!box.classList.contains("om-mem-folded"));
  setFolded(dlRecall(`om-mem-fold-${key}`, "0") === "1");

  return { box, canvas, value: head.value, detail, key, colour,
           folded: () => box.classList.contains("om-mem-folded") };
}

const MEMORY_SECTIONS = ["cpu", "ram", "gpu", "power", "vram", "models"];

const SECTION_DRAG_TYPE = "application/x-om-mem-section";

function sectionOrder() {
  const order = [...new Set(String(dlRecall("om-mem-order", "")).split(",")
    .filter((key) => MEMORY_SECTIONS.includes(key)))];
  for (const [at, key] of MEMORY_SECTIONS.entries()) {
    if (!order.includes(key)) order.splice(order.indexOf(MEMORY_SECTIONS[at - 1]) + 1, 0, key);
  }
  return order;
}

function arrangeSections(body, sections) {
  const byKey = new Map(sections.map((one) => [one.dataset.section, one]));
  for (const key of sectionOrder()) {
    const one = byKey.get(key);
    if (one) body.appendChild(one);
  }
}

function sectionDraggable(section, handle) {
  handle.draggable = true;
  handle.dataset.omDrag = "1";
  handle.classList.add("om-mem-bar-grab");
  const clear = () => section.classList.remove("om-mem-over-top", "om-mem-over-bottom");
  handle.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData(SECTION_DRAG_TYPE, section.dataset.section);
    event.dataTransfer.effectAllowed = "move";
    section.parentElement._omDragging = section;
    section.classList.add("om-mem-dragging");
  });
  handle.addEventListener("dragend", () => {
    section.classList.remove("om-mem-dragging");
    if (section.parentElement) section.parentElement._omDragging = null;
  });
  const below = (event) => {
    const box = section.getBoundingClientRect();
    const across = !!section.parentElement?.classList.contains("om-mem-cards")
      && section.dataset.section !== "models";
    return across ? event.clientX > box.left + box.width / 2
      : event.clientY > box.top + box.height / 2;
  };
  section.addEventListener("dragover", (event) => {
    const moving = section.parentElement?._omDragging;
    if (!moving || moving === section) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const after = below(event);
    section.classList.toggle("om-mem-over-bottom", after);
    section.classList.toggle("om-mem-over-top", !after);
  });
  section.addEventListener("dragleave", (event) => {
    if (!section.contains(event.relatedTarget)) clear();
  });
  section.addEventListener("drop", (event) => {
    const body = section.parentElement;
    const moving = body?._omDragging;
    clear();
    if (!moving || moving === section) return;
    event.preventDefault();
    body.insertBefore(moving, below(event) ? section.nextSibling : section);
    const order = [...body.children].map((one) => one.dataset.section).filter(Boolean);
    dlRemember("om-mem-order", order.join(","));
    body.dispatchEvent(new CustomEvent("om-mem-arranged"));
  });
}

const BLOCK_COLOURS = ["#a371f7", "#3fb950", "#58a6ff", "#d29922", "#db61a2", "#39c5cf"];

const BLOCK_PLACES = [
  [/^on device, pinned$/i, "#39c5cf"],
  [/^on device$|^(cuda|xpu|mps|npu|mlu|privateuseone)\b/i, "#a371f7"],
  [/^pinned$/i, "#58a6ff"],
  [/^(host|cpu)\b/i, "#3fb950"],
];

const BLOCK_EMPTY = /^not allocated|^meta\b/i;

function blockInks(devices) {
  const used = new Set();
  const inks = devices.map((device) => {
    const name = String(device?.device || "");
    if (BLOCK_EMPTY.test(name)) return null;
    const wanted = BLOCK_PLACES.find(([test]) => test.test(name))?.[1];
    if (!wanted || used.has(wanted)) return undefined;
    used.add(wanted);
    return wanted;
  });
  return inks.map((ink) => {
    if (ink !== undefined) return ink;
    const spare = BLOCK_COLOURS.find((one) => !used.has(one))
      || BLOCK_COLOURS[used.size % BLOCK_COLOURS.length];
    used.add(spare);
    return spare;
  });
}

function paintSwatch(swatch, ink) {
  swatch.classList.toggle("om-mem-swatch-empty", !ink);
  if (ink) swatch.style.setProperty("--om-mem-ink", ink);
  else swatch.style.removeProperty("--om-mem-ink");
}

function keyItem(device, ink) {
  const item = el("span", "om-mem-key-item");
  const swatch = el("span", "om-mem-swatch");
  paintSwatch(swatch, ink);
  item.appendChild(swatch);
  item.appendChild(el("span", null, `${device.device} · ${bytesText(device.bytes)}`));
  return item;
}

function flagKeyItem(kind, text, title) {
  const item = el("span", `om-mem-key-item om-mem-key-flag om-mem-key-${kind}`);
  item.appendChild(el("span", `om-mem-swatch om-mem-swatch-${kind}`));
  item.appendChild(el("span", null, text));
  item.title = title;
  return item;
}

const BLOCK_CELL_MAX = 14;

const BLOCK_ROWS_LIMIT = 10;

const BLOCK_PAD = 3;

function blockGrid(canvas, count) {
  const width = canvas.clientWidth;
  if (!width || !count) return null;
  const ratio = window.devicePixelRatio || 1;
  const pad = Math.round(BLOCK_PAD * ratio);
  const deviceWidth = Math.max(1, Math.round(width * ratio));
  const inner = Math.max(1, deviceWidth - pad * 2);
  const pick = (rows) => {
    const columns = Math.max(1, Math.ceil(count / rows));
    return { rows, columns, step: inner / columns };
  };
  let best = pick(1);
  for (let rows = 2; rows <= BLOCK_ROWS_LIMIT; rows += 1) {
    const candidate = pick(rows);
    if (candidate.step > BLOCK_CELL_MAX * ratio) break;
    best = candidate;
  }
  const step = Math.min(best.step, BLOCK_CELL_MAX * ratio);
  const gap = step >= 6 * ratio ? Math.max(1, Math.round(step * .16))
    : Math.max(1, Math.round(ratio * .75));
  const deviceHeight = Math.max(1, Math.round(best.rows * step) + pad * 2);
  return { width, ratio, pad, gap, step, count, columns: best.columns, rows: best.rows,
           deviceWidth, deviceHeight, height: Math.round(deviceHeight / ratio) };
}

function blockRect(grid, index) {
  const column = index % grid.columns;
  const row = Math.floor(index / grid.columns);
  const left = grid.pad + Math.round(column * grid.step);
  const top = grid.pad + Math.round(row * grid.step);
  return [left, top,
          Math.max(1, grid.pad + Math.round((column + 1) * grid.step) - left - grid.gap),
          Math.max(1, grid.pad + Math.round((row + 1) * grid.step) - top - grid.gap)];
}

function blockAt(grid, event) {
  if (!grid) return -1;
  const x = event.offsetX * grid.ratio - grid.pad;
  const y = event.offsetY * grid.ratio - grid.pad;
  if (x < 0 || y < 0) return -1;
  const column = Math.floor(x / grid.step);
  const row = Math.floor(y / grid.step);
  const index = row * grid.columns + column;
  return column < grid.columns && row < grid.rows && index < grid.count ? index : -1;
}

function tileShape(pen, size, radius, inset = 0) {
  pen.beginPath();
  const side = Math.max(0, size - inset * 2);
  if (radius && pen.roundRect) pen.roundRect(inset, inset, side, side, radius);
  else pen.rect(inset, inset, side, side);
}

function blockTile(canvas, grid, kind, ink = "") {
  const tiles = canvas._omTiles;
  const key = `${kind}|${ink || ""}`;
  let tile = tiles.get(key);
  if (tile) return tile;
  const size = Math.max(1, Math.ceil(grid.step - grid.gap));
  const reach = kind === "glow" ? Math.ceil(size * 1.2) + 2 : 0;
  tile = document.createElement("canvas");
  tile.width = size + reach * 2;
  tile.height = size + reach * 2;
  tile._omReach = reach;
  const pen = tile.getContext("2d");
  const radius = size >= 5 * grid.ratio ? Math.min(size * .3, 3 * grid.ratio) : 0;
  const line = Math.max(1, Math.round(grid.ratio));
  const shades = canvas._omShades;
  if (kind === "glow") {
    const middle = tile.width / 2;
    const halo = pen.createRadialGradient(middle, middle, size * .2, middle, middle, middle);
    halo.addColorStop(0, `${ink}cc`);
    halo.addColorStop(.45, `${ink}40`);
    halo.addColorStop(1, `${ink}00`);
    pen.fillStyle = halo;
    pen.fillRect(0, 0, tile.width, tile.height);
  } else if (kind === "lit") {
    tileShape(pen, size, radius);
    pen.fillStyle = "#ffffff";
    pen.fill();
  } else if (kind === "ring") {
    pen.lineWidth = line;
    pen.strokeStyle = ink;
    tileShape(pen, size, radius, line / 2);
    pen.stroke();
  } else if (!ink) {
    tileShape(pen, size, radius);
    pen.globalAlpha = .12;
    pen.fillStyle = shades.muted;
    pen.fill();
    if (size >= 4) {
      pen.globalAlpha = .3;
      pen.lineWidth = 1;
      pen.strokeStyle = shades.muted;
      tileShape(pen, size, radius, .5);
      pen.stroke();
    }
  } else {
    tileShape(pen, size, radius);
    pen.fillStyle = ink;
    pen.fill();
    if (size >= 4) {
      const shine = pen.createLinearGradient(0, 0, 0, size);
      shine.addColorStop(0, "rgba(255, 255, 255, .34)");
      shine.addColorStop(.5, "rgba(255, 255, 255, .04)");
      shine.addColorStop(1, "rgba(0, 0, 0, .24)");
      pen.fillStyle = shine;
      pen.fill();
    }
  }
  tiles.set(key, tile);
  return tile;
}

function blockInk(look, index) {
  const seat = look.cells[index];
  return seat >= 0 ? look.inks[seat] ?? null : null;
}

function paintBlockBase(canvas, look) {
  const grid = blockGrid(canvas, look.cells.length);
  if (!grid) return null;
  canvas.style.height = `${grid.height}px`;
  if (canvas.width !== grid.deviceWidth) canvas.width = grid.deviceWidth;
  if (canvas.height !== grid.deviceHeight) canvas.height = grid.deviceHeight;
  let base = canvas._omBase;
  if (!base) { base = document.createElement("canvas"); canvas._omBase = base; }
  base.width = grid.deviceWidth;
  base.height = grid.deviceHeight;
  canvas._omShades = graphInk(canvas, true);
  canvas._omTiles = new Map();
  canvas._omGrid = grid;
  const pen = base.getContext("2d");
  pen.clearRect(0, 0, base.width, base.height);
  for (let index = 0; index < look.cells.length; index += 1) {
    const [x, y, w, h] = blockRect(grid, index);
    pen.drawImage(blockTile(canvas, grid, "cell", blockInk(look, index)), x, y, w, h);
  }
  return grid;
}

const HEAT_FRAME = 60;

const HEAT_FADE = 2500;

const BLOCK_MOVE_MS = 2400;

const BLOCK_MARCH_MS = 130;

const BLOCK_MARCH_FRAME = 33;

const BLOCK_FRAME_BUDGET = 4;

const BLOCK_STILL = window.matchMedia?.("(prefers-reduced-motion: reduce)");

function paintBlockFrame(canvas, look, now) {
  const grid = canvas._omGrid;
  const base = canvas._omBase;
  if (!grid || !base) return false;
  const pen = canvas.getContext("2d");
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(base, 0, 0);
  let alive = false;

  const fade = look.heat.length ? Math.max(0, 1 - (now - look.heatAt) / HEAT_FADE) : 0;
  if (fade) {
    const lit = blockTile(canvas, grid, "lit");
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let index = 0; index < look.heat.length && index < grid.count; index += 1) {
      const value = look.heat[index];
      if (!value) continue;
      alive = true;
      const glow = blockTile(canvas, grid, "glow", blockInk(look, index) || "#ffffff");
      const reach = glow._omReach;
      const [x, y, w, h] = blockRect(grid, index);
      pen.globalAlpha = (value / 100) * fade;
      pen.drawImage(glow, x - reach, y - reach, w + reach * 2, h + reach * 2);
    }
    pen.globalCompositeOperation = "source-over";
    for (let index = 0; index < look.heat.length && index < grid.count; index += 1) {
      const value = look.heat[index];
      if (!value) continue;
      pen.globalAlpha = (value / 100) * fade * .3;
      pen.drawImage(lit, ...blockRect(grid, index));
    }
    pen.restore();
  }

  if (look.moving.size) {
    const still = !!BLOCK_STILL?.matches;
    const lit = blockTile(canvas, grid, "lit");
    const ring = blockTile(canvas, grid, "ring", canvas._omShades.text);
    pen.save();
    for (const [index, at] of look.moving) {
      const life = 1 - (now - at) / BLOCK_MOVE_MS;
      if (life <= 0 || index >= grid.count) { look.moving.delete(index); continue; }
      alive = true;
      const wave = still ? .6 : (Math.sin(now / BLOCK_MARCH_MS - index * .8) + 1) / 2;
      const rect = blockRect(grid, index);
      pen.globalAlpha = life * wave * wave * .3;
      pen.drawImage(lit, ...rect);
      pen.globalAlpha = life * (.25 + .75 * wave);
      pen.drawImage(ring, ...rect);
    }
    pen.restore();
  }

  if (look.hover >= 0 && look.hover < grid.count) {
    pen.drawImage(blockTile(canvas, grid, "ring", canvas._omShades.text),
                  ...blockRect(grid, look.hover));
  }
  return alive;
}

function buildBlockMap(map) {
  const box = el("div", "om-mem-map");
  const frame = el("div", "om-mem-grid-frame");
  const canvas = el("canvas", "om-mem-grid");
  frame.appendChild(canvas);
  box.appendChild(frame);
  const devicesOf = (found) => found.devices || [];
  const look = {
    cells: map.cells || [],
    heat: map.heat || [],
    heatAt: 0,
    devices: devicesOf(map),
    inks: blockInks(devicesOf(map)),
    moving: new Map(),
    hover: -1,
  };
  let source = map.source;
  let modules = map.modules;
  let ticking = 0;
  let noteText = `${map.modules} ${map.unit || "blocks"}`;

  const frameNow = () => paintBlockFrame(canvas, look, performance.now());

  const tick = () => {
    ticking = 0;
    if (!canvas.isConnected || document.hidden) return;
    const start = performance.now();
    const alive = frameNow();
    move.hidden = !(look.heat.length || look.moving.size);
    if (!alive) return;
    const fast = look.moving.size && performance.now() - start < BLOCK_FRAME_BUDGET;
    ticking = setTimeout(() => requestAnimationFrame(tick), fast ? BLOCK_MARCH_FRAME : HEAT_FRAME);
  };
  const wake = () => {
    if (ticking) return;
    ticking = setTimeout(() => requestAnimationFrame(tick), BLOCK_MARCH_FRAME);
  };

  const draw = () => {
    if (paintBlockBase(canvas, look) && frameNow()) wake();
  };

  const watcher = new ResizeObserver(draw);
  watcher.observe(canvas);
  box._redraw = draw;

  const whereText = (index) => {
    const seat = look.cells[index];
    const name = seat >= 0 ? look.devices[seat]?.device || "unknown" : "empty";
    const count = look.cells.length;
    let span;
    if (source === "pages" && modules) {
      const low = Math.floor((index * modules) / count);
      const high = Math.max(low + 1, Math.floor(((index + 1) * modules) / count));
      span = high - low > 1 ? `Pages ${low + 1}-${high}` : `Page ${low + 1}`;
    } else {
      span = `${Math.round((index / count) * 100)}-${Math.round(((index + 1) / count) * 100)}% `
        + "of the weights";
    }
    const flags = [];
    if (look.heat[index] && performance.now() - look.heatAt < HEAT_FADE) flags.push("in use");
    if (look.moving.has(index)) flags.push("moving");
    return [span, name, ...flags].join(" · ");
  };
  const sayNote = () => {
    note.textContent = look.hover >= 0 ? whereText(look.hover) : noteText;
  };
  const hoverAt = (index) => {
    if (index === look.hover) return;
    look.hover = index;
    sayNote();
    if (!ticking && frameNow()) wake();
  };
  canvas.addEventListener("pointermove", (event) => hoverAt(blockAt(canvas._omGrid, event)));
  canvas.addEventListener("pointerleave", () => hoverAt(-1));

  const key = el("div", "om-mem-key");
  for (const [seat, device] of look.devices.entries()) {
    key.appendChild(keyItem(device, look.inks[seat]));
  }
  const hot = flagKeyItem("hot", "in use now",
    "Pages the run has just faulted in, fading as they go quiet.");
  hot.hidden = !map.heat;
  key.appendChild(hot);
  const move = flagKeyItem("move", "moving", "Squares that changed place at the last reading.");
  move.hidden = !map.heat;
  key.appendChild(move);
  const note = el("span", "om-mem-key-note", noteText);
  note.title = (map.source === "pages"
    ? "Read from the streaming library, a page at a time. The shares here step in whole "
      + "pages and differ slightly from the byte figure above."
    : "Read from the model's own modules.")
    + (map.heat ? " A square lights when the run faults that page in, and fades as it goes "
                  + "quiet."
                : "");
  key.appendChild(note);
  box.appendChild(key);

  return {
    el: box,
    update: (next) => {
      const cells = next.cells || [];
      const devices = devicesOf(next);
      const now = performance.now();
      const named = (list) => list.map((one) => one.device).join("|");
      const nameAt = (list, seat) => (seat >= 0 ? list[seat]?.device ?? null : null);
      const moved = cells.join(",") !== look.cells.join(",")
        || named(devices) !== named(look.devices);
      if (cells.length === look.cells.length) {
        for (let index = 0; index < cells.length; index += 1) {
          if (nameAt(look.devices, look.cells[index]) !== nameAt(devices, cells[index])) {
            look.moving.set(index, now);
          }
        }
      } else {
        look.moving.clear();
      }
      look.cells = cells;
      look.devices = devices;
      look.inks = blockInks(devices);
      look.heat = next.heat || [];
      look.heatAt = now;
      source = next.source;
      modules = next.modules;
      if (moved || !canvas._omBase) draw();
      if (look.heat.some(Boolean) || look.moving.size) wake();
      const rate = Number.isFinite(next.faults)
        ? ` · ${Math.round(next.faults)} faults/s`
          + (next.refaults >= 1 ? `, ${Math.round(next.refaults)} back` : "")
        : "";
      noteText = `${next.modules} ${next.unit || "blocks"}${rate}`;
      sayNote();
      hot.hidden = !next.heat;
      move.hidden = !(next.heat || look.moving.size);
      const items = [...key.querySelectorAll(".om-mem-key-item:not(.om-mem-key-flag)")];
      if (items.length !== devices.length) {
        key.replaceChildren(...devices.map((device, seat) => keyItem(device, look.inks[seat])),
                            hot, move, note);
      } else {
        devices.forEach((device, seat) => {
          items[seat].lastChild.textContent = `${device.device} · ${bytesText(device.bytes)}`;
          paintSwatch(items[seat].firstChild, look.inks[seat]);
        });
      }
    },
  };
}

function repaintBlockMaps(root) {
  for (const map of root.querySelectorAll(".om-mem-map")) map._redraw?.();
}

const BLOCK_CELLS_FIRST = 240;

const BLOCK_CELLS_MAX = 1024;

function buildMemoryModelRow(model, refresh) {
  const row = el("div", "om-mem-model");

  const top = el("div", "om-dl-top");
  const name = el("span", "om-dl-name", model.name);
  const size = el("span", "om-lib-size", bytesText(model.total));
  top.appendChild(name);
  top.appendChild(size);
  const drop = el("button", "om-btn om-mem-drop", "Unload");
  drop.title = "Unload this model and its clones. ComfyUI loads it again when a prompt needs "
    + "it. Refused while a prompt is running.";
  drop.onclick = async () => {
    const go = await chooseAction(`Unload ${row._name}?`,
      `This unloads ${row._name} regardless of what is holding it.`,
      [{ key: "go", label: "Unload", primary: true }],
      { wide: true, facts: [
        ["Frees", bytesText(row._total || 0)],
        ["Also unloads", "Any clone of this model, meaning a second copy made for another device"],
        ["Costs", "The next prompt that needs it loads it again"],
        ["While a prompt is running", "Refused"],
      ] });
    if (!go) return;
    drop.disabled = true;
    let answer;
    try {
      answer = await dlPost("/monitor/unload", { id: row._id, name: row._name });
    } catch (error) {
      answer = { ok: false, reason: error.message };
    }
    drop.disabled = false;
    if (!answer?.ok) {
      notify("Not unloaded", answer?.reason || "ComfyUI would not unload it.");
      return;
    }
    toast(`${answer.name || row._name} unloaded${answer.freed ? `, ${bytesText(answer.freed)} freed` : ""}.`,
          { kind: "ok" });
    refresh?.();
  };
  top.appendChild(drop);
  row.appendChild(top);

  const bar = el("div", "om-mem-split");
  const resident = el("div", "om-mem-resident");
  bar.appendChild(resident);
  liveTip(bar, () => bar._say || "");
  row.appendChild(bar);

  const meta = el("div", "om-dl-where");
  row.appendChild(meta);

  const slot = el("div", "om-mem-map-slot");
  row.appendChild(slot);

  let drawn = null;

  const tell = (model) => {
    name.textContent = model.name;
    size.textContent = bytesText(model.total);
    row._id = model.id;
    row._name = model.name;
    row._total = model.total;
    resident.style.width = `${Math.max(0, Math.min(100, model.share))}%`;
    bar._say = `${bytesText(model.resident)} on ${model.device}`
      + (model.offloaded ? `\n${bytesText(model.offloaded)} offloaded to host memory` : "");

    const tags = [model.device, `${bytesText(model.resident)} resident`];
    if (model.offloaded) tags.push(`${bytesText(model.offloaded)} offloaded`);
    if (model.in_use) tags.push("in use");
    if (model.pins?.pinned_bytes) tags.push(`${bytesText(model.pins.pinned_bytes)} pinned`);
    const parts = tags.map((text, index) =>
      el("span", index ? "om-dl-src" : null, text));
    if (model.streaming) {
      const tag = el("span", "om-dl-src om-mem-stream", "weights stream in blocks");
      tag.title = "This model's weights move between host and device while it runs, a block "
        + "at a time, so what is resident changes as it works.";
      parts.splice(model.offloaded ? 3 : 2, 0, tag);
    }
    if (model.pins?.failed) parts.push(el("span", "om-dl-src om-dl-bad", "pinning failed"));
    meta.replaceChildren(...parts);

    row._index = model.index;
    row._id = model.id;
    row._streaming = !!model.streaming;
  };

  let asking = false;
  row._blocks = () => {
    if (asking || !slot.isConnected || document.hidden || row._inView === false) return;
    asking = true;
    libGet(`/monitor/blocks?${row._id != null ? `id=${row._id}` : `index=${row._index}`}&cells=${row._cells || BLOCK_CELLS_FIRST}`)
      .then((found) => {
        asking = false;
        if (!slot.isConnected) return;
        if (!found?.ok) {
          drawn = null;
          slot.replaceChildren(el("div", "om-dl-note", found?.reason || "No block map."));
          return;
        }
        if (drawn) drawn.update(found);
        else {
          drawn = buildBlockMap(found);
          slot.replaceChildren(drawn.el);
        }
        if (found.modules) row._cells = Math.min(found.modules, BLOCK_CELLS_MAX);
        row._busy = Number.isFinite(found.faults) && found.faults > 0;
      })
      .catch(() => { asking = false; });
  };

  tell(model);
  row._blocks();
  row._update = tell;
  return row;
}

const ACTIVITY_LOOK = {
  working: { title: "Working", legend: "The card is doing arithmetic." },
  streaming: { title: "Streaming weights", legend: "The model is larger than the card, so "
    + "weights cross the bus as they are needed." },
  stalling: { title: "Potential memory stall", legend: "Memory is nearly full and nothing has "
    + "moved for a short while." },
  stalled: { title: "Memory stalled", legend: "Quiet, memory full, and nothing has moved for "
    + "the better part of a minute." },
  hang: { title: "Possible GPU hang", legend: "Busy without the power or memory traffic of "
    + "real work, nothing arriving and nothing advancing." },
  oom: { title: "Out of memory", legend: "The last run failed for memory. ComfyUI unloaded "
    + "everything it held." },
  idle: { title: "Idle", legend: "Nothing is running. Models may still be held." },
  quiet: { title: "Not reporting", legend: "No reading has arrived. The figures shown are the "
    + "last that did." },
  thrashing: { title: "Streaming thrash", legend: "Weights are being fetched again as fast as "
    + "they are dropped." },
};

function activityLegend() {
  const list = el("dl", "om-facts");
  for (const [state, look] of Object.entries(ACTIVITY_LOOK)) {
    if (!look.legend) continue;
    const term = el("dt");
    term.appendChild(el("span", `om-orb om-orb-${state}`));
    term.appendChild(document.createTextNode(` ${look.title}`));
    list.appendChild(term);
    list.appendChild(el("dd", null, look.legend));
  }
  return list;
}

function openActivityLegend() {
  chooseAction("What the light means", "", [], { wide: true, extra: activityLegend() });
}

function buildActivityOrb() {
  const orb = el("span", "om-orb om-orb-idle");
  orb.setAttribute("role", "img");
  orb.tabIndex = 0;
  liveTip(orb, () => orb._say || "");
  orb.onclick = (event) => { event.stopPropagation(); openActivityLegend(); };
  orb.onkeydown = (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    openActivityLegend();
  };
  orb.tell = (activity, quietFor = 0, state = "") => {
    const look = quietFor ? "quiet" : (ACTIVITY_LOOK[activity?.state] ? activity.state : "idle");
    const say = LINK_SAY[state];
    if (orb._state !== look) {
      orb._state = look;
      orb.className = `om-orb om-orb-${look}`;
    }
    const label = quietFor
      ? `Not reporting: ${quietText(quietFor)}`
      : (activity?.label || ACTIVITY_LOOK[look].title);
    const detail = quietFor
      ? (say?.tip || "No reading has arrived; the figures shown are the last that did.")
      : (activity?.detail || "");
    orb._say = { lead: label, facts: quietFor ? [] : (activity?.facts || []), lines: [detail] };
    orb.setAttribute("aria-label", label);
  };
  orb.tell(null);
  return orb;
}

function copyText(text) {
  const fallback = () => {
    const area = el("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(area);
    area.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch { done = false; }
    area.remove();
    return done;
  };
  if (!navigator.clipboard?.writeText) return Promise.resolve(fallback());
  return navigator.clipboard.writeText(text).then(() => true, () => fallback());
}

function tdrCardBody(found, close) {
  const card = el("div", "om-tip om-tip-on om-tip-data om-tdr-card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-label", found.lead);
  const head = el("div", "om-tdr-card-head");
  head.appendChild(el("div", "om-tip-lead", found.lead));
  const shut = el("button", "om-tdr-card-x", "×");
  shut.title = "Close";
  shut.setAttribute("aria-label", "Close");
  shut.onclick = () => close();
  head.appendChild(shut);
  card.appendChild(head);
  if (found.facts?.length) card.appendChild(factList(found.facts, "om-tip-facts"));
  for (const line of found.lines || []) card.appendChild(el("div", "om-tip-line", line));
  if (found.fix) card.appendChild(el("div", "om-tip-line om-tdr-fix", found.fix));
  if (found.command) {
    const row = el("div", "om-tdr-cmd-row");
    row.appendChild(el("code", "om-tdr-cmd", found.command));
    const copy = el("button", "om-btn om-tdr-copy", "Copy");
    copy.onclick = async () => {
      if (!await copyText(found.command)) {
        notify("Not copied", "The clipboard is not available here.");
        return;
      }
      copy.textContent = "Copied";
      clearTimeout(copy._reset);
      copy._reset = setTimeout(() => { copy.textContent = "Copy"; }, 1600);
    };
    row.appendChild(copy);
    card.appendChild(row);
  }
  return card;
}

function pinnedTdrCard(host) {
  let found = null;
  let card = null;
  const place = () => {
    if (!card) return;
    if (!host.isConnected || host.hidden) { close(); return; }
    const at = host.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    let top = at.bottom + 8;
    if (top + box.height > innerHeight - 4) top = Math.max(4, at.top - box.height - 8);
    const left = Math.max(6, Math.min(at.right - box.width, innerWidth - box.width - 6));
    card.style.top = `${Math.round(top)}px`;
    card.style.left = `${Math.round(left)}px`;
  };
  const outside = (event) => {
    if (card && !card.contains(event.target) && !host.contains(event.target)) close();
  };
  const escape = (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    close();
    host.focus();
  };
  function close() {
    if (!card) return;
    card.remove();
    card = null;
    host.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("keydown", escape, true);
    window.removeEventListener("scroll", place, true);
    window.removeEventListener("resize", place);
  }
  const open = () => {
    if (!found || card) return;
    card = tdrCardBody(found, close);
    document.body.appendChild(card);
    place();
    host.setAttribute("aria-expanded", "true");
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", escape, true);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
  };
  const toggle = (event) => {
    event.stopPropagation();
    if (card) close();
    else open();
  };
  host.addEventListener("click", toggle);
  host.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle(event);
  });
  return { fill: (value) => { found = value; }, close, shown: () => !!card };
}

function openMemoryPanel() {
  const shown = floatingPanel("memory");
  if (shown?.isMinimised?.()) { shown.present(); return shown; }
  if (shown) { closeFloatingPanel("memory"); return null; }

  let latest = null;
  const panel = createFloatingPanel({
    key: "memory", title: "Memory", ...windowSize("memory"),
    modal: !asWindow("memory"),
    onClose: () => shutDown(),
  });
  panel.setMaskIcon(ICON_MEMORY, { bar: false });
  const summary = el("div", "om-dl-summary", "");
  panel.bar.querySelector(".om-float-badge").appendChild(summary);

  const orb = buildActivityOrb();
  orb.classList.add("om-orb-mark");
  panel.bar.insertBefore(orb, panel.bar.querySelector(".om-float-title"));

  const freeing = async (what) => {
    const running = latest?.activity?.state && latest.activity.state !== "idle";
    const facts = [...what.facts];
    if (running) {
      facts.push(["Running right now", latest.activity.detail || "A prompt is going through."]);
    }
    const go = await chooseAction(what.ask, what.warning,
      [{ key: "go", label: what.action, primary: true }], { wide: true, facts });
    if (!go) return;
    const answer = await dlPost("/monitor/free", what.body);
    if (!answer?.ok) {
      notify("Not freed", answer?.reason || "ComfyUI would not take the request.");
      return;
    }
    toast(answer.did || "Asked ComfyUI to free memory.", { kind: "ok" });
    setTimeout(() => loadModels(), 1200);
  };

  const tools = panel.tools;
  const clearVram = el("button", "om-btn om-dl-btn", "Clear VRAM");
  clearVram.title = "Unload every model on the card. They load again when a prompt needs them.";
  clearVram.onclick = () => freeing({
    ask: "Clear VRAM?",
    warning: "This clears VRAM regardless of what is using it.",
    action: "Clear VRAM",
    body: { vram: true },
    facts: [
      ["Unloads", "Every model ComfyUI is holding, in use or not"],
      ["A run in progress", "May fail, or stall while it loads what it needs again"],
      ["Keeps", "The cached results of the last run"],
    ],
  });
  tools.appendChild(clearVram);

  const clearRam = el("button", "om-btn om-dl-btn", "Clear RAM");
  clearRam.title = "Clear the cached results of the last run and unload every model.";
  clearRam.onclick = () => freeing({
    ask: "Clear RAM?",
    warning: "This clears RAM regardless of what is using it, and takes the models with it.",
    action: "Clear RAM",
    body: { ram: true },
    facts: [
      ["Clears", "The cached results of the last run, in use or not"],
      ["Also unloads", "Every model"],
      ["A run in progress", "May fail, or repeat work it had kept"],
    ],
  });
  tools.appendChild(clearRam);

  const unstick = el("button", "om-btn om-dl-btn", "Restart and requeue");
  unstick.title = "Interrupt the run, restart ComfyUI if it is stuck, and queue the jobs again.";
  unstick.onclick = () => restartAndRequeue();
  tools.appendChild(unstick);

  const body = el("div", "om-dl-body om-mem-body");

  const layout = el("div", "om-mem-layout");
  layout.setAttribute("role", "group");
  layout.setAttribute("aria-label", "Layout");
  const layoutButtons = {};
  const applyLayout = (mode) => {
    body.classList.toggle("om-mem-cards", mode === "cards");
    for (const [key, button] of Object.entries(layoutButtons)) {
      button.setAttribute("aria-pressed", key === mode ? "true" : "false");
    }
  };
  for (const [mode, label] of [["rows", "Rows"], ["cards", "Cards"]]) {
    const button = el("button", "om-btn om-dl-btn om-mem-layout-btn", label);
    button.onclick = () => {
      applyLayout(mode);
      dlRemember("om-mem-layout", mode);
      paint();
      repaintBlockMaps(panel.el);
    };
    layoutButtons[mode] = button;
    layout.appendChild(button);
  }
  tools.appendChild(layout);
  applyLayout(dlRecall("om-mem-layout", "rows") === "cards" ? "cards" : "rows");

  const linkRow = buildLinkRow(() => relink());
  body.appendChild(linkRow);

  const relink = async () => {
    linkRow.working("Asking the server...");
    dropMonitorCalls();
    let answer = null;
    try {
      answer = await monPost("/monitor",
        { client: MEMORY_CLIENT, interval: 1, watch: true }, LINK_DEADLINE);
    } catch {
      answer = null;
    }
    if (answer) {
      linkLeased(answer);
      if (answer.reading) takeReading(answer.reading);
      loadModels();
    }
    if (answer && !pushStale()) {
      linkRow.settled("Reconnected.", false);
      return;
    }
    reviveSocket(true);
    linkRow.free();
    paint();
  };

  const graphs = [
    buildGraphBlock("cpu", "CPU", "#58a6ff"),
    buildGraphBlock("ram", "System memory", "#3fb950"),
    buildGraphBlock("vram", "Graphics memory", "#a371f7"),
    buildGraphBlock("gpu", "GPU", "#f0883e"),
    buildGraphBlock("power", "GPU power", "#d29922"),
  ];
  const tdrPill = el("span", "om-mem-tdr");
  tdrPill.hidden = true;
  tdrPill.tabIndex = 0;
  tdrPill.setAttribute("role", "button");
  tdrPill.setAttribute("aria-haspopup", "dialog");
  tdrPill.setAttribute("aria-expanded", "false");
  graphs[2].box.firstChild.insertBefore(tdrPill, graphs[2].value);
  const tdrCard = pinnedTdrCard(tdrPill);
  liveTip(tdrPill, () => (tdrCard.shown() ? "" : tdrPill._say || ""));
  tdrStatus().then((found) => {
    if (!found?.applies || !found.flagged || !panel.el.isConnected) return;
    tdrPill.textContent = found.label;
    tdrPill.classList.toggle("om-mem-tdr-warn", !!found.warn);
    tdrPill._say = { lead: found.lead, facts: found.facts || [],
                     lines: [...(found.lines || []), found.fix, found.command].filter(Boolean) };
    tdrCard.fill(found);
    tdrPill.hidden = false;
  });

  const held = el("div", "om-mem-held");
  const heldBar = memoryBar("Models held").bar;
  const sorter = el("div", "om-mem-layout om-mem-sort");
  sorter.setAttribute("role", "group");
  sorter.setAttribute("aria-label", "Order");
  const sortButtons = {};
  let sortMode = dlRecall("om-mem-model-sort", "recent") === "size" ? "size" : "recent";
  const applySort = () => {
    for (const [key, button] of Object.entries(sortButtons)) {
      button.setAttribute("aria-pressed", key === sortMode ? "true" : "false");
    }
  };
  for (const [mode, label, tip] of [
    ["recent", "Recent", "In use first, then most recently used"],
    ["size", "Size", "Largest first"],
  ]) {
    const button = el("button", "om-btn om-dl-btn om-mem-layout-btn", label);
    button.title = tip;
    button.onclick = () => {
      if (sortMode === mode) return;
      sortMode = mode;
      dlRemember("om-mem-model-sort", mode);
      applySort();
      loadModels();
    };
    sortButtons[mode] = button;
    sorter.appendChild(button);
  }
  applySort();
  heldBar.appendChild(sorter);
  held.appendChild(heldBar);
  const modelList = el("div", "om-dl-list om-mem-models");
  held.appendChild(modelList);

  const sections = [...graphs.map((one) => one.box), held];
  graphs.forEach((one) => { one.box.dataset.section = one.key; });
  held.dataset.section = "models";
  sectionDraggable(held, heldBar);
  for (const one of graphs) sectionDraggable(one.box, one.box.firstChild);
  arrangeSections(body, sections);
  body.addEventListener("om-mem-arranged", () => { paint(); repaintBlockMaps(panel.el); });
  panel.body.appendChild(body);

  const showEmpty = () => {
    if (modelList._got) return;
    const say = LINK_SAY[linkState()];
    const line = say ? say.line : "Reading what is in memory";
    if (modelList._line === line) return;
    modelList._line = line;
    modelList.replaceChildren(el("div", "om-mem-empty", line));
  };
  showEmpty();

  let slide = 0;
  const drawGraphs = (shift, fresh) => {
    for (const one of graphs) {
      if (one.folded() || one.box.style.display === "none") continue;
      drawGraph(one.canvas, memoryHistory[one.key], one.colour, { shift, fresh });
    }
  };
  const still = () => document.hidden
    || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const paint = (arrived = false) => {
    if (!panel.el.isConnected) return;
    cancelAnimationFrame(slide);
    slide = 0;
    for (const one of graphs) {
      const series = memoryHistory[one.key];
      one.value.textContent = series.length ? `${Math.round(series[series.length - 1])}%` : "-";
    }
    if (arrived && !still()) {
      const start = performance.now();
      drawGraphs(1, true);
      const frame = (now) => {
        if (!panel.el.isConnected) return;
        const done = Math.min(1, (now - start) / GRAPH_SLIDE_MS);
        drawGraphs(1 - (1 - (1 - done) ** 3), false);
        slide = done < 1 ? requestAnimationFrame(frame) : 0;
      };
      slide = requestAnimationFrame(frame);
    } else {
      drawGraphs(0, true);
    }
    const drawn = latest?.vram || {};
    if (typeof drawn.watts === "number") graphs[4].value.textContent = `${Math.round(drawn.watts)} W`;
    const state = linkState();
    linkRow.tell(state);
    showEmpty();
    const quietFor = readingQuiet() ? readingAge() : 0;
    body.classList.toggle("om-mem-quiet", !!quietFor);
    if (quietFor) {
      orb.tell(latest?.activity, quietFor, state);
      const say = LINK_SAY[state];
      graphs[0].detail.textContent = say
        ? `${quietText(quietFor)}: ${say.short}`
        : quietText(quietFor);
      return;
    }
    if (!latest) return;
    if (latest.ram?.total) {
      graphs[1].detail.textContent =
        `${bytesText(latest.ram.used)} of ${bytesText(latest.ram.total)} · ${bytesText(latest.ram.free)} free`;
    }
    const card = latest.vram || {};
    const others = (latest.devices || []).filter((one) => one.index !== card.index);
    const lead = others.length ? `GPU${card.index}` : "";
    const also = (pick) => {
      const said = others.map(pick).filter(Boolean).join(" · ");
      return said ? `. Also ${said}` : "";
    };
    const footer = (graph, text) => {
      graph.detail.textContent = text;
      graph.detail.title = text;
    };
    if (card.total) {
      footer(graphs[2],
        `${bytesText(card.used)} of ${bytesText(card.total)} · ${bytesText(card.free)} free · ${card.name}`
        + also((one) => `GPU${one.index} ${meterText(one.used, one.total)}`
                        + (typeof one.temp === "number" ? ` ${one.temp}°` : "")));
    }
    graphs[3].box.style.display = typeof card.util === "number" ? "" : "none";
    footer(graphs[3], [
      lead,
      typeof card.mem_util === "number" ? `${card.mem_util}% memory traffic` : "",
      typeof card.temp === "number" ? `${card.temp}°C` : "",
    ].filter(Boolean).join(" · ")
      + also((one) => (typeof one.util === "number" ? `GPU${one.index} ${one.util}%` : "")));
    graphs[4].box.style.display = typeof card.watts === "number" && card.watt_limit ? "" : "none";
    footer(graphs[4], [
      lead,
      card.watt_limit ? `${Math.round(card.watts)} W of ${Math.round(card.watt_limit)} W limit` : "",
      card.watt_limit ? `${Math.round((card.watts / card.watt_limit) * 100)}% of limit` : "",
    ].filter(Boolean).join(" · ")
      + also((one) => (typeof one.watts === "number" ? `GPU${one.index} ${Math.round(one.watts)} W` : "")));
    orb.tell(latest.activity);
    const cores = latest.cores?.length;
    const hottest = (latest.cpu_temps || [])[0];
    graphs[0].detail.textContent = [
      cores ? `${cores} logical processors` : "",
      cores ? `busiest ${Math.round(Math.max(...latest.cores))}%` : "",
      hottest ? `${hottest.label} ${hottest.temp}°C` : "",
    ].filter(Boolean).join(" · ");
  };

  panel.el.addEventListener("om-float-resize", () => { paint(); repaintBlockMaps(panel.el); });

  const onReading = (reading) => {
    latest = reading;
    paint(true);
  };
  readingHooks.add(onReading);

  async function loadModels() {
    if (!panel.el.isConnected || panel._loading) return;
    panel._loading = true;
    let found;
    try {
      found = await monGet("/monitor/models", LINK_DEADLINE);
    } catch {
      if (panel.el.isConnected) showEmpty();
      return;
    } finally {
      panel._loading = false;
    }
    if (!panel.el.isConnected) return;
    try {
      const rows = [...(found.models || [])];
      if (sortMode === "size") rows.sort((a, b) => (b.total || 0) - (a.total || 0));
      const totals = found.totals || {};
      modelList._got = true;
      summary.textContent = rows.length
        ? `${rows.length} held · ${bytesText(totals.resident || 0)} resident of ${bytesText(totals.total || 0)}`
        : "";
      if (!rows.length) {
        modelList._shape = "";
        modelList.replaceChildren(el("div", "om-mem-empty", "No managed models in memory"));
        return;
      }
      const shape = rows.map((one) => `${one.id}:${one.name}`).join("|");
      if (modelList._shape !== shape) {
        modelList._shape = shape;
        const built = rows.map((one, position) =>
          buildMemoryModelRow({ ...one, index: position }, loadModels));
        for (const row of built) watchRow(row);
        modelList.replaceChildren(...built, ...releasedRows(rows));
      } else {
        const built = [...modelList.children].filter((node) => !node._released);
        rows.forEach((one, position) =>
          built[position]?._update?.({ ...one, index: position }));
      }
    } catch {
      modelList._got = true;
      modelList.replaceChildren(
        el("div", "om-dl-note om-dl-bad", "Could not draw the models held."));
    }
  }

  const released = new Map();
  const releasedRows = (live) => {
    const names = new Set(live.map((one) => one.name));
    for (const node of [...modelList.children]) {
      if (node._released || !node._name || names.has(node._name)) continue;
      node._released = true;
      node.classList.add("om-mem-gone");
      node.querySelector(".om-mem-split")?.classList.add("om-mem-gone-bar");
      const drop = node.querySelector(".om-mem-drop");
      if (drop) {
        drop.textContent = "Dismiss";
        drop.title = "Remove this card. The model is already gone.";
        drop.onclick = () => { released.delete(node._name); node.remove(); };
      }
      node.querySelector(".om-dl-where")?.appendChild(
        el("span", "om-dl-src om-dl-bad", "released"));
      released.set(node._name, node);
    }
    for (const [name, node] of released) {
      if (names.has(name)) { released.delete(name); node.remove(); }
    }
    return [...released.values()];
  };

  const watching = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target._inView = entry.isIntersecting;
  }, { root: modelList, rootMargin: "40px" });
  const watchRow = (row) => { row._inView = true; watching.observe(row); };
  const asleep = () => document.hidden || panel.isMinimised?.() === true;

  const heatTick = () => {
    if (!panel.el.isConnected || asleep()) return;
    for (const row of modelList.children) {
      if (row._released || !row._inView) continue;
      if (row._streaming || row._busy) row._blocks?.();
    }
  };

  const renew = () => {
    if (!panel.el.isConnected) return;
    if (asleep()) {
      if (!panel._asleep) {
        panel._asleep = true;
        monRelease(MEMORY_CLIENT);
      }
      return;
    }
    panel._asleep = false;
    if (panel._renewing || !linkMayPost()) return;
    panel._renewing = true;
    monPost("/monitor", { client: MEMORY_CLIENT, interval: 1, watch: true }, LINK_DEADLINE)
      .then((answer) => {
        linkLeased(answer);
        if (answer?.reading) takeReading(answer.reading);
      })
      .catch(() => { paint(); })
      .finally(() => { panel._renewing = false; linkTick(); });
  };
  panel._tick = setInterval(() => {
    renew();
    if (!asleep()) loadModels();
    paint();
  }, 3000);
  panel._heat = setInterval(heatTick, 1000);
  const wake = () => {
    if (asleep()) return;
    renew();
    loadModels();
    paint();
  };
  document.addEventListener("visibilitychange", wake);
  panel.el.addEventListener("om-win:minimise", () => renew());
  panel.el.addEventListener("om-win:restore", () => {
    wake();
    repaintBlockMaps(panel.el);
  });
  renew();
  loadModels();
  paint();

  const shutDown = () => {
    cancelAnimationFrame(slide);
    tdrCard.close();
    readingHooks.delete(onReading);
    document.removeEventListener("visibilitychange", wake);
    clearInterval(panel._tick);
    clearInterval(panel._heat);
    clearInterval(watcher);
    watching.disconnect();
    monRelease(MEMORY_CLIENT);
  };
  const stopWatching = () => {
    if (panel.el.isConnected) return;
    shutDown();
  };
  const watcher = setInterval(stopWatching, 2000);
  return panel;
}

export { openMemoryPanel };
