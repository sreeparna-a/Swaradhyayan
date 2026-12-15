"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const frontendRoot = path.resolve(__dirname, "..", "frontend");
const apiOrigin = new URL("http://127.0.0.1:8984");
const port = Number(process.env.SWARADHYAYAN_PORT || 5501);
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8"
};

function sendJson(res, status, message) {
  const body = JSON.stringify({ error: message });
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store"
  });
  res.end(body);
}

function proxyApi(req, res, url) {
  const headers = { ...req.headers, host: apiOrigin.host, "x-forwarded-proto": "http" };
  [
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade"
  ].forEach((header) => delete headers[header]);

  const upstream = http.request({
    hostname: apiOrigin.hostname,
    port: apiOrigin.port,
    method: req.method,
    path: url.pathname.slice("/api".length) + url.search,
    headers
  }, (upstreamRes) => {
    res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers);
    upstreamRes.pipe(res);
  });

  upstream.on("error", (error) => {
    console.error(`BaseX API request failed: ${error.message}`);
    if (!res.headersSent) {
      sendJson(res, 502, "BaseX is unavailable. Start its HTTP server on port 8984.");
    } else {
      res.destroy(error);
    }
  });
  req.pipe(upstream);
}

function serveStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { allow: "GET, HEAD" });
    res.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }

  if (pathname === "/") pathname = "/index.html";
  const filePath = path.resolve(frontendRoot, `.${pathname}`);
  const relativePath = path.relative(frontendRoot, filePath);
  if (relativePath === ".." || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
    res.writeHead(403);
    res.end();
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "content-type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "content-length": stats.size,
      "cache-control": "no-store"
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", (streamError) => {
      console.error(`Static file read failed: ${streamError.message}`);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    stream.pipe(res);
  });
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("SWARADHYAYAN_PORT must be a valid TCP port.");
  process.exit(1);
}

const server = http.createServer((req, res) => {
  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }

  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
    proxyApi(req, res, url);
  } else {
    serveStatic(req, res, url);
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop Live Server or choose another port with SWARADHYAYAN_PORT.`);
  } else {
    console.error(`Development server failed: ${error.message}`);
  }
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Swaradhyayan is available at http://127.0.0.1:${port}`);
  console.log(`API requests are proxied to http://${apiOrigin.host}`);
});
