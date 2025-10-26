import crypto from "crypto";

export default function cookie(secret = "ghalat-secret") {
  // create HMAC signature
  const sign = (val) =>
    val +
    "." +
    crypto.createHmac("sha256", secret).update(val).digest("base64url"); //fixed typo

  const unsign = (val) => {
    const [payload, sig] = val.split(".");
    const valid = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url"); //fixed typo
    return sig === valid ? payload : false;
  };

  return async function cookieMiddleware(ctx, next) {
    const header = ctx.request.headers["cookie"] || "";
    const cookies = Object.fromEntries(
      header
        .split(";")
        .filter(Boolean)
        .map((c) => {
          const [k, v] = c.split("=").map((x) => x.trim());
          return [k, decodeURIComponent(v)];
        }),
    );

    ctx.cookies = {
      get: (name, signed = false) => {
        const val = cookies[name];
        if (!signed || !val) return val;
        return unsign(val);
      },
      set: (name, value, opts = {}) => {
        const signed = opts.signed ? sign(value) : value;
        let cookieStr = `${name}=${encodeURIComponent(signed)}`;
        if (opts.maxAge) cookieStr += `; Max-Age=${opts.maxAge}`;
        if (opts.path) cookieStr += `; Path=${opts.path}`;
        if (opts.httpOnly) cookieStr += "; HttpOnly";
        if (opts.secure) cookieStr += "; Secure";
        ctx.res.setHeader("Set-Cookie", cookieStr);
      },
    };

    await next();
  };
}
