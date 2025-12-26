import type { HelloRepository } from "@repo/hello-world";

const storageKey = (tenantId: string, key: string) => `${tenantId}::${key}`;

export class DurableObjectHelloRepository implements HelloRepository {
  constructor(private readonly storage: DurableObjectStorage) {}

  async getByKey(tenantId: string, key: string) {
    const stored = await this.storage.get<string>(storageKey(tenantId, key));
    if (!stored) {
      return null;
    }

    return { tenantId, key, value: stored };
  }

  async setValue(tenantId: string, key: string, value: string) {
    await this.storage.put(storageKey(tenantId, key), value);
  }
}
