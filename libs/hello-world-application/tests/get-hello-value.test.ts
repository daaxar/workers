import { getHelloValue } from "@repo/hello-world-application";
import { HelloRepository } from "@repo/hello-world-domain";

const createRepo = (record: {
  tenantId: string;
  key: string;
  value: string;
} | null): HelloRepository => ({
  async getByKey(tenantId, key) {
    if (!record) {
      return null;
    }

    if (record.tenantId !== tenantId || record.key !== key) {
      return null;
    }

    return record;
  },
  async setValue() {
    throw new Error("Not implemented");
  }
});

describe("getHelloValue", () => {
  it("returns the stored hello value for the tenant", async () => {
    const repo = createRepo({
      tenantId: "tenant-a",
      key: "greeting",
      value: "Hola mundo"
    });

    await expect(
      getHelloValue(repo, { tenantId: "tenant-a", key: "greeting" })
    ).resolves.toEqual({
      tenantId: "tenant-a",
      key: "greeting",
      message: "Hola mundo"
    });
  });

  it("throws when the hello value is missing", async () => {
    const repo = createRepo(null);

    await expect(
      getHelloValue(repo, { tenantId: "tenant-a", key: "missing" })
    ).rejects.toThrow("Hello value not found");
  });
});
