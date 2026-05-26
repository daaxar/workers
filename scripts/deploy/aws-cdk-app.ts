import { existsSync } from "node:fs";
import path from "node:path";

import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";

import { createNormalizedDeployTarget, getCurrentBranchName } from "./lib";

function mapRuntime(runtime: string): lambda.Runtime {
  switch (runtime) {
    case "nodejs18.x":
      return lambda.Runtime.NODEJS_18_X;
    case "nodejs20.x":
      return lambda.Runtime.NODEJS_20_X;
    case "nodejs22.x":
      return lambda.Runtime.NODEJS_22_X;
    case "python3.12":
      return lambda.Runtime.PYTHON_3_12;
    case "provided.al2023":
      return lambda.Runtime.PROVIDED_AL2023;
    default:
      throw new Error(`Unsupported AWS runtime "${runtime}"`);
  }
}

function mapArchitecture(architecture: "arm64" | "x86_64"): lambda.Architecture {
  return architecture === "x86_64" ? lambda.Architecture.X86_64 : lambda.Architecture.ARM_64;
}

function main(): void {
  const rootDir = process.cwd();
  const projectInput = process.env.PROJECT_DIR || process.env.DEPLOY_PROJECT;

  if (!projectInput) {
    throw new Error("PROJECT_DIR or DEPLOY_PROJECT is required for the CDK app");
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

  if (!existsSync(path.join(target.aws.assetDirectory, "dist", "index.js"))) {
    throw new Error(
      `AWS asset for ${target.projectKey} was not built. Run the build artifact step first.`
    );
  }

  const app = new cdk.App();
  const stack = new cdk.Stack(app, target.aws.stackName, {
    env: {
      account: process.env.CDK_DEFAULT_ACCOUNT,
      region: target.aws.region
    }
  });

  const fn = new lambda.Function(stack, "Function", {
    architecture: mapArchitecture(target.aws.architecture),
    code: lambda.Code.fromAsset(target.aws.assetDirectory),
    functionName: target.aws.functionName,
    handler: target.aws.handler,
    memorySize: target.aws.memorySize,
    runtime: mapRuntime(target.aws.runtime),
    timeout: cdk.Duration.seconds(target.aws.timeout)
  });

  const functionUrl = fn.addFunctionUrl({
    authType: lambda.FunctionUrlAuthType.NONE
  });

  new cdk.CfnOutput(stack, "FunctionName", {
    value: fn.functionName
  });

  new cdk.CfnOutput(stack, "FunctionUrl", {
    value: functionUrl.url
  });
}

main();
