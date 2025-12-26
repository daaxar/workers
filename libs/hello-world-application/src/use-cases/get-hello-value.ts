import { HelloRepository } from "@repo/hello-world-domain";
import { NotFoundError } from "../errors";
import { GetHelloRequest, GetHelloResponse } from "../schemas";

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
