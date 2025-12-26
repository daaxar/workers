import type { DomainEventBus } from "../../../Domain/Event/DomainEventBus";
import { createHelloValueSetEvent } from "../../../Domain/Event/HelloValueSetEvent";
import type { HelloRepository } from "../../../Domain/Repository/HelloRepository";
import type { SetHelloRequest, SetHelloResponse } from "./DTO/SetHelloDTO";

export const setHelloValue = async (
  repo: HelloRepository,
  eventBus: DomainEventBus,
  request: SetHelloRequest
): Promise<SetHelloResponse> => {
  await repo.setValue(request.tenantId, request.key, request.value);

  const event = createHelloValueSetEvent({
    tenantId: request.tenantId,
    aggregateId: `${request.tenantId}:${request.key}`,
    key: request.key,
    value: request.value
  });

  await eventBus.publish(event);

  return {
    tenantId: request.tenantId,
    key: request.key,
    value: request.value
  };
};
