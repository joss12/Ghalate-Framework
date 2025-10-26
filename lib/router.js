function compile(pathPattern) {
    // e.g., /users/:id -> { regex: /^\/users\/([^/]+)$/, keys: ['id'] }
    const keys = [];
    const regexStr = pathPattern
        .replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1") // escape regex chars
        .replace(/\/:([A-Za-z0-9_]+)/g, (_, key) => {
            keys.push(key);
            return "/([^/]+)";
        });
    return { regex: new RegExp(`^${regexStr}$`), keys };
}

export default class Router {
    constructor() {
        this.stack = []; // { type: 'mw'|'route', method?, match?, handler }
    }

    use(fn) {
        this.stack.push({ type: "mw", handler: fn });
    }

    register(method, path, handler) {
        const { regex, keys } = compile(path);
        this.stack.push({
            type: "route",
            method: method.toUpperCase(),
            match: { regex, keys, path },
            handler,
        });
    }

    get(path, handler) {
        this.register("GET", path, handler);
    }
    post(path, handler) {
        this.register("POST", path, handler);
    }
    put(path, handler) {
        this.register("PUT", path, handler);
    }
    del(path, handler) {
        this.register("DELETE", path, handler);
    }

    async handle(ctx) {
        let i = 0;
        const { method } = ctx.request;
        const urlPath = ctx.request.path;

        const next = async () => {
            if (i >= this.stack.length) return;
            const layer = this.stack[i++];

            if (layer.type === "mw") {
                return layer.handler(ctx, next);
            } else {
                // route
                if (layer.method !== method) return next();
                const m = layer.match.regex.exec(urlPath);
                if (!m) return next();
                ctx.params = {};
                layer.match.keys.forEach(
                    (k, idx) => (ctx.params[k] = decodeURIComponent(m[idx + 1])),
                );
                return layer.handler(ctx, next);
            }
        };

        await next();
    }
}
