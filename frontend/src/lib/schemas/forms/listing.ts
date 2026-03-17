import { z } from "zod"
import { ListingCategory, Allergen } from "@/lib/types"

export const ListingFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    category: z.nativeEnum(ListingCategory),
    quantityDescription: z.string().min(1, "Quantity description is required"),
    approximateLocation: z.string().min(1, "Approximate location is required"),
    pickupInstructions: z.string(),
    expiryDate: z.coerce.date(),
    allergens: z.array(z.nativeEnum(Allergen)).min(1, "At least one allergen must be selected (select 'Unknown' if unsure)"),
    allergenNotes: z.string().nullable(),
    dietaryInfo: z.string().min(1, "Dietary info is required"),
    imageUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
    safetyQuestionnaireCompleted: z.boolean().default(false),
})

export type ListingFormValues = z.infer<typeof ListingFormSchema>
