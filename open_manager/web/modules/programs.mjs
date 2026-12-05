import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";
import { API, ICON_PROGRAM } from "./base.mjs";
import { el, safeArt, toast, liveTip, notify, askText, confirmAction, openRowMenu, countNote } from "./ui.mjs";
import { WINDOW_SIZES, windowSize, createFloatingPanel, floatingPanel, taskbarOn } from "./windows.mjs";
import { panelSetting } from "./settings.mjs";
import { whenText } from "./installed.mjs";
import { dlPost, bytesText } from "./net.mjs";
import { addNodeAt, canvasCentre, graphNodes, nodeDragFrom, nodeCard } from "./node-drag.mjs";
import { TASK_GROUP_NAMES } from "./taskbar.mjs";
import { deskProgramsOff, hideDesk } from "./desktop.mjs";
import { loadWorkflow, openWorkflow, activePath, activeWorkflowId, openWorkflowById, openWorkflowByPath, activeWorkflowPlace, workflowOfJob, watchActiveWorkflow, openWorkflowDocuments } from "./workflows.mjs";
import { typeOwner } from "./in-use.mjs";
import { remindRestart, loadInstalledIndex } from "./installs.mjs";
import { openPack } from "./packs.mjs";
import { refreshInstalledIfActive } from "./discovery.mjs";
import { parseNodePath, locateNode, revealNode, nextFrame } from "./node-focus.mjs";
import { runSnapshot } from "./snapshot-store.mjs";
import { sessionReady } from "./session.mjs";
import { piniaStores } from "./qol/shared.mjs";
import { favourites, favouriteFolder, fileNode, nodeTagMap, organizeNode, renameNodeFolder, deleteNodeFolder, folderHolds, watchOrganizer } from "./organizer.mjs";
import { programWorkflows } from "./workflow-files.mjs";
import { t, tn } from "./i18n.mjs";

function nodeMarksNow() {
  const filed = favourites();
  return {
    favourites: Object.fromEntries(filed.byType),
    folders: [...filed.folders],
    tags: Object.fromEntries([...nodeTagMap()].map(([type, tags]) => [type, [...tags]])),
  };
}

function programNodeMarks() {
  return {
    read: () => nodeMarksNow(),
    organize: (type, title) => organizeNode(String(type || ""), String(title || "").slice(0, 120)),
    favourite: (type, on) => {
      const name = String(type || "");
      if (!name) return Promise.resolve();
      return fileNode(name, on ? (favouriteFolder(name) ?? "") : null);
    },
    holds: (path) => folderHolds(String(path || "")),
    renameFolder: (path, name) => renameNodeFolder(String(path || ""), String(name || "")),
    deleteFolder: (path) => deleteNodeFolder(String(path || "")),
    watch: (fn) => watchOrganizer(() => fn()),
  };
}

const PROGRAM_BASE = new URL("./programs/", new URL("../", import.meta.url)).href;

const ENTRY_FILE = "program.mjs";

let deskGates = { files: false, writes: false, desktop: false };

async function loadGates() {
  try {
    const answer = await (await api.fetchApi(`${API}/gates`)).json();
    if (answer?.ok) deskGates = { ...deskGates, ...answer };
  } catch {}
  return deskGates;
}

function filesOn() {
  return deskGates.files !== false
    && panelSetting("openManager.fileBrowser", false) === true;
}

function filesWritable() {
  return filesOn() && deskGates.writes === true;
}

const PROGRAM_WAIT = 6000;

const HOLD_AFTER = 150;

let programRows = [];

const programModules = new Map();

function programOff(id) {
  return deskProgramsOff.includes(id);
}

function programIconArt(entry) {
  const plain = { kind: "mask", url: ICON_PROGRAM };
  if (!entry.icon) return plain;
  const url = safeArt(`${PROGRAM_BASE}${entry.id}/${entry.icon}?v=${entry.stamp || 0}`);
  if (!url) return plain;
  return { kind: /\.svg($|\?)/i.test(entry.icon) ? "mask" : "src", url };
}

