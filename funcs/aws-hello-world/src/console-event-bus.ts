import { DomainEventBus } from "@repo/hello-world-domain";

export class ConsoleEventBus implements DomainEventBus {
  async publish(event: { [key: string]: unknown }) {
    console.log(JSON.stringify({ level: "info", message: "domain-event", event }));
  }
}
