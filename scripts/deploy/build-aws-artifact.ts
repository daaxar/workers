import { execFileSync } from "node:child_process";
import path from "node:path";

import { build } from "esbuild";

import { createNormalizedDeployTarget, getCurrentBranchName, resetDirectory } from "./lib";

function getArgument(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function runtimeToTarget(runtime: string): string {
  if (runtime.startsWith("nodejs")) {
    return `node${runtime.replace("nodejs", "").replace(".x", "")}`;
  }

  return "node20";
}

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const projectInput = getArgument("--project") || process.env.DEPLOY_PROJECT;

  if (!projectInput) {
    throw new Error("A project must be provided via --project or DEPLOY_PROJECT");
  }

  const projectDir = path.isAbsolute(projectInput)
    ? projectInput
    : path.join(rootDir, "funcs", projectInput);

  const target = createNormalizedDeployTarget(
    rootDir,
    projectDir,
    process.env.BRANCH_NAME || getCurrentBranchName()
  );

  if (!target.aws) {
    throw new Error(`Project ${target.projectKey} is not deployable to AWS`);
  }

  await resetDirectory(target.aws.assetDirectory);
  await build({
    bundle: true,
    entryPoints: [target.aws.entryFile],
    format: "cjs",
    outfile: path.join(target.aws.assetDirectory, "dist", "index.js"),
    platform: "node",
    target: runtimeToTarget(target.aws.runtime)
  });

  execFileSync("zip", ["-qr", target.aws.zipPath, "."], {
    cwd: target.aws.assetDirectory,
    stdio: "inherit"
  });

  process.stdout.write(
    `${JSON.stringify(
      {
        assetDirectory: target.aws.assetDirectory,
        handler: target.aws.handler,
        project: target.projectKey,
        runtime: target.aws.runtime,
        zipPath: target.aws.zipPath
      },
      null,
      2
    )}\n`
  );
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