function programRow(entry) {
  const art = programIconArt(entry);
  return {
    key: entry.id,
    kind: "program",
    label: entry.name,
    hint: entry.hint || `${entry.name}, a program this install ships`,
    program: entry,
    desk: {
      at: 40,
      label: entry.name,
      art: art.url,
      kind: art.kind,
      window: `${entry.id}:main`,
      off: !entry.surfaces?.desktop,
      look: entry.look && (entry.look.tint || entry.look.from) ? entry.look : null,
    },
    open: () => runProgram(entry),
  };
}

async function importProgram(entry) {
  if (programModules.has(entry.id)) return programModules.get(entry.id);
  const url = `${PROGRAM_BASE}${entry.id}/${ENTRY_FILE}?v=${entry.stamp || entry.version || 0}`;
  const waited = new Promise((_settle, fail) => {
    setTimeout(() => fail(new Error("took too long to load")), PROGRAM_WAIT);
  });
  const held = await Promise.race([import( url), waited]);
  const made = held?.program || held?.default || null;
  if (!made || typeof made.open !== "function") {
    throw new Error("exports no program with an open function");
  }
  programModules.set(entry.id, made);
  return made;
}

const PROGRAM_VIEWS = 12;

function programView(entry) {
  if (!entry.multiple || panelSetting("openManager.programWindows", false) !== true) {
    return "main";
  }
  for (let at = 1; at <= PROGRAM_VIEWS; at += 1) {
    if (!floatingPanel(`${entry.id}:${at}`)) return String(at);
  }
  const held = [];
  for (let at = 1; at <= PROGRAM_VIEWS; at += 1) {
    const found = floatingPanel(`${entry.id}:${at}`);
    if (found) held.push([Number(found.el.style.zIndex) || 0, String(at)]);
  }
  held.sort((a, b) => a[0] - b[0]);
  return held.length ? held[0][1] : "main";
}

function programHolder(entry, view, carry) {
  const panel = createFloatingPanel({
    key: `${entry.id}:${view}`,
    title: entry.name,
    ...windowSize("note"),
    keep: false,
  });
  const art = programIconArt(entry);
  if (art.kind === "mask") panel.setMaskIcon(art.url);
  else panel.setIcon(art.url);
  const box = el("div", "om-loading");
  box.appendChild(el("div", "om-loading-spin"));
  box.appendChild(el("div", "om-loading-text", "Loading"));
  panel.body.appendChild(box);
  panel._omCarry = carry;
  return panel;
}

function focusShown(panel) {
  const node = panel?._omFocus;
  if (!sessionReady || !node?.isConnected) return;
  node.focus({ preventScroll: true });
  node.select?.();
}

async function runProgram(entry, carried, wanted = "") {
  const view = wanted || programView(entry);
  const open = floatingPanel(`${entry.id}:${view}`);
  if (open) {
    open.present();
    if (carried !== undefined && typeof open._omCarry === "function") open._omCarry(carried);
    focusShown(open);
    return open;
  }
  let made = programModules.get(entry.id) || null;
  if (!made) {
    let holder = null;
    const timer = setTimeout(() => {
      holder = programHolder(entry, view, (next) => { carried = next; });
    }, HOLD_AFTER);
    let failed = null;
    try {
      made = await importProgram(entry);
    } catch (error) {
      failed = error;
    }
    clearTimeout(timer);
    const dismissed = !!holder && !holder.el.isConnected;
    if (holder && !dismissed) holder.destroy();
    if (failed) {
      notify(`${entry.name} did not load`, `${entry.name} could not be started: ${failed.message}`);
      return null;
    }
    if (dismissed) return null;
  }
  try {
    return made.open(programApi(entry, view), carried);
  } catch (error) {
    notify(`${entry.name} stopped`, `${entry.name} failed while opening: ${error.message}`);
    return null;
  }
}

async function loadPrograms() {
  let answer = null;
  try {
    answer = await (await api.fetchApi(`${API}/programs`)).json();
  } catch {
    answer = null;
  }
  programRows = (answer?.programs || [])
    .filter((one) => !programOff(one.id))
    .map(programRow);
  programsLoaded = true;
  for (const row of programRows) TASK_GROUP_NAMES[row.key] = row.label;
  makeProgramCommands();
  for (const fn of [...programHooks]) {
    try { fn(); } catch {}
  }
}

