import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

export type DeployProvider = "aws" | "cloudflare";
export type DeployArchitecture = "arm64" | "x86_64";
export type DeployEnvironment = "production" | "staging" | "preview";

export interface DeployConfig {
  name: string;
  version?: number;
  handler?: string;
  runtime?: string;
  memory?: number;
  timeout?: number;
  architecture?: DeployArchitecture;
  publish?: boolean;
  providers?: DeployProvider[];
}

export interface AwsDeploymentConfig {
  assetDirectory: string;
  architecture: DeployArchitecture;
  entryFile: string;
  functionName: string;
  handler: string;
  memorySize: number;
  region: string;
  runtime: string;
  stackName: string;
  timeout: number;
  zipPath: string;
}

export interface CloudflareDeploymentConfig {
  workingDirectory: string;
  wranglerConfigPath: string;
}

export interface NormalizedDeployTarget {
  availableProviders: DeployProvider[];
  branchName: string;
  config: DeployConfig;
  configPath: string;
  environmentName: DeployEnvironment;
  projectDir: string;
  projectKey: string;
  publish: boolean;
  aws?: AwsDeploymentConfig;
  cloudflare?: CloudflareDeploymentConfig;
}

const DEFAULT_REGION = "eu-west-1";
const DEFAULT_MEMORY = 256;
const DEFAULT_TIMEOUT = 10;
const DEFAULT_ARCHITECTURE: DeployArchitecture = "arm64";
const DEFAULT_HANDLER = "dist/index.handler";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function assertAllowedKeys(configPath: string, value: Record<string, unknown>, allowedKeys: string[]): void {
  const unknownKeys = Object.keys(value).filter((key) => !allowedKeys.includes(key));

  if (unknownKeys.length > 0) {
    throw new Error(
      `Unsupported keys in ${configPath}: ${unknownKeys.join(", ")}. ` +
        `Allowed keys: ${allowedKeys.join(", ")}`
    );
  }
}

export function parseDeployConfig(content: string, configPath: string): DeployConfig {
  const raw = JSON.parse(content) as unknown;

  if (!isObject(raw)) {
    throw new Error(`${configPath} must contain a JSON object`);
  }

  assertAllowedKeys(configPath, raw, [
    "architecture",
    "handler",
    "memory",
    "name",
    "providers",
    "publish",
    "runtime",
    "timeout",
    "version"
  ]);

  if (typeof raw.name !== "string" || raw.name.trim() === "") {
    throw new Error(`${configPath} must define a non-empty "name"`);
  }

  if (raw.version !== undefined && !isPositiveInteger(raw.version)) {
    throw new Error(`${configPath} "version" must be a positive integer`);
  }

  if (raw.handler !== undefined && (typeof raw.handler !== "string" || raw.handler.trim() === "")) {
    throw new Error(`${configPath} "handler" must be a non-empty string`);
  }

  if (raw.runtime !== undefined && (typeof raw.runtime !== "string" || raw.runtime.trim() === "")) {
    throw new Error(`${configPath} "runtime" must be a non-empty string`);
  }

  if (raw.memory !== undefined && !isPositiveInteger(raw.memory)) {
    throw new Error(`${configPath} "memory" must be a positive integer`);
  }

  if (raw.timeout !== undefined && !isPositiveInteger(raw.timeout)) {
    throw new Error(`${configPath} "timeout" must be a positive integer`);
  }

  if (
    raw.architecture !== undefined &&
    raw.architecture !== "arm64" &&
    raw.architecture !== "x86_64"
  ) {
    throw new Error(`${configPath} "architecture" must be "arm64" or "x86_64"`);
  }

  if (raw.publish !== undefined && typeof raw.publish !== "boolean") {
    throw new Error(`${configPath} "publish" must be a boolean`);
  }

  if (raw.providers !== undefined) {
    if (!Array.isArray(raw.providers) || raw.providers.length === 0) {
      throw new Error(`${configPath} "providers" must be a non-empty array`);
    }

    const invalidProviders = raw.providers.filter(
      (provider) => provider !== "aws" && provider !== "cloudflare"
    );

    if (invalidProviders.length > 0) {
      throw new Error(
        `${configPath} "providers" only supports "aws" or "cloudflare"`
      );
    }
  }

  return {
    architecture: raw.architecture as DeployArchitecture | undefined,
    handler: raw.handler,
    memory: raw.memory,
    name: raw.name.trim(),
    providers: raw.providers as DeployProvider[] | undefined,
    publish: raw.publish,
    runtime: raw.runtime,
    timeout: raw.timeout,
    version: raw.version
  };
}

