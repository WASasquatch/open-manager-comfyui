import { t } from "../../i18n.mjs";
import { canHook, hookHostedMenu } from "../interface/context-menus/vue.mjs";
import {
  HANDLE, ROW, ioNodeOf, slotOf, rowAt, tracker, markOf, settle, settleAfterRename,
} from "./io-panel/panel.mjs";

const OPTIONS = "_getSlotMenuOptions";

const ACTION = "_onSlotMenuAction";

const UP = "om-io-move-up";

const DOWN = "om-io-move-down";

const STALE = /^om-slot-move-/;

const HOST = "SubgraphIoPanel";

function widgetful(slot) {
  try {
    return typeof slot?.getConnectedWidgets === "function" && slot.getConnectedWidgets().length > 0;
  } catch {
    return false;
  }
}

function neighbours(panel, ioNode, row) {
  const rows = [...panel.querySelectorAll(ROW)].filter((one) => slotOf(ioNode, one));
  const at = rows.indexOf(row);
  const kind = widgetful(slotOf(ioNode, row));
  const same = (one) => !!one && widgetful(slotOf(ioNode, one)) === kind;
  return { up: same(rows[at - 1]), down: same(rows[at + 1]) };
}

function step(row, key) {
  const handle = row.querySelector(HANDLE);
  if (!handle) return;
  handle.dispatchEvent(new KeyboardEvent("keydown", {
    key, code: key, altKey: true, bubbles: true, cancelable: true,
  }));
}

function menuItems(ioNode, slot, panel, row) {
  const built = ioNode[OPTIONS](slot);
  if (!Array.isArray(built)) return [];
  const items = built.filter((item) => !STALE.test(String(item?.value ?? "")));
  const { up, down } = neighbours(panel, ioNode, row);
  const moves = [];
  if (up) moves.push({ content: t("Move Up"), value: UP });
  if (down) moves.push({ content: t("Move Down"), value: DOWN });
  if (moves.length) {
    const separator = items.indexOf(null);
    items.splice(separator < 0 ? items.length : separator, 0, ...moves);
  }
  return items;
}

function withMoves(given, target) {
  if (!Array.isArray(given) || !given.length || !target?.row?.isConnected) return given;
  const ioNode = ioNodeOf(target.panel);
  if (!slotOf(ioNode, target.row)) return given;
  const { up, down } = neighbours(target.panel, ioNode, target.row);
  const moves = [];
  if (up) moves.push({ label: t("Move Up"), command: () => step(target.row, "ArrowUp") });
  if (down) moves.push({ label: t("Move Down"), command: () => step(target.row, "ArrowDown") });
  if (!moves.length) return given;
  const separator = given.findIndex((item) => item?.separator);
  const at = separator < 0 ? given.length : separator;
  return [...given.slice(0, at), ...moves, ...given.slice(at)];
}

function movesView(current) {
  let key = null;
  let shown = null;
  return (given) => {
    const target = current();
    const ioNode = target ? ioNodeOf(target.panel) : null;
    const signature = target ? [...target.panel.querySelectorAll(ROW)].map((one) => slotOf(ioNode, one)?.name ?? "").join("|") : "";
    if (key && key.given === given && key.row === target?.row && key.signature === signature) return shown;
    key = { given, row: target?.row, signature };
    try {
      shown = withMoves(given, target);
    } catch (error) {
      console.warn("[Open Manager] Subgraph input and output menu", error);
      shown = given;
    }
    return shown;
  };
}

function openMenu(event, panel, row, ioNode, slot) {
  const Menu = window.LiteGraph?.ContextMenu;
  const items = menuItems(ioNode, slot, panel, row);
  if (!Menu || !items.length) return;
  new Menu(items, {
    event,
    title: slot.displayName || slot.label || slot.name || "",
    callback: (item) => {
      try {
        const held = tracker();
        const mark = markOf(held);
        if (item?.value === "rename") {
          settleAfterRename(ioNode.subgraph, held);
          ioNode[ACTION](item, slot, event);
          return;
        }
        if (item?.value === UP) step(row, "ArrowUp");
        else if (item?.value === DOWN) step(row, "ArrowDown");
        else ioNode[ACTION](item, slot, event);
        if (mark >= 0) settle(held, mark);
      } catch (error) {
        console.warn("[Open Manager] Subgraph input and output menu", error);
      }
    },
  });
}

export default {
  key: "qolSubgraphIoPanelMenu",
  name: "Subgraph input and output panels have a right-click menu",
  tooltip: "Right-click an input or output in a subgraph's side panels for Rename Slot, "
    + "Move Up, Move Down, Disconnect Links and Remove Slot. Moves keep every node using the "
    + "subgraph in step, and Undo puts each change back.",
  issues: ["Comfy-Org/ComfyUI_frontend#4195"],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    if (typeof window.LiteGraph?.ContextMenu !== "function") return "the menu is not ready";
    return "";
  },
  on(track) {
    let target = null;
    const onMenu = (event) => {
      const hit = rowAt(event.target);
      target = hit;
      if (!hit) return;
      const ioNode = ioNodeOf(hit.panel);
      const slot = slotOf(ioNode, hit.row);
      if (!slot) return;
      if (typeof ioNode[OPTIONS] !== "function" || typeof ioNode[ACTION] !== "function") return;
      event.preventDefault();
      event.stopPropagation();
      try {
        openMenu(event, hit.panel, hit.row, ioNode, slot);
      } catch (error) {
        console.warn("[Open Manager] Subgraph input and output menu", error);
      }
    };
    document.addEventListener("contextmenu", onMenu, true);
    track(() => {
      document.removeEventListener("contextmenu", onMenu, true);
      target = null;
    });
    if (canHook()) track(hookHostedMenu(HOST, movesView(() => target)));
  },
};