let programsLoaded = false;

const programHooks = new Set();

function programHere(id) {
  return programRows.some((one) => one.key === id);
}

function dockedWindow(entry, dock) {
  const { host, shut } = dock;
  host.classList.add(programScope(entry.id), "om-prog-dock");
  return {
    body: host,
    tools: el("div"),
    setTitle: () => {},
    setBadge: () => {},
    present: () => {},
    minimise: () => {},
    close: () => dock.close?.(),
    isOpen: () => host.isConnected,
    onClose: (fn) => { shut.add(fn); },
    onCarry: () => {},
    autofocus: (node) => {
      requestAnimationFrame(() => {
        if (node?.isConnected) node.focus({ preventScroll: true });
      });
    },
    onKey: (fn) => {
      host.addEventListener("keydown", (event) => {
        const on = event.target;
        if (on instanceof Element
            && on.closest("input, textarea, select, [contenteditable='true']")) return;
        fn(event);
      });
    },
  };
}

async function mountProgram(id, host, { close = null } = {}) {
  if (!programsLoaded) await loadPrograms();
  const row = programRows.find((one) => one.key === id);
  if (!row) return null;
  const made = await importProgram(row.program);
  const shut = new Set();
  made.open(programApi(row.program, "dock", { host, shut, close }));
  return () => {
    for (const fn of [...shut]) {
      try { fn(); } catch {}
    }
    shut.clear();
    host.replaceChildren();
  };
}

const PROGRAM_COMMAND = "openmanager.program.";

let programCommands = false;

function keybindingStore() {
  try {
    return document.querySelector("#vue-app")?.__vue_app__?.config?.globalProperties
      ?.$pinia?._s?.get("keybinding") || null;
  } catch {
    return null;
  }
}

function keyCombo(text) {
  const parts = String(text || "").split("+");
  const key = parts.pop();
  if (!key) return null;
  return { key, ctrl: parts.includes("ctrl"), alt: parts.includes("alt"),
           shift: parts.includes("shift") };
}

function comboTaken(combo) {
  const want = `${combo.key.toUpperCase()}:${combo.ctrl}:${combo.alt}:${combo.shift}`;
  try {
    return (keybindingStore()?.keybindings || [])
      .some((one) => one?.combo?.serialize?.() === want);
  } catch {
    return false;
  }
}

function makeProgramCommands() {
  if (programCommands || !programRows.length || typeof app.registerExtension !== "function") return;
  programCommands = true;
  const rows = programRows.filter((row) => row.program.surfaces?.start
    || row.program.surfaces?.desktop);
  const keybindings = [];
  for (const row of rows) {
    const combo = keyCombo(row.program.keys);
    if (combo && !comboTaken(combo)) {
      keybindings.push({ commandId: `${PROGRAM_COMMAND}${row.key}`, combo });
    }
  }
  try {
    app.registerExtension({
      name: "openmanager.programs",
      commands: rows.map((row) => ({
        id: `${PROGRAM_COMMAND}${row.key}`,
        label: `Open Manager: open ${row.label}`,
        icon: "pi pi-window-maximize",
        function: () => runProgramById(row.key),
      })),
      keybindings,
    });
  } catch {
  }
}

function programKeysText(id) {
  try {
    const combo = keybindingStore()?.getKeybindingByCommandId?.(`${PROGRAM_COMMAND}${id}`)?.combo;
    if (!combo?.key) return "";
    const key = combo.key.length === 1 ? combo.key.toUpperCase() : combo.key;
    return [combo.ctrl && "Ctrl", combo.alt && "Alt", combo.shift && "Shift", key]
      .filter(Boolean).join("+");
  } catch {
    return "";
  }
}

let scopeAnswer = null;

function scopesStyles() {
  if (scopeAnswer !== null) return scopeAnswer;
  scopeAnswer = false;
  try {
    const probe = el("style");
    probe.textContent =
      "@scope (.om-scope-probe) { .om-scope-target { color: rgb(1, 2, 3); } }";
    document.head.appendChild(probe);
    const outer = el("div", "om-scope-probe");
    outer.style.cssText = "position: fixed; left: -9999px; top: -9999px;";
    const inner = el("span", "om-scope-target");
    outer.appendChild(inner);
    document.body.appendChild(outer);
    scopeAnswer = getComputedStyle(inner).color === "rgb(1, 2, 3)";
    probe.remove();
    outer.remove();
  } catch {
    scopeAnswer = false;
  }
  return scopeAnswer;
}

