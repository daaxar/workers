import { setHelloValue } from "@repo/hello-world-application";
import { DomainEventBus, HelloRepository } from "@repo/hello-world-domain";

describe("setHelloValue", () => {
  it("stores the value and emits a domain event", async () => {
    const stored: Array<{ tenantId: string; key: string; value: string }> = [];
    const events: Array<{ eventType: string; tenantId: string }> = [];

    const repo: HelloRepository = {
      async getByKey() {
        return null;
      },
      async setValue(tenantId, key, value) {
        stored.push({ tenantId, key, value });
      }
    };

    const eventBus: DomainEventBus = {
      async publish(event) {
        events.push({ eventType: event.eventType, tenantId: event.tenantId });
      }
    };

    const response = await setHelloValue(repo, eventBus, {
      tenantId: "tenant-a",
      key: "greeting",
      value: "Hola mundo"
    });

    expect(response).toEqual({
      tenantId: "tenant-a",
      key: "greeting",
      value: "Hola mundo"
    });

    expect(stored).toEqual([
      { tenantId: "tenant-a", key: "greeting", value: "Hola mundo" }
    ]);

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      eventType: "hello.value-set",
      tenantId: "tenant-a"
    });
  });
});
