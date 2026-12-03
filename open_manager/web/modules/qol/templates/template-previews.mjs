import { api } from "../../../../../scripts/api.js";
import { API } from "../../base.mjs";
import { t } from "../../i18n.mjs";
import { el, closeOn, toast } from "../../ui.mjs";
import { INSTALL_POLICIES, paintImpact, installPolicyDefault, showInstallFailure, offerRestore,
         restartServer } from "../../installs.mjs";
import { canWatchMounts, watchMounts } from "../shared.mjs";

const COMPONENT = "WorkflowTemplateSelectorDialog";

const STYLE_ID = "om-template-previews-style";

const CSS = `
.om-tpl-previews { margin: auto 12px 12px; padding: 10px 12px; display: flex; align-items: center;
  gap: 10px; border: 1px solid var(--om-border, rgba(128,128,128,.35)); border-radius: 8px;
  font-size: 12px; line-height: 1.35; flex-shrink: 0; }
.om-tpl-previews span { flex: 1; min-width: 0; }
.om-tpl-previews.om-tpl-float { position: absolute; left: 16px; bottom: 16px; margin: 0; z-index: 5;
  background: var(--comfy-menu-bg, #222); }
.om-tpl-host > .om-backdrop { position: absolute; inset: 0; z-index: 60; pointer-events: auto; }
.om-tpl-host > .om-backdrop > .om-dialog { max-width: calc(100% - 32px); max-height: calc(100% - 32px); }
`;

const SEEN = "om-template-previews-missing";

const SWEEP_LANES = 6;

let known = null;

let installed = false;

function markSeen() {
  try { localStorage.setItem(SEEN, "1"); } catch {}
}

function seenMissing() {
  try { return localStorage.getItem(SEEN) === "1"; } catch { return false; }
}

async function sweep() {
  if (!seenMissing()) return;
  const state = await getState();
  if (state.missing?.length || state.ok !== true) return;
  let groups;
  try {
    groups = await (await fetch(api.fileURL("/templates/index.json"), { cache: "no-store" })).json();
  } catch {
    return;
  }
  const urls = [];
  for (const group of Array.isArray(groups) ? groups : []) {
    if (group?.moduleName && group.moduleName !== "default") continue;
    for (const template of Array.isArray(group?.templates) ? group.templates : []) {
      if (!template?.name || !template.mediaSubtype) continue;
      for (const at of ["1", "2"]) {
        urls.push(api.fileURL(`/templates/${template.name}-${at}.${template.mediaSubtype}`));
      }
    }
  }
  const next = async () => {
    for (let url = urls.pop(); url; url = urls.pop()) {
      const held = await fetch(url, { cache: "only-if-cached", mode: "same-origin" }).catch(() => null);
      if (held && !held.ok) await fetch(url, { cache: "reload" }).catch(() => {});
    }
  };
  await Promise.all(Array.from({ length: SWEEP_LANES }, next));
  try { localStorage.removeItem(SEEN); } catch {}
}

async function getState(fresh = false) {
  if (!known || fresh) {
    known = api.fetchApi(`${API}/template-previews`, { cache: "no-store" })
      .then((answer) => answer.json())
      .catch(() => ({ missing: [] }));
  }
  return known;
}