function programScope(id) {
  return `om-scope-${id}`;
}

function programStyle(id, css) {
  const mark = `om-prog-${id}`;
  let sheet = document.getElementById(mark);
  if (!sheet) {
    sheet = el("style");
    sheet.id = mark;
    document.head.appendChild(sheet);
  }
  const text = String(css || "");
  sheet.textContent = scopesStyles()
    ? `@scope (.${programScope(id)}) {\n${text}\n}`
    : text;
}

function programStore(id) {
  return {
    get: async (name, fallback = null) => {
      try {
        const answer = await (await api.fetchApi(
          `${API}/programs/store?id=${encodeURIComponent(id)}`)).json();
        const held = answer?.ok ? (answer.data || {}) : {};
        return Object.hasOwn(held, name) ? held[name] : fallback;
      } catch {
        return fallback;
      }
    },
    set: (name, value) => {
      const run = (storeWrites.get(id) || Promise.resolve()).then(async () => {
        try {
          const answer = await (await api.fetchApi(
            `${API}/programs/store?id=${encodeURIComponent(id)}`)).json();
          const held = answer?.ok ? (answer.data || {}) : {};
          held[name] = value;
          const kept = await dlPost("/programs/store", { id, data: held });
          return kept?.ok === true;
        } catch {
          return false;
        }
      });
      storeWrites.set(id, run);
      return run;
    },
  };
}

const storeWrites = new Map();

function programWindow(entry, options = {}) {
  const view = String(options.view || "main").replace(/[^a-z0-9-]/gi, "").slice(0, 24) || "main";
  const panel = createFloatingPanel({
    key: `${entry.id}:${view}`,
    title: String(options.title || entry.name).slice(0, 80),
    ...windowSize(Object.hasOwn(WINDOW_SIZES, options.size) ? options.size : "note"),
    modal: false,
  });
  panel.el.classList.add(programScope(entry.id));
  const art = programIconArt(entry);
  if (art.kind === "mask") panel.setMaskIcon(art.url);
  else panel.setIcon(art.url);
  return {
    body: panel.body,
    tools: panel.tools,
    setTitle: (text) => panel.setTitle(String(text || "").slice(0, 80)),
    setBadge: (text) => panel.setBadge(String(text || "").slice(0, 24)),
    present: () => panel.present(),
    minimise: () => (taskbarOn() ? panel.minimise() : panel.fold()),
    close: () => panel.destroy(),
    isOpen: () => panel.el.isConnected,
    onClose: (fn) => { panel.el.addEventListener("om-prog-close", fn, { once: true }); },
    onCarry: (fn) => { panel._omCarry = fn; },
    autofocus: (node) => {
      panel._omFocus = node;
      requestAnimationFrame(() => focusShown(panel));
    },
    onKey: (fn) => {
      panel.el.addEventListener("keydown", (event) => {
        const on = event.target;
        if (on instanceof Element
            && on.closest("input, textarea, select, [contenteditable='true']")) return;
        fn(event);
      });
    },
  };
}

function assetPath(item) {
  return item?.sub ? `${item.sub}/${item.name}` : String(item?.name || "");
}

const HOST_ROOTS = ["output", "input", "temp"];

const SHOWN_KINDS = { image: "still", still: "still", video: "video", audio: "audio" };

const EDITS_HERE = new Set([".md", ".txt", ".json", ".yaml", ".yml", ".csv", ".toml",
                            ".ini", ".cfg", ".conf", ".log", ".env", ".diff", ".patch"]);

function suffixOf(name) {
  const at = String(name || "").lastIndexOf(".");
  return at < 0 ? "" : name.slice(at).toLowerCase();
}

const PLACE_ROOTS = {
  "asset:output": "output", "asset:input": "input", "asset:temp": "temp",
};

