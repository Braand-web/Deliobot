// Prépare le déploiement Workers Static Assets :
// - dist/site : arbre public/ (hors _variants/_query), variantes et variantes de
//   query copiées sous v/ (les dossiers en _ ne sont pas promis côté assets),
//   pages legacy passées dans withSeo comme l'ancien bundle ;
// - dist/worker.js : routage (www, ambassadeur, redirections du manifeste,
//   variantes Accept-Language, variantes de query, /app, téléchargements R2,
//   comptage d'audience, en-têtes de sécurité) puis ASSETS.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { withSeo } from "./seo.mjs";

const here = fileURLToPath(new URL("./", import.meta.url));
const pub = join(here, "public");
const dist = join(here, "dist", "site");
const manifest = JSON.parse(readFileSync(join(pub, "site-manifest.json"), "utf8"));

// Sans suffixe .html : avec html_handling auto-trailing-slash, les assets
// redirigent les URLs en .html vers l'extensionless (307) — on demande donc
// directement la forme extensionless.
const shift = (rel) => (rel.startsWith("_variants/") ? "v/" + rel.slice("_variants/".length)
  : rel.startsWith("_query/") ? "v/query/" + rel.slice("_query/".length)
  : rel).replace(/\.html$/, "");
const mapValues = (object, fn) => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, fn(value)]));

const VARIANTS = mapValues(manifest.variants ?? {}, (locales) => mapValues(locales, shift));
const QUERIES = mapValues(manifest.queries ?? {}, shift);
const REDIRECTS = manifest.redirects ?? {};

