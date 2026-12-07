import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const staticRoot = resolve(projectRoot, "static");
const routeRoots = [
  { prefix: "/src/", directory: resolve(projectRoot, "src") },
  { prefix: "/styles/", directory: resolve(staticRoot, "styles") },
  { prefix: "/assets/", directory: resolve(projectRoot, "assets") },
];
const contentTypes = {
  ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".webp": "image/webp",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function resolveFile(requestUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname);
  } catch {
    return null;
  }

  if (pathname === "/" || pathname === "/index.html") {
    return resolve(staticRoot, "index.html");
  }
  if (pathname === "/game" || pathname === "/game.html") {
    return resolve(staticRoot, "game.html");
  }

  const route = routeRoots.find(({ prefix }) => pathname.startsWith(prefix));
  if (!route) {
    return null;
  }

  const relativePath = pathname.slice(route.prefix.length);
  const filePath = resolve(route.directory, relativePath);
  if (!filePath.startsWith(`${route.directory}${sep}`)) {
    return null;
  }

  return filePath;
}

const server = createServer((request, response) => {
  const filePath = resolveFile(request.url ?? "/");
  if (!filePath) {
    response.writeHead(400).end("Bad request");
    return;
  }

  const stream = createReadStream(filePath);
  stream.on("error", (error) => {
    if (error.code === "ENOENT" || error.code === "EISDIR") {
      response.writeHead(404).end("Not found");
      return;
    }
    console.error("Could not read requested file:", error);
    if (!response.headersSent) {
      response.writeHead(500).end("Internal server error");
    }
  });
  response.setHeader("Content-Type", contentTypes[extname(filePath)] ?? "application/octet-stream");
  stream.pipe(response);
});

server.listen(4173, "127.0.0.1", () => {
  console.log("SlimeTrouble is available at http://127.0.0.1:4173");
});
