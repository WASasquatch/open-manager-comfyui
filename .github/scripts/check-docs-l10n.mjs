import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CODES = ["fr", "es", "ja", "zh"];
const LABELS = { en: "English", fr: "Français", es: "Español", ja: "日本語", zh: "中文" };
const DASHES = /[–—―]/;

const posix = (p) => p.split(path.sep).join("/");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

function englishDocs() {
  const docs = fs.readdirSync(path.join(ROOT, "docs")).filter((f) => f.endsWith(".md")).map((f) => `docs/${f}`);
  return ["README.md", "VASTAI.md", ...docs].filter(exists);
}

function localized(en, code) {
  if (en.startsWith("docs/")) return `docs/${code}/${en.slice(5)}`;
  return en.replace(/\.md$/, `.${code}.md`);
}

function englishOf(rel) {
  let m = /^docs\/(fr|es|ja|zh)\/([^/]+\.md)$/.exec(rel);
  if (m) return { code: m[1], en: `docs/${m[2]}` };
  m = /^(README|VASTAI)\.(fr|es|ja|zh)\.md$/.exec(rel);
  if (m) return { code: m[2], en: `${m[1]}.md` };
  return null;
}

const isEnglishDoc = (rel) => /^(README|VASTAI)\.md$/.test(rel) || /^docs\/[^/]+\.md$/.test(rel);

const slug = (text) => text.trim().toLowerCase()
  .replace(/<[^>]+>/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/️/g, "")
  .replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
