export default function cors(options = {}) {
  const {
    origin = "",
    methods = "GET,HEAD,PUT,PATCH,POST,DELETE",
    headers = "Content-Type, Authorization",
    credentials = false,
    maxAge = 600,
  } = options;

  return async function corsMiddleware(ctx, next) {
    const res = ctx.res;

    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", methods);
    res.setHeader("Access-Control-Allow-Headers", headers);
    if (credentials) res.setHeader("Access-Control-Allow-Credentials", true);
    res.setHeader("Access-Control-Max-Age", String(maxAge));

    if (ctx.request.method === "OPTIONS") {
      res.statusCode = 204;
      return res.end();
    }
    await next();
  };
}
