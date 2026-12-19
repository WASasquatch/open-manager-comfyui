import { app } from "../../../../../../scripts/app.js";
import { piniaStores } from "../../shared.mjs";
import { i18nGlobal } from "../../../command-labels.mjs";

const CORE_EXTENSION = /^Comfy\./;

const CORE_LABELS = [
  "Add Node", "Add Group", "Paste", "Convert to Subgraph", "Align", "Arrange",
  "Add Group For Selected Nodes", "Add Selected Nodes To Group", "Fit Group To Nodes",
  "Select Nodes", "Set Group Nodes to Always", "Set Group Nodes to Never", "Bypass Group Nodes",
  "Edit Group", "Delete Reroute", "Node Templates", "Save Selected as Template", "Manage",
  "Properties", "Properties Panel", "Title", "Mode", "Resize", "Collapse", "Expand",
  "Show Advanced", "Hide Advanced", "Pin", "Unpin", "Colors", "Shapes", "Clone",
  "Align Selected To", "Distribute Nodes", "Remove", "Open Image", "Copy Image", "Save Image",
  "Paste Image", "Bypass", "Remove Bypass", "Copy (Clipspace)", "Paste (Clipspace)",
  "Edit Subgraph Widgets", "Unpack Subgraph", "Open in MaskEditor | Image Canvas",
  "Open in Mask Editor", "Inputs", "Outputs", "Convert to Group Node",
];

const WIDGET_KEYS = ["contextMenu.RenameWidget", "contextMenu.FavoriteWidget",
  "contextMenu.UnfavoriteWidget"];

const CAPTURE_DEPTH = 4;

const owners = new WeakMap();

const coreItems = new WeakSet();

let labelCache = null;

function graphLib() {
  return window.LiteGraph || null;
}

function canvasClass() {
  return graphLib()?.LGraphCanvas || (app.canvas ? app.canvas.constructor : null);
}

function hostText(key, fallback) {
  const i18n = i18nGlobal();
  try {
    return i18n?.te?.(key) ? String(i18n.t(key)) : fallback;
  } catch {
    return fallback;
  }
}

let parser = null;

function plain(content) {
  const text = String(content ?? "");
  if (!/[<&]/.test(text)) return text.trim();
  parser ??= new DOMParser();
  return (parser.parseFromString(text, "text/html").body.textContent || "")
    .replace(/ /g, " ").trim();
}

function coreLabels() {
  const i18n = i18nGlobal();
  const locale = String(i18n?.locale?.value ?? i18n?.locale ?? "");
  if (labelCache?.locale === locale) return labelCache;
  const labels = new Set(CORE_LABELS);
  for (const label of CORE_LABELS) labels.add(hostText(`contextMenu.${label}`, label));
  const prefixes = WIDGET_KEYS.map((key) => hostText(key, "")).filter(Boolean)
    .map((text) => `${text}:`);
  const Canvas = canvasClass();
  const statics = new Set();
  for (const name of Canvas ? Object.getOwnPropertyNames(Canvas) : []) {
    try {
      if (typeof Canvas[name] === "function") statics.add(Canvas[name]);
    } catch {}
  }
  labelCache = { locale, labels, prefixes, statics };
  return labelCache;
}

function ownerOf(item) {
  return item && typeof item === "object" ? owners.get(item) || null : null;
}

function markCore(items) {
  for (const item of items || []) if (item && typeof item === "object") coreItems.add(item);
}

function isCustom(item) {
  if (!item || typeof item !== "object") return false;
  if (coreItems.has(item)) return false;
  const owner = owners.get(item);
  if (owner) return !owner.core;
  const label = plain(item.content);
  if (!label) return false;
  const known = coreLabels();
  if (known.labels.has(label)) return false;
  if (known.prefixes.some((prefix) => label.startsWith(prefix))) return false;
  if (item.callback && known.statics.has(item.callback)) return false;
  return true;
}

function startTagging() {
  const store = piniaStores()?.get("extension");
  if (!store || !Array.isArray(store.enabledExtensions)) return () => {};
  const isCore = (name) => (typeof store.isCoreExtension === "function"
    ? Boolean(store.isCoreExtension(name)) : CORE_EXTENSION.test(name));
  const collect = (method) => function collectTagged(target) {
    const results = [];
    for (const ext of store.enabledExtensions) {
      if (!ext || !(method in ext)) continue;
      try {
        const fn = ext[method];
        if (typeof fn !== "function") continue;
        const got = fn.call(ext, target, app);
        results.push(got);
        if (!Array.isArray(got)) continue;
        const name = String(ext.name || "");
        const core = isCore(name);
        for (const item of got) {
          if (item && typeof item === "object") owners.set(item, { ext: name, core, content: item.content });
        }
      } catch (error) {
        console.error(`Error calling extension '${ext.name}' method '${method}'`, { error },
          { extension: ext }, { args: [target] });
      }
    }
    return results.flat();
  };
  const canvasItems = collect("getCanvasMenuItems");
  const nodeItems = collect("getNodeMenuItems");
  app.collectCanvasMenuItems = canvasItems;
  app.collectNodeMenuItems = nodeItems;
  return () => {
    if (Object.hasOwn(app, "collectCanvasMenuItems") && app.collectCanvasMenuItems === canvasItems) {
      delete app.collectCanvasMenuItems;
    }
    if (Object.hasOwn(app, "collectNodeMenuItems") && app.collectNodeMenuItems === nodeItems) {
      delete app.collectNodeMenuItems;
    }
  };
}

