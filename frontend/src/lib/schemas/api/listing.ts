import { z } from "zod"
import { ListingStatus, ListingCategory, Allergen } from "../../types"

export const ListingSchema = z.object({
    id: z.number(),
    createdAt: z.coerce.date().default(() => new Date()),
    updatedAt: z.coerce.date().default(() => new Date()),
    title: z.string(),
    description: z.string(),
    category: z.nativeEnum(ListingCategory),
    quantityDescription: z.string(),
    approximateLocation: z.string(),
    pickupInstructions: z.string().nullable(),
    expiryDate: z.coerce.date(),
    status: z.nativeEnum(ListingStatus),
    allergens: z.array(z.nativeEnum(Allergen)),
    allergenNotes: z.string().nullable(),
    dietaryInfo: z.string(),
    imageUrl: z.string().url().or(z.literal("")),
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
