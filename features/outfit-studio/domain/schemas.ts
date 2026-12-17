import { z } from "zod";

const idArray = z
  .array(
    z.string()
      .trim()
      .min(1, "ID cannot be empty")
      .max(128, "ID is too long"),
  )
  .max(40, "Too many values selected");

export const outfitCategorySchema = z.enum([
  "shirts",
  "t_shirts",
  "trousers",
  "jeans",
  "shorts",
  "knitwear",
  "blazers",
  "outerwear",
  "shoes",
  "accessories",
]);

export const generationRequestSchema = z
  .object({
    generationMode: z.enum([
      "occasion_first",
      "category_first",
    ]),

    criteria: z
      .object({
        occasionIds: idArray,
        styleIds: idArray,
        colorIds: idArray,
        fitIds: idArray,
        seasonIds: idArray,
        brandIds: idArray,

        // These are MongoDB category IDs from the UI.
        // The API resolves them to OutfitCategory keys.
        categoryIds: idArray.max(10),

        fabricIds: idArray,
      })
      .strict(),

    sourcePreference: z
      .enum(["catalogue", "wardrobe", "both"])
      .default("both"),

    resultCount: z
      .number()
      .int()
      .min(1)
      .max(8)
      .default(4),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.generationMode === "occasion_first" &&
      value.criteria.occasionIds.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["criteria", "occasionIds"],
        message: "Select an occasion for Occasion First.",
      });
    }

    if (
      value.generationMode === "category_first" &&
      value.criteria.categoryIds.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["criteria", "categoryIds"],
        message:
          "Select at least one anchor category for Category First.",
      });
    }
  });

export type GenerationRequestInput = z.infer<
  typeof generationRequestSchema
>;