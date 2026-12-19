// SKYBOUND flight game: zero-dependency static server (Node 22+).
// Default route serves game/index.html; the game itself runs fully offline.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".ts": "text/plain; charset=utf-8",
  ".css": "text/css",
  ".png": "image/png",
  ".md": "text/plain; charset=utf-8",
};

const port = Number(process.env.PORT ?? 3000);

function resolveRequestPath(url: string | undefined): string {
  const pathname = decodeURIComponent(new URL(url || "/", "http://localhost").pathname);
  const requested = pathname === "/" ? "/game/index.html" : pathname;
  // Strip leading ../ segments so requests stay inside the repo root.
  const safePath = normalize(requested).replace(/^(\.\.[\/])+/, "");
  return join(rootDir, safePath);
}

const server = createServer(async (req, res) => {
  try {
    const filePath = resolveRequestPath(req.url);
    const body = await readFile(filePath);
    const contentType = contentTypes[extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "content-type": contentType });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});

server.listen(port, () => {
  console.log(`SKYBOUND at http://localhost:${port}/`);
});
