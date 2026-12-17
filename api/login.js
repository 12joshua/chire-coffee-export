const { makeSession, sessionCookie, safeEqual, send, SESSION_MS } = require("./_lib");

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  const U = process.env.ADMIN_USER, P = process.env.ADMIN_PASS;
  if (!U || !P) return send(res, 500, { error: "Admin login is not configured on the server." });
  const body = req.body || {};
  const okUser = safeEqual(String(body.user || ""), U);
  const okPass = safeEqual(String(body.pass || ""), P);
  if (!(okUser && okPass)) {
    await wait(900); // slow down guessing
    return send(res, 401, { error: "Wrong username or password." });
  }
  res.setHeader("Set-Cookie", sessionCookie(makeSession(), Math.floor(SESSION_MS / 1000)));
  return send(res, 200, { ok: true });
};
