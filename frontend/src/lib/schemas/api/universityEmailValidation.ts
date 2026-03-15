import { z } from "zod";

export const universityEmailValidationResponseSchema = z.object({
  allowed: z.boolean(),
});

export type UniversityEmailValidationResponse = z.infer<
  typeof universityEmailValidationResponseSchema
>;
