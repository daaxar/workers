import type { HelloKey, HelloValue } from "../Model/HelloValue";
import type { TenantId } from "../ValueObject/TenantId";

export interface HelloRepository {
  getByKey(tenantId: TenantId, key: HelloKey): Promise<HelloValue | null>;
  setValue(tenantId: TenantId, key: HelloKey, value: string): Promise<void>;
}
