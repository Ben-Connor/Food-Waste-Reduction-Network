import { z } from "zod"
import { ListingCategory, Allergen, DietaryCategory } from "@/lib/types"

export const ListingFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string(),
    category: z.nativeEnum(ListingCategory),
    quantityDescription: z.string().min(1, "Quantity description is required"),
    postcode: z.string()
        .min(1, "Postcode is required")
        .regex(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, "Must be a valid UK postcode (e.g. BA2 7AY)"),
    pickupInstructions: z.string(),
    expiryDate: z.coerce.date().refine((date) => date > new Date(), {
        message: "Expiry date must be in the future",
    }),
    allergens: z.array(z.nativeEnum(Allergen)),
    allergenNotes: z.string().nullable(),
    dietaryCategories: z.array(z.nativeEnum(DietaryCategory)),
    imageUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
    safetyQuestionnaireCompleted: z.boolean(),
})

export type ListingFormValues = z.infer<typeof ListingFormSchema>
