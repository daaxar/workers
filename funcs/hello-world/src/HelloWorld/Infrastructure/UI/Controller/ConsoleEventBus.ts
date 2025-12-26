import type { DomainEventBus } from "@repo/hello-world";

export class ConsoleEventBus implements DomainEventBus {
  async publish(event: { [key: string]: unknown }) {
    console.log(JSON.stringify({ level: "info", message: "domain-event", event }));
  }
}
