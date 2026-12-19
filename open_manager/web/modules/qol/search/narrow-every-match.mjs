import { piniaStores } from "../shared.mjs";
import { drawsVisibleRows } from "./visible-rows-only.mjs";

const LIST = "results-list";

const PAGING = new Set(["PageDown", "PageUp", "Home", "End"]);

const MOST_STEPS = 20000;

function searchService() {
  return piniaStores()?.get("nodeDef")?.nodeSearchService || null;
}

function dialogOpen() {
  const box = piniaStores()?.get("searchBox");
  return !!box?.visible && !!box.useSearchBoxV2;
}

function resultsList() {
  return document.getElementById(LIST);
}

function virtualized() {
  const list = resultsList();
  return !!list?.querySelector(':scope > [role="presentation"]') || drawsVisibleRows();
}

function narrowsEveryMatch(shown, all) {
  Object.defineProperty(shown, "filter", {
    configurable: true,
    writable: true,
    value(predicate, thisArg) {
      return all.filter(predicate, thisArg);
    },
  });
  return shown;
}

function selectedIndex(list) {
  const id = list.querySelector('[role="option"][aria-selected="true"]')?.id || "";
  const match = /(\d+)$/.exec(id);
  return match ? Number(match[1]) : 0;
}

function onPage(event) {
  if (!PAGING.has(event.key) || event.altKey || event.metaKey || event.shiftKey) return;
  if (!dialogOpen()) return;
  const list = resultsList();
  const target = event.target;
  if (!list || !(target instanceof Element)) return;
  const onRow = list.contains(target) && !!target.closest('[role="option"]');
  const inField = target.matches('input[aria-controls="results-list"]');
  if (!onRow && !inField) return;
  const jump = event.key === "Home" || event.key === "End";
  if (jump && inField && !event.ctrlKey) return;
  if (!jump && event.ctrlKey) return;
  const row = list.querySelector('[role="option"]');
  const height = row?.offsetHeight;
  if (!height) return;
  const page = Math.max(1, Math.floor(list.clientHeight / height) - 1);
  const total = Math.max(1, Math.round(list.scrollHeight / height));
  const at = selectedIndex(list);
  const down = event.key === "PageDown" || event.key === "End";
  let steps = page;
  if (event.key === "Home") steps = at;
  if (event.key === "End") steps = total - at;
  steps = Math.min(MOST_STEPS, Math.max(0, steps));
  event.preventDefault();
  event.stopPropagation();
  const key = down ? "ArrowDown" : "ArrowUp";
  for (let step = 0; step < steps; step += 1) {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, code: key, bubbles: true, cancelable: true }));
  }
}

export default {
  key: "qolSearchWithinCategory",
  name: "Node search narrows every match",
  tooltip: "The node search box keeps its top 64 matches, then narrows those to the selected "
    + "category or the Comfy, Partner or Extensions filter, so a lower-ranked node never "
    + "appears there. On, the list holds every match and the selection narrows all of them. "
    + "PageUp and PageDown move a page through the results; Home and End jump to the first "
    + "and last.",
  issues: ["Comfy-Org/ComfyUI_frontend#20696"],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    if (!piniaStores()?.get("searchBox")) return "ComfyUI's search box is not reachable";
    const service = searchService();
    if (!service) return "ComfyUI's node search is not ready";
    if (!Object.hasOwn(Object.getPrototypeOf(service), "searchNode")) {
      return "ComfyUI's node search has changed";
    }
    return "";
  },
  on(track) {
    const proto = Object.getPrototypeOf(searchService());
    const before = proto.searchNode;
    const mine = function searchNode(query, filters, options, ...rest) {
      if (!options?.limit || !dialogOpen()) return before.call(this, query, filters, options, ...rest);
      const all = before.call(this, query, filters, { ...options, limit: 0 }, ...rest);
      if (virtualized()) return all;
      return narrowsEveryMatch(all.slice(0, options.limit), all);
    };
    proto.searchNode = mine;
    document.addEventListener("keydown", onPage, true);
    track(() => {
      if (proto.searchNode === mine) proto.searchNode = before;
      document.removeEventListener("keydown", onPage, true);
    });
  },
};
