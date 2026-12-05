import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";
import { API } from "./base.mjs";
import { t } from "./i18n.mjs";
import { toast, notify } from "./ui.mjs";
import { workflowStore, activeWorkflow, openWorkflows, workflowByPath, openWorkflow } from "./workflows.mjs";
import { piniaStores } from "./qol/shared.mjs";
import { workflowTagMap, setWorkflowTags, moveWorkflowTags, dropWorkflowTags, organizeWorkflow, watchOrganizer } from "./organizer.mjs";

const ROOT = "workflows/";

const IMAGE_CAP = 40_000_000;

const listeners = new Set();

let listed = null;

let watching = false;

let due = 0;

const kinds = new Set();

let tagWrites = Promise.resolve();

const ownRenames = new Set();

function queueTags(run) {
  tagWrites = tagWrites.then(run).catch((error) => console.warn("[Open Manager] workflow tags", error));
  return tagWrites;
}

function full(path) {
  return `${ROOT}${String(path || "")}`;
}

function short(path) {
  const text = String(path || "");
  return text.startsWith(ROOT) ? text.slice(ROOT.length) : text;
}

function baseName(path) {
  return String(path || "").split("/").pop().replace(/(\.app)?\.json$/i, "");
}

function folderOf(path) {
  const text = String(path || "");
  const at = text.lastIndexOf("/");
  return at < 0 ? "" : text.slice(0, at);
}

function changed(kind = "files") {
  kinds.add(kind);
  if (due) return;
  due = requestAnimationFrame(() => {
    due = 0;
    const now = new Set(kinds);
    kinds.clear();
    for (const fn of [...listeners]) {
      try { fn(now); } catch {}
    }
  });
}

function marks() {
  const open = openWorkflows();
  const store = bookmarkStore();
  const favourites = [];
  try {
    for (const one of store?.bookmarks || []) if (String(one).startsWith(ROOT)) favourites.push(short(one));
  } catch {}
  return {
    open: open.map((flow) => short(flow?.path)).filter(Boolean),
    dirty: open.filter((flow) => flow?.isModified).map((flow) => short(flow.path)),
    active: short(activeWorkflow()?.path),
    favourites,
  };
}

function bookmarkStore() {
  return piniaStores()?.get("workflowBookmark") || null;
}

async function post(path, body) {
  const answer = await api.fetchApi(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data = {};
  try { data = await answer.json(); } catch {}
  return { ...data, ok: answer.ok && data.ok !== false };
}

async function list() {
  const answer = await api.fetchApi(`${API}/workflows`);
  const data = await answer.json().catch(() => null);
  if (!answer.ok || !data?.ok) throw new Error(data?.reason || t("the list could not be read"));
  const open = new Map(openWorkflows().map((flow) => [short(flow?.path), flow]));
  const active = short(activeWorkflow()?.path);
  const marks = bookmarkStore();
  const tagged = workflowTagMap();
  const files = data.files.map((one) => {
    const flow = open.get(one.path);
    return {
      tags: tagged.get(one.path) || [],
      ...one,
      name: baseName(one.path),
      folder: folderOf(one.path),
      app: /\.app\.json$/i.test(one.path),
      open: !!flow,
      active: one.path === active,
      dirty: !!flow?.isModified,
      favourite: !!marks?.isBookmarked?.(full(one.path)),
    };
  });
  listed = { folders: data.folders, files };
  return listed;
}

async function taken(path) {
  const now = await list();
  const want = path.toLowerCase();
  return now.files.some((one) => one.path.toLowerCase() === want)
    || now.folders.some((one) => one.toLowerCase() === want);
}

async function flowAt(path) {
  const flow = await workflowByPath(full(path), { fresh: true });
  if (!flow) throw new Error(t("{name} is no longer saved", { name: baseName(path) }));
  return flow;
}

async function renameFlow(from, to, check = true) {
  if (from === to) return;
  if (check && await taken(to)) throw new Error(t("{name} already exists there", { name: baseName(to) }));
  const flow = await flowAt(from);
  const key = `${from}\u0000${to}`;
  ownRenames.add(key);
  let result;
  try {
    result = await workflowStore().renameWorkflow(flow, full(to));
  } catch (error) {
    ownRenames.delete(key);
    throw error;
  }
  ownRenames.delete(key);
  if (result === false) throw new Error(t("{name} already exists there", { name: baseName(to) }));
  await post("/workflows/carry", { from, to }).catch(() => {});
  await queueTags(() => moveWorkflowTags(from, to));
}

async function moveFlows(paths, into) {
  const folder = String(into || "").replace(/^\/+|\/+$/g, "");
  let moved = 0;
  for (const path of paths) {
    const to = folder ? `${folder}/${path.split("/").pop()}` : path.split("/").pop();
    if (to === path) continue;
    await renameFlow(path, to);
    moved += 1;
  }
  changed();
  return moved;
}

async function closeIfOpen(flow) {
  if (!openWorkflows().includes(flow)) return true;
  if (activeWorkflow() !== flow) await openWorkflow(flow);
  if (activeWorkflow() !== flow) return false;
  await app.extensionManager.command.execute("Workspace.CloseWorkflow");
  return !openWorkflows().includes(flow);
}

async function removeFlows(paths) {
  let removed = 0;
  for (const path of paths) {
    const flow = await flowAt(path);
    if (!(await closeIfOpen(flow))) break;
    await workflowStore().deleteWorkflow(flow);
    removed += 1;
  }
  changed();
  return removed;
}

function freshId() {
  try { return crypto.randomUUID(); } catch {}
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16));
}

