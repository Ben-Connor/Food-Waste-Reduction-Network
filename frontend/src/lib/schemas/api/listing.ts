import { z } from "zod"
import { ListingStatus, ListingCategory, Allergen, DietaryCategory } from "../../types"

export const ListingSchema = z.object({
    id: z.number(),
    createdAt: z.coerce.date().default(() => new Date()),
    updatedAt: z.coerce.date().default(() => new Date()),
    title: z.string(),
    description: z.string(),
    category: z.nativeEnum(ListingCategory),
    quantityDescription: z.string(),
    postcode: z.string(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    isHidden: z.boolean(),
    reportCount: z.number(),
    pickupInstructions: z.string(),
    expiryDate: z.coerce.date(),
    status: z.nativeEnum(ListingStatus),
    allergens: z.array(z.nativeEnum(Allergen)),
    allergenNotes: z.string().nullable(),
    dietaryCategories: z.array(z.nativeEnum(DietaryCategory)),
    imageUrl: z.string().url().nullable(),
    safetyQuestionnaireCompleted: z.boolean(),
    reservedBy: z.number().nullable(),
    listerId: z.number(),
})

export const ListingResponseSchema = z.object({
    listing: ListingSchema,
})

export const ListingsResponseSchema = z.object({
    listings: z.array(ListingSchema),
})
