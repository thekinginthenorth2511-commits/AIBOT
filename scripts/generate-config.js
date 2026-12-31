const fs = require("fs");
const path = require("path");

const apiBase = (process.env.API_BASE_URL || "").trim().replace(/\/+$/, "");
if (!/^https:\/\/[^\s]+$/i.test(apiBase)) {
  throw new Error("API_BASE_URL must be an HTTPS production backend URL");
}

const output = path.join(__dirname, "..", "frontend", "js", "config.js");
const content = `window.NOVA_CONFIG = Object.freeze({\n  API_BASE: ${JSON.stringify(apiBase)}\n});\n`;
fs.writeFileSync(output, content, "utf8");
console.log(`Generated frontend API config for ${apiBase}`);
