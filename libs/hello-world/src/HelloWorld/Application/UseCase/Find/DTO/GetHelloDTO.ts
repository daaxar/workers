import { z } from "zod";

export const GetHelloRequestSchema = z.object({
  tenantId: z.string().min(1),
  key: z.string().min(1)
});

export const GetHelloResponseSchema = z.object({
  tenantId: z.string().min(1),
  key: z.string().min(1),
  message: z.string().min(1)
});

export type GetHelloRequest = z.infer<typeof GetHelloRequestSchema>;
export type GetHelloResponse = z.infer<typeof GetHelloResponseSchema>;
