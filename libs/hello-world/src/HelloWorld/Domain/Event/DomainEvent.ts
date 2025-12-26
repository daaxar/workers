import type { TenantId } from "../ValueObject/TenantId";

export type DomainEvent<TPayload> = {
  eventId: string;
  eventType: string;
  eventVersion: string;
  occurredAt: string;
  tenantId: TenantId;
  aggregateId: string;
  payload: TPayload;
};
