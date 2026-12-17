// Admin-only gallery actions. Requires the signed session cookie from /api/login.
const crypto = require("crypto");
const { put, del, list } = require("@vercel/blob");
const { CATS, isAuthed, readGallery, send } = require("./_lib");

const MAX_BYTES = 3.2 * 1024 * 1024;

function decodeImage(b64, label) {
  if (typeof b64 !== "string" || !b64) throw new Error(`Missing ${label} image`);
  const buf = Buffer.from(b64, "base64");
  if (!buf.length || buf.length > MAX_BYTES) throw new Error(`The ${label} image is too large`);
  const isWebp = buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP";
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!isWebp && !isJpeg) throw new Error("Only WebP or JPEG images are accepted");
  return { buf, ext: isWebp ? "webp" : "jpg", type: isWebp ? "image/webp" : "image/jpeg" };
}

async function upload(body) {
  const cat = CATS.includes(body.cat) ? body.cat : "process";
  const cap = String(body.cap || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
  const w = Math.round(Number(body.w)), h = Math.round(Number(body.h));
  if (!(w > 0 && w <= 6000 && h > 0 && h <= 6000)) throw new Error("Invalid image size");
  const lg = decodeImage(body.lg, "large"), sm = decodeImage(body.sm, "small");
  const id = Date.now().toString(36).padStart(9, "0") + crypto.randomBytes(3).toString("hex");
  const folder = `gallery/u/${id}~${cat}~${w}x${h}~${Buffer.from(cap, "utf8").toString("base64url")}`;
  const opts = (f) => ({ access: "public", contentType: f.type, addRandomSuffix: false, cacheControlMaxAge: 31536000 });
  await put(`${folder}/sm.${sm.ext}`, sm.buf, opts(sm));
  await put(`${folder}/lg.${lg.ext}`, lg.buf, opts(lg));
  return id;
}

async function removeUpload(id) {
  if (!/^[a-z0-9]{6,40}$/.test(String(id))) throw new Error("Invalid id");
  const r = await list({ prefix: `gallery/u/${id}~`, limit: 20 });
  if (r.blobs.length) await del(r.blobs.map((b) => b.url));
}

function checkKey(key) {
  key = String(key || "");
  if (!/^assets\/[A-Za-z0-9/_.-]{3,200}$/.test(key) || key.includes("..")) throw new Error("Invalid photo key");
  return key;
}

module.exports = async (req, res) => {
  if (!isAuthed(req)) return send(res, 401, { error: "Not signed in" });
  try {
    if (req.method === "GET") return send(res, 200, await readGallery());
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    if (!/application\/json/.test(req.headers["content-type"] || "")) return send(res, 415, { error: "JSON required" });
    const body = req.body || {};
    switch (body.action) {
      case "upload":
        return send(res, 200, { ok: true, id: await upload(body) });
      case "delete":
        await removeUpload(body.id);
        return send(res, 200, { ok: true });
      case "hide": {
        const key = checkKey(body.key);
        await put(`gallery/hidden/${Buffer.from(key).toString("base64url")}`, "1", {
          access: "public", contentType: "text/plain", addRandomSuffix: false, allowOverwrite: true
        });
        return send(res, 200, { ok: true });
      }
      case "restore": {
        const key = checkKey(body.key);
        const r = await list({ prefix: `gallery/hidden/${Buffer.from(key).toString("base64url")}`, limit: 5 });
        if (r.blobs.length) await del(r.blobs.map((b) => b.url));
        return send(res, 200, { ok: true });
      }
      default:
        return send(res, 400, { error: "Unknown action" });
    }
  } catch (e) {
    return send(res, 400, { error: e.message || "Request failed" });
  }
};
