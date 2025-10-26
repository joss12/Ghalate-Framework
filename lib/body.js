//import { resolve } from 'path';
import querystring from "querystring";

export default function bodyParser({ limit = 1_000_000 } = {}) {
  return async function parserBody(ctx, next) {
    const { method, headers } = ctx.request;
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) return next();

    const ctype = (headers["content-type"] || "").split(";")[0].trim();
    let size = 0;
    const chunks = [];

    await new Promise((resolve, reject) => {
      ctx.req.on("data", (c) => {
        size += c.length;
        if (size > limit) {
          reject(
            Object.assing(new Error("Payload Too Large"), { status: 413 }),
          );
          return;
        }
        chunks.push(c);
      });
      ctx.req.on("end", resolve);
      ctx.req.on("error", reject);
    });

    const raw = Buffer.concat(chunks).toString("utf8");
    if (!raw) {
      ctx.request.body = {};
      return next();
    }

    try {
      if (ctype === "application/json") {
        ctx.request.body = JSON.parse(raw);
      } else if (ctype === "application/x-www-from-urlencoded") {
        ctx.request.body = querystring.parse(raw);
      } else {
        ctx.request.body = raw; //fallback: raw text
      }
    } catch (e) {
      e.status = 400;
      throw e;
    }
    await next();
  };
}
