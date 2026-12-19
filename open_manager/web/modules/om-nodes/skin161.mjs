import { SKIN } from "./skin.mjs";

const ROOT = "html[data-om-nodes]";
const NODE = `${ROOT} .lg-node`;
const WRAP = '[data-testid="node-inner-wrapper"]';
const RING = '[data-testid="node-state-outline-overlay"]';
const BODY = '[data-part="node-body"]';
const FOOT = '[data-part="node-footer"]';
const TAB = `:is(button${FOOT}, ${FOOT} > button)`;
const NAMED = ':is([data-testid="advanced-inputs-button"], [data-testid="subgraph-enter-button"])';
const STATUS = `${NODE}[data-mode]`;
const ROW = '[data-part="widget-row"]';
const NUMBER = '[data-part="widget-number"]';
const FIELD = '[data-part="widget-field"]';
const PILL = `:is(${NUMBER}, ${FIELD})`;
const LABEL = '[data-part="widget-label"]';
const ARROW = '[data-part="widget-stepper"]';
const DOWN = `${ARROW}[data-direction="decrement"]`;
const UP = `${ARROW}[data-direction="increment"]`;
const PICK = '[data-part="widget-select-trigger"]';
const SWITCH = '[data-part="widget-switch"]';
const AREA = '[data-part="widget-textarea"]';
const BUTTON = `${ROW} button.w-full.bg-input`;
const RADIUS = "var(--omn-widget-radius, calc(var(--omn-widget-height) / 2))";
const HOVER = "var(--omn-widget-bg-hover, color-mix(in srgb, var(--omn-widget-bg) 88%, #fff))";
const SHADOW = "var(--omn-shadow-x) var(--omn-shadow-y) var(--omn-shadow-blur) var(--omn-shadow-color)";
const OUTSET = "calc(var(--omn-outline-width) + var(--omn-outline-gap))";
const LIST_CELLS = ["right", "bottom"].map((way) => `linear-gradient(to ${way}, #000 0 25%, `
  + "transparent 25% 37.5%, #000 37.5% 62.5%, transparent 62.5% 75%, #000 75% 100%)").join(", ");
const svg = (body) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" `
  + `stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
)}")`;
const BYPASS_ICON = svg('<path d="M2.5 10a5.5 5.5 0 0 1 10.3-2.7"/><path d="M13.3 3.6v3.8H9.5"/>'
  + '<circle cx="8" cy="12.6" r="1.3" fill="#000" stroke="none"/>');
const MUTE_ICON = svg('<circle cx="8" cy="8" r="5.6"/><path d="M4.1 4.1l7.8 7.8"/>');
const PICK_ICON = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" '
  + 'stroke-width="1.333" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6 8 10 12 6"/></svg>',
)}")`;

const between = (from, to) => {
  const start = SKIN.indexOf(from);
  const end = to ? SKIN.indexOf(to, start) : SKIN.length;
  return start < 0 || end < 0 ? "" : SKIN.slice(start, end);
};
const DEFAULTS = SKIN.slice(SKIN.indexOf(ROOT), SKIN.indexOf("}") + 1);
const GALLERY = between(`${ROOT} :where(.lg-node .image-preview) > [data-om-thumbs] {`,
  `${ROOT} .lg-node [data-testid^="node-body-"] > .mt-auto {`);
const GRIP = `${ROOT}[data-om-grips] .lg-node [data-testid="node-widget"]:has(textarea) > [data-testid="growable-region-handle"]`;
const GRIP_HOVER = `${ROOT}[data-om-grips] .lg-node:hover [data-testid="node-widget"]:has(textarea) > [data-testid="growable-region-handle"]`;
const GRIP_BOX = `${ROOT}[data-om-grips] .lg-node [data-testid="node-widget"]:has(textarea):has(> [data-testid="growable-region-handle"]) > .grid`;

