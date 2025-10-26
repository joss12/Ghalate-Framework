// lib/validate.js
export default function validate(schema = {}) {
    return async function validator(ctx, next) {
        const body = ctx.request.body || {};
        const errors = [];

        for (const [key, type] of Object.entries(schema)) {
            const val = body[key];
            if (val === undefined) {
                errors.push(`${key} is required`);
                continue;
            }
            if (type === "array") {
                if (!Array.isArray(val)) errors.push(`${key} should be array`);
            } else if (typeof val !== type) {
                errors.push(`${key} should be ${type}, got ${typeof val}`);
            }
        }

        if (errors.length) ctx.throw(400, errors.join("; "));
        await next();
    };
}
