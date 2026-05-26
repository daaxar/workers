import { appendFile } from "node:fs/promises";
import path from "node:path";

import {
  getChangedFiles,
  getCurrentBranchName,
  resolveComparisonBase,
  selectDeployTarget,
  writeTargetSnapshot
} from "./lib";

function getArgument(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<void> {
  const rootDir = process.cwd();
  const provider = getArgument("--provider");
  const explicitProject = getArgument("--project") || process.env.DEPLOY_PROJECT;
  const branchName = process.env.BRANCH_NAME || getCurrentBranchName();
  const headSha =
    getArgument("--head") || process.env.GITHUB_SHA || process.env.HEAD_SHA || "HEAD";
  const baseSha = getArgument("--base") || process.env.BASE_SHA || resolveComparisonBase(headSha);
  const changedFiles = explicitProject || !baseSha ? [] : getChangedFiles(rootDir, baseSha, headSha);
  const target = selectDeployTarget(rootDir, {
    branchName,
    changedFiles,
    explicitProject,
    provider: provider as "aws" | "cloudflare" | undefined
  });

  const outputs: Record<string, string> = {
    branch_name: branchName,
    changed_files: JSON.stringify(changedFiles),
    project_dir: "",
    project_key: "",
    project_name: "",
    provider: provider || "",
    should_deploy: "false",
    target_path: ""
  };

  if (target && target.publish) {
    const targetPath = await writeTargetSnapshot(target);

    outputs.aws_region = target.aws?.region || "";
    outputs.environment_name = target.environmentName;
    outputs.project_dir = path.relative(rootDir, target.projectDir);
    outputs.project_key = target.projectKey;
    outputs.project_name = target.config.name;
    outputs.should_deploy = "true";
    outputs.target_path = targetPath;
  } else if (target) {
    outputs.environment_name = target.environmentName;
  }

  const githubOutput = process.env.GITHUB_OUTPUT;
  if (githubOutput) {
    const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}`);
    await appendFile(githubOutput, `${lines.join("\n")}\n`, "utf8");
  } else {
    process.stdout.write(`${JSON.stringify(outputs, null, 2)}\n`);
  }
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
