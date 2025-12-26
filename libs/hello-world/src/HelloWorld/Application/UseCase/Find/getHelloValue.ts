import type { HelloRepository } from "../../../Domain/Repository/HelloRepository";
import { NotFoundError } from "../../Error/NotFoundError";
import type { GetHelloRequest, GetHelloResponse } from "./DTO/GetHelloDTO";

export const getHelloValue = async (
  repo: HelloRepository,
  request: GetHelloRequest
): Promise<GetHelloResponse> => {
  const record = await repo.getByKey(request.tenantId, request.key);

  if (!record) {
    throw new NotFoundError("Hello value not found");
  }

  return {
    tenantId: record.tenantId,
    key: record.key,
    message: record.value
  };
};
