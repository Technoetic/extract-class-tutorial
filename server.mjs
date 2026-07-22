import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
};

class StaticTutorialServer {
  constructor({ port = 4173, host = "127.0.0.1" } = {}) {
    this.port = port;
    this.host = host;
    this.root = dirname(fileURLToPath(import.meta.url));
    this.server = createServer((request, response) => this.respond(request, response));
  }

  start() {
    this.server.listen(this.port, this.host, () => {
      console.log(`Extract Class tutorial: http://${this.host}:${this.port}`);
    });
  }

  async respond(request, response) {
    try {
      const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
      const requestedPath = pathname === "/" ? "/index.html" : pathname;
      const filePath = resolve(this.root, `.${requestedPath}`);

      if (!filePath.startsWith(`${this.root}${sep}`)) {
        this.sendError(response, 403, "Forbidden");
        return;
      }

      const fileStats = await stat(filePath);
      if (!fileStats.isFile()) throw new Error("Not a file");

      response.writeHead(200, {
        "Content-Type": MIME_TYPES[extname(filePath)] ?? "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      createReadStream(filePath).pipe(response);
    } catch {
      this.sendError(response, 404, "Not found");
    }
  }

  sendError(response, statusCode, message) {
    response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(message);
  }
}

new StaticTutorialServer().start();
