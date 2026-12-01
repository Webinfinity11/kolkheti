import { handleUpload } from "@vercel/blob/client";
import { isAdmin, readJson, send } from "../_lib.js";

// Videos are far bigger than a function body may be, so the browser sends them
// straight to Blob. This only hands a signed-in admin a one-off upload token.
export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const result = await handleUpload({
      body: await readJson(req),
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!isAdmin(req)) throw new Error("Not signed in");
        if (!/^videos\/[\w.-]+$/.test(pathname)) throw new Error("Bad path");
        return {
          allowedContentTypes: ["video/mp4", "video/webm", "video/quicktime"],
          maximumSizeInBytes: 500 * 1024 * 1024,
          addRandomSuffix: true,
          cacheControlMaxAge: 31536000,
        };
      },
    });
    send(res, 200, result);
  } catch (e) {
    send(res, 400, { error: e.message });
  }
}
