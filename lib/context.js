import request from "./request.js";
import response from "./response.js";
import db from "./db.js";

export default function createContext(req, res) {
    const ctx = { req, res };
    ctx.request = request(req);
    ctx.response = response(res);
    ctx.db = db;

    //inside createContext(...)
    ctx.throw = function(status = 500, message = "Internal Error") {
        const err = new Error(message);
        err.status = status;
        throw err;
    };
    return ctx;
}
