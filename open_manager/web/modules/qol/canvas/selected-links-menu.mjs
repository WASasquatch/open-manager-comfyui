import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";
import { hostText } from "../interface/context-menus/sources.mjs";

const HIDE = "Comfy.Canvas.HideSelectedLinks";
const DELETE = "Comfy.Canvas.DeleteSelectedLinks";

const MENU_OPTIONS = "getCanvasMenuOptions";

let live = false;
let fault = null;

function canvasProto() {
  return window.LGraphCanvas?.prototype || null;
}

function commandStore() {
  const store = piniaStores()?.get("command");
  return typeof store?.execute === "function" && typeof store?.isRegistered === "function" ? store : null;
}

function selectionStore() {
  const store = piniaStores()?.get("linkSelection");
  return store && "selection" in store ? store : null;
}

function hasSelectedLinks(canvas) {
  const graph = canvas.graph;
  const links = selectionStore()?.selection?.links;
  if (!graph || !Array.isArray(links)) return false;
  return links.some((link) => graph.getLink?.(link?.id) === link);
}

function label(id, fallback) {
  return hostText(`commands.${id.replaceAll(".", "_")}.label`, fallback);
}

function entries() {
  const run = (id) => () => {
    commandStore()?.execute(id);
  };
  return [
    { content: label(HIDE, "Hide Selected Links"), callback: run(HIDE) },
    { content: label(DELETE, "Delete Selected Links"), callback: run(DELETE) },
    null,
  ];
}

function offersAlready(values, ours) {
  const names = new Set(ours.filter(Boolean).map((item) => item.content));
  return values.some((item) => names.has(typeof item === "string" ? item : item?.content));
}

function install() {
  const proto = canvasProto();
  const inner = proto.processContextMenu;
  function withSelectedLinks(node, event) {
    const lib = window.LiteGraph;
    if (!live || node || this !== app.canvas || !lib?.ContextMenu || !hasSelectedLinks(this)) {
      return inner.call(this, node, event);
    }
    const Menu = lib.ContextMenu;
    const vue = lib.vueNodesMode;
    let first = true;
    const withEntries = (values) => {
      if (!first || !Array.isArray(values)) return values;
      first = false;
      const ours = entries();
      if (!offersAlready(values, ours)) return [...ours, ...values];
      fault?.("ComfyUI's menu now offers the selected links");
      return values;
    };
    function WithLinks(values, options) {
      return new Menu(withEntries(values), options);
    }
    WithLinks.prototype = Menu.prototype;
    const own = Object.getOwnPropertyDescriptor(this, MENU_OPTIONS);
    const options = this[MENU_OPTIONS];
    if (typeof options === "function") {
      Object.defineProperty(this, MENU_OPTIONS, {
        configurable: true,
        writable: true,
        value(...args) {
          return withEntries(options.apply(this, args));
        },
      });
    }
    lib.ContextMenu = WithLinks;
    lib.vueNodesMode = false;
    try {
      return inner.call(this, node, event);
    } finally {
      lib.vueNodesMode = vue;
      if (lib.ContextMenu === WithLinks) lib.ContextMenu = Menu;
      if (own) Object.defineProperty(this, MENU_OPTIONS, own);
      else delete this[MENU_OPTIONS];
    }
  }
  proto.processContextMenu = withSelectedLinks;
  return () => {
    if (proto.processContextMenu === withSelectedLinks) proto.processContextMenu = inner;
  };
}

export default {
  key: "qolSelectedLinksMenu",
  name: "Right-click menu for selected links",
  tooltip: "With links selected, right-clicking the canvas, a group or a link keeps them selected, "
    + "and the menu offers Hide Selected Links and Delete Selected Links.",
  issues: [],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    const proto = canvasProto();
    if (typeof proto?.processContextMenu !== "function" || typeof window.LiteGraph?.ContextMenu !== "function") {
      return "LiteGraph's context menu changed";
    }
    if (!selectionStore()) return "ComfyUI has no link selection";
    const store = commandStore();
    if (!store) return "ComfyUI's command store changed";
    if (!store.isRegistered(HIDE) || !store.isRegistered(DELETE)) return "ComfyUI has no selected link commands";
    return "";
  },
  on(track, standDown) {
    const undo = install();
    live = true;
    fault = (reason) => {
      if (!live) return;
      live = false;
      standDown(reason);
    };
    track(() => {
      live = false;
      fault = null;
      undo();
    });
  },
};
