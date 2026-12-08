import { app } from "../../../../../scripts/app.js";
import { t } from "../../i18n.mjs";
import { piniaStores } from "../shared.mjs";
import { canHook, hookNodeMenu } from "./context-menus/vue.mjs";
import {
  plain, hostText, ownerOf, isCustom, startTagging, reorder, toVue, graphLib, canvasClass,
} from "./context-menus/sources.mjs";

const OM = "OM Nodes";

const CLASSIC = "Classic";

const STYLE_ID = "om-context-menu-heading";

const STYLE = `
.litegraph.litecontextmenu .litemenu-entry.om-menu-heading {
  opacity: 0.6;
  font-size: 0.85em;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: default;
  pointer-events: none;
}
`;

const PREVIEW = 28;

const MODE_LABELS = {
  Always: () => t("Always"),
  "On Event": () => t("On Event"),
  Never: () => t("Never"),
  "On Trigger": () => t("On Trigger"),
};

let lastEvent = null;

function vueMode() {
  return graphLib()?.vueNodesMode === true;
}

function heading() {
  return t("Custom nodes");
}

function classes() {
  const lib = graphLib();
  return { Group: lib?.LGraphGroup, Node: lib?.LGraphNode };
}

function changed() {
  app.canvas?.setDirty?.(true, true);
  try {
    app.canvas?.graph?.change?.();
    piniaStores()?.get("workflow")?.activeWorkflow?.changeTracker?.captureCanvasState?.();
  } catch {}
}

function nodeOf(event) {
  const el = event?.target?.closest?.("[data-node-id]");
  if (!el) return null;
  return app.canvas?.graph?.getNodeById?.(el.getAttribute("data-node-id")) || null;
}

function pointerEvent() {
  if (lastEvent && Number.isFinite(lastEvent.clientX)) return lastEvent;
  const rect = app.canvas?.canvas?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : 0;
  const y = rect ? rect.top + rect.height / 2 : 0;
  return new MouseEvent("contextmenu", { clientX: x, clientY: y });
}

function fontSizeOn() {
  try {
    return app.extensionManager?.setting?.get?.("openManager.qolGroupFontSize") !== false;
  } catch {
    return false;
  }
}

function preview(value) {
  let text;
  try {
    text = typeof value === "object" ? JSON.stringify(value) : String(value);
  } catch {
    text = String(value);
  }
  return text.length > PREVIEW ? `${text.slice(0, PREVIEW - 1)}…` : text;
}

function colourItems(group) {
  const colours = canvasClass()?.node_colors || {};
  const items = [{
    label: hostText("color.noColor", t("No color")),
    command: () => {
      group.color = undefined;
      changed();
    },
  }];
  for (const [name, colour] of Object.entries(colours)) {
    if (!colour?.groupcolor) continue;
    items.push({
      label: hostText(`color.${name}`, name),
      color: colour.groupcolor,
      command: () => {
        group.color = colour.groupcolor;
        changed();
      },
    });
  }
  return items;
}

function canvasExtras(group) {
  const canvas = app.canvas;
  const mouse = canvas?.graph_mouse;
  if (!canvas || typeof canvas.getCanvasMenuOptions !== "function" || !mouse) {
    return { select: null, custom: [] };
  }
  const was = [mouse[0], mouse[1]];
  const [gx, gy] = group.pos;
  const [gw, gh] = group.size;
  const inside = was[0] >= gx && was[0] <= gx + gw && was[1] >= gy && was[1] <= gy + gh;
  if (!inside) {
    mouse[0] = gx + Math.min(10, gw / 2);
    mouse[1] = gy + Math.min(10, gh / 2);
  }
  let options = [];
  try {
    options = canvas.getCanvasMenuOptions() || [];
  } catch (error) {
    console.warn("[Open Manager] canvas menu", error);
  } finally {
    mouse[0] = was[0];
    mouse[1] = was[1];
  }
  const select = options.find((item) => {
    const owner = ownerOf(item);
    return owner?.ext === "Comfy.GroupOptions" && owner.content === "Select Nodes";
  }) || null;
  return { select, custom: options.filter(isCustom) };
}

