const VIEWS = ["list", "icons", "details"];

const SORTS = ["name", "modified", "size"];

const DRAG = "application/x-om-workflows";

const SIZE_MIN = 80;

const SIZE_MAX = 260;

const HOVER_WAIT = 450;

const BAD_NAME = /[\\/:*?"<>|]/;

const GLYPH = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath "
  + "fill='none' stroke='black' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.1' "
  + "d='M2.95 2.35h4.2c.57 0 .99.54.84 1.09l-.48 1.82a.87.87 0 01-.84.65h-4.2a.87.87 0 01-.84-1.09l.48-1.82a.87.87 0 01.84-.65Zm6.4 7h4.2c.57 0 .99.54.84 1.09l-.48 1.82a.87.87 0 01-.84.65h-4.2a.87.87 0 01-.84-1.09l.48-1.82a.87.87 0 01.84-.65ZM7.75 3.95c3.1 0-1.6 7.1 1.1 7.1'/%3E%3C/svg%3E";

const FOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath "
  + "fill='none' stroke='black' stroke-linejoin='round' stroke-width='1.2' "
  + "d='M1.7 4.1c0-.6.5-1.1 1.1-1.1h3.1l1.4 1.5h5.9c.6 0 1.1.5 1.1 1.1v6.6c0 .6-.5 1.1-1.1 1.1H2.8c-.6 0-1.1-.5-1.1-1.1Z'/%3E%3C/svg%3E";

const SEARCH_ART = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' "
  + "fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round'%3E%3Ccircle cx='11' "
  + "cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E";

const VIEW_ART = {
  list: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' "
    + "stroke='black' stroke-width='1.4' stroke-linecap='round'%3E%3Cpath d='M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h0M2.5 8h0M2.5 12h0'/%3E%3C/svg%3E",
  icons: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' "
    + "stroke='black' stroke-width='1.3'%3E%3Crect x='2' y='2' width='5' height='5' rx='1'/%3E%3Crect x='9' y='2' "
    + "width='5' height='5' rx='1'/%3E%3Crect x='2' y='9' width='5' height='5' rx='1'/%3E%3Crect x='9' y='9' "
    + "width='5' height='5' rx='1'/%3E%3C/svg%3E",
  details: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' "
    + "stroke='black' stroke-width='1.3' stroke-linecap='round'%3E%3Crect x='2' y='2.5' width='12' height='11' "
    + "rx='1.2'/%3E%3Cpath d='M2 6h12M6.5 6v7.5'/%3E%3C/svg%3E",
};

function keyOf(kind, path) {
  return `${kind}:${path}`;
}

function parentOf(path) {
  const at = path.lastIndexOf("/");
  return at < 0 ? "" : path.slice(0, at);
}

function leaf(path) {
  return path.split("/").pop();
}

function endingOf(path) {
  return path.match(/(\.app)?\.json$/i)?.[0] || ".json";
}

function joined(folder, name) {
  return folder ? `${folder}/${name}` : name;
}

function readColour(host, name, fallback) {
  const value = getComputedStyle(host).getPropertyValue(name).trim();
  return value || fallback;
}

function roundRect(g, x, y, w, h, r) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k);
  g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k);
  g.arcTo(x, y, x + w, y, k);
  g.closePath();
}

function drawShape(canvas, shape, colours) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return false;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const g = canvas.getContext("2d");
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, width, height);
  const pad = Math.max(2, Math.min(10, Math.min(width, height) * 0.08));
  const sw = Math.max(shape.w, 1);
  const sh = Math.max(shape.h, 1);
  const k = Math.min((width - pad * 2) / sw, (height - pad * 2) / sh);
  const ox = (width - sw * k) / 2;
  const oy = (height - sh * k) / 2;
  const at = (x, y) => [ox + x * k, oy + y * k];
  for (const [x, y, w, h, colour] of shape.groups) {
    const [px, py] = at(x, y);
    roundRect(g, px, py, w * k, h * k, 3);
    g.globalAlpha = 0.14;
    g.fillStyle = colour || colours.accent;
    g.fill();
    g.globalAlpha = 0.45;
    g.strokeStyle = colour || colours.accent;
    g.lineWidth = 1;
    g.stroke();
  }
  g.globalAlpha = 0.5;
  g.strokeStyle = colours.link;
  g.lineWidth = Math.max(0.75, Math.min(1.6, k * 5));
  const nodes = shape.nodes;
  for (const [from, to] of shape.links) {
    const a = nodes[from];
    const b = nodes[to];
    if (!a || !b) continue;
    const [ax, ay] = at(a[0] + a[2], a[1] + Math.min(a[3] / 2, 40));
    const [bx, by] = at(b[0], b[1] + Math.min(b[3] / 2, 40));
    const bend = Math.max(12, Math.abs(bx - ax) * 0.5);
    g.beginPath();
    g.moveTo(ax, ay);
    g.bezierCurveTo(ax + bend, ay, bx - bend, by, bx, by);
    g.stroke();
  }
  for (const [x, y, w, h, colour, mode] of nodes) {
    const [px, py] = at(x, y);
    const pw = Math.max(w * k, 1.5);
    const ph = Math.max(h * k, 1.5);
    const quiet = mode === 2 || mode === 4;
    g.globalAlpha = quiet ? 0.35 : 1;
    roundRect(g, px, py, pw, ph, Math.min(3, pw / 4));
    g.fillStyle = colour || colours.node;
    g.fill();
    const bar = Math.min(ph, Math.max(1, 30 * k));
    if (bar > 1.2) {
      g.save();
      g.clip();
      g.globalAlpha = quiet ? 0.2 : 0.55;
      g.fillStyle = colours.bar;
      g.fillRect(px, py, pw, bar);
      g.restore();
    }
    g.globalAlpha = quiet ? 0.3 : 0.7;
    g.strokeStyle = colours.edge;
    g.lineWidth = 0.75;
    g.stroke();
  }
  g.globalAlpha = 1;
  return true;
}

