import { createLambdaHandler } from "./HelloWorld/Infrastructure/Bootstrap/LambdaBootstrap";

export const handler = async (
  event: unknown
): Promise<{ statusCode: number; headers: Record<string, string>; body: string }> => {
  try {
    const lambdaHandler = createLambdaHandler();
    return await lambdaHandler(event as never);
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        error: "config_error",
        message: error instanceof Error ? error.message : "Bootstrap failed"
      })
    };
  }
};
