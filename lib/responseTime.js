// lib/responseTime.js
export default function responseTime() {
  return async function timing(ctx, next) {
    const start = process.hrtime.bigint();
    await next();

    // if the response has already started, don't touch headers
    if (ctx.res.headersSent || ctx.res.writableEnded) return;

    const diff = process.hrtime.bigint() - start;
    const ms = Number(diff) / 1_000_000;
    ctx.res.setHeader("X-Response-Time", ms.toFixed(2) + "ms");
    ctx._responseTime = ms;
  };
}
