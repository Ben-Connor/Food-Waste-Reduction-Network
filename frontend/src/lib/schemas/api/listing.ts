import { z } from "zod"

// Enums matching backend
export const ListingStatusSchema = z.enum(["available", "reserved", "collected", "expired"])
export const ListingCategorySchema = z.enum([
    "fruit_and_veg",
    "meat",
    "bakery",
    "dairy",
    "prepared",
    "canned",
    "other",
])
export const AllergenSchema = z.enum([
    "celery",
    "gluten",
    "crustaceans",
    "eggs",
    "fish",
    "lupin",
    "milk",
    "molluscs",
    "mustard",
    "tree_nuts",
    "peanuts",
    "sesame",
    "soybeans",
    "sulphites",
    "unknown",
])

export const ListingSchema = z.object({
    id: z.number(),
    title: z.string(),
    description: z.string(),
    category: ListingCategorySchema,
    quantity_description: z.string(),
    approximate_location: z.string(),
    pickup_instructions: z.string().nullable(),
    expiry_date: z.coerce.date(),
    status: ListingStatusSchema,
    allergens: z.array(AllergenSchema),
    allergen_notes: z.string().nullable(),
    dietary_info: z.string().nullable(),
    image_url: z.string(),
    safety_questionnaire_completed: z.boolean(),
})

export const ListingsResponseSchema = z.object({
    listings: z.array(ListingSchema),
})

export type Listing = z.infer<typeof ListingSchema>
export type ListingStatus = z.infer<typeof ListingStatusSchema>
export type ListingCategory = z.infer<typeof ListingCategorySchema>
export type Allergen = z.infer<typeof AllergenSchema>


export const CreateListingPayloadSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: ListingCategorySchema,
  quantity_description: z.string().min(1),
  approximate_location: z.string().min(1),

  pickup_instructions: z.string().nullable().optional(),
  expiry_date: z.coerce.date(),

  allergens: z.array(AllergenSchema).default([]),
  allergen_notes: z.string().nullable().optional(),
  dietary_info: z.string().nullable().optional(),

  image_url: z.string().optional(),
  safety_questionnaire_completed: z.boolean().optional(),
})

export const CreateListingResponseSchema = z.object({
  listing: ListingSchema,
})

export type CreateListingPayload = z.infer<typeof CreateListingPayloadSchema>
export type CreateListingResponse = z.infer<typeof CreateListingResponseSchema>