function groupBlock(group) {
  const event = pointerEvent();
  const Canvas = canvasClass();
  const items = [{
    label: t("Title"),
    icon: "icon-[lucide--square-pen]",
    command: () => {
      const editor = piniaStores()?.get("titleEditor");
      if (editor && "titleEditorTarget" in editor) editor.titleEditorTarget = group;
      else Canvas?.onShowPropertyEditor?.({ property: "title" }, {}, event, undefined, group);
    },
  }];
  if (fontSizeOn() && typeof Canvas?.onShowPropertyEditor === "function") {
    items.push({
      label: t("Font size"),
      icon: "icon-[lucide--text]",
      command: () => Canvas.onShowPropertyEditor({ property: "font_size" }, {}, event, undefined,
        group),
    });
  }
  items.push({
    label: group.pinned ? t("Unpin") : t("Pin"),
    icon: group.pinned ? "icon-[lucide--pin-off]" : "icon-[lucide--pin]",
    command: () => {
      group.pin();
      changed();
    },
  });
  items.push({ label: t("Color"), icon: "icon-[lucide--palette]", items: colourItems(group) });
  const extras = canvasExtras(group);
  if (extras.select) {
    const select = toVue(extras.select, event, undefined);
    if (select) items.push({ ...select, label: t("Select Nodes"), icon: "icon-[lucide--list-checks]" });
  }
  const custom = extras.custom.map((item) => toVue(item, event, undefined)).filter(Boolean);
  return {
    main: [{ label: t("Group"), icon: "icon-[lucide--boxes]", items }],
    last: custom.length ? [{ label: heading(), disabled: true }, ...custom] : [],
  };
}

function nodeBlock(node, selected) {
  const event = pointerEvent();
  const canvas = app.canvas;
  const targets = selected.length > 1 && selected.includes(node) ? selected : [node];
  const modes = graphLib()?.NODE_MODES || [];
  const label = (mode) => (MODE_LABELS[mode] ? MODE_LABELS[mode]() : String(mode));
  const block = [{
    label: t("Mode"),
    icon: "icon-[lucide--settings-2]",
    radioGroup: {
      value: modes[node.mode] ? label(modes[node.mode]) : "",
      options: modes.map((mode, index) => ({
        value: label(mode),
        label: label(mode),
        command: () => {
          for (const one of targets) {
            if (typeof one.changeMode === "function") one.changeMode(index);
            else one.mode = index;
          }
          changed();
        },
      })),
    },
  }];
  if (targets.length > 1) return { main: block, last: [] };
  const keys = Object.keys(node.properties || {});
  if (keys.length && typeof canvas?.showEditPropertyValue === "function") {
    block.push({
      label: t("Properties"),
      icon: "icon-[lucide--sliders-horizontal]",
      items: keys.map((key) => ({
        label: `${key}: ${preview(node.properties[key])}`,
        command: () => canvas.showEditPropertyValue(node, key, { event }),
      })),
    });
  }
  if (typeof canvas?.showShowNodePanel === "function") {
    block.push({
      label: t("Properties Panel"),
      icon: "icon-[lucide--panel-right]",
      command: () => canvas.showShowNodePanel(node),
    });
  }
  return { main: block, last: [] };
}

function lastSeparator(model) {
  const at = model.map((item) => Boolean(item?.separator)).lastIndexOf(true);
  return at >= 0 ? at : model.length;
}

function placeAt(model, at, block) {
  if (!block.length) return model;
  const before = model.slice(0, at);
  const lead = before.length && !before[before.length - 1]?.separator ? [{ separator: true }] : [];
  return [...before, ...lead, ...block, ...model.slice(at)];
}

function insert(model, { main, last }) {
  const withLast = placeAt(model, lastSeparator(model), last);
  const headings = new Set(["Extensions", hostText("contextMenu.Extensions", "Extensions")]);
  const heading = withLast.findIndex((item) => headings.has(item?.label) && !item.command
    && !item.items);
  const at = heading > 0 && withLast[heading - 1]?.separator ? heading - 1 : heading;
  const deletes = new Set(["Delete", hostText("contextMenu.Delete", "Delete")]);
  const doomed = withLast.findIndex((item) => deletes.has(item?.label) && !item.items);
  const removal = doomed > 0 && withLast[doomed - 1]?.separator ? doomed - 1 : doomed;
  const tail = last.length ? withLast.indexOf(last[0]) - 1 : -1;
  const spot = at >= 0 ? at : removal >= 0 ? removal : (tail >= 0 ? tail : lastSeparator(withLast));
  return placeAt(withLast, spot, main);
}

function cleanLabels(model) {
  return model.map((item) => {
    if (!item || typeof item.label !== "string") return item;
    const label = item.label.includes("&") || item.label.includes("<") ? plain(item.label) : item.label;
    const items = Array.isArray(item.items) ? cleanLabels(item.items) : item.items;
    return label === item.label && items === item.items ? item : { ...item, label, items };
  });
}

