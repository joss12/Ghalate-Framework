import http from "http";
import Router from "./router.js";
import createContext from "./context.js";

export default class Application {
    constructor() {
        this.router = new Router();
    }

    use(fn) {
        this.router.use(fn);
    }

    listen(port = 4000, cb = () => { }) {
        const server = http.createServer(async (req, res) => {
            const ctx = createContext(req, res);
            try {
                await this.router.handle(ctx);
            } catch (err) {
                console.error("Internal Errr:", err);
                res.statusCode = 500;
                res.end("Internal Server Error");
            }
        });
        server.listen(port, cb);
    }
}
