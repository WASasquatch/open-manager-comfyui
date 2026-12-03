const SHEET = "classic";
const ATTR = "data-om-native";
const STYLE_ID = "om-nodes-native";
const NODE = `html[${ATTR}] .lg-node`;
const DOWN = '[data-part="widget-stepper"][data-direction="decrement"]';
const UP = '[data-part="widget-stepper"][data-direction="increment"]';
const PICK = '[data-part="widget-select-trigger"]';
const FIELD = '[data-part="widget-field"]';
const NUMBER = '[data-part="widget-number"]';
const ARROW = '[data-part="widget-stepper"]';
const SWITCH = '[data-part="widget-switch"]';
const LOOK = [
  `${NODE} [data-part="node-collapse-chevron"] { display: inline-block; }`,
  `${NODE} [data-part="node-collapse-dot"] { display: none; }`,
  `${NODE} [data-part="node-title"] { color: var(--omn-native-title, #999); }`,
  `${NODE} [data-part="node-body"]:not(:has([data-part="widget-row"])) { padding-bottom: 2px !important; }`,
  `${NODE} [data-part="widget-label"] { color: var(--omn-native-label, #999); }`,
  `${NODE} [data-part="widget-label"][data-leading] { padding-left: 20px; }`,
  `${NODE} :is(${NUMBER}, ${FIELD}) {`,
  "  background-color: var(--omn-native-fill, #222);",
  "  border-color: var(--omn-native-outline, #666);",
  "}",
  `${NODE} [data-part="widget-text-input"] { color: var(--node-widget-value, #ddd); }`,
  `${NODE} ${NUMBER} > [data-testid="value-control"] {`,
  "  order: 1;",
  "  width: 22px;",
  "  height: 14px;",
  "  margin: 0 2px;",
  "  border-radius: 7px;",
  "}",
  `${NODE} ${DOWN} { order: 2; }`,
  `${NODE} ${NUMBER} > ${UP} { order: 3; }`,
  `${NODE} ${NUMBER} [data-part="widget-stepper-icon"] {`,
  "  -webkit-mask-image: var(--svg);",
  "  mask-image: var(--svg);",
  "  rotate: none;",
  "}",
  `${NODE} ${ARROW} { color: var(--omn-native-label, #999); opacity: 0.7; }`,
  `${NODE} ${ARROW}:hover { opacity: 1; }`,
  `${NODE} ${ARROW}:disabled { color: var(--node-widget-disabled, #666); opacity: 1; }`,
  `${NODE} ${FIELD} > ${DOWN} { transform: translateX(-100%); }`,
  `${NODE} ${PICK} ~ ${UP} { transform: translateX(100%); }`,
  `${NODE} ${FIELD} > div:has(${PICK}),`,
  `${NODE} ${FIELD} > div:has(${PICK}) > div { overflow: visible; }`,
  `${NODE} ${SWITCH} { width: 28px; height: 20px; }`,
  `${NODE} ${SWITCH} [data-part="switch-thumb"][data-state="checked"] { translate: 10px; }`,
  `${NODE} ${SWITCH}[data-state="checked"] [data-part="switch-track"] {`,
  "  background-color: var(--om-host-accent, var(--primary, #0b8ce9));",
  "}",
].join("\n");
const OWN = {
  NODE_TITLE_COLOR: "omn-native-title",
  WIDGET_SECONDARY_TEXT_COLOR: "omn-native-label",
  WIDGET_BGCOLOR: "omn-native-fill",
  WIDGET_OUTLINE_COLOR: "omn-native-outline",
};

let hooked = null;
let on = false;
let watcher = null;
const made = new WeakMap();

function inks(theme) {
  const base = theme?.preset?.colors?.litegraph_base || {};
  const out = {};
  if (typeof base.WIDGET_TEXT_COLOR === "string") out["node-widget-value"] = base.WIDGET_TEXT_COLOR;
  if (typeof base.WIDGET_DISABLED_TEXT_COLOR === "string") {
    out["node-widget-disabled"] = base.WIDGET_DISABLED_TEXT_COLOR;
  }
  return out;
}