async function duplicate(path) {
  const answer = await api.fetchApi(`/userdata/${encodeURIComponent(full(path))}`);
  if (!answer.ok) throw new Error(t("{name} could not be read", { name: baseName(path) }));
  const text = await answer.text();
  let body = text;
  try {
    const data = JSON.parse(text);
    if (data && typeof data === "object" && typeof data.id === "string") data.id = freshId();
    body = JSON.stringify(data);
  } catch {}
  const folder = folderOf(path);
  const ending = path.match(/(\.app)?\.json$/i)?.[0] || ".json";
  const stem = baseName(path).replace(/\s*\(Copy(?: \d+)?\)$/, "");
  const now = await list();
  const have = new Set(now.files.map((one) => one.path.toLowerCase()));
  let copy = "";
  for (let n = 1; n < 1000; n += 1) {
    const name = `${stem} (Copy${n > 1 ? ` ${n}` : ""})${ending}`;
    copy = folder ? `${folder}/${name}` : name;
    if (!have.has(copy.toLowerCase())) break;
  }
  const made = await api.fetchApi(`/userdata/${encodeURIComponent(full(copy))}?overwrite=false`, {
    method: "POST", body, headers: { "Content-Type": "application/json" },
  });
  if (!made.ok) throw new Error(t("{name} could not be copied", { name: baseName(path) }));
  await workflowStore().syncWorkflows?.().catch(() => {});
  changed();
  return copy;
}

async function newWorkflow(folder) {
  const now = await list();
  const have = new Set(now.files.map((one) => one.path.toLowerCase()));
  const stem = t("Untitled");
  let path = "";
  for (let n = 1; n < 1000; n += 1) {
    const name = `${stem}${n > 1 ? ` ${n}` : ""}.json`;
    path = folder ? `${folder}/${name}` : name;
    if (!have.has(path.toLowerCase())) break;
  }
  const body = JSON.stringify({ id: freshId(), revision: 0, last_node_id: 0, last_link_id: 0,
                                nodes: [], links: [], groups: [], config: {}, extra: {}, version: 0.4 });
  const made = await api.fetchApi(`/userdata/${encodeURIComponent(full(path))}?overwrite=false`, {
    method: "POST", body, headers: { "Content-Type": "application/json" },
  });
  if (!made.ok) throw new Error(t("the workflow could not be made"));
  await workflowStore().syncWorkflows?.().catch(() => {});
  changed();
  return path;
}