export const program = {
  open(api) {
    const wf = api.workflows;
    const t = (text, params) => (api.t ? api.t(text, params)
      : String(text).replace(/\{(\w+)\}/g, (_, name) => String(params?.[name] ?? "")));
    const tn = (count, one, other, params) => (api.tn ? api.tn(count, one, other, params)
      : t(count === 1 ? one : other, { count, ...params }));
    const win = api.window({ size: "manager", title: t("Workflows") });
    const viewLabel = { list: t("List"), icons: t("Icons"), details: t("Details") };
    const viewMenu = { list: t("List view"), icons: t("Icons view"), details: t("Details view") };
    const sortLabel = { name: t("Name"), modified: t("Modified"), size: t("Size") };
    const sortMenu = [
      ["name", false, t("Name, A to Z")], ["name", true, t("Name, Z to A")],
      ["modified", true, t("Modified, newest first")], ["modified", false, t("Modified, oldest first")],
      ["size", true, t("Size, largest first")], ["size", false, t("Size, smallest first")],
    ];
    const state = {
      files: [], folders: [], view: "list", size: 120, sort: "name", desc: false,
      cwd: "", term: "", open: new Set(), selected: new Set(), anchor: "", focus: "",
      loaded: false, failed: "", renaming: "", marks: "",
    };
    const shapes = new Map();
    const pendingShapes = new Map();
    let visible = [];
    let editing = false;
    let reloadDue = 0;
    let prefsDue = 0;
    let hoverTimer = 0;

    const shell = api.el("div", "wfm-shell");
    const top = api.el("div", "wfm-top");
    const search = api.el("div", "wfm-search");
    const find = api.el("input", "wfm-find");
    find.type = "text";
    find.placeholder = t("Search workflows");
    find.spellcheck = false;
    find.autocomplete = "off";
    find.setAttribute("aria-label", t("Search workflows"));
    const clear = api.el("button", "wfm-clear", "×");
    clear.type = "button";
    clear.hidden = true;
    clear.setAttribute("aria-label", t("Clear"));
    search.append(find, clear);

    const bar = api.el("div", "wfm-bar");
    const views = api.el("div", "wfm-views");
    views.setAttribute("role", "group");
    views.setAttribute("aria-label", t("View"));
    for (const key of VIEWS) {
      const button = api.el("button", "wfm-view");
      button.type = "button";
      button.dataset.view = key;
      button.title = viewLabel[key];
      button.setAttribute("aria-label", viewLabel[key]);
      button.style.setProperty("--wfm-art", `url("${VIEW_ART[key]}")`);
      views.appendChild(button);
    }
    const sortBox = api.el("button", "wfm-tool wfm-sort");
    sortBox.type = "button";
    const sizer = api.el("input", "wfm-sizer");
    sizer.type = "range";
    sizer.min = String(SIZE_MIN);
    sizer.max = String(SIZE_MAX);
    sizer.step = "2";
    sizer.setAttribute("aria-label", t("Icon size"));
    sizer.title = t("Icon size");
    const newFolder = api.el("button", "wfm-tool wfm-new", t("New folder"));
    newFolder.type = "button";
    const again = api.el("button", "wfm-tool wfm-again");
    again.type = "button";
    again.title = t("Refresh");
    again.setAttribute("aria-label", t("Refresh"));
    bar.append(views, sortBox, newFolder, again);

    const crumbs = api.el("nav", "wfm-crumbs");
    crumbs.setAttribute("aria-label", t("Folder"));
    const tagBar = api.el("div", "wfm-tagbar");
    tagBar.setAttribute("aria-label", t("Tags"));
    tagBar.hidden = true;
    top.append(search, tagBar, bar, crumbs);

    const body = api.el("div", "wfm-body");
    body.tabIndex = 0;
    const status = api.el("div", "wfm-status");
    const statusText = api.el("span", "wfm-status-text");
    status.append(statusText, sizer);
    const peek = api.el("div", "wfm-peek");
    peek.hidden = true;
    const picker = api.el("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    shell.append(top, body, status, peek, picker);
    win.body.appendChild(shell);

    const colours = () => ({
      accent: readColour(shell, "--om-host-accent", "#388bfd"),
      link: readColour(shell, "--om-muted", "#8b949e"),
      node: `color-mix(in srgb, ${readColour(shell, "--om-text", "#c9d1d9")} 16%, transparent)`,
      bar: readColour(shell, "--om-text", "#c9d1d9"),
      edge: `color-mix(in srgb, ${readColour(shell, "--om-text", "#c9d1d9")} 35%, transparent)`,
    });
    let palette = null;

    const savePrefs = () => {
      clearTimeout(prefsDue);
      prefsDue = setTimeout(() => {
        api.storage.set("prefs", {
          view: state.view, size: state.size, sort: state.sort, desc: state.desc,
          cwd: state.cwd, open: [...state.open].slice(0, 500),
        });
      }, 400);
    };

    const fileByPath = (path) => state.files.find((one) => one.path === path) || null;
    const childrenOf = (folder) => ({
      folders: state.folders.filter((one) => parentOf(one) === folder),
      files: state.files.filter((one) => one.folder === folder),
    });
    const holds = (folder) => state.files.filter((one) => one.path.startsWith(`${folder}/`)).length;

    const order = (list, kind) => {
      const by = state.sort;
      const sign = state.desc ? -1 : 1;
      const named = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      return [...list].sort((a, b) => {
        if (kind === "folder") return sign * named(leaf(a), leaf(b));
        if (by === "modified") return sign * ((a.modified || 0) - (b.modified || 0)) || named(a.name, b.name);
        if (by === "size") return sign * ((a.size || 0) - (b.size || 0)) || named(a.name, b.name);
        return sign * named(a.name, b.name);
      });
    };

    const asked = () => {
      const parts = state.term.toLowerCase().split(/\s+/).filter(Boolean);
      return {
        tags: parts.filter((word) => word.startsWith("#") && word.length > 1).map((word) => word.slice(1)),
        words: parts.filter((word) => !word.startsWith("#")),
      };
    };

    const matches = () => {
      const { tags, words } = asked();
      if (!words.length && !tags.length) return null;
      const tagged = (file) => tags.every((want) => file.tags.some((tag) => tag.toLowerCase().startsWith(want)));
      const said = (file) => words.every((word) => file.path.toLowerCase().includes(word)
        || file.tags.some((tag) => tag.toLowerCase().includes(word)));
      return {
        folders: tags.length ? [] : order(state.folders.filter((one) =>
          words.every((word) => leaf(one).toLowerCase().includes(word))), "folder"),
        files: order(state.files.filter((one) => tagged(one) && said(one)), "file"),
      };
    };

    const allTags = () => {
      const found = new Map();
      for (const file of state.files) for (const tag of file.tags) found.set(tag.toLowerCase(), tag);
      return [...found.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    };

    const toggleTag = (tag) => {
      const want = `#${tag.toLowerCase()}`;
      const parts = find.value.split(/\s+/).filter(Boolean);
      const has = parts.some((part) => part.toLowerCase() === want);
      const next = has ? parts.filter((part) => part.toLowerCase() !== want) : [...parts, `#${tag}`];
      find.value = next.join(" ");
      clear.hidden = !find.value;
      state.term = find.value.trim();
      paint();
      body.scrollTop = 0;
    };

    const paintTags = () => {
      const tags = allTags();
      tagBar.hidden = !tags.length;
      const { tags: on } = asked();
      tagBar.replaceChildren(...tags.map((tag) => {
        const chip = api.el("button", "wfm-chip", `#${tag}`);
        chip.type = "button";
        chip.dataset.tag = tag;
        chip.setAttribute("aria-pressed", on.includes(tag.toLowerCase()) ? "true" : "false");
        return chip;
      }));
    };

    const pills = (file) => {
      const box = api.el("span", "wfm-tags");
      for (const tag of file.tags.slice(0, 3)) {
        const pill = api.el("span", "wfm-tag", tag);
        pill.dataset.tag = tag;
        box.appendChild(pill);
      }
      if (file.tags.length > 3) box.appendChild(api.el("span", "wfm-tag wfm-tag-more", `+${file.tags.length - 3}`));
      return box;
    };

    const art = (file, small = false) => {
      const box = api.el("div", `wfm-art${small ? " wfm-art-small" : ""}`);
      if (file.thumb) {
        const img = api.el("img", "wfm-img");
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "";
        img.draggable = false;
        img.src = wf.thumbUrl(file.path, file.thumb);
        img.onerror = () => {
          img.remove();
          box.appendChild(silhouette(file));
        };
        box.appendChild(img);
      } else {
        box.appendChild(silhouette(file));
      }
      return box;
    };

    const glyph = () => api.el("span", "wfm-glyph");

    const paintShape = (canvas, file) => {
      const shape = shapes.get(file.path);
      if (!shape || !shape.count) {
        canvas.replaceWith(glyph());
        return;
      }
      palette = palette || colours();
      if (!drawShape(canvas, shape, palette)) requestAnimationFrame(() => drawShape(canvas, shape, palette));
    };

    const loadShape = (file) => {
      const key = `${file.path}\u0000${file.modified}`;
      if (pendingShapes.has(key)) return pendingShapes.get(key);
      const run = wf.shape(file.path, file.modified).then((shape) => {
        shapes.set(file.path, shape || { count: 0 });
        return shape;
      }).catch(() => {
        shapes.set(file.path, { count: 0 });
      });
      pendingShapes.set(key, run);
      return run;
    };

    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const canvas = entry.target;
        seen.unobserve(canvas);
        const file = fileByPath(canvas.dataset.path);
        if (!file) continue;
        loadShape(file).then(() => {
          if (canvas.isConnected) paintShape(canvas, file);
        });
      }
    }, { root: body, rootMargin: "200px" });

    const silhouette = (file) => {
      const canvas = api.el("canvas", "wfm-shape");
      canvas.dataset.path = file.path;
      const held = shapes.get(file.path);
      if (held) requestAnimationFrame(() => { if (canvas.isConnected) paintShape(canvas, file); });
      else seen.observe(canvas);
      return canvas;
    };

    const badges = (file) => {
      const marks = api.el("span", "wfm-marks");
      if (file.favourite) marks.appendChild(api.el("span", "wfm-star", "★"));
      if (file.dirty) {
        const dot = api.el("span", "wfm-dirty");
        dot.title = t("Unsaved changes");
        marks.appendChild(dot);
      } else if (file.open) {
        const dot = api.el("span", "wfm-opened");
        dot.title = t("Open");
        marks.appendChild(dot);
      }
      return marks;
    };

    const dated = (file) => (file.modified ? api.when(new Date(file.modified * 1000)) : "");

    const bindItem = (node, kind, path) => {
      const key = keyOf(kind, path);
      node.dataset.key = key;
      node.draggable = true;
      node.classList.toggle("wfm-on", state.selected.has(key));
      node.classList.toggle("wfm-focus", state.focus === key);
      if (kind === "file") {
        const file = fileByPath(path);
        node.classList.toggle("wfm-active", !!file?.active);
      }
    };

    const nameNode = (text, kind, path) => {
      const name = api.el("span", "wfm-name", text);
      name.title = path;
      if (state.renaming === keyOf(kind, path)) {
        requestAnimationFrame(() => startRename(name, kind, path));
      }
      return name;
    };

    const listRow = (kind, path, depth) => {
      const row = api.el("div", `wfm-row wfm-${kind}`);
      row.style.setProperty("--wfm-depth", String(depth));
      if (kind === "folder") {
        const shut = !state.open.has(path) && !state.term;
        const twist = api.el("span", "wfm-twist");
        twist.dataset.twist = "1";
        row.classList.toggle("wfm-shut", shut);
        row.append(twist, api.el("span", "wfm-folder-art"), nameNode(leaf(path), kind, path),
                   api.el("span", "wfm-count", String(holds(path))));
      } else {
        const file = fileByPath(path);
        row.append(art(file, true), nameNode(file.name, kind, path), pills(file), badges(file));
        if (state.term && file.folder) row.appendChild(api.el("span", "wfm-where", file.folder));
      }
      bindItem(row, kind, path);
      return row;
    };

    const paintList = () => {
      const box = api.el("div", "wfm-list");
      box.setAttribute("role", "tree");
      const found = matches();
      if (found) {
        for (const path of found.folders) { box.appendChild(listRow("folder", path, 0)); visible.push(keyOf("folder", path)); }
        for (const file of found.files) { box.appendChild(listRow("file", file.path, 0)); visible.push(keyOf("file", file.path)); }
        return box;
      }
      const favourites = order(state.files.filter((one) => one.favourite), "file");
      if (favourites.length) {
        box.appendChild(api.el("div", "wfm-head", t("Favourites")));
        for (const file of favourites) {
          const row = listRow("file", file.path, 0);
          row.classList.add("wfm-fav-row");
          row.appendChild(api.el("span", "wfm-where", file.folder));
          box.appendChild(row);
        }
        box.appendChild(api.el("div", "wfm-head", t("All workflows")));
      }
      const walk = (folder, depth) => {
        const here = childrenOf(folder);
        for (const path of order(here.folders, "folder")) {
          box.appendChild(listRow("folder", path, depth));
          visible.push(keyOf("folder", path));
          if (state.open.has(path)) walk(path, depth + 1);
        }
        for (const file of order(here.files, "file")) {
          box.appendChild(listRow("file", file.path, depth));
          visible.push(keyOf("file", file.path));
        }
      };
      walk("", 0);
      return box;
    };

    const folderCard = (path) => {
      const card = api.el("div", "wfm-card wfm-folder");
      const face = api.el("div", "wfm-face wfm-folder-face");
      const inside = state.files.filter((one) => one.path.startsWith(`${path}/`)).slice(0, 3);
      const stack = api.el("div", "wfm-stack");
      for (const file of inside) stack.appendChild(art(file));
      face.append(api.el("span", "wfm-folder-big"), stack);
      const label = api.el("div", "wfm-label");
      label.append(nameNode(leaf(path), "folder", path));
      card.append(face, label, api.el("div", "wfm-meta", tn(holds(path), "{count} workflow", "{count} workflows")));
      bindItem(card, "folder", path);
      return card;
    };

    const fileCard = (file) => {
      const card = api.el("div", "wfm-card wfm-file");
      const face = api.el("div", "wfm-face");
      face.append(art(file), badges(file));
      const label = api.el("div", "wfm-label");
      label.append(nameNode(file.name, "file", file.path));
      const meta = api.el("div", "wfm-meta", state.term && file.folder ? file.folder : dated(file));
      card.append(face, label, meta);
      if (file.tags.length) card.appendChild(pills(file));
      bindItem(card, "file", file.path);
      return card;
    };

    const paintIcons = () => {
      const grid = api.el("div", "wfm-grid");
      grid.style.setProperty("--wfm-size", `${state.size}px`);
      const found = matches();
      const here = found || childrenOf(state.cwd);
      for (const path of found ? found.folders : order(here.folders, "folder")) {
        grid.appendChild(folderCard(path));
        visible.push(keyOf("folder", path));
      }
      for (const file of found ? found.files : order(here.files, "file")) {
        grid.appendChild(fileCard(file));
        visible.push(keyOf("file", file.path));
      }
      return grid;
    };

    const paintDetails = () => {
      const table = api.el("div", "wfm-table");
      const head = api.el("div", "wfm-tr wfm-th");
      for (const key of SORTS) {
        const cell = api.el("button", `wfm-td wfm-col-${key}`, sortLabel[key]);
        cell.type = "button";
        cell.dataset.sort = key;
        if (state.sort === key) cell.dataset.dir = state.desc ? "desc" : "asc";
        head.appendChild(cell);
      }
      table.appendChild(head);
      const found = matches();
      const folderRow = (path, depth) => {
        const row = api.el("div", "wfm-tr wfm-folder");
        row.style.setProperty("--wfm-depth", String(depth));
        const name = api.el("div", "wfm-td wfm-col-name");
        const twist = api.el("span", "wfm-twist");
        twist.dataset.twist = "1";
        row.classList.toggle("wfm-shut", !state.open.has(path) && !found);
        name.append(twist, api.el("span", "wfm-folder-art"), nameNode(leaf(path), "folder", path));
        row.append(name, api.el("div", "wfm-td wfm-col-modified"),
                   api.el("div", "wfm-td wfm-col-size", tn(holds(path), "{count} item", "{count} items")));
        bindItem(row, "folder", path);
        table.appendChild(row);
        visible.push(keyOf("folder", path));
      };
      const fileRow = (file, depth, where) => {
        const row = api.el("div", "wfm-tr wfm-file");
        row.style.setProperty("--wfm-depth", String(depth));
        const name = api.el("div", "wfm-td wfm-col-name");
        name.append(art(file, true), nameNode(file.name, "file", file.path), pills(file), badges(file));
        if (where && file.folder) name.appendChild(api.el("span", "wfm-where", file.folder));
        row.append(name, api.el("div", "wfm-td wfm-col-modified", dated(file)),
                   api.el("div", "wfm-td wfm-col-size", api.bytes(file.size)));
        bindItem(row, "file", file.path);
        table.appendChild(row);
        return row;
      };
      if (found) {
        for (const path of found.folders) folderRow(path, 0);
        for (const file of found.files) {
          fileRow(file, 0, true);
          visible.push(keyOf("file", file.path));
        }
        return table;
      }
      const favourites = order(state.files.filter((one) => one.favourite), "file");
      if (favourites.length) {
        table.appendChild(api.el("div", "wfm-head", t("Favourites")));
        for (const file of favourites) fileRow(file, 0, true).classList.add("wfm-fav-row");
        table.appendChild(api.el("div", "wfm-head", t("All workflows")));
      }
      const walk = (folder, depth) => {
        const here = childrenOf(folder);
        for (const path of order(here.folders, "folder")) {
          folderRow(path, depth);
          if (state.open.has(path)) walk(path, depth + 1);
        }
        for (const file of order(here.files, "file")) {
          fileRow(file, depth, false);
          visible.push(keyOf("file", file.path));
        }
      };
      walk("", 0);
      return table;
    };

    const paintCrumbs = () => {
      crumbs.replaceChildren();
      crumbs.hidden = state.view !== "icons" || !!state.term;
      if (crumbs.hidden) return;
      const up = api.el("button", "wfm-up");
      up.type = "button";
      up.title = t("Up");
      up.setAttribute("aria-label", t("Up"));
      up.disabled = !state.cwd;
      up.dataset.go = parentOf(state.cwd);
      crumbs.appendChild(up);
      const parts = state.cwd ? state.cwd.split("/") : [];
      const steps = [["", t("Workflows")], ...parts.map((part, at) => [parts.slice(0, at + 1).join("/"), part])];
      steps.forEach(([path, label], at) => {
        if (at) crumbs.appendChild(api.el("span", "wfm-sep", "›"));
        const crumb = api.el("button", "wfm-crumb", label);
        crumb.type = "button";
        crumb.dataset.go = path;
        crumb.dataset.drop = path;
        if (at === steps.length - 1) crumb.setAttribute("aria-current", "page");
        crumbs.appendChild(crumb);
      });
    };

    const paintBar = () => {
      for (const button of views.children) {
        button.setAttribute("aria-pressed", button.dataset.view === state.view ? "true" : "false");
      }
      const sortName = sortLabel[state.sort] || sortLabel.name;
      sortBox.textContent = `${sortName} ${state.desc ? "↓" : "↑"}`;
      sortBox.title = t("Sort");
      sizer.hidden = state.view !== "icons";
      sizer.value = String(state.size);
      shell.dataset.view = state.view;
    };

    const paintStatus = () => {
      if (!state.loaded) {
        statusText.textContent = state.failed ? t("Not read: {reason}", { reason: state.failed }) : t("Reading workflows...");
        return;
      }
      const chosen = state.selected.size;
      const total = state.files.length;
      const flows = tn(total, "{count} workflow", "{count} workflows");
      const folders = tn(state.folders.length, "{count} folder", "{count} folders");
      statusText.textContent = chosen ? t("{count} selected", { count: chosen }) : `${flows}, ${folders}`;
    };

    const paint = () => {
      if (editing) return;
      const keep = body.scrollTop;
      visible = [];
      paintBar();
      paintTags();
      paintCrumbs();
      let made;
      if (!state.loaded) made = api.el("div", "wfm-empty", state.failed ? "" : "");
      else if (state.view === "icons") made = paintIcons();
      else if (state.view === "details") made = paintDetails();
      else made = paintList();
      if (state.loaded && !visible.length) {
        made = api.el("div", "wfm-empty", state.term ? t("Nothing matches that.") : t("No workflows here."));
      }
      body.replaceChildren(made);
      body.scrollTop = keep;
      paintStatus();
    };

    const reload = async () => {
      try {
        const listed = await wf.list();
        state.files = listed.files;
        state.folders = listed.folders;
        state.loaded = true;
        state.failed = "";
        const live = new Set([...state.files.map((one) => keyOf("file", one.path)),
                              ...state.folders.map((one) => keyOf("folder", one))]);
        for (const key of [...state.selected]) if (!live.has(key)) state.selected.delete(key);
        if (state.cwd && !state.folders.includes(state.cwd)) state.cwd = "";
        state.marks = JSON.stringify(wf.marks());
      } catch (error) {
        state.failed = String(error?.message || error);
      }
      paint();
    };

    const reloadSoon = () => {
      clearTimeout(reloadDue);
      reloadDue = setTimeout(reload, 200);
    };

    const remark = () => {
      const now = wf.marks();
      const text = JSON.stringify(now);
      if (text === state.marks) return;
      state.marks = text;
      const open = new Set(now.open);
      const dirty = new Set(now.dirty);
      const fav = new Set(now.favourites);
      for (const file of state.files) {
        file.open = open.has(file.path);
        file.dirty = dirty.has(file.path);
        file.active = file.path === now.active;
        file.favourite = fav.has(file.path);
      }
      paint();
    };

    const select = (key, event = null) => {
      if (event?.shiftKey && state.anchor) {
        const from = visible.indexOf(state.anchor);
        const to = visible.indexOf(key);
        if (from >= 0 && to >= 0) {
          if (!event.ctrlKey && !event.metaKey) state.selected.clear();
          for (const one of visible.slice(Math.min(from, to), Math.max(from, to) + 1)) state.selected.add(one);
        }
      } else if (event?.ctrlKey || event?.metaKey) {
        if (state.selected.has(key)) state.selected.delete(key);
        else state.selected.add(key);
        state.anchor = key;
      } else {
        state.selected = new Set([key]);
        state.anchor = key;
      }
      state.focus = key;
      for (const node of body.querySelectorAll("[data-key]")) {
        node.classList.toggle("wfm-on", state.selected.has(node.dataset.key));
        node.classList.toggle("wfm-focus", node.dataset.key === state.focus);
      }
      paintStatus();
    };

    const chosen = () => {
      const files = [];
      const folders = [];
      for (const key of state.selected) {
        const at = key.indexOf(":");
        const kind = key.slice(0, at);
        const path = key.slice(at + 1);
        if (kind === "file") files.push(path);
        else folders.push(path);
      }
      return { files, folders };
    };

    const fail = (title, error) => api.notify(title, String(error?.message || error));

    const enter = (folder) => {
      state.cwd = folder;
      state.selected.clear();
      state.focus = "";
      savePrefs();
      paint();
      body.scrollTop = 0;
    };

    const openKey = async (key) => {
      const at = key.indexOf(":");
      const kind = key.slice(0, at);
      const path = key.slice(at + 1);
      if (kind === "folder") {
        if (state.view !== "icons") {
          if (state.open.has(path)) state.open.delete(path);
          else state.open.add(path);
          savePrefs();
          paint();
        } else {
          enter(path);
        }
        return;
      }
      await wf.open(path);
    };

    const checkName = (name) => {
      const text = name.trim();
      if (!text) return "";
      if (BAD_NAME.test(text) || text === "." || text === "..") {
        api.notify(t("Not renamed"), t("A name cannot hold {chars}", { chars: '/ \\ : * ? " < > |' }));
        return "";
      }
      return text;
    };

    const startRename = (nameEl, kind, path) => {
      state.renaming = "";
      if (!nameEl.isConnected) return;
      const file = kind === "file" ? fileByPath(path) : null;
      const before = file ? file.name : leaf(path);
      const input = api.el("input", "wfm-rename");
      input.value = before;
      input.spellcheck = false;
      input.setAttribute("aria-label", t("Name"));
      nameEl.replaceWith(input);
      input.focus();
      input.select();
      editing = true;
      let done = false;
      const finish = async (commit) => {
        if (done) return;
        done = true;
        editing = false;
        const name = commit ? checkName(input.value) : "";
        if (!name || name === before) {
          paint();
          return;
        }
        try {
          if (kind === "file") {
            const to = joined(file.folder, `${name}${endingOf(path)}`);
            await wf.rename(path, to);
            state.selected = new Set([keyOf("file", to)]);
            state.focus = keyOf("file", to);
          } else {
            const to = joined(parentOf(path), name);
            await wf.moveFolder(path, to);
            if (state.open.has(path)) { state.open.delete(path); state.open.add(to); }
            if (state.cwd === path || state.cwd.startsWith(`${path}/`)) state.cwd = to + state.cwd.slice(path.length);
            state.selected = new Set([keyOf("folder", to)]);
            state.focus = keyOf("folder", to);
            savePrefs();
          }
        } catch (error) {
          fail(t("Not renamed"), error);
        }
        await reload();
      };
      input.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") finish(true);
        else if (event.key === "Escape") finish(false);
      });
      input.addEventListener("blur", () => finish(true));
      input.addEventListener("pointerdown", (event) => event.stopPropagation());
      input.addEventListener("dblclick", (event) => event.stopPropagation());
    };

    const rename = (key) => {
      const node = body.querySelector(`[data-key="${CSS.escape(key)}"] .wfm-name`);
      const at = key.indexOf(":");
      if (node) startRename(node, key.slice(0, at), key.slice(at + 1));
    };

    const makeFolder = async (inside) => {
      const taken = new Set(state.folders.map((one) => one.toLowerCase()));
      let name = t("New folder");
      for (let n = 2; taken.has(joined(inside, name).toLowerCase()); n += 1) name = t("New folder {count}", { count: n });
      try {
        const made = await wf.makeFolder(joined(inside, name));
        if (inside) state.open.add(inside);
        state.renaming = keyOf("folder", made);
        state.selected = new Set([state.renaming]);
        state.focus = state.renaming;
        await reload();
      } catch (error) {
        fail(t("Folder not made"), error);
      }
    };

    const makeWorkflow = async (inside) => {
      try {
        const made = await wf.create(inside);
        await wf.open(made);
        if (inside) state.open.add(inside);
        state.renaming = keyOf("file", made);
        state.selected = new Set([state.renaming]);
        state.focus = state.renaming;
        await reload();
      } catch (error) {
        fail(t("Workflow not made"), error);
      }
    };

    const organize = async (path) => {
      try {
        const at = await wf.organize(path);
        await wf.settled?.();
        state.selected = new Set([keyOf("file", at)]);
        state.focus = keyOf("file", at);
        await reload();
      } catch (error) {
        fail(t("Not saved"), error);
      }
    };

    const removeChosen = async () => {
      const { files, folders } = chosen();
      if (!files.length && !folders.length) return;
      const inside = folders.reduce((sum, one) => sum + holds(one), 0);
      const count = files.length + folders.length;
      const what = count === 1
        ? `"${files.length ? fileByPath(files[0])?.name : leaf(folders[0])}"`
        : tn(count, "{count} item", "{count} items");
      const text = inside
        ? tn(inside, "Delete {what} and the {count} workflow inside? This cannot be undone.",
              "Delete {what} and the {count} workflows inside? This cannot be undone.", { what })
        : t("Delete {what}? This cannot be undone.", { what });
      if (!(await api.confirm(t("Delete"), text, t("Delete"), true))) return;
      try {
        if (files.length) await wf.remove(files);
        for (const folder of folders.sort((a, b) => b.length - a.length)) await wf.removeFolder(folder);
      } catch (error) {
        fail(t("Not deleted"), error);
      }
      state.selected.clear();
      await reload();
    };

    const moveInto = async (keys, folder) => {
      const files = [];
      const folders = [];
      for (const key of keys) {
        const at = key.indexOf(":");
        const path = key.slice(at + 1);
        if (key.startsWith("file:")) {
          if (parentOf(path) !== folder) files.push(path);
        } else if (path !== folder && parentOf(path) !== folder && !folder.startsWith(`${path}/`)) {
          folders.push(path);
        }
      }
      if (!files.length && !folders.length) return;
      try {
        if (files.length) await wf.move(files, folder);
        for (const path of folders) {
          const to = joined(folder, leaf(path));
          await wf.moveFolder(path, to);
          if (state.open.has(path)) { state.open.delete(path); state.open.add(to); }
        }
        if (folder) state.open.add(folder);
        savePrefs();
        const count = files.length + folders.length;
        api.toast(tn(count, "Moved {count} item to {folder}.", "Moved {count} items to {folder}.",
                      { folder: folder || t("Workflows") }), { kind: "ok" });
      } catch (error) {
        fail(t("Not moved"), error);
      }
      state.selected.clear();
      await reload();
    };

    const askMove = async (keys) => {
      const start = state.view !== "icons" ? "" : state.cwd;
      const answer = await api.ask(t("Move to folder"), start, t("Move"));
      if (answer === null || answer === undefined) return;
      const folder = String(answer).trim().replace(/^\/+|\/+$/g, "");
      if (folder && folder.split("/").some((part) => !checkName(part))) return;
      if (folder && !state.folders.includes(folder)) {
        try {
          await wf.makeFolder(folder);
        } catch (error) {
          fail(t("Not moved"), error);
          return;
        }
      }
      await moveInto(keys, folder);
    };

    const pickThumb = (path) => {
      picker.value = "";
      picker.onchange = async () => {
        const file = picker.files?.[0];
        if (!file) return;
        try {
          await wf.thumbFromFile(path, file);
          await reload();
        } catch (error) {
          fail(t("Thumbnail not set"), error);
        }
      };
      picker.click();
    };

    const menuAt = (event, items) => {
      const spot = api.el("div", "wfm-spot");
      spot.style.cssText = `position: fixed; left: ${event.clientX}px; top: ${event.clientY}px; `
        + "width: 1px; height: 1px; pointer-events: none;";
      document.body.appendChild(spot);
      api.menu(spot, items);
      setTimeout(() => spot.remove(), 0);
    };

    const itemMenu = (event, key) => {
      if (!state.selected.has(key)) select(key);
      const { files, folders } = chosen();
      const many = files.length + folders.length > 1;
      const items = [];
      if (many) {
        if (files.length) items.push({ label: t("Open {count}", { count: files.length }), fn: async () => { for (const path of files) await wf.open(path); } });
        items.push({ label: t("Move to..."), fn: () => askMove([...state.selected]) });
        items.push({ label: tn(files.length + folders.length, "Delete {count} item", "Delete {count} items"), danger: true, fn: removeChosen });
        menuAt(event, items);
        return;
      }
      if (folders.length) {
        const path = folders[0];
        items.push({ label: t("Open"), fn: () => openKey(key) });
        items.push({ label: t("New workflow here"), fn: () => makeWorkflow(path) });
        items.push({ label: t("New folder inside"), fn: () => makeFolder(path) });
        items.push({ label: t("Rename"), fn: () => rename(key) });
        items.push({ label: t("Move to..."), fn: () => askMove([key]) });
        items.push({ label: t("Delete"), danger: true, fn: removeChosen });
        menuAt(event, items);
        return;
      }
      const file = fileByPath(files[0]);
      if (!file) return;
      items.push({ label: t("Open"), fn: () => wf.open(file.path) });
      items.push({ label: t("Rename"), fn: () => rename(key) });
      items.push({ label: t("Duplicate"), fn: async () => {
        try {
          const copy = await wf.duplicate(file.path);
          state.selected = new Set([keyOf("file", copy)]);
          state.focus = keyOf("file", copy);
          await reload();
        } catch (error) {
          fail(t("Not duplicated"), error);
        }
      } });
      items.push({ label: t("Move to..."), fn: () => askMove([key]) });
      items.push({ label: t("Folder and tags..."), fn: () => organize(file.path) });
      if (wf.canFavourite()) {
        items.push({ label: file.favourite ? t("Remove from favourites") : t("Add to favourites"),
                     fn: () => wf.favourite(file.path, !file.favourite).then(reload) });
      }
      items.push({ label: t("Thumbnail from image file..."), fn: () => pickThumb(file.path) });
      if (file.thumb) {
        items.push({ label: t("Remove thumbnail"), fn: () => wf.clearThumb(file.path).then(reload).catch((error) => fail(t("Not removed"), error)) });
      }
      items.push({ label: t("Delete"), danger: true, fn: removeChosen });
      menuAt(event, items);
    };

    const blankMenu = (event) => {
      const inside = state.view !== "icons" ? "" : state.cwd;
      menuAt(event, [
        { label: t("New workflow"), fn: () => makeWorkflow(inside) },
        { label: t("New folder"), fn: () => makeFolder(inside) },
        { label: t("Refresh"), fn: reload },
        ...VIEWS.filter((key) => key !== state.view).map((key) => ({
          label: viewMenu[key], fn: () => setView(key),
        })),
      ]);
    };

    const setView = (view) => {
      state.view = view;
      savePrefs();
      paint();
    };

    const showPeek = (node, file) => {
      peek.replaceChildren(art(file));
      peek.appendChild(api.el("div", "wfm-peek-name", file.name));
      const note = [file.folder || t("Workflows"), dated(file), api.bytes(file.size)].filter(Boolean).join(" · ");
      peek.appendChild(api.el("div", "wfm-peek-note", note));
      peek.hidden = false;
      const rect = node.getBoundingClientRect();
      const room = shell.getBoundingClientRect();
      const wide = peek.offsetWidth;
      const tall = peek.offsetHeight;
      let left = rect.right + 8;
      if (left + wide > window.innerWidth - 8) left = Math.max(8, rect.left - wide - 8);
      let topAt = Math.min(rect.top, window.innerHeight - tall - 8);
      topAt = Math.max(8, topAt);
      peek.style.left = `${left - room.left}px`;
      peek.style.top = `${topAt - room.top}px`;
    };

    const hidePeek = () => {
      clearTimeout(hoverTimer);
      peek.hidden = true;
    };

    body.addEventListener("pointerover", (event) => {
      const node = event.target.closest?.("[data-key]");
      if (!node || state.view === "icons") return;
      const key = node.dataset.key;
      if (!key.startsWith("file:")) { hidePeek(); return; }
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        const file = fileByPath(key.slice(5));
        if (file && node.isConnected && node.matches(":hover")) showPeek(node, file);
      }, HOVER_WAIT);
    });
    body.addEventListener("pointerleave", hidePeek);
    body.addEventListener("scroll", hidePeek, { passive: true });

    tagBar.addEventListener("click", (event) => {
      const chip = event.target.closest?.("[data-tag]");
      if (chip) toggleTag(chip.dataset.tag);
    });

    body.addEventListener("click", (event) => {
      const node = event.target.closest?.("[data-key]");
      if (event.target.closest?.(".wfm-rename")) return;
      const pill = event.target.closest?.(".wfm-tag[data-tag]");
      if (pill) {
        toggleTag(pill.dataset.tag);
        return;
      }
      if (!node) {
        const sort = event.target.closest?.("[data-sort]");
        if (sort) {
          if (state.sort === sort.dataset.sort) state.desc = !state.desc;
          else { state.sort = sort.dataset.sort; state.desc = state.sort !== "name"; }
          savePrefs();
          paint();
          return;
        }
        state.selected.clear();
        state.focus = "";
        paint();
        return;
      }
      const key = node.dataset.key;
      if (state.view === "details" && event.target.closest?.("[data-twist]")) {
        select(key);
        openKey(key);
        return;
      }
      if (state.view === "list" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
        select(key);
        openKey(key);
        return;
      }
      select(key, event);
    });

    body.addEventListener("dblclick", (event) => {
      const node = event.target.closest?.("[data-key]");
      if (!node || state.view === "list" || event.target.closest?.("[data-twist]")) return;
      openKey(node.dataset.key);
    });

    body.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      hidePeek();
      const node = event.target.closest?.("[data-key]");
      if (node) itemMenu(event, node.dataset.key);
      else blankMenu(event);
    });

    const dropTarget = (target) => {
      const crumb = target.closest?.("[data-drop]");
      if (crumb) return crumb.dataset.drop;
      const node = target.closest?.("[data-key]");
      if (node?.dataset.key.startsWith("folder:")) return node.dataset.key.slice(7);
      if (target.closest?.(".wfm-body")) return state.view !== "icons" ? "" : state.cwd;
      return null;
    };

    let dragging = null;

    shell.addEventListener("dragstart", (event) => {
      const node = event.target.closest?.("[data-key]");
      if (!node) return;
      hidePeek();
      const key = node.dataset.key;
      if (!state.selected.has(key)) select(key);
      dragging = [...state.selected];
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData(DRAG, JSON.stringify(dragging));
      event.dataTransfer.setData("text/plain", dragging.map((one) => one.slice(one.indexOf(":") + 1)).join("\n"));
      shell.classList.add("wfm-dragging");
    });

    shell.addEventListener("dragend", () => {
      dragging = null;
      shell.classList.remove("wfm-dragging");
      for (const node of shell.querySelectorAll(".wfm-over")) node.classList.remove("wfm-over");
    });

    shell.addEventListener("dragover", (event) => {
      if (!dragging) return;
      const folder = dropTarget(event.target);
      for (const node of shell.querySelectorAll(".wfm-over")) node.classList.remove("wfm-over");
      if (folder === null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      const mark = event.target.closest?.("[data-drop], .wfm-folder[data-key]");
      if (mark) mark.classList.add("wfm-over");
    });

    shell.addEventListener("drop", (event) => {
      if (!dragging) return;
      const folder = dropTarget(event.target);
      if (folder === null) return;
      event.preventDefault();
      const keys = dragging;
      dragging = null;
      shell.classList.remove("wfm-dragging");
      moveInto(keys, folder);
    });

    crumbs.addEventListener("click", (event) => {
      const go = event.target.closest?.("[data-go]");
      if (go && !go.disabled) enter(go.dataset.go);
    });

    views.addEventListener("click", (event) => {
      const button = event.target.closest?.("[data-view]");
      if (button) setView(button.dataset.view);
    });

    sortBox.addEventListener("click", () => {
      api.menu(sortBox, sortMenu.map(([key, desc, label]) => ({
        label,
        fn: () => { state.sort = key; state.desc = desc; savePrefs(); paint(); },
      })));
    });

    sizer.addEventListener("input", () => {
      state.size = Number(sizer.value) || 120;
      body.querySelector(".wfm-grid")?.style.setProperty("--wfm-size", `${state.size}px`);
      savePrefs();
    });

    newFolder.addEventListener("click", () => makeFolder(state.view !== "icons" ? "" : state.cwd));
    again.addEventListener("click", reload);

    let typing = 0;
    find.addEventListener("input", () => {
      clear.hidden = !find.value;
      clearTimeout(typing);
      typing = setTimeout(() => {
        state.term = find.value.trim();
        hidePeek();
        paint();
        body.scrollTop = 0;
      }, 120);
    });
    clear.addEventListener("click", () => {
      find.value = "";
      clear.hidden = true;
      state.term = "";
      paint();
      find.focus();
    });
    find.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" && visible.length) {
        event.preventDefault();
        select(visible[0]);
        body.focus();
      } else if (event.key === "Escape" && find.value) {
        event.stopPropagation();
        clear.click();
      }
    });

    const columns = () => {
      const grid = body.querySelector(".wfm-grid");
      if (!grid) return 1;
      return Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    };

    body.addEventListener("keydown", (event) => {
      if (event.target !== body) return;
      const at = visible.indexOf(state.focus);
      const step = (by) => {
        if (!visible.length) return;
        const next = visible[Math.max(0, Math.min(visible.length - 1, (at < 0 ? 0 : at + by)))];
        select(next, event.shiftKey ? { shiftKey: true } : null);
        body.querySelector(`[data-key="${CSS.escape(next)}"]`)?.scrollIntoView({ block: "nearest" });
      };
      const grid = state.view === "icons";
      if (event.key === "ArrowDown") { event.preventDefault(); step(grid ? columns() : 1); }
      else if (event.key === "ArrowUp") { event.preventDefault(); step(grid ? -columns() : -1); }
      else if (event.key === "ArrowRight" && grid) { event.preventDefault(); step(1); }
      else if (event.key === "ArrowLeft" && grid) { event.preventDefault(); step(-1); }
      else if (event.key === "ArrowRight" && state.focus.startsWith("folder:")) {
        event.preventDefault();
        const path = state.focus.slice(7);
        if (!state.open.has(path)) { state.open.add(path); savePrefs(); paint(); }
      } else if (event.key === "ArrowLeft" && state.view !== "icons") {
        event.preventDefault();
        const path = state.focus.slice(state.focus.indexOf(":") + 1);
        if (state.focus.startsWith("folder:") && state.open.has(path)) {
          state.open.delete(path);
          savePrefs();
          paint();
        } else if (parentOf(path)) {
          select(keyOf("folder", parentOf(path)));
        }
      } else if (event.key === "Enter" && state.focus) { event.preventDefault(); openKey(state.focus); }
      else if (event.key === "F2" && state.focus) { event.preventDefault(); rename(state.focus); }
      else if (event.key === "Delete" && state.selected.size) { event.preventDefault(); removeChosen(); }
      else if ((event.key === "Backspace" || (event.altKey && event.key === "ArrowUp")) && state.cwd && state.view === "icons") {
        event.preventDefault();
        enter(parentOf(state.cwd));
      } else if (event.key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        state.selected = new Set(visible);
        paint();
      } else {
        return;
      }
      event.stopPropagation();
    });

    shell.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      event.stopPropagation();
    });

    const stopWatch = wf.watch((kinds) => {
      if (kinds.includes("files")) reloadSoon();
      else if (kinds.includes("marks")) remark();
    });

    const sized = new ResizeObserver(() => { palette = null; });
    sized.observe(shell);

    win.onClose(() => {
      stopWatch?.();
      seen.disconnect();
      sized.disconnect();
      clearTimeout(reloadDue);
      clearTimeout(prefsDue);
      clearTimeout(hoverTimer);
    });

    api.style(`
      .wfm-shell { position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0;
        height: 100%; container: wfm-shell / inline-size; }
      .wfm-top { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 10px 12px 8px;
        border-bottom: 1px solid var(--om-border); }
      .wfm-search { position: relative; }
      .wfm-search::before { content: ""; position: absolute; left: 12px; top: 50%; width: 14px;
        height: 14px; transform: translateY(-50%); pointer-events: none; background: currentColor;
        opacity: .5; -webkit-mask: url("${SEARCH_ART}") center / contain no-repeat;
        mask: url("${SEARCH_ART}") center / contain no-repeat; }
      .wfm-find { width: 100%; height: 34px; box-sizing: border-box; padding: 0 34px 0 34px;
        border: 1px solid var(--om-border); border-radius: 8px; outline: none;
        background: var(--om-input); color: var(--om-text); font: inherit; font-size: 13px; }
      .wfm-find:focus { border-color: var(--om-host-accent, #388bfd);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--om-host-accent, #388bfd) 22%, transparent); }
      .wfm-clear { position: absolute; right: 5px; top: 50%; transform: translateY(-50%); width: 24px;
        height: 24px; padding: 0; border: 0; border-radius: 6px; background: transparent;
        color: var(--om-muted); font-size: 16px; line-height: 1; cursor: pointer; }
      .wfm-clear:hover { background: var(--om-hover); color: var(--om-text); }
      .wfm-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; }
      .wfm-views { display: inline-flex; padding: 2px; gap: 2px; border: 1px solid var(--om-border);
        border-radius: 7px; }
      .wfm-view { width: 26px; height: 22px; padding: 0; border: 0; border-radius: 5px;
        background: transparent; color: var(--om-muted); cursor: pointer; position: relative; }
      .wfm-view::before { content: ""; position: absolute; inset: 4px 6px; background: currentColor;
        -webkit-mask: var(--wfm-art) center / contain no-repeat; mask: var(--wfm-art) center / contain no-repeat; }
      .wfm-view:hover { color: var(--om-text); background: var(--om-hover); }
      .wfm-view[aria-pressed="true"] { color: var(--om-text);
        background: color-mix(in srgb, var(--om-text) 14%, transparent); }
      .wfm-tool { height: 26px; padding: 0 9px; border: 1px solid var(--om-border); border-radius: 6px;
        background: transparent; color: var(--om-text); font: inherit; cursor: pointer;
        white-space: nowrap; }
      .wfm-tool:hover { background: var(--om-hover); }
      .wfm-new { margin-left: auto; }
      .wfm-again { width: 26px; padding: 0; position: relative; }
      .wfm-again::before { content: "↻"; font-size: 14px; }
      .wfm-sizer { width: 90px; height: 14px; margin: 0; accent-color: var(--om-host-accent, #388bfd); }
      .wfm-sizer[hidden] { display: none; }
      .wfm-crumbs { display: flex; align-items: center; gap: 2px; min-width: 0; overflow: hidden;
        font-size: 12px; }
      .wfm-crumbs[hidden] { display: none; }
      .wfm-up { flex: none; width: 24px; height: 22px; margin-right: 4px; padding: 0;
        border: 1px solid var(--om-border); border-radius: 5px; background: transparent;
        color: var(--om-text); cursor: pointer; }
      .wfm-up::before { content: "↑"; }
      .wfm-up:disabled { opacity: .35; cursor: default; }
      .wfm-crumb { min-width: 0; max-width: 160px; overflow: hidden; text-overflow: ellipsis;
        white-space: nowrap; padding: 2px 6px; border: 1px solid transparent; border-radius: 5px;
        background: transparent; color: var(--om-muted); font: inherit; cursor: pointer; }
      .wfm-crumb:hover { color: var(--om-text); background: var(--om-hover); }
      .wfm-crumb[aria-current="page"] { color: var(--om-text); font-weight: 600; }
      .wfm-sep { opacity: .4; }
      .wfm-body { flex: 1; min-height: 0; overflow-y: auto; outline: none; padding: 6px; }
      .wfm-status { flex: none; display: flex; align-items: center; gap: 10px; min-height: 18px;
        padding: 4px 12px; font-size: 11px; border-top: 1px solid var(--om-border); }
      .wfm-status-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;
        white-space: nowrap; opacity: .65; }
      .wfm-empty { padding: 28px 12px; text-align: center; opacity: .6; }
      .wfm-head { margin: 10px 8px 4px; font-size: 10px; letter-spacing: .05em;
        text-transform: uppercase; opacity: .5; }
      .wfm-head:first-child { margin-top: 4px; }
      .wfm-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .wfm-rename { min-width: 0; flex: 1; height: 22px; box-sizing: border-box; padding: 0 6px;
        border: 1px solid var(--om-host-accent, #388bfd); border-radius: 4px; outline: none;
        background: var(--om-input); color: var(--om-text); font: inherit; }
      .wfm-on { background: color-mix(in srgb, var(--om-host-accent, #388bfd) 16%, transparent);
        border-color: color-mix(in srgb, var(--om-host-accent, #388bfd) 45%, transparent) !important; }
      .wfm-focus { outline: 1px solid color-mix(in srgb, var(--om-host-accent, #388bfd) 60%, transparent);
        outline-offset: -1px; }
      .wfm-body:not(:focus-within) .wfm-focus { outline: none; }
      .wfm-over { background: color-mix(in srgb, var(--om-host-accent, #388bfd) 26%, transparent) !important;
        border-color: var(--om-host-accent, #388bfd) !important; }
      .wfm-tagbar { display: flex; gap: 4px; flex-wrap: wrap; max-height: 52px; overflow-y: auto; }
      .wfm-tagbar[hidden] { display: none; }
      .wfm-chip { padding: 1px 8px; border: 1px solid var(--om-border); border-radius: 999px;
        background: transparent; color: var(--om-muted); font: inherit; font-size: 11px; cursor: pointer; }
      .wfm-chip:hover { color: var(--om-text); background: var(--om-hover); }
      .wfm-chip[aria-pressed="true"] { color: var(--om-text);
        background: color-mix(in srgb, var(--om-host-accent, #388bfd) 18%, transparent);
        border-color: color-mix(in srgb, var(--om-host-accent, #388bfd) 50%, transparent); }
      .wfm-tags { display: inline-flex; gap: 3px; flex: none; min-width: 0; overflow: hidden; }
      .wfm-card > .wfm-tags { flex-wrap: wrap; }
      .wfm-tag { max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        padding: 0 6px; border-radius: 999px; font-size: 10px; line-height: 15px; cursor: pointer;
        background: color-mix(in srgb, var(--om-host-accent, #388bfd) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--om-host-accent, #388bfd) 40%, transparent); }
      .wfm-tag:hover { background: color-mix(in srgb, var(--om-host-accent, #388bfd) 28%, transparent); }
      .wfm-tag-more { cursor: default; opacity: .7; }
      .wfm-marks { display: inline-flex; align-items: center; gap: 5px; flex: none; }
      .wfm-star { color: var(--om-host-accent, #388bfd); font-size: 11px; }
      .wfm-opened, .wfm-dirty { width: 7px; height: 7px; border-radius: 50%;
        background: color-mix(in srgb, var(--om-text) 55%, transparent); }
      .wfm-dirty { background: var(--om-host-accent, #388bfd); }
      .wfm-where { flex: none; max-width: 40%; margin-left: auto; overflow: hidden; text-overflow: ellipsis;
        white-space: nowrap; font-size: 11px; opacity: .5; }
      .wfm-art { position: relative; display: flex; align-items: center; justify-content: center;
        overflow: hidden; background: color-mix(in srgb, var(--om-text) 5%, transparent); }
      .wfm-img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .wfm-shape { width: 100%; height: 100%; display: block; }
      .wfm-glyph { width: 42%; height: 42%; max-width: 56px; max-height: 56px; background: currentColor;
        opacity: .35; -webkit-mask: url("${GLYPH}") center / contain no-repeat;
        mask: url("${GLYPH}") center / contain no-repeat; }
      .wfm-art-small { flex: none; width: 36px; height: 27px; border-radius: 4px;
        border: 1px solid color-mix(in srgb, var(--om-text) 10%, transparent); }
      .wfm-art-small .wfm-glyph { width: 70%; height: 70%; }
      .wfm-folder-art { flex: none; width: 16px; height: 16px; background: currentColor; opacity: .7;
        -webkit-mask: url("${FOLDER}") center / contain no-repeat; mask: url("${FOLDER}") center / contain no-repeat; }
      .wfm-list { display: flex; flex-direction: column; gap: 1px; }
      .wfm-row { display: flex; align-items: center; gap: 8px; min-height: 30px; box-sizing: border-box;
        padding: 3px 8px 3px calc(8px + var(--wfm-depth, 0) * 16px); border: 1px solid transparent;
        border-radius: 6px; font-size: 13px; cursor: pointer; user-select: none; }
      .wfm-row:hover { background: var(--om-hover); }
      .wfm-row.wfm-active .wfm-name { font-weight: 600; color: var(--om-host-accent, #388bfd); }
      .wfm-twist { flex: none; width: 12px; height: 12px; position: relative; opacity: .6;
        margin-right: -2px; }
      .wfm-twist::before { content: ""; position: absolute; inset: 2px 3px; border-style: solid;
        border-width: 0 1.5px 1.5px 0; transform: rotate(45deg) translate(-1px, -1px);
        transition: transform .15s; }
      .wfm-shut .wfm-twist::before { transform: rotate(-45deg) translate(-1px, 0); }
      .wfm-count { margin-left: auto; font-size: 10px; opacity: .45; }
      .wfm-row.wfm-file { padding-left: calc(26px + var(--wfm-depth, 0) * 16px); }
      .wfm-fav-row { padding-left: 8px !important; }
      .wfm-grid { display: grid; gap: 8px; padding: 4px; justify-content: start;
        grid-template-columns: repeat(auto-fill, minmax(0, var(--wfm-size, 120px))); }
      .wfm-card { display: flex; flex-direction: column; gap: 5px; min-width: 0; padding: 6px;
        border: 1px solid transparent; border-radius: 10px; cursor: default; user-select: none; }
      .wfm-card:hover { background: var(--om-hover); }
      .wfm-face { position: relative; aspect-ratio: 4 / 3; border-radius: 7px; overflow: hidden;
        border: 1px solid color-mix(in srgb, var(--om-text) 10%, transparent); }
      .wfm-face > .wfm-art { position: absolute; inset: 0; }
      .wfm-face > .wfm-marks { position: absolute; top: 6px; right: 6px; padding: 2px 5px;
        border-radius: 999px; background: color-mix(in srgb, var(--om-bg) 75%, transparent); }
      .wfm-face > .wfm-marks:empty { display: none; }
      .wfm-card.wfm-active .wfm-face { border-color: var(--om-host-accent, #388bfd);
        box-shadow: 0 0 0 1px var(--om-host-accent, #388bfd); }
      .wfm-folder-face { display: flex; align-items: center; justify-content: center;
        background: color-mix(in srgb, var(--om-text) 4%, transparent); }
      .wfm-folder-big { width: 46%; height: 46%; background: currentColor; opacity: .28;
        -webkit-mask: url("${FOLDER}") center / contain no-repeat; mask: url("${FOLDER}") center / contain no-repeat; }
      .wfm-stack { position: absolute; inset: 22% 14% 14%; pointer-events: none; }
      .wfm-stack > .wfm-art { position: absolute; width: 58%; aspect-ratio: 4 / 3; border-radius: 5px;
        border: 1px solid color-mix(in srgb, var(--om-text) 18%, transparent);
        background: var(--om-bg); box-shadow: 0 2px 8px rgba(0, 0, 0, .25); }
      .wfm-stack > .wfm-art:nth-child(1) { left: 4%; top: 12%; transform: rotate(-6deg); }
      .wfm-stack > .wfm-art:nth-child(2) { left: 21%; top: 6%; transform: rotate(2deg); }
      .wfm-stack > .wfm-art:nth-child(3) { left: 38%; top: 14%; transform: rotate(7deg); }
      .wfm-folder-face:has(.wfm-stack:not(:empty)) .wfm-folder-big { opacity: .12; }
      .wfm-label { display: flex; min-width: 0; font-size: 12px; font-weight: 600; line-height: 1.3; }
      .wfm-label .wfm-name { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2;
        -webkit-box-orient: vertical; overflow-wrap: anywhere; }
      .wfm-meta { font-size: 11px; opacity: .5; white-space: nowrap; overflow: hidden;
        text-overflow: ellipsis; }
      .wfm-table { display: flex; flex-direction: column; gap: 1px; font-size: 12px; }
      .wfm-tr { display: grid; grid-template-columns: minmax(0, 1fr) 86px 74px; align-items: center;
        gap: 8px; min-height: 30px; padding: 2px 8px; border: 1px solid transparent; border-radius: 6px;
        user-select: none; }
      .wfm-tr:not(.wfm-th):hover { background: var(--om-hover); }
      .wfm-th { position: sticky; top: -6px; z-index: 1; min-height: 26px; background: var(--om-bg);
        border-bottom-color: var(--om-border); border-radius: 0; }
      .wfm-th .wfm-td { padding: 0; border: 0; background: transparent; color: var(--om-muted);
        font: inherit; font-size: 11px; text-align: left; cursor: pointer; }
      .wfm-th .wfm-td:hover { color: var(--om-text); }
      .wfm-th .wfm-td[data-dir]::after { content: " ↑"; }
      .wfm-th .wfm-td[data-dir="desc"]::after { content: " ↓"; }
      .wfm-td { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .wfm-col-name { display: flex; align-items: center; gap: 8px;
        padding-left: calc(var(--wfm-depth, 0) * 16px); }
      .wfm-tr.wfm-file .wfm-col-name { padding-left: calc(18px + var(--wfm-depth, 0) * 16px); }
      .wfm-tr.wfm-fav-row .wfm-col-name { padding-left: 0; }
      .wfm-tr .wfm-twist { cursor: pointer; }
      .wfm-col-modified, .wfm-col-size { opacity: .65; }
      .wfm-th .wfm-col-modified, .wfm-th .wfm-col-size { opacity: 1; }
      .wfm-tr.wfm-active .wfm-name { font-weight: 600; color: var(--om-host-accent, #388bfd); }
      .wfm-peek { position: absolute; z-index: 5; width: 260px; padding: 8px; border-radius: 10px;
        border: 1px solid var(--om-border); background: var(--om-bg);
        box-shadow: 0 12px 32px rgba(0, 0, 0, .4); pointer-events: none; }
      .wfm-peek > .wfm-art { aspect-ratio: 4 / 3; border-radius: 7px; }
      .wfm-peek-name { margin-top: 7px; font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
      .wfm-peek-note { margin-top: 2px; font-size: 11px; opacity: .55; }
      .wfm-dragging .wfm-on { opacity: .55; }
      @container wfm-shell (max-width: 380px) {
        .wfm-tr { grid-template-columns: minmax(0, 1fr) 70px; }
        .wfm-col-size { display: none; }
        .wfm-new { font-size: 0; width: 26px; padding: 0; }
        .wfm-new::before { content: "+"; font-size: 15px; }
      }
      @media (prefers-reduced-motion: reduce) { .wfm-twist::before { transition: none; } }
    `);

    api.storage.get("prefs", null).then((prefs) => {
      if (prefs && typeof prefs === "object") {
        if (VIEWS.includes(prefs.view)) state.view = prefs.view;
        if (Number.isFinite(prefs.size)) state.size = Math.max(SIZE_MIN, Math.min(SIZE_MAX, prefs.size));
        if (SORTS.includes(prefs.sort)) state.sort = prefs.sort;
        state.desc = prefs.desc === true;
        if (typeof prefs.cwd === "string") state.cwd = prefs.cwd;
        if (Array.isArray(prefs.open)) state.open = new Set(prefs.open.map(String));
      }
      paint();
      return reload();
    });
    paint();
    win.autofocus?.(find);
    return win;
  },
};
