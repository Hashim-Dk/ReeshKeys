const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.resolve(__dirname);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

const BLOCKED_FILES = new Set(["/server.js", "/package.json", "/package-lock.json"]);
const BLOCKED_EXT = new Set([".md", ".csv", ".sql", ".env", ".log"]);

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch {
    res.writeHead(400, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  // Block hidden dotfiles (.git, .env, etc.), server files, and internal docs/CSV
  const normalized = path.posix.normalize(reqPath);
  const segments = normalized.split("/").filter(Boolean);
  const extCheck = path.extname(normalized).toLowerCase();
  if (
    segments.some((s) => s.startsWith(".")) ||
    BLOCKED_FILES.has(normalized.toLowerCase()) ||
    BLOCKED_EXT.has(extCheck)
  ) {
    res.writeHead(403, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  let filePath = path.resolve(ROOT, "." + (normalized === "/" ? "/index.html" : normalized));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // Only fall back to index.html for extensionless SPA routes
      if (path.extname(filePath)) {
        res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }
      filePath = path.join(ROOT, "index.html");
    }

    const ext = path.extname(filePath).toLowerCase();
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { ...SECURITY_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }
      const headers = {
        ...SECURITY_HEADERS,
        "Content-Type": MIME[ext] || "application/octet-stream"
      };
      if ([".jpg", ".jpeg", ".png", ".webp", ".svg"].includes(ext)) {
        headers["Cache-Control"] = "public, max-age=604800";
      }
      res.writeHead(200, headers);
      if (req.method === "HEAD") res.end();
      else res.end(data);
    });
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`CheapKeys storefront listening on port ${PORT}`);
});
