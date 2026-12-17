const { sessionCookie, send } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  res.setHeader("Set-Cookie", sessionCookie("", 0));
  return send(res, 200, { ok: true });
};
