import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";

const SLOTS = "NodeSlots";

const GRID = "WidgetGrid";

const NODE = "LGraphNode";

const TICK = "__omAutogrowInputs";

const FIRST = [1, 61, 4];

const FIXED = [1, 61, 17];

const LISTED = Object.freeze({});

const WALK_CAP = 200000;

function vueApp() {
  return document.querySelector("#vue-app")?.__vue_app__ || null;
}

function canMix() {
  const vue = vueApp();
  return typeof vue?.mixin === "function" && Array.isArray(vue._context?.mixins);
}

function addMixin(mixin) {
  const vue = vueApp();
  vue.mixin(mixin);
  vue._context.optionsCache = new WeakMap();
  return () => {
    const mixins = vue._context?.mixins;
    const at = Array.isArray(mixins) ? mixins.indexOf(mixin) : -1;
    if (at >= 0) mixins.splice(at, 1);
    vue._context.optionsCache = new WeakMap();
  };
}

function tickStore() {
  return piniaStores()?.get("setting") || null;
}

function tick() {
  const store = tickStore();
  return store ? store[TICK] : 0;
}

function bump() {
  const store = tickStore();
  if (store) store[TICK] = (store[TICK] || 0) + 1;
}

function readyTick() {
  const store = tickStore();
  if (!store) return false;
  if (!(TICK in store)) store[TICK] = 0;
  return true;
}

function version() {
  const parts = String(window.__COMFYUI_FRONTEND_VERSION__ || "").split(".").slice(0, 3)
    .map((part) => parseInt(part, 10));
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : null;
}

function below(parts, mark) {
  for (let at = 0; at < mark.length; at += 1) {
    if (parts[at] !== mark[at]) return parts[at] < mark[at];
  }
  return false;
}

function placesBelowWidgets(parts) {
  return !below(parts, FIRST) && below(parts, FIXED);
}

function nameOf(instance) {
  return instance?.type?.__name || instance?.type?.name || "";
}

function rawProps(instance) {
  const raw = instance?.props?.__v_raw;
  return raw && typeof raw === "object" ? raw : null;
}

function override(instance, key, view) {
  const raw = rawProps(instance);
  if (!raw || !Object.hasOwn(raw, key)) return null;
  const was = Object.getOwnPropertyDescriptor(raw, key);
  if (!was || was.get || was.set || !was.configurable) return null;
  let given = raw[key];
  Object.defineProperty(raw, key, {
    configurable: true,
    enumerable: was.enumerable,
    get() {
      return view(given);
    },
    set(value) {
      given = value;
    },
  });
  return {
    given: () => given,
    undo() {
      const now = Object.getOwnPropertyDescriptor(raw, key);
      if (!now?.get) return;
      Object.defineProperty(raw, key, {
        configurable: true, enumerable: was.enumerable, writable: true, value: given,
      });
    },
  };
}

function insideNode(instance) {
  let at = instance?.parent;
  for (let step = 0; at && step < 40; step += 1) {
    if (nameOf(at) === NODE) return true;
    at = at.parent;
  }
  return false;
}

function instancesNamed(names) {
  const root = document.querySelector("#vue-app")?._vnode;
  const found = [];
  const stack = root ? [root] : [];
  let steps = 0;
  while (stack.length && steps < WALK_CAP) {
    steps += 1;
    const vnode = stack.pop();
    if (!vnode || typeof vnode !== "object") continue;
    const instance = vnode.component;
    if (instance) {
      if (names.has(nameOf(instance))) found.push(instance);
      if (instance.subTree) stack.push(instance.subTree);
      continue;
    }
    if (vnode.suspense?.activeBranch) stack.push(vnode.suspense.activeBranch);
    const kids = vnode.children;
    if (!Array.isArray(kids)) continue;
    for (const kid of kids) if (kid && typeof kid === "object") stack.push(kid);
  }
  return found;
}

function graphOf(id) {
  const root = app.rootGraph || app.graph;
  if (!root) return null;
  if (id === undefined || root.id === id) return root;
  const shown = app.canvas?.graph;
  if (shown?.id === id) return shown;
  return root.subgraphs?.get?.(id) || null;
}

function startsWithin(name, group) {
  return typeof name === "string" && name.startsWith(`${group}.`);
}

function tiedToWidget(node, group) {
  const widgets = Array.isArray(node.widgets) ? node.widgets : [];
  if (widgets.some((widget) => typeof widget?.name === "string" && group.startsWith(`${widget.name}.`))) {
    return true;
  }
  const inputs = Array.isArray(node.inputs) ? node.inputs : [];
  return inputs.some((input) => input?.widget && startsWithin(input.name, group));
}