export function getProjectKey(projectDir: string): string {
  return path.basename(projectDir);
}

export function getConfigPath(projectDir: string): string {
  return path.join(projectDir, ".deploy.json");
}

export function readDeployConfig(projectDir: string): DeployConfig {
  const configPath = getConfigPath(projectDir);

  return parseDeployConfig(readFileSync(configPath, "utf8"), configPath);
}

export function listDeployableProjects(rootDir: string): string[] {
  const funcsDir = path.join(rootDir, "funcs");

  if (!existsSync(funcsDir)) {
    return [];
  }

  return readdirSync(funcsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(funcsDir, entry.name))
    .filter((projectDir) => existsSync(getConfigPath(projectDir)))
    .sort();
}

export function inferEnvironment(branchName: string): DeployEnvironment {
  if (branchName === "main") {
    return "production";
  }

  if (branchName === "develop") {
    return "staging";
  }

  return "preview";
}

function readNodeVersion(projectDir: string, rootDir: string): string | null {
  const packageJsonPath = path.join(projectDir, "package.json");

  if (existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
      engines?: { node?: string };
    };
    const nodeVersion = packageJson.engines?.node;

    if (nodeVersion) {
      return nodeVersion;
    }
  }

  const rootNvmrc = path.join(rootDir, ".nvmrc");
  if (existsSync(rootNvmrc)) {
    return readFileSync(rootNvmrc, "utf8").trim();
  }

  return null;
}

function runtimeFromNodeVersion(version: string): string {
  const match = version.match(/(\d{2})/);

  if (!match) {
    throw new Error(`Unable to infer Node runtime from version "${version}"`);
  }

  const major = Number(match[1]);

  if (major >= 22) {
    return "nodejs22.x";
  }

  if (major >= 20) {
    return "nodejs20.x";
  }

  if (major >= 18) {
    return "nodejs18.x";
  }

  throw new Error(`Unsupported Node major version "${major}" for AWS Lambda runtime inference`);
}

export function detectRuntime(rootDir: string, projectDir: string, config: DeployConfig): string {
  if (config.runtime) {
    return config.runtime;
  }

  const nodeVersion = readNodeVersion(projectDir, rootDir);
  if (nodeVersion) {
    return runtimeFromNodeVersion(nodeVersion);
  }

  if (existsSync(path.join(projectDir, "requirements.txt"))) {
    return "python3.12";
  }

  if (existsSync(path.join(projectDir, "go.mod"))) {
    return "provided.al2023";
  }

  throw new Error(`Unable to infer runtime for ${projectDir}`);
}

export function inferProviders(projectDir: string, config: DeployConfig): DeployProvider[] {
  if (config.providers?.length) {
    return [...new Set(config.providers)];
  }

  const providers: DeployProvider[] = [];

  if (existsSync(path.join(projectDir, "src", "handler.ts"))) {
    providers.push("aws");
  }

  if (existsSync(path.join(projectDir, "wrangler.toml"))) {
    providers.push("cloudflare");
  }

  if (providers.length === 0) {
    throw new Error(`Unable to infer deployment providers for ${projectDir}`);
  }

  return providers;
}

export function resolveAwsEntryFile(projectDir: string): string {
  const candidates = ["handler.ts", "index.ts"].map((fileName) =>
    path.join(projectDir, "src", fileName)
  );

  const entryFile = candidates.find((candidate) => existsSync(candidate));
  if (!entryFile) {
    throw new Error(
      `Unable to infer AWS entry file for ${projectDir}. Expected src/handler.ts or src/index.ts`
    );
  }

  return entryFile;
}

function sanitizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, "-");
}

