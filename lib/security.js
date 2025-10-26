//lib/security.json

export default function security(options = {}) {
    const {
        frameOptions = "SAMEORIGIN",
        contentTypeOptions = "nosniff",
        referrerPolicy = "no-referrer",
        crossOriginResourcePolicy = "same-origin",
        permissionsPolicy = "geolocation=()",
    } = options;

    return async function securityMiddleware(ctx, next) {
        ctx.res.setHeader("X-Frame-Options", frameOptions);
        ctx.res.setHeader("X-Content-Type-Options", contentTypeOptions);
        ctx.res.setHeader("Referrer-Policy", referrerPolicy);
        ctx.res.setHeader(
            "Cross-Origin-Resource-Policy",
            crossOriginResourcePolicy,
        );
        ctx.res.setHeader("Permissions-Policy", permissionsPolicy);
        await next();
    };
}