export const SKIN_161 = `
${DEFAULTS}
${NODE} {
  --min-node-width: 0px !important;
  font-family: var(--omn-font);
  font-variant-numeric: normal;
  filter: none;
}
${NODE} ${WRAP} {
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), ${SHADOW};
}
${NODE} ${WRAP}.ring-4 {
  --tw-ring-shadow: 0 0 0 2px var(--tw-ring-color, currentcolor);
}
${NODE} ${WRAP}.ring-destructive {
  --tw-ring-color: var(--omn-error);
}
${NODE} ${WRAP}.ring-primary {
  --tw-ring-color: var(--omn-drop);
  background-color: color-mix(in srgb, var(--omn-drop) 10%, transparent);
}
${NODE} ${WRAP} > .relative > div:has(> [data-testid="node-progress-fill"]),
${NODE} ${WRAP} > div:has(> [data-testid="node-progress-fill"]) {
  top: 0;
  z-index: 1;
  height: var(--omn-progress-height);
  border-radius: 0;
  transform: none;
  translate: none;
}
${NODE} [data-testid="node-progress-fill"] {
  border-radius: 0;
  background: var(--omn-progress);
}
${NODE} > ${RING} {
  border-width: var(--omn-outline-width);
  inset: calc(-1 * ${OUTSET});
}
${NODE} > ${RING}[class*="rounded-["] {
  border-radius: calc(var(--omn-node-radius) + ${OUTSET});
}
${NODE} > ${RING}[class*="rounded-tl-"] {
  border-radius: calc(var(--omn-node-radius) + ${OUTSET}) 0;
}
${NODE} > ${RING}.border-foreground {
  border-color: var(--omn-selection);
}
${NODE}[data-executing] > ${RING} {
  border-color: var(--omn-running);
}
${NODE} .lg-node-header {
  height: var(--omn-title-height);
  padding: 0 8px 0 0;
  color: var(--omn-title-ink);
  font-size: var(--omn-title-size);
  font-weight: var(--omn-title-weight);
  line-height: 1.2;
}
${NODE}[data-emphasized] .lg-node-header {
  color: var(--omn-title-ink-selected);
}
${NODE} .lg-node-header > [data-part="node-header-row"] {
  width: 100%;
  height: 100%;
}
${NODE} [data-part="node-header-lead"] {
  height: 100%;
  gap: 0;
}
${NODE} [data-testid="node-collapse-button"] {
  width: var(--omn-title-height);
  height: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border-radius: 0;
  color: inherit;
}
${NODE} [data-part="node-collapse-chevron"] {
  display: inline-block;
  width: 14px;
  height: 14px;
  color: var(--omn-box, currentColor);
  opacity: 0.75;
}
${NODE} [data-testid="node-collapse-button"]:hover [data-part="node-collapse-chevron"] {
  opacity: 1;
}
${NODE} [data-part="node-collapse-dot"] {
  display: none;
}
${NODE} [data-testid="node-title"] {
  height: 100%;
  color: inherit;
}
${NODE} [data-testid="node-pin-indicator"] {
  flex-shrink: 0;
}
${NODE} :is([data-corner="NW"], [data-corner="NE"]) {
  width: 10px;
  height: 10px;
}
${NODE}:has(${FOOT}) .lg-node-header {
  padding-right: 30px;
}
${NODE}:has(div${FOOT}) .lg-node-header {
  padding-right: 54px;
}
${NODE} ${FOOT} {
  position: absolute;
  top: 0;
  right: 4px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 2px;
  width: auto;
  height: var(--omn-title-height);
  margin: 0;
  padding: 0;
  background: transparent !important;
  box-shadow: none;
}
${NODE} ${TAB} {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border-radius: 4px;
  background: transparent !important;
  color: var(--omn-title-ink);
  box-shadow: none;
}
${NODE} button${FOOT} {
  top: calc((var(--omn-title-height) - 22px) / 2);
  justify-content: center;
}
${NODE} ${TAB}:hover {
  background: color-mix(in srgb, currentColor 18%, transparent) !important;
}
${NODE} ${TAB}:not(${NAMED}) {
  color: var(--omn-error);
}
${NODE}[data-error="missing"] ${TAB}:not(${NAMED}) {
  color: var(--warning, var(--warning-background));
}
${NODE} ${TAB} span {
  display: none;
}
${NODE} ${TAB} i {
  width: 14px;
  height: 14px;
}
${STATUS} {
  --omn-status-foot: 0px;
  --omn-status-pin: 0px;
  opacity: 1 !important;
}
${STATUS} > .relative {
  opacity: var(--omn-status-fade);
}
${STATUS}:has(${FOOT}) {
  --omn-status-foot: 22px;
}
${STATUS}:has(div${FOOT}) {
  --omn-status-foot: 46px;
}
${STATUS}:has([data-testid="node-pin-indicator"]) {
  --omn-status-pin: 20px;
}
${STATUS} [data-part="node-status-badge"] {
  visibility: hidden;
}
${STATUS}::after {
  position: absolute;
  top: calc((var(--omn-title-height) - 18px) / 2);
  right: calc(8px + var(--omn-status-foot) + var(--omn-status-pin));
  z-index: 3;
  height: 18px;
  padding: 0 21px 0 6px;
  border-radius: 4px;
  background: var(--omn-widget-bg);
  outline: 1px solid var(--omn-widget-outline);
  outline-offset: -1px;
  color: var(--omn-widget-value);
  font: 11px/18px var(--omn-font);
  white-space: nowrap;
  pointer-events: none;
}
${STATUS}::before {
  content: "";
  position: absolute;
  top: calc((var(--omn-title-height) - 12px) / 2);
  right: calc(14px + var(--omn-status-foot) + var(--omn-status-pin));
  z-index: 4;
  width: 12px;
  height: 12px;
  background: var(--omn-widget-value);
  -webkit-mask: var(--omn-status-icon) center / contain no-repeat;
  mask: var(--omn-status-icon) center / contain no-repeat;
  pointer-events: none;
}
${NODE}[data-mode="bypass"] {
  --omn-status-icon: ${BYPASS_ICON};
}
${NODE}[data-mode="bypass"]::after {
  content: "Bypassed";
}
${NODE}[data-mode="muted"] {
  --omn-status-icon: ${MUTE_ICON};
}
${NODE}[data-mode="muted"]::after {
  content: "Muted";
}
${NODE} ${BODY}:not(:has(${ROW})) {
  padding-bottom: 4px !important;
}
${GALLERY}
${NODE} .lg-slot span.truncate,
${NODE} [data-part="slot-label"] {
  color: var(--omn-slot-ink);
  font-size: var(--omn-text-size);
}
${NODE} [data-part="socket-row"][data-linked] [data-part="slot-label"] {
  padding-left: calc(var(--omn-widget-inset) + var(--omn-widget-pad) - 12px);
  color: var(--omn-widget-label);
}
${NODE} .lg-slot--input:not(.lg-slot--dot-only) {
  padding-right: 4px;
}
${NODE} .lg-slot--output:not(.lg-slot--dot-only) {
  padding-left: 4px;
}
${NODE} .lg-slot span:is(.text-error, .text-destructive) {
  color: var(--omn-error);
}
${NODE} [data-testid="slot-dot"] {
  width: var(--omn-dot-size);
  height: var(--omn-dot-size);
}
${NODE} [data-part="slot-dot"],
${NODE} .lg-slot--connected [data-part="slot-dot"] {
  --slot-fallback-color: #aaa;
}
${NODE} [data-testid="slot-dot"][class*="rounded-[1px]"] {
  border: 0;
  border-radius: 0;
  -webkit-mask-image: ${LIST_CELLS};
  -webkit-mask-composite: source-in;
  mask-image: ${LIST_CELLS};
  mask-composite: intersect;
}
${NODE} ${ROW} {
  font-size: var(--omn-text-size);
}
${NODE} ${PILL} {
  border-width: 0;
  border-radius: ${RADIUS};
  outline: 1px solid var(--omn-widget-outline);
  outline-offset: -1px;
  background-color: var(--omn-widget-bg);
  font-size: var(--omn-text-size);
}
${NODE} ${PILL}:not(.ring-destructive) {
  --tw-ring-shadow: 0 0 #0000;
}
${NODE} ${PILL}:hover {
  background-color: ${HOVER};
}
${NODE} ${PILL}:is(.ring-primary, .border-primary, :has(.ring-primary)) {
  outline-color: var(--omn-widget-outline-advanced);
}
${NODE} ${PILL}:focus-within {
  outline-color: var(--omn-accent);
}
${NODE} ${LABEL} {
  flex: 0 100 auto;
  overflow: clip;
  overflow-clip-margin: content-box;
  padding-right: 6px;
  color: var(--omn-widget-label);
}
${NODE} ${PILL} > ${LABEL} {
  padding-left: var(--omn-widget-pad);
}
${NODE} [data-part="widget-value"],
${NODE} [data-part="widget-text-input"],
${NODE} ${PICK} {
  color: var(--omn-widget-value);
  font-size: var(--omn-text-size);
}
${NODE} ${FIELD} > div:has(> [data-part="widget-text-input"]) {
  flex: 1 1 auto;
  align-self: stretch;
  height: auto;
  margin-left: 0;
}
${NODE} ${FIELD} > div:has(> button > .size-4.rounded-sm),
${NODE} ${FIELD} > div:has(> div > [data-part="dropdown-trigger"]) {
  flex: 1 1 0;
  align-self: stretch;
  height: auto;
  margin-left: 0;
}
${NODE} ${FIELD} [data-part="widget-text-input"] {
  position: static;
  field-sizing: content;
  min-width: 2ch;
  width: 100%;
  height: 100%;
  padding: 0 10px 0 4px;
}
${NODE} ${FIELD} input {
  color: var(--omn-widget-value);
}
${NODE} ${FIELD} button:has(> .size-4.rounded-sm) {
  justify-content: flex-start;
  width: 100%;
  height: var(--omn-widget-height);
  padding: 0;
  border-radius: 0;
  color: inherit;
}
${NODE} ${FIELD} button > .size-4.rounded-sm + div {
  height: 100%;
}
${NODE} ${FIELD} div:has(> [data-part="dropdown-trigger"]) {
  height: 100%;
  border-radius: 0;
  background: transparent;
}
${NODE} [data-part="dropdown-trigger"] {
  flex: 1 1 auto;
  height: 100%;
  padding: 0;
  border-radius: 0;
  background: transparent;
}
${NODE} [data-part="dropdown-summary"] {
  padding: 0 2px 0 4px;
  color: var(--omn-widget-value);
  font-size: var(--omn-text-size);
  text-align: right;
}
${NODE} [data-part="dropdown-trigger"] > i {
  width: 12px;
  height: 12px;
  margin: 0 6px 0 2px;
}
${NODE} [data-part="dropdown-upload"] {
  width: 24px;
  height: 100%;
  border-left: 1px solid var(--omn-widget-outline);
  border-radius: 0 ${RADIUS} ${RADIUS} 0;
  background: transparent;
}
${NODE} [data-part="dropdown-upload"] i {
  width: 12px;
  height: 12px;
}
${NODE} :is([data-part="dropdown-trigger"], [data-part="dropdown-upload"]):hover {
  background: transparent;
}
${NODE} [data-part="widget-value"]:disabled,
${NODE} [data-part="widget-text-input"]:disabled {
  color: var(--omn-widget-disabled);
}
${NODE} ${NUMBER} > .pointer-events-none.absolute {
  border-radius: ${RADIUS};
  background-color: color-mix(in srgb, var(--omn-accent) 15%, transparent);
}
${NODE} ${NUMBER} > div[data-part="widget-value"] {
  flex: 1 1 0;
  margin-left: 0;
}
${NODE} ${NUMBER} > [data-testid="value-control"] {
  order: 1;
  width: 22px;
  height: 14px;
  margin: 0 2px;
  border-radius: 7px;
  color: #fff;
}
${NODE} ${NUMBER} > [data-testid="value-control"] > i {
  color: inherit;
}
${NODE} ${NUMBER} > [data-testid="value-control"]:not(.bg-transparent) {
  background-color: color-mix(in oklab, var(--omn-accent) 30%, transparent);
}
${NODE} ${DOWN} {
  order: 2;
}
${NODE} ${NUMBER} > ${UP} {
  order: 3;
}
${NODE} ${ARROW} {
  width: var(--omn-widget-pad);
  color: var(--omn-widget-label);
  opacity: 0.7;
}
${NODE} ${ARROW}:hover {
  opacity: 1;
}
${NODE} ${NUMBER} [data-part="widget-stepper-icon"] {
  width: 10px;
  height: 10px;
  -webkit-mask-image: var(--svg);
  mask-image: var(--svg);
  rotate: none;
}
${NODE} ${FIELD} > ${DOWN},
${NODE} ${PICK} ~ ${UP} {
  display: none;
}
${NODE} ${PICK} {
  gap: 0;
}
${NODE} ${PICK}::after {
  content: "";
  flex: 0 0 auto;
  width: var(--omn-widget-pad);
  height: 12px;
  background: var(--color-muted-foreground, #8a8a8a);
  -webkit-mask: ${PICK_ICON} center / 12px 12px no-repeat;
  mask: ${PICK_ICON} center / 12px 12px no-repeat;
}
${NODE} ${PICK} > [data-part="widget-value"] {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0 2px 0 4px;
  text-align: right;
}
${NODE} ${FIELD} .w-fit.rounded-full:has(> ${SWITCH}) {
  height: 100%;
  margin: 0 6px 0 auto;
  padding: 0;
  box-shadow: none;
}
${NODE} ${SWITCH} {
  width: 28px;
  height: var(--omn-widget-height);
}
${NODE} ${SWITCH} [data-part="switch-track"] {
  width: 26px;
  height: 14px;
  padding: 0 2px;
}
${NODE} ${SWITCH}[data-state="checked"] [data-part="switch-track"] {
  background-color: var(--omn-accent);
}
${NODE} ${SWITCH} [data-part="switch-thumb"] {
  width: 10px;
  height: 10px;
  translate: 0 0;
}
${NODE} ${SWITCH} [data-part="switch-thumb"][data-state="checked"] {
  translate: 12px 0;
}
${NODE} ${ROW}:has(${AREA}) {
  margin-right: 10px;
}
${NODE} ${ROW}:has(${AREA}) > [data-part="row-slot"] {
  width: 10px;
}
${NODE} ${AREA} {
  border-width: 0;
}
${NODE} ${AREA} label {
  color: var(--color-muted-foreground, #8a8a8a);
}
${NODE} .widget-text-preview {
  width: calc(100% + 10px);
  margin-inline: -5px;
}
${NODE} .widget-text-preview > textarea {
  padding: 4px 6px;
  border-radius: 6px;
  background: var(--omn-widget-bg);
  outline: 1px solid var(--omn-widget-outline);
  outline-offset: -1px;
  color: var(--omn-widget-value);
}
${NODE} .widget-text-preview > textarea:focus {
  outline-color: var(--omn-accent);
}
${NODE} ${ROW}:has(> [data-testid="growable-region-handle"]):not([data-om-held]) {
  flex-grow: 1;
}
${NODE} ${ROW}:has(> [data-testid="growable-region-handle"]) > .grid {
  grid-template-rows: minmax(0, 1fr);
}
${NODE} ${ROW}:has(> [data-testid="growable-region-handle"]) > .grid > * {
  min-height: 0;
}
${NODE} [data-part="widget-toggle-group"] {
  min-width: 0;
  height: 100%;
  gap: 2px;
  padding: 2px;
}
${NODE} [data-part="widget-toggle-option"] {
  display: block;
  flex: 0 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 8px;
  overflow: hidden;
  font-size: var(--omn-text-size);
  text-overflow: ellipsis;
  white-space: nowrap;
}
${NODE} ${BUTTON} {
  height: var(--omn-widget-height);
  min-height: 0;
  padding: 0 8px;
  border-radius: ${RADIUS};
  background: var(--omn-widget-bg);
  outline: 1px solid var(--omn-widget-outline);
  outline-offset: -1px;
  color: var(--omn-widget-value);
  font-size: var(--omn-text-size);
}
${NODE} ${BUTTON}:hover {
  background: ${HOVER};
}
${GRIP_BOX} {
  margin-bottom: 4px;
}
${GRIP_BOX} ${AREA} {
  min-height: 0 !important;
}
${GRIP_BOX} ${AREA} > textarea {
  padding-bottom: 4px;
}
${GRIP} {
  left: 10px;
  bottom: -4px;
  cursor: ns-resize;
}
${GRIP} > div {
  width: 24px;
  height: 2px;
  border-radius: 1px;
  background: var(--omn-widget-label);
  opacity: 0;
  transition: none;
}
${GRIP_HOVER} > div {
  opacity: .35;
}
${GRIP}:hover > div,
${GRIP}:active > div {
  opacity: .95;
}
`;