export function createNormalizedDeployTarget(
  rootDir: string,
  projectDir: string,
  branchName: string
): NormalizedDeployTarget {
  const config = readDeployConfig(projectDir);
  const environmentName = inferEnvironment(branchName);
  const availableProviders = inferProviders(projectDir, config);
  const projectKey = getProjectKey(projectDir);
  const publish = config.publish ?? true;
  const baseName =
    environmentName === "production"
      ? sanitizeName(config.name)
      : `${sanitizeName(config.name)}-${environmentName}`;

  const target: NormalizedDeployTarget = {
    availableProviders,
    branchName,
    config,
    configPath: getConfigPath(projectDir),
    environmentName,
    projectDir,
    projectKey,
    publish
  };

  if (availableProviders.includes("aws")) {
    const runtime = detectRuntime(rootDir, projectDir, config);

    target.aws = {
      architecture: config.architecture ?? DEFAULT_ARCHITECTURE,
      assetDirectory: path.join(rootDir, "dist", "deploy", "aws", projectKey),
      entryFile: resolveAwsEntryFile(projectDir),
      functionName: baseName,
      handler: config.handler ?? DEFAULT_HANDLER,
      memorySize: config.memory ?? DEFAULT_MEMORY,
      region: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || DEFAULT_REGION,
      runtime,
      stackName: `${baseName}-lambda`,
      timeout: config.timeout ?? DEFAULT_TIMEOUT,
      zipPath: path.join(rootDir, "dist", "deploy", "aws", `${projectKey}.zip`)
    };
  }

  if (availableProviders.includes("cloudflare")) {
    target.cloudflare = {
      workingDirectory: projectDir,
      wranglerConfigPath: path.join(projectDir, "wrangler.toml")
    };
  }

  return target;
}

export interface SelectProjectOptions {
  branchName: string;
  changedFiles?: string[];
  explicitProject?: string;
  provider?: DeployProvider;
}

function matchesExplicitProject(
  rootDir: string,
  projectDir: string,
  explicitProject: string
): boolean {
  const config = readDeployConfig(projectDir);
  const relativeProjectDir = path.relative(rootDir, projectDir);

  return (
    explicitProject === projectDir ||
    explicitProject === relativeProjectDir ||
    explicitProject === getProjectKey(projectDir) ||
    explicitProject === config.name
  );
}

export function selectDeployTarget(
  rootDir: string,
  options: SelectProjectOptions
): NormalizedDeployTarget | null {
  const projects = listDeployableProjects(rootDir);

  if (projects.length === 0) {
    return null;
  }

  let matchingProjects = projects;

  if (options.explicitProject) {
    matchingProjects = projects.filter((projectDir) =>
      matchesExplicitProject(rootDir, projectDir, options.explicitProject as string)
    );
  } else if (options.changedFiles && options.changedFiles.length > 0) {
    matchingProjects = projects.filter((projectDir) => {
      const prefix = `${path.relative(rootDir, projectDir)}/`;
      const configFile = path.relative(rootDir, getConfigPath(projectDir));

      return options.changedFiles?.some(
        (changedFile) => changedFile === configFile || changedFile.startsWith(prefix)
      );
    });
  } else {
    matchingProjects = [];
  }

  if (matchingProjects.length === 0) {
    return null;
  }

  if (matchingProjects.length > 1) {
    throw new Error(
      `Multiple deployable projects matched this execution: ${matchingProjects
        .map((projectDir) => path.relative(rootDir, projectDir))
        .join(", ")}`
    );
  }

  const target = createNormalizedDeployTarget(rootDir, matchingProjects[0], options.branchName);

  if (options.provider && !target.availableProviders.includes(options.provider)) {
    throw new Error(
      `Project ${target.projectKey} does not support provider ${options.provider}`
    );
  }

  return target;
}

export function getCurrentBranchName(): string {
  if (process.env.GITHUB_HEAD_REF) {
    return process.env.GITHUB_HEAD_REF;
  }

  const githubRefName = process.env.GITHUB_REF_NAME;
  if (githubRefName) {
    return githubRefName;
  }

  return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
    encoding: "utf8"
  }).trim();
}

export function resolveComparisonBase(headSha: string): string | null {
  const githubBefore = process.env.GITHUB_EVENT_BEFORE;
  if (githubBefore && !/^0+$/.test(githubBefore)) {
    return githubBefore;
  }

  try {
    return execFileSync("git", ["rev-parse", `${headSha}^`], {
      encoding: "utf8"
    }).trim();
  } catch {
    return null;
  }
}

export function getChangedFiles(rootDir: string, baseSha: string, headSha: string): string[] {
  const output = execFileSync("git", ["diff", "--name-only", baseSha, headSha], {
    cwd: rootDir,
    encoding: "utf8"
  });

  return output
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function writeTargetSnapshot(target: NormalizedDeployTarget): Promise<string> {
  const snapshotDirectory = await mkdtemp(path.join(tmpdir(), "deploy-target-"));
  const snapshotPath = path.join(snapshotDirectory, "target.json");

  await writeFile(snapshotPath, JSON.stringify(target, null, 2), "utf8");

  return snapshotPath;
}

export async function resetDirectory(directoryPath: string): Promise<void> {
  await rm(directoryPath, { force: true, recursive: true });
  await mkdir(directoryPath, { recursive: true });
}
