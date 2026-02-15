import { z } from "zod";

export const listingSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required").nullable(),
  description: z.string().nullable(),
  category: z.string().nullable(), // Assuming ListingCategory is a string enum
  quantity_description: z.string().nullable(),
  approximate_location: z.string().nullable(),
  pickup_instructions: z.string().nullable(),
  expiry_date: z.string().nullable(), // datetime handled as ISO string
  status: z.string().nullable(),
  allergens: z.array(z.string()).nullable(),
  allergen_notes: z.string().nullable(),
  dietary_info: z.string().nullable(),
  image_url: z.string().url().nullable().or(z.literal("")),
});

export type Listing = z.infer<typeof listingSchema>;
