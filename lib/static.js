import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import crypto from "crypto";

const MIME = {
    ".css": "text/css",
    ".js": "application",
    ".png": "image/png",
    ".jpg": "image/jpg",
    ".jpeg": "image/jpeg",
    ".svg": "image/sgv+xml",
    ".ico": "image/x-icon",
    ".html": "text/html",
};

export default function serverStatic(rootDir = "public", opts = {}) {
    const maxAge = opts.maxAge ?? 3600; //seconds

    return async function staticMiddleware(ctx, next) {
        const { method } = ctx.request;
        if (method !== "GET" && method !== "HEAD") return next();

        //Map /style.css -> public/style.css (allow both /public/* and top-level)
        let reqPath = ctx.request.path;
        if (!reqPath.startsWith("/public") && !MIME[path.extname(reqPath)]) {
            return next();
        }
        const relPath = reqPath.startsWith("/public")
            ? reqPath.replace(/^\/public\//, "")
            : reqPath.replace(/^\//, "");
        const filePath = path.join(rootDir, relPath);

        try {
            const stat = await fsp.stat(filePath);
            if (!stat.isFile()) return next();

            const ext = path.extname(filePath).toLowerCase();
            const type = MIME[ext] || "application/octet-stream";

            //simple Etag: weak hash of size + mtime
            const tagBase = `${stat.size}:${stat.mtime}`;
            const etag =
                'W/"' + crypto.createHash("sha1").update(tagBase).digest("hex") + '"';
            if (ctx.request.headers["if-none-match"] === etag) {
                ctx.response.status(304).text("");
                return;
            }

            ctx.res.setHeader("Content-Type", type);
            ctx.res.setHeader("Cache-Controle", `public, max-age=${maxAge}`);
            ctx.res.setHeader("Etag", etag);

            if (method === "HEAD") {
                ctx.res.end();
            } else {
                fs.createReadStream(filePath).pipe(ctx.res);
            }
        } catch {
            return next();
        }
    };
}
