"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const host = "127.0.0.1";
const port = Number(process.env.SYSPET_PORT || 4173);
const projectRoot = __dirname;
const webRoot = path.join(projectRoot, "web");
const historyFile = path.join(projectRoot, "collector", "history.csv");
const collectorScript = path.join(projectRoot, "collector", "scripts", "run_all.sh");

let collectorProcess = null;
let shuttingDown = false;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".csv": "text/csv; charset=utf-8"
};

function sendText(response, statusCode, text) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(text);
}

function startCollector() {
  if (shuttingDown || collectorProcess) return;

  fs.access(collectorScript, fs.constants.R_OK, function (accessError) {
    if (accessError) {
      console.error("Collector error: cannot read " + collectorScript +
        " (" + accessError.message + ")");
      return;
    }

    const isWindows = process.platform === "win32";
    const command = isWindows ? "wsl.exe" : "bash";
    const args = isWindows
      ? ["--cd", projectRoot, "bash", "-lc", "bash collector/scripts/run_all.sh"]
      : [collectorScript];

    collectorProcess = spawn(command, args, {
      cwd: projectRoot,
      detached: !isWindows,
      stdio: ["ignore", "pipe", "pipe"]
    });

    collectorProcess.stdout.on("data", function (chunk) {
      process.stdout.write("[collector] " + chunk);
    });
    collectorProcess.stderr.on("data", function (chunk) {
      process.stderr.write("[collector] " + chunk);
    });
    collectorProcess.on("error", function (error) {
      console.error("Collector error: could not start " + collectorScript +
        " with " + command + ": " + error.message);
      collectorProcess = null;
    });
    collectorProcess.on("exit", function (code, signal) {
      if (!shuttingDown) {
        const reason = signal ? "signal " + signal : "exit code " + code;
        console.error("Collector stopped unexpectedly (" + reason + ").");
      }
      collectorProcess = null;
    });
  });
}

function stopCollector() {
  if (!collectorProcess) return;

  const processGroup = collectorProcess;
  collectorProcess = null;

  try {
    if (process.platform !== "win32") {
      process.kill(-processGroup.pid, "SIGTERM");
    } else {
      processGroup.kill("SIGTERM");
    }
  } catch (error) {
    console.error("Collector error: could not stop cleanly: " + error.message);
  }

  setTimeout(function () {
    if (processGroup.exitCode === null) {
      try {
        if (process.platform !== "win32") {
          process.kill(-processGroup.pid, "SIGKILL");
        } else {
          processGroup.kill("SIGKILL");
        }
      } catch (_error) {}
    }
  }, 1500).unref();
}

function resolveAsset(requestPath) {
  if (requestPath === "/" ||
      requestPath === "/index.html" ||
      requestPath === "/syspet.html" ||
      requestPath === "/web/syspet.html") {
    return path.join(webRoot, "syspet.html");
  }
  if (requestPath === "/collector/history.csv") {
    return historyFile;
  }
  if (requestPath.startsWith("/css/") ||
      requestPath.startsWith("/js/") ||
      requestPath.startsWith("/imges/")) {
    const filePath = path.resolve(webRoot, "." + requestPath);
    if (filePath.startsWith(webRoot + path.sep)) {
      return filePath;
    }
  }
  return null;
}

const server = http.createServer(function (request, response) {
  let requestUrl;
  try {
    requestUrl = new URL(request.url, "http://" + host + ":" + port);
  } catch (_error) {
    sendText(response, 400, "Bad request");
    return;
  }

  if (requestUrl.pathname === "/health") {
    sendText(response, 200, "ok");
    return;
  }

  const filePath = resolveAsset(requestUrl.pathname);
  if (!filePath) {
    sendText(response, 404, "Not found");
    return;
  }

  fs.readFile(filePath, function (error, data) {
    if (error) {
      if (error.code === "ENOENT" && filePath === historyFile) {
        sendText(response, 404, "Collector history.csv is not available");
        return;
      }
      sendText(
        response,
        error.code === "ENOENT" ? 404 : 500,
        error.code === "ENOENT" ? "Not found" : "Unable to read file"
      );
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Content-Type": mimeTypes[extension] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    response.end(request.method === "HEAD" ? undefined : data);
  });
});

server.on("error", function (error) {
  if (error.code === "EADDRINUSE") {
    console.error("Port " + port + " is already in use.");
  } else {
    console.error(error.message);
  }
  process.exit(1);
});

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  stopCollector();
  server.close(function () {
    setTimeout(function () { process.exit(0); }, 1600).unref();
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

server.listen(port, host, function () {
  console.log("SysPet dashboard: http://" + host + ":" + port + "/");
  startCollector();
});
