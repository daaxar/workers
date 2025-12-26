import {
  GetHelloRequestSchema,
  GetHelloResponseSchema,
  NotFoundError,
  SetHelloRequestSchema,
  SetHelloResponseSchema,
  getHelloValue,
  setHelloValue
} from "@repo/hello-world-application";
import { DomainEventBus, HelloRepository } from "@repo/hello-world-domain";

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

const storageKey = (tenantId: string, key: string) => `${tenantId}::${key}`;

class DurableObjectHelloRepository implements HelloRepository {
  constructor(private readonly storage: DurableObjectStorage) {}

  async getByKey(tenantId: string, key: string) {
    const stored = await this.storage.get<string>(storageKey(tenantId, key));
    if (!stored) {
      return null;
    }

    return { tenantId, key, value: stored };
  }

  async setValue(tenantId: string, key: string, value: string) {
    await this.storage.put(storageKey(tenantId, key), value);
  }
}

class ConsoleEventBus implements DomainEventBus {
  async publish(event: { [key: string]: unknown }) {
    console.log(JSON.stringify({ level: "info", message: "domain-event", event }));
  }
}

export class HelloWorldDurableObject {
  private readonly repository: HelloRepository;
  private readonly eventBus: DomainEventBus;

  constructor(state: DurableObjectState) {
    this.repository = new DurableObjectHelloRepository(state.storage);
    this.eventBus = new ConsoleEventBus();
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
        const body = await request.json().catch(() => null);
        const parsed = SetHelloRequestSchema.parse({
          tenantId,
          key: body?.key,
          value: body?.value
        });
        const response = await setHelloValue(this.repository, this.eventBus, parsed);
        const validated = SetHelloResponseSchema.parse(response);
        return jsonResponse(200, validated);
      }

      const parsed = GetHelloRequestSchema.parse({
        tenantId,
        key: url.searchParams.get("key")
      });
      const response = await getHelloValue(this.repository, parsed);
      const validated = GetHelloResponseSchema.parse(response);
      return jsonResponse(200, validated);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return jsonResponse(404, { error: "not_found", message: error.message });
      }

      return jsonResponse(400, { error: "bad_request", message: "Invalid request" });
    }
  }
}
