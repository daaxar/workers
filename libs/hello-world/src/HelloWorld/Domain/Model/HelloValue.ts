import type { TenantId } from "../ValueObject/TenantId";

export type HelloKey = string;

export type HelloValue = {
  tenantId: TenantId;
  key: HelloKey;
  value: string;
};
