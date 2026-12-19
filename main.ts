// SKYBOUND flight game: zero-dependency static server (Node 22+).
// Serves game/index.html so the entry plays offline, keyboard and touch.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".ts": "text/plain; charset=utf-8",
  ".css": "text/css",
  ".png": "image/png",
  ".md": "text/plain; charset=utf-8",
};
const port = Number(process.env.PORT ?? 3000);

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    if (path === "/") path = "/game/index.html";
    const file = join(root, normalize(path).replace(/^(\.\.[\/])+/, ""));
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
}).listen(port, () => console.log(`SKYBOUND at http://localhost:${port}/`));