async function postJson(route, body) {
  const answer = await api.fetchApi(`${API}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await answer.json();
  if (!answer.ok && !data.errors) throw new Error(data.reason || data.detail || `HTTP ${answer.status}`);
  return data;
}

function review() {
  return new Promise((resolve) => {
    const backdrop = el("div", "om-backdrop");
    const dialog = el("div", "om-dialog om-dl-pick");
    const done = (value) => { backdrop.remove(); resolve(value); };
    const close = el("button", "om-x", "×");
    close.title = t("Close");
    close.onclick = () => done(null);
    dialog.appendChild(close);
    const head = el("div", "om-head");
    head.appendChild(el("div", "om-title", t("Template previews")));
    dialog.appendChild(head);

    const body = el("div", "om-body om-dl-body");
    body.appendChild(el("h4", null, t("What this would change here")));
    const impactSlot = el("div");
    body.appendChild(impactSlot);
    const policyRow = el("div", "om-policy");
    const policyPick = el("select", "om-side-select om-policy-pick");
    for (const [value, label] of INSTALL_POLICIES) {
      const option = el("option", null, label);
      option.value = value;
      policyPick.appendChild(option);
    }
    policyPick.value = installPolicyDefault();
    policyRow.appendChild(el("span", "om-policy-label", t("Requirements")));
    policyRow.appendChild(policyPick);
    body.appendChild(policyRow);
    dialog.appendChild(body);

    const foot = el("div", "om-dl-pickfoot");
    const skip = el("button", "om-btn", t("Cancel"));
    const base = { label: t("Install"), cls: "om-btn om-go" };
    const go = el("button", base.cls, base.label);
    foot.appendChild(el("span", "om-dl-summary", ""));
    foot.appendChild(skip);
    foot.appendChild(go);
    dialog.appendChild(foot);

    const check = () => paintImpact(impactSlot, go, base, async () => {
      const report = await postJson("/template-previews-impact", { policy: policyPick.value });
      if (report.ok === false) throw new Error(report.reason || "no answer");
      return report;
    });
    policyPick.addEventListener("change", check);
    skip.onclick = () => done(null);
    go.onclick = () => done(policyPick.value);
    check();

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
    closeOn(backdrop, () => done(null));
  });
}

function hostInside(root) {
  root.classList.add("om-tpl-host");
  const move = (node) => {
    if (node instanceof HTMLElement && node.classList.contains("om-backdrop")) root.appendChild(node);
  };
  const watch = new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach(move);
  });
  watch.observe(document.body, { childList: true });
  const onKey = (event) => {
    if (event.key !== "Escape") return;
    const top = [...root.querySelectorAll(":scope > .om-backdrop")].pop();
    if (!top) return;
    event.stopPropagation();
    event.preventDefault();
    top.querySelector(".om-x")?.click();
  };
  window.addEventListener("keydown", onKey, true);
  return () => {
    watch.disconnect();
    window.removeEventListener("keydown", onKey, true);
    root.classList.remove("om-tpl-host");
  };
}

async function install(root) {
  const leave = hostInside(root);
  try {
    return await reviewAndInstall();
  } finally {
    leave();
  }
}

async function reviewAndInstall() {
  const policy = await review();
  if (policy === null) return false;
  const progress = toast(t("Installing template previews..."), { sticky: true });
  let result;
  try {
    result = await postJson("/install-template-previews", { policy });
  } catch (error) {
    result = { ok: false, output: error.message, errors: [error.message], requirements: [] };
  }
  if (result.ok) {
    progress.settle(t("Template previews installed."), "ok", 6000);
    installed = Boolean(result.restart_required);
    await getState(true);
    return true;
  }
  progress.settle(t("Template previews did not install."), "warn", 9000);
  const choice = await showInstallFailure({ name: t("Template previews") }, {
    pip_errors: result.errors || [],
    pip_requirements: result.requirements || [],
    pip_output: result.output || "",
    installer: result.installer || "",
    environment: result.environment,
    environment_id: result.environment_id,
    pip_locked: result.locked || [],
    pip_later: result.later || "",
  }).catch(() => "");
  if (choice === "restore" && result.environment_id) {
    await offerRestore(result.environment_id, t("Template previews")).catch(() => {});
  }
  return false;
}

function notice(state, root) {
  const box = el("div", "om-tpl-previews");
  if (installed) {
    box.appendChild(el("span", null, t("Restart to show previews")));
    const go = el("button", "om-btn om-go", t("Restart"));
    go.onclick = () => restartServer(go);
    box.appendChild(go);
    return box;
  }
  box.appendChild(el("span", null, t("Previews not installed")));
  if (state.install === false) return box;
  const go = el("button", "om-btn om-go", t("Install"));
  go.onclick = async () => {
    go.disabled = true;
    try {
      if (await install(root)) place(root);
    } finally {
      go.disabled = false;
    }
  };
  box.appendChild(go);
  return box;
}

async function place(root) {
  if (!(root instanceof HTMLElement)) return;
  const state = await getState();
  root.querySelector(":scope .om-tpl-previews")?.remove();
  if (!root.isConnected || (!installed && !state.missing?.length)) return;
  if (state.missing?.length) markSeen();
  const box = notice(state, root);
  const nav = root.querySelector("nav");
  if (nav) {
    nav.appendChild(box);
  } else {
    box.classList.add("om-tpl-float");
    root.appendChild(box);
  }
}

export default {
  key: "qolTemplatePreviews",
  name: "Offer missing template previews",
  tooltip: "The template library offers to install the preview packages this install lacks.",
  defaultValue: true,
  verified: "1.61.11",
  check: () => (canWatchMounts() ? "" : "ComfyUI's Vue app is not reachable"),
  on(track) {
    const style = el("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
    track(() => style.remove());
    track(watchMounts(COMPONENT, (instance) => { place(instance.$el); }));
    sweep().catch(() => {});
    track(() => document.querySelectorAll(".om-tpl-previews").forEach((node) => node.remove()));
  },
};
