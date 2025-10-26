export default function fakeAuth({ required = false } = {}) {
    return async function authMiddleware(ctx, next) {
        ctx.state = ctx.state || {};
        const headers = ctx.request?.headers || {}; //safe fallback
        const header = headers["authorization"] || "";
        const token = header.startsWith("Bearer") ? header.slice(7) : null;

        if (!token && required) {
            return ctx.throw(401, "Unauthorized");
        }
        if (token === "demo") {
            ctx.state.user = { id: 1, role: "admin", name: "Demo User" };
        }
        await next();
    };
}
