import { app } from "../../../../../../scripts/app.js";
import { piniaStores } from "../../shared.mjs";
import { tick, bump, nameOf, override, instancesNamed, addMixin } from "./vue.mjs";

const SELECT = "WidgetSelect";

const FLAGS = ["image_upload", "animated_image_upload", "video_upload", "audio_upload"];

const UPLOAD = "upload";

const views = new WeakMap();

const OURS = Symbol("omPlainSpec");

function flagged(spec) {
  return !!spec && typeof spec === "object" && FLAGS.some((flag) => spec[flag]);
}

function mediaSpec(widget) {
  return flagged(widget?.spec);
}

function stripped(spec) {
  const plain = { ...spec };
  for (const flag of FLAGS) delete plain[flag];
  plain[OURS] = true;
  return plain;
}

function plainView(widget) {
  if (!mediaSpec(widget)) return widget;
  let view = views.get(widget);
  if (!view) {
    view = { ...widget, spec: stripped(widget.spec) };
    views.set(widget, view);
  }
  return view;
}

function nodeOf(instance) {
  const el = instance.subTree?.el;
  const host = el?.nodeType === 1 ? el : el?.parentElement;
  const id = host?.closest?.(".lg-node[data-node-id]")?.getAttribute("data-node-id");
  if (id == null) return null;
  const graph = app.canvas?.graph ?? app.graph;
  return graph?.getNodeById?.(id) ?? graph?.getNodeById?.(Number(id)) ?? null;
}

function widgetStore() {
  const store = piniaStores()?.get("widgetValue");
  return typeof store?.getWidgetRenderState === "function"
    && typeof store?.setWidgetRenderFacts === "function" ? store : null;
}

function nameIn(id) {
  const part = /^[^:]+:[^:]+:([^:]+)$/.exec(id)?.[1];
  try {
    return part === undefined ? undefined : decodeURIComponent(part);
  } catch {
    return undefined;
  }
}

function specHolder(store, id, type) {
  let at = id;
  for (let step = 0; step < 8; step += 1) {
    const render = store.getWidgetRenderState(at);
    if (!render) return null;
    if (render.spec) return { id: at, spec: render.spec, own: true };
    const source = render.promotion?.sourceWidgetId;
    if (!source) break;
    at = source;
  }
  if (at !== id) return null;
  const name = nameIn(id);
  const spec = name === undefined ? undefined
    : piniaStores()?.get("nodeDef")?.nodeDefsByName?.[type]?.inputs?.[name];
  return spec ? { id, spec, own: false } : null;
}

function startPlain(quit) {
  const held = new Map();
  const written = new Map();
  const shown = new Set();
  let live = true;

  function adopt(instance) {
    if (held.has(instance)) return true;
    const hook = override(instance, "widget", (given) => {
      tick();
      return live ? plainView(given) : given;
    });
    if (!hook) return false;
    held.set(instance, hook);
    return true;
  }

  function adoptId(instance) {
    const store = widgetStore();
    const id = instance.props?.widgetId;
    if (!store || typeof id !== "string") return false;
    const holder = specHolder(store, id, instance.props?.nodeType);
    if (!holder) return false;
    const mine = written.get(holder.id);
    if (mine && holder.own && holder.spec?.[OURS]) {
      held.set(instance, { media: true });
      return true;
    }
    if (!flagged(holder.spec)) return false;
    const plain = stripped(holder.spec);
    written.set(holder.id, { original: holder.own ? holder.spec : undefined, plain });
    store.setWidgetRenderFacts(holder.id, { spec: plain });
    held.set(instance, { media: true });
    return true;
  }

  function reveal(instance) {
    const hook = held.get(instance);
    if (!hook || !(hook.media || mediaSpec(hook.given?.()))) return;
    const button = nodeOf(instance)?.widgets?.find((one) => one?.type === "button" && one.name === UPLOAD);
    const surfaces = button?.visibility?.surfaces;
    if (!surfaces || surfaces.vueNode !== "never") return;
    surfaces.vueNode = "shown";
    shown.add(surfaces);
  }

  function prune() {
    for (const instance of held.keys()) if (instance.isUnmounted) held.delete(instance);
  }

  function take(instance) {
    if (Object.hasOwn(instance.props || {}, "widget")) {
      if (!mediaSpec(instance.props.widget)) return true;
      return adopt(instance);
    }
    adoptId(instance);
    return true;
  }

  const unmix = addMixin({
    created() {
      if (!live || nameOf(this.$) !== SELECT) return;
      prune();
      if (!take(this.$)) quit("ComfyUI's combo widget changed");
    },
    mounted() {
      if (!live || nameOf(this.$) !== SELECT) return;
      try {
        reveal(this.$);
      } catch (error) {
        quit(error);
      }
    },
  });

  const existing = instancesNamed(new Set([SELECT])).filter((instance) => !instance.isUnmounted);
  for (const instance of existing) {
    if (!take(instance)) {
      quit("ComfyUI's combo widget changed");
      break;
    }
    const hook = held.get(instance);
    if (hook?.given) instance.props.widget = hook.given();
  }
  bump();
  setTimeout(() => {
    if (!live) return;
    for (const instance of existing) {
      if (instance.isMounted && !instance.isUnmounted) reveal(instance);
    }
  }, 0);

  return () => {
    live = false;
    unmix();
    for (const hook of held.values()) hook.undo?.();
    held.clear();
    const store = widgetStore();
    for (const [id, mine] of written) {
      const render = store?.getWidgetRenderState(id);
      if (render?.spec?.[OURS]) store.setWidgetRenderFacts(id, { spec: mine.original });
    }
    written.clear();
    for (const surfaces of shown) if (surfaces.vueNode === "shown") surfaces.vueNode = "never";
    shown.clear();
    bump();
  };
}

export { startPlain };
