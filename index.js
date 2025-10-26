import Application from "./lib/application.js";
import fs from "fs/promises";
import path from "path";
import serverStatic from "./lib/static.js";
import fakeAuth from "./lib/auth.js";
import bodyParser from "./lib/body.js";
import favicon from "./lib/favicon.js";
import cors from "./lib/cors.js";
import cookie from "./lib/cookie.js";
import session from "./lib/session.js";
import responseTime from "./lib/responseTime.js";
import logger from "./lib/logger.js";

import security from "./lib/security.js";
import compress from "./lib/compress.js";
import validate from "./lib/validate.js";
import errorFormatter from "./lib/errorFormatter.js";

const app = new Application();

app.use(async (ctx, next) => {
    console.log(`${ctx.request.method} ${ctx.request.path}`);
    await next();
});

app.use(favicon());
app.use(cors());
app.use(cookie());
app.use(session());
app.use(responseTime()); // before logger
app.use(logger()); //  logs after timing
app.use(fakeAuth());
app.use(bodyParser());
app.use(serverStatic("public"));

app.use(security()); // security headers first
app.use(errorFormatter({ env: "development" })); // normalized JSON errors
app.use(compress({ threshold: 1024 })); // compress buffered HTML/JSON

const router = app.router;

//Home
router.get("/", async (ctx) => {
    const items = ["Routing", "Static", "DB", "Auth", "Render"];
    const itemsHtml = items.map((x) => `<li>${x}</li>`).join("");
    await ctx.response.render("home.html", {
        title: "Ghalat-Framework",
        heading: "Hello from Ghalat-Framework",
        user: { name: ctx.state?.user?.name || "Guest" },
        itemsHtml,
    });
});

//Users listing (DB)
router.get("/users", async (ctx) => {
    const [rows] = await ctx.db.query("SELECT 1 AS OK");
    ctx.response.json({ ok: true, db: rows });
});

// Path params: /users/:id
router.get("/users/:id", async (ctx) => {
    const { id } = ctx.params;
    // demo: return user object; in real app -> query db
    ctx.response.json({ id, name: `user-${id}` });
});

//Protected route: require token 'demo'
router.get("/admin/secret", async (ctx) => {
    if (!ctx.state.user) ctx.throw(401, "Auth required. Use Bearer demo");
    ctx.response.text("Top Secret: the cake is not a lie.");
});

//Create ressource (POST with body)
router.post("/echo", async (ctx) => {
    ctx.reponse.json({ youPosted: ctx.request.body });
});

//Error test
router.get("/boom", async (ctx) => {
    ctx.throw(500, "Kaboom 💥");
});

router.get("/visit", async (ctx) => {
    ctx.session.count = (ctx.session.count || 0) + 1;
    ctx.response.text(`Visits: ${ctx.session.count}`);
});

router.post(
    "/register",
    validate({ name: "string", age: "number" }),
    async (ctx) => {
        ctx.response.json({ ok: true, user: ctx.request.body });
    },
);

//Error /404 middleware LAST
app.use(async (ctx, next) => {
    try {
        await next();
        if (!ctx.res.headersSent) ctx.response.status(404).text("Not Found");
    } catch (err) {
        console.error("Error:", err);
        ctx.response.status(err.status || 500).json({ error: err.message });
    }
});

app.listen(4000, () => console.log("Running on the http://localhost:4000"));
