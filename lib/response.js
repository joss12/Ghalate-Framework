import fsp from "fs/promises";
import path from "path";

//utility: HTML escaping for safe templating
function escapeHtml(s = "") {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

//utility: check if response already sent
function alreadySent(res) {
  return res.writableEnded || res.headersSent;
}

//Core response API
export default function response(res) {
  return {
    status(code) {
      if (alreadySent(res)) return this;
      res.statusCode = code;
      return this;
    },

    header(name, value) {
      if (alreadySent(res)) return this;
      res.setHeader(name, value);
      return this;
    },

    html(html) {
      if (alreadySent(res)) return this;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(html);
    },

    json(data) {
      if (alreadySent(res)) return this;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(data));
    },

    text(text) {
      if (alreadySent(res)) return this;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end(text);
    },

    //Template rendering with {{}} and {{{}}} support
    async render(viewFile, data = {}, opts = {}) {
      if (alreadySent(res)) return this;

      const viewDir = opts.viewDir || "views";
      const filePath = path.join(viewDir, viewFile);

      let tpl = await fsp.readFile(filePath, "utf8");

      // Replace {{{ raw }}} first (no escaping)
      tpl = tpl.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, key) => {
        const value = key
          .split(".")
          .reduce((acc, k) => (acc ? acc[k] : undefined), data);
        return value == null ? "" : String(value);
      });

      // Then replace {{ escaped }}
      tpl = tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key) => {
        const value = key
          .split(".")
          .reduce((acc, k) => (acc ? acc[k] : undefined), data);
        return value == null ? "" : escapeHtml(value);
      });

      this.html(tpl);
    },
  };
}
