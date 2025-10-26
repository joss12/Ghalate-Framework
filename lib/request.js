import { parse } from "url";
import querystring from "querystring";

export default function request(req) {
    const url = parse(req.url);
    return {
        method: req.method,
        url: req.url,
        path: url.pathname,
        query: querystring.parse(url.query),
        headers: req.headers,
        async body() {
            return new Promise((resolve, reject) => {
                let data = "";
                req.on("data", (chunk) => (data += chunk));
                req.on("end", () => {
                    try {
                        resolve(data ? JSON.parse(data) : {});
                    } catch (err) {
                        reject(err);
                    }
                });
            });
        },
    };
}