async function organize(path) {
  const now = listed || await list();
  const was = folderOf(path);
  const answer = await organizeWorkflow({
    title: baseName(path), folder: was, folders: now.folders, tags: workflowTagMap().get(path) || [],
  });
  if (!answer) return path;
  let at = path;
  const want = String(answer.folder || "");
  if (want !== was) {
    if (want && !now.folders.some((one) => one.toLowerCase() === want.toLowerCase())) {
      await post("/workflows/folder", { action: "make", path: want });
    }
    at = want ? `${want}/${path.split("/").pop()}` : path.split("/").pop();
    await renameFlow(path, at);
  }
  await queueTags(() => setWorkflowTags(at, answer.tags));
  changed();
  return at;
}

async function makeFolder(path) {
  const answer = await post("/workflows/folder", { action: "make", path });
  if (!answer.ok) throw new Error(answer.exists ? t("{name} already exists there", { name: path.split("/").pop() })
    : answer.reason || t("the folder could not be made"));
  changed();
  return answer.path;
}

async function moveFolder(from, to) {
  const source = String(from || "").replace(/^\/+|\/+$/g, "");
  const target = String(to || "").replace(/^\/+|\/+$/g, "");
  if (!source || !target || source === target) return;
  if (target.startsWith(`${source}/`)) throw new Error(t("a folder cannot go inside itself"));
  if (await taken(target)) throw new Error(t("{name} already exists there", { name: target.split("/").pop() }));
  const inside = (listed || await list()).files.filter((one) => one.path.startsWith(`${source}/`));
  for (const one of inside) await renameFlow(one.path, `${target}${one.path.slice(source.length)}`, false);
  const answer = await post("/workflows/folder", { action: "move", path: source, to: target });
  if (!answer.ok) throw new Error(answer.reason || t("the folder could not be moved"));
  changed();
}

async function removeFolder(path) {
  const source = String(path || "").replace(/^\/+|\/+$/g, "");
  const now = await list();
  const inside = now.files.filter((one) => one.path.startsWith(`${source}/`)).map((one) => one.path);
  if (inside.length && (await removeFlows(inside)) < inside.length) return false;
  const answer = await post("/workflows/folder", { action: "remove", path: source });
  if (!answer.ok) throw new Error(answer.reason || t("the folder could not be removed"));
  changed();
  return true;
}

async function favourite(path, on) {
  const store = bookmarkStore();
  if (typeof store?.setBookmarked !== "function") return;
  await store.setBookmarked(full(path), !!on);
  changed();
}

function thumbUrl(path, stamp) {
  const query = new URLSearchParams({ path, v: String(stamp || 0) });
  return api.apiURL(`${API}/workflows/thumb?${query}`);
}

async function shape(path, stamp) {
  const query = new URLSearchParams({ path, v: String(Math.round(Number(stamp) || 0)) });
  const answer = await api.fetchApi(`${API}/workflows/shape?${query}`);
  const data = await answer.json().catch(() => null);
  return answer.ok && data?.ok ? data : null;
}

function readFile(file) {
  return new Promise((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result || ""));
    reader.onerror = () => fail(reader.error || new Error(t("the file could not be read")));
    reader.readAsDataURL(file);
  });
}

async function thumbFromFile(path, file) {
  if (!file || file.size > IMAGE_CAP) throw new Error(t("the image is too large"));
  const answer = await post("/workflows/thumb", { path, data: await readFile(file) });
  if (!answer.ok) throw new Error(answer.reason || t("the thumbnail could not be kept"));
  changed();
  return answer.thumb;
}

async function thumbFromImage(path, root, image) {
  const answer = await post("/workflows/thumb", { path, root, image });
  if (!answer.ok) throw new Error(answer.reason || t("the thumbnail could not be kept"));
  changed();
  return answer.thumb;
}

async function clearThumb(path) {
  const answer = await post("/workflows/thumb/remove", { path });
  if (!answer.ok) throw new Error(answer.reason || t("the thumbnail could not be removed"));
  changed();
}

