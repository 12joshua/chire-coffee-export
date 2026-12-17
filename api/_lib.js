// Shared helpers for the gallery API (files starting with "_" are not routes on Vercel).
const crypto = require("crypto");
const { list } = require("@vercel/blob");

const COOKIE = "chire_admin";
const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours
const CATS = ["harvest", "process"];

function secret() {
  const s = process.env.ADMIN_SECRET || "";
  if (s.length < 16) throw new Error("ADMIN_SECRET is not configured");
  return s;
}
const b64url = (buf) => Buffer.from(buf).toString("base64url");
const sign = (v) => b64url(crypto.createHmac("sha256", secret()).update(v).digest());

function makeSession() {
  const exp = String(Date.now() + SESSION_MS);
  return exp + "." + sign("admin." + exp);
}

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function isAuthed(req) {
  const v = readCookie(req, COOKIE);
  const [exp, sig] = v.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign("admin." + exp));
}

function sessionCookie(value, maxAgeSec) {
  return `${COOKIE}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSec}`;
}

function send(res, status, data, headers) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  Object.entries(headers || { "Cache-Control": "no-store" }).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(data));
}

// Blob layout:
//   gallery/u/<id>~<cat>~<w>x<h>~<caption, base64url>/lg.webp|sm.webp  (uploaded photos)
//   gallery/hidden/<built-in key, base64url>                             (hidden built-in photos)
async function readGallery() {
  const blobs = [];
  let cursor;
  do {
    const r = await list({ prefix: "gallery/", cursor, limit: 1000 });
    blobs.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);

  const uploads = new Map();
  const hidden = [];
  for (const b of blobs) {
    const p = b.pathname.split("/");
    if (p[1] === "hidden" && p[2]) {
      try { hidden.push(Buffer.from(p[2], "base64url").toString("utf8")); } catch (e) {}
    } else if (p[1] === "u" && p[2] && p[3]) {
      const [id, cat, size, cap] = p[2].split("~");
      const m = /^(\d+)x(\d+)$/.exec(size || "");
      if (!id || !m) continue;
      const it = uploads.get(id) || {
        id, cat, w: +m[1], h: +m[2],
        cap: cap ? Buffer.from(cap, "base64url").toString("utf8") : "",
        at: b.uploadedAt, folder: p.slice(0, 3).join("/")
      };
      if (/^lg\./.test(p[3])) it.lg = b.url;
      if (/^sm\./.test(p[3])) it.sm = b.url;
      uploads.set(id, it);
    }
  }
  const items = [...uploads.values()]
    .filter((u) => u.lg && u.sm)
    .sort((a, b) => (a.id < b.id ? 1 : -1)) // newest first (ids are time-based)
    .map(({ folder, ...rest }) => rest);
  return { uploads: items, hidden };
}

module.exports = { CATS, makeSession, isAuthed, sessionCookie, safeEqual, send, readGallery, SESSION_MS };
