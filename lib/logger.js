const COLORS = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
};

export default function logger() {
  return async function log(ctx, next) {
    const { method, path } = ctx.request;
    await next();
    const status = ctx.res.statusCode;
    const ms = ctx._responseTime?.toFixed(2) || "0.00";
    let color =
      status < 300
        ? COLORS.green
        : status < 400
          ? COLORS.cyan
          : status < 500
            ? COLORS.yellow
            : COLORS.red;
    console.log(
      `${color}${method.padEnd(6)} ${status} ${COLORS.reset}${path} - ${ms}ms`,
    );
  };
}
