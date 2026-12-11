import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";

const LEGACY_DEFAULT = 24;

const MIN = 6;

const MAX = 240;

const PROBE = 37;

let base = 20;

function graphLib() {
  return window.LiteGraph || null;
}

function groupClass() {
  return graphLib()?.LGraphGroup || null;
}

function sizeOf(group) {
  const size = Number(group?.font_size);
  return Number.isFinite(size) && size >= MIN && size <= MAX && size !== base ? size : 0;
}

function probeCtx() {
  const seen = [];
  const noop = () => {};
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      return noop;
    },
    set(target, key, value) {
      target[key] = value;
      if (key === "font") seen.push(String(value));
      return true;
    },
  });
  return { ctx, seen };
}

function nativeKeepsSize(Group) {
  try {
    const group = new Group("probe");
    group.font_size = PROBE;
    if (!("font_size" in (group.serialize() || {}))) return false;
    const { ctx, seen } = probeCtx();
    group.draw({ editor_alpha: 1 }, ctx);
    return seen.some((font) => font.startsWith(`${PROBE}px`));
  } catch {
    return false;
  }
}

function start(standDown) {
  const LiteGraph = graphLib();
  const Group = groupClass();
  const proto = Group.prototype;
  if (nativeKeepsSize(Group)) {
    standDown("ComfyUI keeps each group's font size itself");
    return () => {};
  }
  base = LiteGraph.GROUP_TEXT_SIZE;
  const { draw, serialize, configure } = proto;
  const heightWas = Object.getOwnPropertyDescriptor(proto, "titleHeight");

  function titleHeight() {
    const size = sizeOf(this);
    const stock = heightWas.get.call(this);
    return size ? Math.max(stock, Math.round(size * 1.4)) : stock;
  }

  function drawSized(canvas, ctx) {
    const size = sizeOf(this);
    const textWas = LiteGraph.GROUP_TEXT_SIZE;
    const titleWas = LiteGraph.NODE_TITLE_HEIGHT;
    const title = size ? this.titleHeight : titleWas;
    LiteGraph.GROUP_TEXT_SIZE = size || base;
    LiteGraph.NODE_TITLE_HEIGHT = title;
    try {
      return draw.call(this, canvas, ctx);
    } finally {
      LiteGraph.GROUP_TEXT_SIZE = textWas;
      LiteGraph.NODE_TITLE_HEIGHT = titleWas;
    }
  }

  function serializeSized(...args) {
    const out = serialize.apply(this, args);
    const size = sizeOf(this);
    if (size && out && typeof out === "object") out.font_size = size;
    return out;
  }

  function configureSized(data, ...rest) {
    const result = configure.call(this, data, ...rest);
    const size = Number(data?.font_size);
    this.font_size = Number.isFinite(size) && size !== LEGACY_DEFAULT ? size : base;
    return result;
  }

  Object.defineProperty(proto, "titleHeight", { ...heightWas, get: titleHeight });
  proto.draw = drawSized;
  proto.serialize = serializeSized;
  proto.configure = configureSized;

  let editorTimer = 0;
  const editor = piniaStores()?.get("titleEditor");
  const unsubscribe = editor?.$subscribe?.(() => {
    const size = sizeOf(editor.titleEditorTarget);
    if (!size || !(editor.titleEditorTarget instanceof Group)) return;
    LiteGraph.GROUP_TEXT_SIZE = size;
    clearTimeout(editorTimer);
    editorTimer = setTimeout(() => {
      if (LiteGraph.GROUP_TEXT_SIZE === size) LiteGraph.GROUP_TEXT_SIZE = base;
    }, 0);
  }, { flush: "sync" });

  app.canvas?.setDirty?.(true, true);

  return () => {
    unsubscribe?.();
    clearTimeout(editorTimer);
    LiteGraph.GROUP_TEXT_SIZE = base;
    if (proto.draw === drawSized) proto.draw = draw;
    if (proto.serialize === serializeSized) proto.serialize = serialize;
    if (proto.configure === configureSized) proto.configure = configure;
    if (Object.getOwnPropertyDescriptor(proto, "titleHeight")?.get === titleHeight) {
      Object.defineProperty(proto, "titleHeight", heightWas);
    }
    app.canvas?.setDirty?.(true, true);
  };
}

export default {
  key: "qolGroupFontSize",
  name: "Groups keep their font size",
  tooltip: "Font size in a group's menu sets that group's title size, the workflow saves it, and "
    + "the title bar grows to fit. Sizes saved in older workflows come back.",
  issues: [],
  defaultValue: true,
  verified: "1.61.18",
  check() {
    const Group = groupClass();
    if (!Group) return "LiteGraph's group class is not reachable";
    const proto = Group.prototype;
    if (typeof proto.draw !== "function" || typeof proto.serialize !== "function"
      || typeof proto.configure !== "function") return "ComfyUI's group class changed";
    if (typeof Object.getOwnPropertyDescriptor(proto, "titleHeight")?.get !== "function") {
      return "ComfyUI's group title bar changed";
    }
    if (typeof graphLib().GROUP_TEXT_SIZE !== "number") return "ComfyUI's group text size moved";
    return "";
  },
  on(track, standDown) {
    track(start(standDown));
  },
};