function watch(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function shownImage(node) {
  const imgs = Array.isArray(node?.imgs) ? node.imgs : [];
  const index = Number.isInteger(node?.imageIndex) ? node.imageIndex : 0;
  const src = imgs[index]?.src || imgs[0]?.src;
  if (src) {
    try {
      const url = new URL(src, location.href);
      const filename = url.searchParams.get("filename");
      if (filename) {
        const subfolder = url.searchParams.get("subfolder") || "";
        return { root: url.searchParams.get("type") || "output",
                 image: subfolder ? `${subfolder}/${filename}` : filename };
      }
    } catch {}
  }
  try {
    const held = app.nodeOutputs?.[String(node?.id)]?.images;
    const one = Array.isArray(held) ? held[Math.min(index, held.length - 1)] || held[0] : null;
    if (one?.filename) {
      return { root: one.type || "output", image: one.subfolder ? `${one.subfolder}/${one.filename}` : one.filename };
    }
  } catch {}
  return null;
}

function savedActive() {
  const flow = activeWorkflow();
  if (!flow || flow.isTemporary || flow.isPersisted === false) return null;
  const path = short(flow.path);
  return path ? { flow, path } : null;
}

function thumbMenuItems(node) {
  const saved = savedActive();
  if (!saved) return [];
  const image = shownImage(node);
  if (!image) return [];
  return [{
    content: t("Use Image as Workflow Thumbnail"),
    callback: async () => {
      try {
        await thumbFromImage(saved.path, image.root, image.image);
        toast(t("Thumbnail set for {name}.", { name: baseName(saved.path) }), { kind: "ok" });
      } catch (error) {
        notify(t("Thumbnail not set"), String(error?.message || error));
      }
    },
  }];
}

function followHostMoves() {
  if (watching) return;
  const store = workflowStore();
  if (typeof store?.$onAction !== "function") return;
  watching = true;
  store.$onAction(({ name, args, after }) => {
    const flow = args?.[0];
    if (!flow || typeof flow !== "object" || flow.isTemporary) return;
    if (name === "renameWorkflow") {
      const from = short(flow.path);
      const to = short(args?.[1]);
      after((result) => {
        if (result === false || ownRenames.has(`${from}\u0000${to}`)) {
          changed();
          return;
        }
        if (from && to && from !== to) {
          post("/workflows/carry", { from, to }).catch(() => {});
          queueTags(() => moveWorkflowTags(from, to));
        }
        changed();
      });
    } else if (name === "deleteWorkflow") {
      const path = short(flow.path);
      after(() => {
        if (path) {
          post("/workflows/thumb/remove", { path }).catch(() => {});
          queueTags(() => dropWorkflowTags(path));
        }
        changed();
      });
    } else if (name === "saveWorkflow" || name === "syncWorkflows" || name === "closeWorkflow"
               || name === "openWorkflow" || name === "openWorkflowsInBackground") {
      after(changed);
    }
  });
  try {
    bookmarkStore()?.$subscribe?.(() => changed("marks"), { detached: true });
  } catch {}
  try {
    watchOrganizer(() => changed("files"));
  } catch {}
  try {
    store.$subscribe?.(() => changed("marks"), { detached: true });
  } catch {}
}

function programWorkflows() {
  return {
    list: () => list(),
    open: (path) => openWorkflow(full(path), { label: baseName(path) }),
    rename: async (path, to) => { await renameFlow(path, to); changed(); },
    move: (paths, into) => moveFlows([...paths], into),
    remove: (paths) => removeFlows([...paths]),
    duplicate: (path) => duplicate(path),
    create: (folder) => newWorkflow(String(folder || "")),
    organize: (path) => organize(String(path || "")),
    settled: () => tagWrites,
    makeFolder: (path) => makeFolder(String(path || "")),
    moveFolder: (from, to) => moveFolder(from, to),
    removeFolder: (path) => removeFolder(path),
    favourite: (path, on) => favourite(path, on),
    thumbUrl: (path, stamp) => thumbUrl(path, stamp),
    shape: (path, stamp) => shape(path, stamp),
    thumbFromFile: (path, file) => thumbFromFile(path, file),
    clearThumb: (path) => clearThumb(path),
    watch: (fn) => watch((now) => fn([...now])),
    marks: () => marks(),
    canFavourite: () => typeof bookmarkStore()?.setBookmarked === "function",
  };
}

export { programWorkflows, thumbMenuItems, followHostMoves };
