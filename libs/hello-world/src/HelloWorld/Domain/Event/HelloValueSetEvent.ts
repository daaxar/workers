import type { HelloKey } from "../Model/HelloValue";
import type { DomainEvent } from "./DomainEvent";
import type { TenantId } from "../ValueObject/TenantId";

export type HelloValueSetPayload = {
  key: HelloKey;
  value: string;
};

export type HelloValueSetEvent = DomainEvent<HelloValueSetPayload>;

export const HELLO_VALUE_SET_EVENT_TYPE = "hello.value-set";
export const HELLO_VALUE_SET_EVENT_VERSION = "v1";

export const createHelloValueSetEvent = (params: {
  tenantId: TenantId;
  aggregateId: string;
  key: HelloKey;
  value: string;
}): HelloValueSetEvent => {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error("crypto.randomUUID is required for eventId generation");
  }

  return {
    eventId: globalThis.crypto.randomUUID(),
    eventType: HELLO_VALUE_SET_EVENT_TYPE,
    eventVersion: HELLO_VALUE_SET_EVENT_VERSION,
    occurredAt: new Date().toISOString(),
    tenantId: params.tenantId,
    aggregateId: params.aggregateId,
    payload: {
      key: params.key,
      value: params.value
    }
  };
};
