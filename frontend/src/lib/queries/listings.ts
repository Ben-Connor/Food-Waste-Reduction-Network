import api from "@/lib/api";
import { listingSchema, type Listing } from "@/lib/schemas/api/listing";
import { z } from "zod";

// DUMMY DATA
export let MOCK_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "Sourdough Bread",
    description: "Freshly baked daily using organic flour.",
    category: "Bakery",
    quantity_description: "1 loaf",
    approximate_location: "North Street, Bath",
    pickup_instructions: "Knock on the blue door and ask for Kieran.",
    expiry_date: new Date().toISOString(),
    status: "available",
    allergens: ["Gluten"],
    allergen_notes: "Produced in a kitchen that handles nuts.",
    dietary_info: "Vegan",
    image_url: ""
  }
];

// Fetcher: READ (GET)
export const fetchUserListings = async (userId: string): Promise<Listing[]> => {
  // REAL IMPLEMENTATION (Use when backend is done):
  // const res = await api.get(`api/v1/listing/`, { searchParams: { lister_id: userId } }).json();
  // return z.array(listingSchema).parse(res);

  // DUMMY IMPLEMENTATION:
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...MOCK_LISTINGS]);
    }, 400);
  });
};
