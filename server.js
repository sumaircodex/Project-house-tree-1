const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PORT) || 3000;
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

http.createServer((request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  const requestedPath = path.resolve(root, `.${decodeURIComponent(pathname)}`);
  if (requestedPath !== root && !requestedPath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(400);
    response.end("Invalid path");
    return;
  }

  const isDirectory = fs.existsSync(requestedPath) && fs.statSync(requestedPath).isDirectory();
  const filePath = path.extname(requestedPath)
    ? requestedPath
    : isDirectory
      ? path.join(requestedPath, "index.html")
      : path.join(root, "index.html");
  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500);
      response.end(error.code === "ENOENT" ? "Not found" : "Unable to read requested file");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(content);
  });
}).listen(port, "127.0.0.1", () => {
  console.log(`HouseTree is running at http://127.0.0.1:${port}`);
});
