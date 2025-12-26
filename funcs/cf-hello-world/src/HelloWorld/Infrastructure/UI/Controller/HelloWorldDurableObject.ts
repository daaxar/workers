import {
  GetHelloRequestSchema,
  GetHelloResponseSchema,
  HelloWorldService,
  NotFoundError,
  SetHelloRequestSchema,
  SetHelloResponseSchema
} from "@repo/hello-world";
import type { DomainEventBus, HelloRepository } from "@repo/hello-world";
import { DurableObjectHelloRepository } from "../../Persistence/DurableObjectHelloRepository";
import { ConsoleEventBus } from "./ConsoleEventBus";

type DurableObjectState = {
  storage: DurableObjectStorage;
};

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json"
    }
  });

const getTenantId = (headers: Headers) =>
  headers.get("x-tenant-id") ?? headers.get("X-Tenant-Id");

export class HelloWorldDurableObject {
  private readonly repository: HelloRepository;
  private readonly eventBus: DomainEventBus;
  private readonly service: HelloWorldService;

  constructor(state: DurableObjectState) {
    this.repository = new DurableObjectHelloRepository(state.storage);
    this.eventBus = new ConsoleEventBus();
    this.service = new HelloWorldService(this.repository, this.eventBus);
  }

  async fetch(request: Request): Promise<Response> {
    const tenantId = getTenantId(request.headers);
    if (!tenantId) {
      return jsonResponse(400, { error: "bad_request", message: "x-tenant-id is required" });
    }

    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    try {
      if (method === "POST") {
        const body = (await request.json().catch(() => null)) as
          | { key?: string; value?: string }
          | null;
        const parsed = SetHelloRequestSchema.parse({
          tenantId,
          key: body?.key,
          value: body?.value
        });
        const response = await this.service.setHello(parsed);
        const validated = SetHelloResponseSchema.parse(response);
        return jsonResponse(200, validated);
      }

      const parsed = GetHelloRequestSchema.parse({
        tenantId,
        key: url.searchParams.get("key")
      });
      const response = await this.service.getHello(parsed);
      const validated = GetHelloResponseSchema.parse(response);
      return jsonResponse(200, validated);
    } catch (error) {
      console.log(
        JSON.stringify({
          level: "error",
          message: "hello_world_durable_object_error",
          error: error instanceof Error ? error.message : String(error)
        })
      );
      if (error instanceof NotFoundError) {
        return jsonResponse(404, { error: "not_found", message: error.message });
      }

      return jsonResponse(400, { error: "bad_request", message: "Invalid request" });
    }
  }
}
