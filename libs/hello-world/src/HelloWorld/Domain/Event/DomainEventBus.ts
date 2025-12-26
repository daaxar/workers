import type { DomainEvent } from "./DomainEvent";

export interface DomainEventBus {
  publish<TPayload>(event: DomainEvent<TPayload>): Promise<void>;
}
