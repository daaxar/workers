import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  createNormalizedDeployTarget,
  inferEnvironment,
  parseDeployConfig,
  selectDeployTarget
} from "../../scripts/deploy/lib";

describe("deploy engine", () => {
  let rootDir: string;

  beforeEach(async () => {
    rootDir = await mkdtemp(path.join(tmpdir(), "deploy-engine-test-"));
    await mkdir(path.join(rootDir, "funcs", "users-api", "src"), { recursive: true });
    await writeFile(path.join(rootDir, ".nvmrc"), "20\n", "utf8");
    await writeFile(
      path.join(rootDir, "funcs", "users-api", ".deploy.json"),
      JSON.stringify({ name: "users-api" }),
      "utf8"
    );
    await writeFile(
      path.join(rootDir, "funcs", "users-api", "package.json"),
      JSON.stringify({ name: "@repo/users-api-func" }),
      "utf8"
    );
    await writeFile(
      path.join(rootDir, "funcs", "users-api", "src", "handler.ts"),
      "export const handler = async () => ({ statusCode: 200, body: 'ok' });\n",
      "utf8"
    );
    await writeFile(path.join(rootDir, "funcs", "users-api", "wrangler.toml"), "name=\"users-api\"\n");
  });

  afterEach(async () => {
    await rm(rootDir, { force: true, recursive: true });
  });

  it("parses the minimal deploy config contract", () => {
    expect(
      parseDeployConfig('{"name":"users-api"}', "/tmp/workspace/daaxar/workers/funcs/users-api/.deploy.json")
    ).toEqual({ name: "users-api" });
  });

  it("infers normalized defaults for aws and cloudflare", () => {
    const target = createNormalizedDeployTarget(
      rootDir,
      path.join(rootDir, "funcs", "users-api"),
      "main"
    );

    expect(target.environmentName).toBe("production");
    expect(target.aws).toMatchObject({
      architecture: "arm64",
      functionName: "users-api",
      handler: "dist/index.handler",
      memorySize: 256,
      runtime: "nodejs20.x",
      timeout: 10
    });
    expect(target.cloudflare?.workingDirectory).toBe(
      path.join(rootDir, "funcs", "users-api")
    );
  });

  it("selects a single deploy target from changed files", () => {
    const target = selectDeployTarget(rootDir, {
      branchName: "develop",
      changedFiles: ["funcs/users-api/src/handler.ts"],
      provider: "aws"
    });

    expect(target?.projectKey).toBe("users-api");
    expect(target?.environmentName).toBe("staging");
  });

  it("maps non-main branches to preview environments", () => {
    expect(inferEnvironment("feature/deploy-engine")).toBe("preview");
  });
});
