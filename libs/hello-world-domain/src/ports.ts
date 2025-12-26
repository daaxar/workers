import { HelloKey, HelloValue, TenantId } from "./models";
import { DomainEvent } from "./events";

export interface HelloRepository {
  getByKey(tenantId: TenantId, key: HelloKey): Promise<HelloValue | null>;
  setValue(tenantId: TenantId, key: HelloKey, value: string): Promise<void>;
}

export interface DomainEventBus {
  publish<TPayload>(event: DomainEvent<TPayload>): Promise<void>;
}
