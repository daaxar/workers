import {
  GetHelloRequestSchema,
  GetHelloResponseSchema,
  HelloWorldService,
  NotFoundError,
  SetHelloRequestSchema,
  SetHelloResponseSchema
} from "@repo/hello-world";
import { DynamoHelloRepository } from "../../Persistence/DynamoHelloRepository";
import { ConsoleEventBus } from "./ConsoleEventBus";

type ApiGatewayEvent = {
  headers?: Record<string, string | undefined>;
  queryStringParameters?: Record<string, string | undefined>;
  body?: string | null;
  requestContext?: {
    http?: { method?: string };
  };
};

type ApiGatewayResponse = {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
};

const jsonResponse = (statusCode: number, body: unknown): ApiGatewayResponse => ({
  statusCode,
  headers: {
    "content-type": "application/json"
  },
  body: JSON.stringify(body)
});

const getTenantId = (headers: Record<string, string | undefined> = {}) =>
  headers["x-tenant-id"] || headers["X-Tenant-Id"] || headers["x-tenant-id".toLowerCase()];

const parseJsonBody = (body: string | null | undefined) => {
  if (!body) {
    return null;
  }

  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

const mapError = (error: unknown): ApiGatewayResponse => {
  if (error instanceof NotFoundError) {
    return jsonResponse(404, { error: "not_found", message: error.message });
  }

  return jsonResponse(400, { error: "bad_request", message: "Invalid request" });
};

export const handler = async (event: ApiGatewayEvent): Promise<ApiGatewayResponse> => {
  const tableName = process.env.HELLO_TABLE_NAME;
  if (!tableName) {
    return jsonResponse(500, { error: "config_error", message: "HELLO_TABLE_NAME is required" });
  }

  const tenantId = getTenantId(event.headers);
  if (!tenantId) {
    return jsonResponse(400, { error: "bad_request", message: "x-tenant-id is required" });
  }

  const method = event.requestContext?.http?.method ?? "GET";
  const repository = new DynamoHelloRepository({
    tableName,
    endpoint: process.env.DYNAMO_ENDPOINT
  });
  const eventBus = new ConsoleEventBus();
  const service = new HelloWorldService(repository, eventBus);

  try {
    if (method === "POST") {
      const payload = parseJsonBody(event.body);
      const request = SetHelloRequestSchema.parse({
        tenantId,
        key: payload?.key,
        value: payload?.value
      });
      const response = await service.setHello(request);
      const validated = SetHelloResponseSchema.parse(response);
      return jsonResponse(200, validated);
    }

    const request = GetHelloRequestSchema.parse({
      tenantId,
      key: event.queryStringParameters?.key
    });
    const response = await service.getHello(request);
    const validated = GetHelloResponseSchema.parse(response);
    return jsonResponse(200, validated);
  } catch (error) {
    console.log(
      JSON.stringify({
        level: "error",
        message: "hello_world_handler_error",
        error: error instanceof Error ? error.message : String(error)
      })
    );
    return mapError(error);
  }
};
