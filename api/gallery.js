// Public: photos added through the admin + built-in photos the admin removed.
// Cached at Vercel's CDN for 2 minutes to keep it fast and cheap.
const { readGallery, send } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  try {
    const data = await readGallery();
    return send(res, 200, data, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "CDN-Cache-Control": "public, s-maxage=120, stale-while-revalidate=86400"
    });
  } catch (e) {
    return send(res, 200, { uploads: [], hidden: [] }, { "Cache-Control": "no-store" });
  }
};