function trimSeparators(list) {
  const out = [];
  for (const item of list) {
    if (item === null && (out.length === 0 || out[out.length - 1] === null)) continue;
    out.push(item);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

function section(values, heading) {
  if (!Array.isArray(values)) return values;
  const core = [];
  const custom = [];
  for (const value of values) (isCustom(value) ? custom : core).push(value);
  if (!custom.length) return values;
  const kept = trimSeparators(core);
  const block = [null, { content: heading, disabled: true, className: "om-menu-heading" }, ...custom];
  const remove = canvasClass()?.onMenuNodeRemove;
  const at = kept.findIndex((item) => item && typeof item === "object" && remove
    && item.callback === remove);
  if (at < 0) return [...kept, ...block];
  const cut = at > 0 && kept[at - 1] === null ? at - 1 : at;
  return [...kept.slice(0, cut), ...block, null, ...kept.slice(at)];
}

function reorder(menu, heading) {
  const root = menu?.root;
  if (!root) return;
  const entries = [...root.children].filter((el) => el.classList?.contains("litemenu-entry"));
  const values = entries.map((el) => (el.classList.contains("separator") ? null : el.value));
  const ordered = section(values, heading);
  if (ordered === values) return;
  const options = menu.options || {};
  const byValue = new Map();
  for (const el of entries) if (el.value !== undefined && el.value !== null) byValue.set(el.value, el);
  const spare = entries.filter((el) => el.classList.contains("separator"));
  for (const el of entries) el.remove();
  for (const value of ordered) {
    let el = value === null ? spare.pop() : byValue.get(value);
    if (!el) {
      el = menu.addItem(value === null ? null : plain(value.content), value, options);
    }
    root.append(el);
  }
  const rect = root.getBoundingClientRect();
  const room = window.innerHeight - 10;
  if (rect.bottom > room) root.style.top = `${Math.max(0, room - rect.height)}px`;
}

function capture(item, event, extra) {
  const lib = graphLib();
  const Original = lib.ContextMenu;
  let caught = null;
  const mock = { close() {}, root: document.createElement("div") };
  function Capturing(values, options) {
    if (!caught) caught = { values, options };
    return mock;
  }
  Capturing.prototype = Original.prototype;
  lib.ContextMenu = Capturing;
  try {
    item.callback.call(null, item, { event, extra }, event, mock, extra);
  } catch (error) {
    console.warn("[Open Manager] context menu item", plain(item.content), error);
  } finally {
    lib.ContextMenu = Original;
  }
  return caught;
}

function run(value, options, event, extra) {
  const given = options || { extra };
  try {
    if (typeof given.callback === "function") {
      given.callback.call(null, value, given, event, undefined, given.node);
    }
    if (value && typeof value === "object" && typeof value.callback === "function"
      && !given.ignore_item_callbacks) {
      value.callback.call(null, value, given, event, undefined, given.extra ?? extra);
    }
  } catch (error) {
    console.error("[Open Manager] context menu item", value, error);
  }
}

function toVue(value, event, extra, parent = null, depth = 0) {
  if (value === null || value === undefined) return { separator: true };
  if (typeof value === "string") {
    return { label: plain(value), command: () => run(value, parent, event, extra) };
  }
  if (typeof value !== "object") return null;
  const label = plain(value.content ?? value.title);
  if (!label) return null;
  const disabled = Boolean(value.disabled);
  if ((value.has_submenu || value.submenu) && !disabled && depth < CAPTURE_DEPTH) {
    let kids = value.submenu?.options;
    let kidOptions = value.submenu || null;
    if (!Array.isArray(kids) && typeof value.callback === "function") {
      const caught = capture(value, event, extra);
      kids = caught?.values;
      kidOptions = caught?.options || null;
    }
    if (Array.isArray(kids)) {
      const items = kids.map((kid) => toVue(kid, event, extra, kidOptions, depth + 1))
        .filter(Boolean);
      if (items.length) return { label, items };
    }
  }
  return { label, disabled, command: () => run(value, parent, event, extra) };
}

export {
  plain, hostText, ownerOf, isCustom, markCore, startTagging, reorder, toVue, graphLib, canvasClass,
};
