// A local preview of dist/ (pnpm preview): pretty URLs like GitHub Pages, no dependencies.
import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { dirname, extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"

const dist = join(dirname(fileURLToPath(import.meta.url)), "dist")
const port = Number(process.env.PORT ?? 4321)
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json" }

createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)).replace(/^(\.\.[/\\])+/, "")
  let file = join(dist, path)
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html")
  if (!file.startsWith(dist) || !existsSync(file)) {
    res.writeHead(404, { "content-type": "text/plain" }).end("Not found")
    return
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" })
  createReadStream(file).pipe(res)
}).listen(port, () => console.log(`Preview: http://localhost:${port}/`))
