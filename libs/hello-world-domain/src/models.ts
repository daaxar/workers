export type TenantId = string;

export type HelloKey = string;

export type HelloValue = {
  tenantId: TenantId;
  key: HelloKey;
  value: string;
};