function viewRootOf(place) {
  return PLACE_ROOTS[place] || String(place || "");
}

function assetUrl(item, { preview = false, root = "output" } = {}) {
  const where = String(item?.root || root);
  if (!HOST_ROOTS.includes(where)) {
    const ours = new URLSearchParams({
      root: where, path: assetPath(item), v: `${item?.at || 0}-${item?.size || 0}`,
    });
    return `${API}/assets/view?${ours.toString()}`;
  }
  const query = new URLSearchParams({
    filename: String(item?.name || ""),
    subfolder: String(item?.sub || ""),
    type: where,
  });
  if (preview) query.set("preview", "webp;70");
  return `/api/view?${query.toString()}`;
}

function assetThumbUrl(item, { root = "output", edge = 0 } = {}) {
  const query = new URLSearchParams({
    root: String(item?.root || root),
    path: assetPath(item),
    v: `${item?.at || 0}-${item?.size || 0}`,
  });
  if (edge) query.set("edge", String(Math.max(64, Math.min(1024, Math.round(edge)))));
  return `${API}/assets/thumb?${query.toString()}`;
}

async function assetFile(item, root) {
  const answer = await fetch(assetUrl(item, { root }));
  if (!answer.ok) throw new Error(`${item.name} could not be read`);
  const blob = await answer.blob();
  return new File([blob], item.name, { type: blob.type || "application/octet-stream" });
}

async function assetWorkflow(item, root) {
  const readers = window.comfyAPI || {};
  const tail = String(item?.name || "").toLowerCase().split(".").pop();
  const read = {
    png: readers.png?.getFromPngFile,
    webp: readers.webp?.getFromWebpFile,
    mp4: readers.isobmff?.getFromIsobmffFile,
    mov: readers.isobmff?.getFromIsobmffFile,
    m4v: readers.isobmff?.getFromIsobmffFile,
    webm: readers.ebml?.getFromWebmFile,
    flac: readers.flac?.getFromFlacFile,
    avif: readers.avif?.getFromAvifFile,
  }[tail];
  if (typeof read !== "function") return null;
  let held = null;
  try {
    held = await read(await assetFile(item, root));
  } catch {
    return null;
  }
  if (!held) return null;
  const flow = held.workflow || held.Workflow || null;
  const prompt = held.prompt || held.Prompt || null;
  if (!flow && !prompt) return null;
  return { workflow: flow || "", prompt: prompt || "" };
}

async function loadAssetWorkflow(item, root) {
  return openWorkflow(assetFile(item, root), { label: item.name });
}

const ASSET_DRAG_TYPE = "application/x-om-asset";

let assetDropWired = false;

function assetCarried(event) {
  return [...(event.dataTransfer?.types || [])].includes(ASSET_DRAG_TYPE);
}

function tabDropZone(event) {
  const at = event.target instanceof Element ? event.target : null;
  return at?.closest('.workflow-tabs, [data-testid="topbar-workflow-tabs"]') || null;
}

function markTabDrop(zone) {
  for (const old of document.querySelectorAll(".om-tab-drop")) {
    if (old !== zone) old.classList.remove("om-tab-drop");
  }
  zone?.classList.add("om-tab-drop");
}

function mountAssetDrop() {
  if (assetDropWired) return;
  assetDropWired = true;
  document.addEventListener("dragover", (event) => {
    if (!assetCarried(event)) return;
    const zone = tabDropZone(event);
    if (!zone) { markTabDrop(null); return; }
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    markTabDrop(zone);
  }, true);
  document.addEventListener("dragleave", (event) => {
    if (assetCarried(event) && !tabDropZone(event)) markTabDrop(null);
  }, true);
  document.addEventListener("dragend", () => markTabDrop(null), true);
  document.addEventListener("drop", async (event) => {
    if (!assetCarried(event)) return;
    const zone = tabDropZone(event);
    markTabDrop(null);
    if (!zone) return;
    event.preventDefault();
    event.stopPropagation();
    let sent = null;
    try { sent = JSON.parse(event.dataTransfer.getData(ASSET_DRAG_TYPE)); } catch { return; }
    if (!sent?.name) return;
    await loadAssetWorkflow(sent, sent.root || "output");
  }, true);
}

