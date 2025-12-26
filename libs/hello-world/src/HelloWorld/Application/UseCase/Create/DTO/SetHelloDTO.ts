import { z } from "zod";

export const SetHelloRequestSchema = z.object({
  tenantId: z.string().min(1),
  key: z.string().min(1),
  value: z.string().min(1)
});

export const SetHelloResponseSchema = z.object({
  tenantId: z.string().min(1),
  key: z.string().min(1),
  value: z.string().min(1)
});

export type SetHelloRequest = z.infer<typeof SetHelloRequestSchema>;
export type SetHelloResponse = z.infer<typeof SetHelloResponseSchema>;
