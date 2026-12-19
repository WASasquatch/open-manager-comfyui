const HOST = "NodeContextMenu";

const MENUS = new Set(["ContextMenu", "Menu"]);

const KEYS = ["model", "items"];

const WALK_CAP = 200000;

function vueApp() {
  return document.querySelector("#vue-app")?.__vue_app__ || null;
}

function nameOf(instance) {
  return instance?.type?.__name || instance?.type?.name || "";
}

function hosted(instance, host = HOST) {
  return MENUS.has(nameOf(instance)) && nameOf(instance.parent) === host;
}

function menusNow(host = HOST) {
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
      if (hosted(instance, host)) found.push(instance);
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

function overrideItems(instance, view) {
  const raw = instance?.props?.__v_raw;
  if (!raw || typeof raw !== "object") return null;
  const key = KEYS.find((one) => Object.hasOwn(raw, one));
  if (!key) return null;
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
  return () => {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.get) return;
    Object.defineProperty(raw, key, {
      configurable: true, enumerable: was.enumerable, writable: true, value: given,
    });
  };
}

function canHook() {
  const vue = vueApp();
  return typeof vue?.mixin === "function" && Array.isArray(vue._context?.mixins);
}

function hookHostedMenu(host, view) {
  const undos = new Map();
  const attach = (instance) => {
    if (undos.has(instance)) return;
    const undo = overrideItems(instance, view);
    if (undo) undos.set(instance, undo);
  };
  for (const instance of menusNow(host)) attach(instance);
  const vue = vueApp();
  const mixin = {
    created() {
      if (hosted(this.$, host)) attach(this.$);
    },
    unmounted() {
      undos.delete(this.$);
    },
  };
  vue.mixin(mixin);
  vue._context.optionsCache = new WeakMap();
  const stop = () => {
    const mixins = vue._context?.mixins;
    const at = Array.isArray(mixins) ? mixins.indexOf(mixin) : -1;
    if (at >= 0) mixins.splice(at, 1);
    vue._context.optionsCache = new WeakMap();
    for (const undo of undos.values()) undo();
    undos.clear();
  };
  stop.close = () => {
    for (const instance of undos.keys()) {
      try {
        instance.vnode?.props?.["onUpdate:open"]?.(false);
      } catch {
      }
    }
  };
  return stop;
}

function hookNodeMenu(view) {
  return hookHostedMenu(HOST, view);
}

export { canHook, hookNodeMenu, hookHostedMenu };