function own(theme) {
  const base = theme?.preset?.colors?.litegraph_base || {};
  const out = {};
  for (const [from, name] of Object.entries(OWN)) {
    if (typeof base[from] === "string") out[name] = base[from];
  }
  return out;
}

function tokens(theme) {
  const lite = window.LiteGraph || {};
  const title = Number(lite.NODE_TITLE_HEIGHT) || 30;
  const widget = Number(lite.NODE_WIDGET_HEIGHT) || 20;
  return {
    ...inks(theme),
    "node-radius": "8px",
    "node-title-font-size": "14px",
    "node-header-height": `${title}px`,
    "node-slot-inset": "10px",
    "node-slot-block-margin-bottom": "-2px",
    "node-socket-row-overlap": "0px",
    "node-widget-height": `${widget}px`,
    "node-widget-radius": "9999px",
    "node-widget-border-width": "1px",
  };
}

function themeStore() {
  return document.querySelector("#vue-app")?.__vue_app__?.config?.globalProperties
    ?.$pinia?._s?.get("theme") || null;
}

export function nativeReady() {
  if (hooked) return true;
  try {
    const held = themeStore()?.__v_raw?.activeTheme;
    if (!held || held.__v_isRef !== true) return false;
    const known = held.value?.cssTokens;
    return !!known && typeof known === "object" && "node-header-height" in known;
  } catch {
    return false;
  }
}

function hook() {
  if (hooked) return true;
  if (!nativeReady()) return false;
  const store = themeStore();
  const raw = store.__v_raw;
  const original = raw.activeTheme;
  raw.activeTheme = {
    __v_isRef: true,
    get value() {
      const theme = original.value;
      if (!on || !theme) return theme;
      let own = made.get(theme);
      if (!own) {
        own = { ...theme, stylesheet: SHEET, cssTokens: { ...theme.cssTokens, ...tokens(theme) } };
        made.set(theme, own);
      }
      return own;
    },
  };
  hooked = { store, original };
  return true;
}

function mountSheet() {
  let sheet = document.getElementById(STYLE_ID);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = STYLE_ID;
    document.head.appendChild(sheet);
  }
  const safe = /^[#(),.%\w\s-]+$/;
  const theme = hooked?.original.value;
  const lines = Object.entries({ ...tokens(theme), ...own(theme) })
    .filter(([, value]) => safe.test(value))
    .map(([name, value]) => `  --${name}: ${value} !important;`);
  const text = `html[${ATTR}] {\n${lines.join("\n")}\n}\n${LOOK}\n`;
  if (sheet.textContent !== text) sheet.textContent = text;
}

function stamp() {
  if (!on) return;
  const root = document.documentElement;
  if (root.dataset.theme !== SHEET) root.dataset.theme = SHEET;
  mountSheet();
  setTimeout(() => { if (on) mountSheet(); }, 0);
}

function refresh() {
  try {
    hooked.store.customPresets = { ...hooked.store.customPresets };
  } catch (error) {
    console.warn("[Open Manager] OM Nodes: the theme did not refresh", error);
  }
}

export function nativeOn() {
  return on;
}

export function setNative(want) {
  if (want && !hook()) return false;
  if (!hooked || on === want) return on;
  on = want;
  const root = document.documentElement;
  if (want) {
    mountSheet();
    root.setAttribute(ATTR, "");
    stamp();
    watcher = new MutationObserver(stamp);
    watcher.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  } else {
    watcher?.disconnect();
    watcher = null;
    root.removeAttribute(ATTR);
    const own = hooked.original.value?.stylesheet;
    if (own) root.dataset.theme = own;
    else delete root.dataset.theme;
  }
  refresh();
  return on;
}
