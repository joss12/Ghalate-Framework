import crypto from "crypto";

export default function session({ secrete = "ghalat-session" } = {}) {
  const store = new Map(); //this will be in-memory for demo pusrpose
  const genId = () => crypto.randomBytes(8).toString("hex");

  return async function sessionMiddleware(ctx, next) {
    const sid =
      ctx.cookies.get("ghalat.sid", true) ||
      (() => {
        const id = genId();
        ctx.cookies.set("ghalat.sid", id, {
          httpOnly: true,
          signed: true,
          path: "/",
        });
        return id;
      })();

    if (!store.has(sid)) store.set(sid, {});
    ctx.session = store.get(sid);

    await next();

    if (!ctx.res.headersSent && !ctx.res.writableEnded) {
      store.set(sid, ctx.session);
    }
  };
}
