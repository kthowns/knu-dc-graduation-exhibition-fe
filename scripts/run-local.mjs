import { copyFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const action = process.argv[2] ?? "up";
const commands = {
  up: ["up", "--build", "-d", "--wait", "--wait-timeout", "120"],
  restart: ["up", "-d", "--no-build", "--pull", "never", "--force-recreate", "--wait", "--wait-timeout", "120"],
  logs: ["logs", "-f"],
  down: ["down"],
};

if (action === "help" || !Object.hasOwn(commands, action) || process.argv.length > 3) {
  console.log(`Usage: node scripts/run-local.mjs [up|restart|logs|down|help]

  up       Build and start local containers (default).
  restart  Apply .env changes without rebuilding the image.
  logs     Follow container logs.
  down     Stop and remove local containers.

Requires Docker with Compose and Linux containers.
Creates .env from .env.example on first up/restart; preserves existing .env.
Default URL: http://localhost:3000.`);
  process.exit(action === "help" && process.argv.length <= 3 ? 0 : 1);
}

if (action === "up" || action === "restart") {
  const envPath = new URL("../.env", import.meta.url);
  if (!existsSync(envPath)) {
    copyFileSync(new URL("../.env.example", import.meta.url), envPath);
    console.log("Created .env from .env.example. Edit it to configure maintenance mode.");
  }
}

const result = spawnSync("docker", ["compose", "-f", "compose.local.yml", ...commands[action]], {
  cwd: projectRoot,
  stdio: "inherit",
});

if (result.error) {
  console.error(`Could not run Docker: ${result.error.message}`);
  console.error("Check that Docker is installed and running with Compose support.");
}
process.exit(result.status ?? 1);