function augment(given) {
  const model = cleanLabels(given);
  const { Group, Node } = classes();
  const selected = [...(app.canvas?.selectedItems || [])];
  const groups = Group ? selected.filter((item) => item instanceof Group) : [];
  const nodes = Node ? selected.filter((item) => item instanceof Node) : [];
  if (groups.length === 1 && !nodes.length) return insert(model, groupBlock(groups[0]));
  const node = nodeOf(lastEvent) || nodes[0];
  return node ? insert(model, nodeBlock(node, nodes)) : model;
}

function omView() {
  let given = null;
  let shown = null;
  return (model) => {
    if (!Array.isArray(model) || !vueMode()) return model;
    if (model === given) return shown;
    given = model;
    try {
      shown = augment(model);
    } catch (error) {
      console.warn("[Open Manager] context menu", error);
      shown = model;
    }
    return shown;
  };
}

const KEEP_NATIVE = "video, textarea, input, select, [contenteditable=''], [contenteditable='true']";

function remember(event) {
  lastEvent = event;
}

function listen(onMenu) {
  document.addEventListener("pointerdown", remember, true);
  document.addEventListener("contextmenu", onMenu, true);
  return () => {
    document.removeEventListener("pointerdown", remember, true);
    document.removeEventListener("contextmenu", onMenu, true);
    lastEvent = null;
  };
}

function openClassic(node, event) {
  const canvas = app.canvas;
  try {
    canvas.adjustMouseEvent(event);
  } catch {}
  const mouse = canvas.graph_mouse;
  if (mouse && Number.isFinite(event.canvasX) && Number.isFinite(event.canvasY)) {
    mouse[0] = event.canvasX;
    mouse[1] = event.canvasY;
  }
  canvas.processContextMenu(node, event);
}

function classicMenu(event) {
  lastEvent = event;
  if (!vueMode() || !(event.target instanceof Element)) return;
  if (event.target.closest(KEEP_NATIVE)) return;
  const node = nodeOf(event);
  const canvas = app.canvas;
  if (!node || !canvas) return;
  event.preventDefault();
  event.stopPropagation();
  try {
    if (!canvas.selectedItems?.has?.(node)) {
      canvas.deselectAll();
      canvas.select(node);
    }
    openClassic(node, event);
  } catch (error) {
    console.warn("[Open Manager] classic node menu", error);
  }
}

function startClassic() {
  const proto = canvasClass().prototype;
  const inner = proto.processContextMenu;
  function processClassic(node, event) {
    const lib = graphLib();
    if (!lib?.vueNodesMode) return inner.call(this, node, event);
    const Menu = lib.ContextMenu;
    let first = true;
    function Sectioned(values, options) {
      const menu = new Menu(values, options);
      if (first) {
        first = false;
        try {
          reorder(menu, heading());
        } catch (error) {
          console.warn("[Open Manager] context menu", error);
        }
      }
      return menu;
    }
    Sectioned.prototype = Menu.prototype;
    lib.vueNodesMode = false;
    lib.ContextMenu = Sectioned;
    try {
      return inner.call(this, node, event);
    } finally {
      lib.vueNodesMode = true;
      if (lib.ContextMenu === Sectioned) lib.ContextMenu = Menu;
    }
  }
  proto.processContextMenu = processClassic;
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = STYLE;
    document.head.appendChild(style);
  }
  return () => {
    if (proto.processContextMenu === processClassic) proto.processContextMenu = inner;
    style.remove();
  };
}

export default {
  key: "qolContextMenus",
  name: "Context menus on Nodes 2.0",
  tooltip: "ComfyUI keeps its own menus. OM Nodes adds a Group submenu with Title, Font size, "
    + "Pin, Color and Select Nodes, the group's custom node items, and Mode, Properties and "
    + "Properties Panel for nodes. Classic opens LiteGraph's menus for nodes and groups, with "
    + "custom node items under their own heading.",
  issues: [],
  options: ["ComfyUI", "OM Nodes", "Classic"],
  defaultValue: "OM Nodes",
  verified: "1.61.17",
  check() {
    const Canvas = canvasClass();
    if (typeof Canvas?.prototype?.processContextMenu !== "function") {
      return "LiteGraph's context menu changed";
    }
    if (!graphLib()?.ContextMenu) return "LiteGraph's context menu is not reachable";
    if (!canHook()) return "ComfyUI's Vue app changed";
    return "";
  },
  on(track, _standDown, choice) {
    if (choice !== OM && choice !== CLASSIC) return;
    track(startTagging());
    if (choice === CLASSIC) {
      track(startClassic());
      track(listen(classicMenu));
      return;
    }
    track(listen(remember));
    track(hookNodeMenu(omView()));
  },
};
