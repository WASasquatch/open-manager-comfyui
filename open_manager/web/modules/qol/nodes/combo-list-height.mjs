const VIEWPORT = '[data-testid="widget-select-default-viewport"]';

const CAPPED = `${VIEWPORT}.max-h-56`;

const WRAPPER = "[data-reka-popper-content-wrapper]";

const TALLEST = "70vh";

const CHROME = 52;

const RULES = `${CAPPED} {
  max-height: max(14rem, min(${TALLEST}, calc(var(--reka-combobox-content-available-height, 60vh) - ${CHROME}px)));
}`;

let sheet = null;

export default {
  key: "qolComboListHeight",
  name: "Combo lists use the room on screen",
  tooltip: "On Nodes 2.0, a combo's list shows about seven options at a time. On, it grows into "
    + "the room on screen.",
  issues: [],
  defaultValue: true,
  verified: "1.61.17",
  check() {
    return document.head && typeof MutationObserver === "function" ? "" : "the page is not ready";
  },
  on(track, standDown) {
    sheet = document.createElement("style");
    sheet.textContent = RULES;
    document.head.appendChild(sheet);
    const watcher = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || !node.matches(WRAPPER)) continue;
          requestAnimationFrame(() => {
            const viewport = node.querySelector(VIEWPORT);
            if (!viewport || viewport.classList.contains("max-h-56")) return;
            watcher.disconnect();
            standDown("ComfyUI sizes combo lists to the room on screen itself");
          });
          return;
        }
      }
    });
    watcher.observe(document.body, { childList: true });
    track(() => {
      watcher.disconnect();
      sheet?.remove();
      sheet = null;
    });
  },
};