const fenced = (text) => text.match(/```[\s\S]*?```/g) || [];
const headings = (text) => text.replace(/```[\s\S]*?```/g, "").split("\n")
  .filter((l) => /^#{1,6}\s/.test(l)).map((l) => l.replace(/`/g, ""));
const anchorsOf = (text) => {
  const ids = new Set();
  for (const m of text.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) ids.add(m[1]);
  for (const h of headings(text)) ids.add(slug(h.replace(/^#+\s*/, "")));
  return ids;
};
const linksOf = (text) => {
  const plain = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const out = [];
  for (const m of plain.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) out.push(m[1]);
  for (const m of plain.matchAll(/(?:href|src)="([^"]+)"/g)) out.push(m[1]);
  return out.filter((u) => !/^(https?:|mailto:)/.test(u));
};
const switcherOf = (rel, text) => {
  const lines = text.split("\n");
  if (!/^README/.test(rel)) return lines[0];
  const end = lines.indexOf("</div>");
  return lines.slice(0, end < 0 ? 30 : end).find((l) => / · /.test(l) && /\*\*[^*]+\*\*/.test(l) && /\]\(README/.test(l)) || "";
};

function structure() {
  const problems = [];
  const say = (file, message) => problems.push(`${file}: ${message}`);
  const cache = new Map();
  const textOf = (rel) => {
    if (!cache.has(rel)) cache.set(rel, exists(rel) ? read(rel) : null);
    return cache.get(rel);
  };
  for (const en of englishDocs()) {
    const source = textOf(en);
    if (!switcherOf(en, source).startsWith("**English**")) say(en, "language switcher missing");
    for (const code of CODES) {
      const loc = localized(en, code);
      const text = textOf(loc);
      if (text === null) { say(loc, `missing (translation of ${en})`); continue; }
      const first = switcherOf(loc, text);
      if (!first.includes(`**${LABELS[code]}**`)) say(loc, "language switcher missing");
      const hEn = headings(source);
      const hLoc = headings(text);
      if (hEn.length !== hLoc.length) say(loc, `${hLoc.length} headings, ${en} has ${hEn.length}`);
      const ids = new Set([...text.matchAll(/<a\s+id="([^"]+)"/g)].map((m) => m[1]));
      for (const h of hEn.filter((x) => /^#{2,4}\s/.test(x))) {
        const want = slug(h.replace(/^#+\s*/, ""));
        if (!ids.has(want)) say(loc, `no <a id="${want}"> for "${h.slice(0, 60)}"`);
      }
      const cEn = fenced(source);
      const cLoc = fenced(text);
      if (cEn.length !== cLoc.length) say(loc, `${cLoc.length} code blocks, ${en} has ${cEn.length}`);
      else cEn.forEach((block, i) => { if (block !== cLoc[i]) say(loc, `code block ${i + 1} differs from ${en}`); });
      if (DASHES.test(text)) say(loc, "contains an en or em dash");
      const dir = path.posix.dirname(loc);
      for (const url of linksOf(text.split("\n").filter((l) => l !== first).join("\n"))) {
        if (url.startsWith("#")) {
          if (!anchorsOf(text).has(decodeURIComponent(url.slice(1)))) say(loc, `anchor not found: ${url}`);
          continue;
        }
        const [target, hash] = url.split("#");
        const rel = path.posix.normalize(path.posix.join(dir, target));
        if (!exists(rel)) { say(loc, `link target missing: ${url}`); continue; }
        if (isEnglishDoc(rel)) say(loc, `links to the English ${rel}, not its ${code} copy`);
        if (hash && rel.endsWith(".md")) {
          const linked = textOf(rel);
          if (linked && !anchorsOf(linked).has(hash)) say(loc, `anchor #${hash} not in ${rel}`);
        }
      }
    }
  }
  for (const code of CODES) {
    const folder = path.join(ROOT, "docs", code);
    const found = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => f.endsWith(".md")).map((f) => `docs/${code}/${f}`) : [];
    for (const f of fs.readdirSync(ROOT).filter((f) => new RegExp(`\\.${code}\\.md$`).test(f))) found.push(f);
    for (const loc of found) {
      const from = englishOf(loc);
      if (from && !exists(from.en)) say(loc, `no English ${from.en}: remove it or restore the source`);
    }
  }
  return problems;
}

function git(args) {
  return execFileSync("git", ["-C", ROOT, ...args], { cwd: os.tmpdir(), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
}

function changedFiles(mode, range) {
  if (mode === "staged") return git(["diff", "--cached", "--name-only", "--no-renames"]).split("\n").filter(Boolean);
  if (mode === "range") return git(["diff", "--name-only", "--no-renames", range]).split("\n").filter(Boolean);
  const out = git(["status", "--porcelain=v1", "--untracked-files=all", "--no-renames"]);
  return out.split("\n").filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, ""));
}

function unmirrored(changed) {
  const set = new Set(changed.map(posix));
  const missing = [];
  for (const en of set) {
    if (!isEnglishDoc(en)) continue;
    const lacking = CODES.filter((code) => !set.has(localized(en, code)));
    if (lacking.length) missing.push(`${en} changed; not mirrored in ${lacking.map((c) => localized(en, c)).join(", ")}`);
  }
  return missing;
}

function main() {
  const args = process.argv.slice(2);
  const hook = args.includes("--hook");
  let stopActive = false;
  if (hook) {
    try { stopActive = JSON.parse(fs.readFileSync(0, "utf8") || "{}").stop_hook_active === true; } catch {}
  }
  const mode = args.includes("--staged") ? "staged" : args.includes("--range") ? "range" : args.includes("--pending") || hook ? "pending" : "";
  const range = mode === "range" ? args[args.indexOf("--range") + 1] : "";
  const problems = structure();
  let mirror = [];
  if (mode) {
    try {
      mirror = unmirrored(changedFiles(mode, range));
    } catch (error) {
      if (!hook) throw error;
    }
  }
  const all = [...mirror, ...problems];
  if (!all.length) {
    if (!hook && mode !== "staged") console.log("Docs and their fr, es, ja and zh translations are in step.");
    return;
  }
  const report = [
    "Every change to an English doc (README.md, VASTAI.md, docs/*.md) is made in its fr, es, ja and zh copies too:",
    "README.<code>.md, VASTAI.<code>.md, docs/<code>/*.md. Keep the switcher line, the English <a id> anchors,",
    "links to the localized siblings, and UI labels from open_manager/web/locales/<code>.json.",
    "",
    ...all.map((line) => `- ${line}`),
  ].join("\n");
  if (hook && stopActive) {
    process.stdout.write(JSON.stringify({ systemMessage: `Docs not mirrored into every translation:\n${all.join("\n")}` }));
    return;
  }
  process.stderr.write(report + "\n");
  process.exitCode = hook ? 2 : 1;
}

main();