function assetDraggable(node, item, root) {
  if (!(node instanceof Element) || !item?.name) return;
  mountAssetDrop();
  node.dataset.omDrag = "1";
  node.draggable = true;
  node.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData(ASSET_DRAG_TYPE, JSON.stringify({
      name: String(item.name), sub: String(item.sub || ""), root: String(root || "output"),
    }));
    event.dataTransfer.effectAllowed = "copy";
  });
}

function programAssets() {
  return {
    roots: [...HOST_ROOTS],
    list: async (options = {}) => {
      const query = new URLSearchParams({
        root: options.root || "output",
        path: options.path || "",
        page: String(options.page ?? 0),
        size: String(options.size ?? 120),
        sort: options.sort || "new",
        kind: options.kind || "all",
        q: options.find || "",
      });
      try {
        const answer = await (await api.fetchApi(`${API}/assets?${query}`)).json();
        return answer?.ok ? answer : { ok: false, items: [], folders: [], total: 0 };
      } catch {
        return { ok: false, items: [], folders: [], total: 0 };
      }
    },
    search: async (options = {}) => {
      const query = new URLSearchParams({
        root: options.root || "output",
        path: options.path || "",
        q: options.find || "",
        size: String(options.size ?? 120),
      });
      try {
        const answer = await (await api.fetchApi(`${API}/assets/search?${query}`)).json();
        return answer?.ok ? answer : { ok: false, items: [], read: 0, capped: false };
      } catch {
        return { ok: false, items: [], read: 0, capped: false };
      }
    },
    url: (item, root) => assetUrl(item, { root }),
    preview: (item, root, edge) => assetThumbUrl(item, { root, edge }),
    hostPreview: (item, root) => assetUrl(item, { preview: true, root }),
    peek: async (root, path, count = 4) => {
      const query = new URLSearchParams({
        root: root || "output", path: path || "", count: String(count),
      });
      try {
        const answer = await (await api.fetchApi(`${API}/assets/peek?${query}`)).json();
        return answer?.ok ? answer : { ok: false, items: [] };
      } catch {
        return { ok: false, items: [] };
      }
    },
    path: (item) => assetPath(item),
    remove: (root, path) => dlPost("/assets/remove", { root, path }),
    write: (root, path, data, replace = false) =>
      dlPost("/assets/write", { root, path, data, replace: !!replace }),
    workflow: (item, root) => assetWorkflow(item, root),
    carries: async (root, path) => {
      try {
        const query = new URLSearchParams({ root: root || "output", path: path || "" });
        const answer = await (await api.fetchApi(`${API}/assets/workflow?${query}`)).json();
        return answer?.ok ? answer : { ok: false, keys: [], kind: "" };
      } catch {
        return { ok: false, keys: [], kind: "" };
      }
    },
    strip: (root, path) => dlPost("/assets/workflow/remove", { root, path }),
    load: (item, root) => loadAssetWorkflow(item, root),
    drag: (node, item, root) => assetDraggable(node, item, root),
  };
}

function placeNode(type) {
  hideDesk();
  const made = addNodeAt(type, canvasCentre(), { centred: true });
  if (!made) return false;
  const canvas = app.canvas;
  canvas?.deselectAll?.();
  canvas?.selectNode?.(made);
  canvas?.setDirty?.(true, true);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    canvas?.canvas?.focus?.({ preventScroll: true });
  }));
  return true;
}

async function programFocus(id, { path = "", workflow = "" } = {}) {
  const parts = parseNodePath(id);
  if (!parts) return "missing";
  hideDesk();
  const here = path ? activePath() === path : !workflow || activeWorkflowId() === workflow;
  if (!here) {
    const flow = path ? openWorkflowByPath(path) : openWorkflowById(workflow);
    if (!flow) return "closed";
    await loadWorkflow(flow);
    await nextFrame();
  }
  const found = locateNode(parts);
  if (!found) return "missing";
  await revealNode(found);
  return "shown";
}

const TIMER_CHANNEL = "open_manager.timer";

const timingWatchers = new Set();

function tellTiming(detail) {
  for (const fn of [...timingWatchers]) {
    try { fn(detail); } catch {}
  }
}