rmSync(join(here, "dist"), { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const entry of readdirSync(pub)) {
  if (entry === "_variants" || entry === "_query") continue;
  cpSync(join(pub, entry), join(dist, entry), { recursive: true });
}
cpSync(join(pub, "_variants"), join(dist, "v"), { recursive: true });
mkdirSync(join(dist, "v", "query"), { recursive: true });
cpSync(join(pub, "_query"), join(dist, "v", "query"), { recursive: true });
// Aperçu de l'app chargé en iframe par la home : fichier sans extension dans
// public/, servi ici sous un nom avec .html pour le bon content-type.
cpSync(join(pub, "app-preview"), join(dist, "app-preview.html"));

// Les pages legacy FR reçoivent le même SEO qu'à l'époque du bundle.
const LEGACY_SEO = ["404.html", "a-propos.html", "ambassadeurs.html", "app-download.html", "conditions.html", "confidentialite.html", "suppression-donnees.html", "guides/marketing.html", "guides/produit.html", "guides/ventes.html", "teams-library/index.html"];
for (const rel of LEGACY_SEO) {
  const file = join(dist, rel);
  if (existsSync(file)) writeFileSync(file, withSeo(readFileSync(file, "utf8"), "/" + rel));
}

const worker = `const REDIRECTS = ${JSON.stringify(REDIRECTS)};
const VARIANTS = ${JSON.stringify(VARIANTS)};
const QUERIES = ${JSON.stringify(QUERIES)};
const SECURITY = { "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", "x-frame-options": "SAMEORIGIN",
  "strict-transport-security": "max-age=31536000; includeSubDomains", "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()", "cross-origin-opener-policy": "same-origin" };
const DOWNLOAD_TYPES = { exe: "application/vnd.microsoft.portable-executable", deb: "application/vnd.debian.binary-package", AppImage: "application/octet-stream", zip: "application/zip",
  yml: "text/yaml; charset=utf-8", blockmap: "application/octet-stream", sha256: "text/plain; charset=utf-8", mp4: "video/mp4", jpg: "image/jpeg" };

/** Chooses the locale served for negotiated routes from Accept-Language, like the live site did. */
function pickLocale(header, available) {
  const avail = new Set(available);
  const items = String(header || "").split(",").map((part, index) => {
    const [tagRaw, ...params] = part.trim().split(";");
    const tag = tagRaw.trim().toLowerCase();
    let q = 1;
    for (const p of params) { const m = /^\\s*q\\s*=\\s*([0-9.]+)\\s*$/i.exec(p); if (m) q = parseFloat(m[1]); }
    return { tag, q, index };
  }).filter((x) => x.tag && x.tag !== "*" && x.q > 0).sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { tag } of items) {
    if (avail.has(tag)) return tag;
    const base = tag.split("-")[0];
    if (avail.has(base)) return base;
  }
  return avail.has("en") ? "en" : available[0];
}

/** Reports a page view or a download to the portal's audience count, after the answer is sent; robots are left out there. */
function count(request, env, ctx, kind, path) {
  if (!env.TRAFFIC || !ctx || request.method !== "GET") return;
  if (/prefetch/i.test(request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "")) return;
  const range = request.headers.get("range");
  if (kind === "download" && range && !/^bytes=0-/.test(range)) return;
  const url = new URL(request.url);
  const visit = { site: "site", kind, path, referrer: request.headers.get("referer"), utmSource: url.searchParams.get("utm_source") ?? (url.searchParams.get("ref") ? "ref." + url.searchParams.get("ref").toLowerCase().slice(0, 30) : null),
    ip: request.headers.get("cf-connecting-ip") ?? "", userAgent: request.headers.get("user-agent") ?? "", country: request.cf?.country ?? null, city: request.cf?.city ?? null };
  ctx.waitUntil(env.TRAFFIC.record([visit]).catch(() => 0));
}

/** Serves a static asset (or falls through to the assets directory), with security headers and a cache policy. */
async function asset(request, env, ctx, rel, cacheOverride) {
  const target = rel ? new URL("/" + rel, request.url) : request.url;
  const response = await env.ASSETS.fetch(new Request(target, { method: request.method, headers: request.headers, body: undefined, redirect: "manual" }));
  const type = response.headers.get("content-type") ?? "";
  if (type.startsWith("text/html") && response.status === 200) count(request, env, ctx, "view", new URL(request.url).pathname);
  const cache = cacheOverride ?? (type.startsWith("image/") ? "public, max-age=86400"
    : new URL(target).pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=300");
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY)) headers.set(name, value);
  headers.set("cache-control", cache);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Installers and vendored binaries live in R2; a Range request (the app's differential updates) gets just that part. */
async function download(request, env, ctx, key) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("method not allowed", { status: 405, headers: SECURITY });
  const range = /^bytes=(\\d+)-(\\d*)$/.exec(request.headers.get("range") ?? "");
  const options = range ? { range: range[2] ? { offset: Number(range[1]), length: Number(range[2]) - Number(range[1]) + 1 } : { offset: Number(range[1]) } } : {};
  const readObject = (name) => request.method === "HEAD" ? env.DOWNLOADS.head(name) : env.DOWNLOADS.get(name, options);
  let object;
  const release = {
    "download/Deliobot-Setup.exe": ["latest.yml", "setup.exe"],
    "download/Deliobot-Windows.zip": ["latest.yml", "x64.zip"],
    "download/Deliobot.deb": ["latest-linux.yml", "amd64.deb"],
    "download/Deliobot.AppImage": ["latest-linux.yml", "x86_64.AppImage"],
  }[key];
  if (release) {
    const feed = await env.DOWNLOADS.get("download/latest/" + release[0]);
    const version = feed && /^version:\\s*['"]?([0-9][A-Za-z0-9.+-]*)/m.exec(await feed.text())?.[1];
    if (version) object = await readObject("download/latest/OpenDeliobot-" + version + "-" + release[1]);
  }
  object ??= await readObject(key);
  if (!object) {
    const page = await env.ASSETS.fetch(new URL("/404.html", request.url));
    return new Response(page.body, { status: 404, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY } });
  }
  const ext = key.slice(key.lastIndexOf(".") + 1);
  const stable = /^download\\/Deliobot[.-]/.test(key) || ext === "yml";
  const headers = { "content-type": DOWNLOAD_TYPES[ext] ?? "application/octet-stream", "accept-ranges": "bytes", etag: object.httpEtag,
    "cache-control": stable ? "no-cache" : key.startsWith("media/") ? "public, max-age=86400" : "public, max-age=3600", ...SECURITY };
  if (key.startsWith("download/") && ext !== "yml") headers["content-disposition"] = \`attachment; filename="\${key.slice(key.lastIndexOf("/") + 1)}"\`;
  if (range && object.range) {
    const start = object.range.offset, end = start + object.range.length - 1;
    return new Response(object.body, { status: 206, headers: { ...headers, "content-range": \`bytes \${start}-\${end}/\${object.size}\`, "content-length": String(object.range.length) } });
  }
  return new Response(request.method === "HEAD" ? null : object.body, { headers: { ...headers, "content-length": String(object.size) } });
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Puts a release file into R2 in parts, for files over wrangler's upload limit: POST ?start, PUT ?id=&part=N per part,
 * POST ?id= with the parts' list. Answers only the Bearer UPLOAD_TOKEN secret; without one the route does not exist.
 */
async function upload(request, env, key) {
  const token = env.UPLOAD_TOKEN ?? "";
  const presented = /^Bearer (\\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1] ?? "";
  if (token.length < 32 || !sameText(presented, token)) return new Response("not found", { status: 404 });
  if (!/^(download|vendor|media)\\/[A-Za-z0-9._\\/-]+$/.test(key) || key.includes("..")) return new Response("bad key", { status: 400 });
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (request.method === "POST" && url.searchParams.has("start")) {
    const created = await env.DOWNLOADS.createMultipartUpload(key);
    return Response.json({ id: created.uploadId });
  }
  if (!id) return new Response("missing id", { status: 400 });
  const pending = env.DOWNLOADS.resumeMultipartUpload(key, id);
  if (request.method === "PUT") {
    const part = Number(url.searchParams.get("part"));
    if (!Number.isInteger(part) || part < 1 || part > 10000 || !request.body) return new Response("bad part", { status: 400 });
    return Response.json(await pending.uploadPart(part, request.body));
  }
  if (request.method === "POST") {
    const object = await pending.complete(await request.json());
    return Response.json({ key: object.key, size: object.size, etag: object.httpEtag });
  }
  if (request.method === "DELETE") { await pending.abort(); return new Response(null, { status: 204 }); }
  return new Response("method not allowed", { status: 405 });
}

function redirectTo(request, rule) {
  const status = rule.status >= 301 && rule.status <= 308 && rule.status !== 306 ? rule.status : 302;
  return Response.redirect(new URL(rule.to, request.url).toString(), status);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.deliobot.fun") return Response.redirect(\`https://deliobot.fun\${url.pathname}\${url.search}\`, 301);
    if (url.pathname === "/ambassadeur" || url.pathname === "/ambassadeur/") return Response.redirect("https://compte.deliobot.fun/ambassadeur", 302);
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return new Response("bad request", { status: 400, headers: SECURITY }); }
    if (pathname.includes("\\0")) return new Response("bad request", { status: 400, headers: SECURITY });
    if (env.DOWNLOADS && pathname.startsWith("/__upload/")) return upload(request, env, pathname.slice("/__upload/".length));
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("method not allowed", { status: 405, headers: { ...SECURITY, allow: "GET, HEAD" } });
    if (pathname === "/cdn-cgi/rum") return new Response(null, { status: 204 });
    const lookup = pathname.length > 1 ? pathname.replace(/\\/+$/, "") || "/" : pathname;
    const search = url.search || "";
    if (search) {
      const queryKey = lookup + search;
      const queryRedirect = REDIRECTS[queryKey];
      if (queryRedirect) return redirectTo(request, queryRedirect);
      const queryRel = QUERIES[queryKey];
      if (queryRel) return asset(request, env, ctx, queryRel, "no-cache");
    }
    const redirect = REDIRECTS[lookup] ?? (lookup === "/app" ? { status: 302, to: "/app-download" } : null);
    if (redirect) return redirectTo(request, redirect);
    if (lookup === "/app-preview") return asset(request, env, ctx, "app-preview.html", "no-cache");
    const variants = VARIANTS[lookup];
    if (variants) {
      const locale = pickLocale(request.headers.get("accept-language"), Object.keys(variants));
      return asset(request, env, ctx, variants[locale] ?? variants.en ?? Object.values(variants)[0], "no-cache");
    }
    if (env.DOWNLOADS) {
      const bare = /^\\/download\\/([^/.]+)$/.exec(lookup);
      if (bare) return redirectTo(request, { status: 302, to: "/download/" + bare[1].toLowerCase() + "/latest" });
    }
    if (env.DOWNLOADS && (pathname.startsWith("/download/") || pathname.startsWith("/vendor/") || pathname.startsWith("/media/"))) {
      if (pathname.startsWith("/download/")) count(request, env, ctx, "download", pathname);
      return download(request, env, ctx, decodeURIComponent(pathname.slice(1)));
    }
    return asset(request, env, ctx, null, null);
  },
};
`;

mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist", "worker.js"), worker);
const pages = (() => { let n = 0; const walk = (dir) => { for (const name of readdirSync(dir, { withFileTypes: true })) { if (name.isDirectory()) walk(join(dir, name.name)); else if (name.name.endsWith(".html")) n += 1; } }; walk(dist); return n; })();
console.log(`dist/site prêt : ${pages} pages HTML, ${Object.keys(VARIANTS).length} routes à variantes, ${Object.keys(QUERIES).length} variantes de query, ${Object.keys(REDIRECTS).length} redirections.`);