function freeGroups(node) {
  const groups = node?.comfyDynamic?.autogrow;
  if (!groups || typeof groups !== "object") return [];
  return Object.keys(groups).filter((group) => !tiedToWidget(node, group));
}

function startPlacing(quit) {
  const held = new Map();
  const views = new WeakMap();
  const wrapped = new WeakMap();
  let live = true;

  function listed(input) {
    let wrapper = wrapped.get(input);
    if (!wrapper) {
      wrapper = new Proxy(input, {
        get(target, key) {
          return key === "widget" ? LISTED : target[key];
        },
        has(target, key) {
          return key === "widget" ? false : key in target;
        },
      });
      wrapped.set(input, wrapper);
    }
    return wrapper;
  }

  function slotInputs(nodeData, inputs) {
    const node = graphOf(nodeData.graphId)?.getNodeById?.(nodeData.id);
    if (!node?.comfyDynamic?.autogrow) return inputs;
    const groups = freeGroups(node);
    if (!groups.length) return inputs;
    return inputs.map((input, index) => {
      if (!input || typeof input !== "object" || input.widget) return input;
      const name = input.name;
      if (groups.some((group) => startsWithin(name, group))) return listed(input);
      if (groups.includes(name) && node.isInputConnected?.(index)) return listed(input);
      return input;
    });
  }

  function slotsView(given) {
    if (!given || typeof given !== "object") return given;
    let view = views.get(given);
    if (!view) {
      view = new Proxy(given, {
        get(target, key) {
          const value = target[key];
          return key === "inputs" && live && Array.isArray(value) ? slotInputs(target, value) : value;
        },
      });
      views.set(given, view);
    }
    return view;
  }

  function gridRows(instance, rows) {
    if (!Array.isArray(rows) || !rows.some((row) => row?.inputRole)) return rows;
    const nodeId = rawProps(instance)?.nodeId;
    const node = nodeId === undefined ? null : app.canvas?.graph?.getNodeById?.(nodeId);
    const groups = freeGroups(node);
    if (!groups.length) return rows;
    return rows.filter((row) => {
      if (row?.inputRole === "socket") return !groups.some((group) => startsWithin(row.name, group));
      if (row?.inputRole === "autogrowGroup") return !(row.slotMetadata?.linked && groups.includes(row.name));
      return true;
    });
  }

  function adopt(instance) {
    if (held.has(instance)) return true;
    const kind = nameOf(instance);
    const raw = rawProps(instance);
    if (!raw) return false;
    if (kind === SLOTS && raw.unified) return true;
    if (!insideNode(instance)) return true;
    const key = kind === SLOTS ? "nodeData" : "processedWidgets";
    const hook = override(instance, key, (given) => {
      tick();
      if (!live) return given;
      return kind === SLOTS ? slotsView(given) : gridRows(instance, given);
    });
    if (!hook) return false;
    held.set(instance, { hook, key });
    instance.props[key] = hook.given();
    return true;
  }

  function prune() {
    for (const instance of held.keys()) if (instance.isUnmounted) held.delete(instance);
  }

  const unmix = addMixin({
    created() {
      if (!live) return;
      const kind = nameOf(this.$);
      if (kind !== SLOTS && kind !== GRID) return;
      prune();
      if (!adopt(this.$)) quit(`ComfyUI's ${kind} changed`);
    },
  });

  for (const instance of instancesNamed(new Set([SLOTS, GRID]))) {
    if (instance.isUnmounted) continue;
    if (!adopt(instance)) {
      quit(`ComfyUI's ${nameOf(instance)} changed`);
      break;
    }
  }
  bump();

  return () => {
    live = false;
    unmix();
    for (const { hook } of held.values()) hook.undo();
    held.clear();
    bump();
  };
}

export default {
  key: "qolAutogrowInputsOnTop",
  name: "Autogrow inputs sit with the other inputs",
  tooltip: "On Nodes 2.0, inputs that add another as you connect them sit below the node's "
    + "widgets. On, they sit with its other inputs. Ones that belong to a widget stay under it.",
  issues: [],
  defaultValue: true,
  verified: "1.61.18",
  check() {
    if (!canMix()) return "ComfyUI's Vue app changed";
    if (!readyTick()) return "ComfyUI's settings store is not reachable";
    if (!version()) return "ComfyUI's frontend version is not readable";
    return "";
  },
  on(track, standDown) {
    if (!placesBelowWidgets(version())) {
      standDown("ComfyUI keeps autogrow inputs with the other inputs itself");
      return;
    }
    track(startPlacing(standDown));
  },
};
