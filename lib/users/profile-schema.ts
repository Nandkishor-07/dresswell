
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID format.");

const preferenceArraySchema = z
  .array(objectIdSchema)
  .max(100)
  .refine((values) => new Set(values).size === values.length, {
    message: "Duplicate IDs are not allowed.",
  });

export const updateUserProfileSchema = z
  .object({
    firstName: z.string().trim().min(1).max(50).nullable().optional(),

    lastName: z.string().trim().min(1).max(50).nullable().optional(),

    displayName: z.string().trim().min(1).max(80).nullable().optional(),

    country: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{2}$/, "Country must be a two-letter country code.")
      .transform((value) => value.toUpperCase())
      .optional(),

    fashionPreferences: z
      .object({
        styleIds: preferenceArraySchema.optional(),
        colorIds: preferenceArraySchema.optional(),
        fitIds: preferenceArraySchema.optional(),
        occasionIds: preferenceArraySchema.optional(),
        brandIds: preferenceArraySchema.optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field must be provided.",
  });
  
export type UpdateUserProfileInput = z.infer<
  typeof updateUserProfileSchema
>;
