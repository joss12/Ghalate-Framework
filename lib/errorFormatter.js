//lib/errorFormatter.js

export default function errorFormatter({
    env = process.env.NODE_ENV || "development",
} = {}) {
    return async function errorFormatterMiddleware(ctx, next) {
        try {
            await next();
        } catch (err) {
            const status = err.status || 500;
            const payload =
                env === "development"
                    ? { error: err.message, stack: err.stack }
                    : { error: err.message };
            ctx.response.status(status).json(payload);
        }
    };
}