api.addEventListener(TIMER_CHANNEL, (event) => tellTiming(event.detail));
api.addEventListener("reconnected", () => tellTiming(null));

const LABEL_WAITS = [0, 150, 400, 1000, 2500];

async function labelRun(promptId) {
  if (!promptId) return;
  for (const wait of LABEL_WAITS) {
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    const flow = workflowOfJob(promptId);
    if (!flow) continue;
    const snapshot = await runSnapshot(promptId);
    try {
      await dlPost("/timer/label", { prompt: promptId, path: flow.path, name: flow.name, snapshot });
    } catch {
    }
    return;
  }
}

api.addEventListener("execution_start", (event) => {
  void labelRun(String(event.detail?.prompt_id || ""));
});

function programTiming() {
  return {
    read: async () => {
      try {
        const answer = await (await api.fetchApi(`${API}/timer`)).json();
        if (answer?.ok) return answer;
      } catch {
      }
      return { ok: false, available: false, runs: [] };
    },
    forget: async (run) => {
      try {
        return (await dlPost("/timer/forget", { prompt: String(run || "") }))?.ok === true;
      } catch {
        return false;
      }
    },
    watch: (fn) => {
      const held = (detail) => fn(detail);
      timingWatchers.add(held);
      return () => timingWatchers.delete(held);
    },
  };
}

const CORE_LOGS_TAB = "logs-terminal";

const logWatchers = new Set();

let logHold = null;

function coreLogsShown() {
  try {
    const store = piniaStores()?.get("bottomPanel");
    return !!store?.bottomPanelVisible && store.activeBottomPanelTab?.id === CORE_LOGS_TAB;
  } catch {
    return false;
  }
}

function tellLogs(detail) {
  for (const fn of [...logWatchers]) {
    try { fn(detail); } catch {}
  }
}

function holdLogs() {
  const own = api.subscribeLogs;
  if (typeof own !== "function") return null;
  const subscribe = () => Promise.resolve(own.call(api, true)).catch(() => {});
  const held = {
    own,
    wrapper: (enabled) => (enabled ? own.call(api, true) : Promise.resolve()),
    entries: (event) => tellLogs(Array.isArray(event.detail?.entries) ? event.detail.entries : []),
    back: () => {
      void subscribe();
      tellLogs(null);
    },
  };
  api.subscribeLogs = held.wrapper;
  api.addEventListener("logs", held.entries);
  api.addEventListener("reconnected", held.back);
  void subscribe();
  return held;
}

function releaseLogs(held) {
  api.removeEventListener("logs", held.entries);
  api.removeEventListener("reconnected", held.back);
  if (api.subscribeLogs === held.wrapper) {
    if (Object.getPrototypeOf(api).subscribeLogs === held.own) delete api.subscribeLogs;
    else api.subscribeLogs = held.own;
  }
  if (!coreLogsShown() && api.clientId) {
    void Promise.resolve(held.own.call(api, false)).catch(() => {});
  }
}

function programLogs() {
  return {
    read: async () => {
      try {
        const answer = await api.getRawLogs();
        return { ok: true, entries: Array.isArray(answer?.entries) ? answer.entries : [] };
      } catch {
        return { ok: false, entries: [] };
      }
    },
    watch: (fn) => {
      const held = (detail) => fn(detail);
      logWatchers.add(held);
      if (!logHold) logHold = holdLogs();
      return () => {
        logWatchers.delete(held);
        if (logWatchers.size || !logHold) return;
        releaseLogs(logHold);
        logHold = null;
      };
    },
  };
}

async function packsGet(path) {
  const answer = await api.fetchApi(`${API}${path}`);
  let data = null;
  try {
    data = await answer.json();
  } catch {
    data = null;
  }
  if (!answer.ok || !data) throw new Error(data?.reason || `the server answered ${answer.status}`);
  return data;
}

async function packsPost(path, body) {
  try {
    return (await dlPost(path, body)) || { ok: false, reason: "the server did not answer" };
  } catch (error) {
    return { ok: false, reason: error?.message || "the server did not answer" };
  }
}

