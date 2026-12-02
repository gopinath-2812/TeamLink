const { spawn } = require("child_process");
const { exec } = require("child_process");

const url = "http://localhost:1234";

const child = spawn(
  "npx",
  ["--yes", "serve", ".", "-l", "1234"],
  { stdio: "inherit", shell: true, cwd: process.cwd() }
);

// Open browser shortly after the server starts listening
setTimeout(() => {
  const openCmd =
    process.platform === "win32"
      ? `start "" "${url}"`
      : process.platform === "darwin"
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(openCmd, { shell: true });
}, 1200);

child.on("exit", (code) => process.exit(code ?? 0));
