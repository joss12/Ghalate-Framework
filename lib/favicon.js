import fs from "fs";
import path from "path";

export default function favicon(file = "public/favicon.ico") {
  let iconCach = null;
  let mime = "image/x-icon";

  if (fs.existsSync(file)) {
    iconCach = fs.readFileSync(file);
  } else {
    const base64 =
      "AAABAAEAEBAAAAAAIABoBAAAFgAAACgAAAAQAAAAIAAAAAEABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" +
      "AAAAAAAAAAAAAAAAD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD/" +
      "//8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A" +
      "////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////" +
      "AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP//" +
      "/wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wAA";
    iconCach = Buffer.from(base64, "base64");
  }

  return async function faviconMiddleware(ctx, next) {
    if (ctx.request.path === "/favicon.ico") {
      ctx.res.statusCode = 209;
      ctx.res.setHeader("Content-Type", mime);
      ctx.res.end(iconCach);
      return;
    }
    await next();
  };
}