function programPacks() {
  return {
    installed: async () => (await packsGet("/installed")).packs || [],
    audit: () => packsPost("/node-audit", { open: openWorkflowDocuments() }),
    startup: () => packsGet("/startup").catch(() => ({ ok: false, packs: [], failed: [] })),
    types: () => Object.keys(window.LiteGraph?.registered_node_types || {}),
    owner: (type) => typeOwner(String(type || "")),
    resolve: (classes, hints = {}) => packsPost("/resolve-nodes", {
      classes: [...(classes || [])].map(String).slice(0, 4000),
      hints: hints && typeof hints === "object" ? hints : {},
    }),
    gates: async () => ({ ...(await loadGates()) }),
    uninstall: (dir) => packsPost("/uninstall", { id: String(dir || "") }),
    switchOff: (dir) => packsPost("/pack/toggle", { name: String(dir || ""), off: true }),
    restart: () => remindRestart(),
    refresh: async () => {
      await loadInstalledIndex();
      refreshInstalledIfActive();
    },
    open: (packId) => (packId ? openPack(String(packId)) : null),
  };
}

async function runProgramById(id, carried) {
  const row = programRows.find((one) => one.key === id);
  if (!row) {
    notify("Not here", `No program called ${id} is loaded.`);
    return null;
  }
  return runProgram(row.program, carried);
}

function programApi(entry, view = "main", dock = null) {
  return {
    id: entry.id,
    name: entry.name,
    view,
    t: (text, params) => t(String(text ?? ""), params),
    tn: (count, one, other, params) => tn(Number(count) || 0, String(one ?? ""), String(other ?? ""), params),
    run: (id, carried) => runProgramById(String(id || ""), carried),
    el: (tag, cls, text) => el(tag, cls, text),
    window: (options = {}) => (dock ? dockedWindow(entry, dock)
      : programWindow(entry, { view, ...options })),
    style: (css) => programStyle(entry.id, css),
    storage: programStore(entry.id),
    assets: programAssets(),
    toast: (text, options) => toast(String(text || "").slice(0, 300), options),
    notify: (title, text) => notify(String(title || entry.name).slice(0, 80),
                                    String(text || "").slice(0, 600)),
    confirm: (title, text, label, danger = false) => confirmAction(String(title || "").slice(0, 80),
                                                                   String(text || "").slice(0, 600),
                                                                   String(label || "Yes").slice(0, 24),
                                                                   danger === true),
    ask: (title, value, label) => askText(String(title || "").slice(0, 80), value, label),
    menu: (anchor, items) => openRowMenu(anchor, { items, align: "left" }),
    tip: (host, say) => liveTip(host, say),
    setting: (name, fallback = null) => (String(name || "").startsWith("openManager.")
      ? panelSetting(String(name), fallback)
      : fallback),
    bytes: (value) => bytesText(value),
    count: (value, noun) => countNote(value, noun),
    when: (date) => whenText(date),
    canWrite: () => deskGates.writes === true,
    graph: {
      nodes: () => graphNodes(),
      drag: (node, entry, options = {}) => nodeDragFrom(node, entry,
        { add: typeof options.add === "function" ? options.add : null }),
      card: (entry) => nodeCard(entry),
      add: (type) => addNodeAt(String(type || ""), canvasCentre()),
      place: (type) => placeNode(String(type || "")),
      show: () => hideDesk(),
      open: (source, title) => loadWorkflow(source, { title: title ? String(title) : null }),
      focus: (id, where = {}) => programFocus(String(id ?? ""), {
        path: String(where?.path || ""), workflow: String(where?.workflow || ""),
      }),
      workflow: () => activeWorkflowPlace(),
      watchWorkflow: (fn) => watchActiveWorkflow((place) => fn(place)),
    },
    timing: programTiming(),
    logs: programLogs(),
    nodeMarks: programNodeMarks(),
    packs: programPacks(),
    workflows: programWorkflows(),
  };
}

export { deskGates, loadGates, filesOn, filesWritable, programRows, programOff, programIconArt, runProgram, loadPrograms, SHOWN_KINDS, EDITS_HERE, suffixOf, viewRootOf, assetThumbUrl, runProgramById, programKeysText, programHooks, programHere, mountProgram };
