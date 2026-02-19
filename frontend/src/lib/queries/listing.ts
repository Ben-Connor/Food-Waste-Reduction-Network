import api from "@/lib/api";
import { Listing, ListingsResponseSchema } from "@/lib/schemas/api/listing";

// Dummy data for testing until backend endpoint is ready.
// Dummy implementation of distance filtering since requires back end integration.
export const DUMMY_LISTINGS: Listing[] = [
    {
        id: 1,
        title: "Apples",
        description: "Organic apples from local farm, slightly bruised but perfectly good to eat.",
        category: "fruit_and_veg",
        quantity_description: "~3kg in a bag",
        approximate_location: "Bath City Centre, BA1",
        pickup_instructions: null,
        expiry_date: new Date("2026-02-18"),
        status: "available",
        allergens: [],
        allergen_notes: null,
        dietary_info: "Vegan, Gluten-free",
        image_url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400",
        safety_questionnaire_completed: true,
    },
    {
        id: 2,
        title: "Bread Loaves",
        description: "Assorted bread loaves from the bakery. Fresh from this morning.",
        category: "bakery",
        quantity_description: "4 loaves (mixed)",
        approximate_location: "Widcombe, BA2",
        pickup_instructions: null,
        expiry_date: new Date("2026-02-16"),
        status: "available",
        allergens: ["gluten", "sesame"],
        allergen_notes: "Contains wheat and sesame seeds",
        dietary_info: "Vegetarian",
        image_url: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400",
        safety_questionnaire_completed: true,
    },
    {
        id: 3,
        title: "Cheddar Cheese",
        description: "Unopened block of mature cheddar, bought too much for the party!",
        category: "dairy",
        quantity_description: "500g block",
        approximate_location: "Oldfield Park, BA2",
        pickup_instructions: null,
        expiry_date: new Date("2026-02-25"),
        status: "available",
        allergens: ["milk"],
        allergen_notes: "Contains dairy",
        dietary_info: "Vegetarian",
        image_url: "https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400",
        safety_questionnaire_completed: true,
    },
    {
        id: 4,
        title: "Vegetable Curry",
        description: "Vegetable curry made fresh today. Stored safely in sealed containers.",
        category: "prepared",
        quantity_description: "2 portions",
        approximate_location: "Lansdown, BA1",
        pickup_instructions: null,
        expiry_date: new Date("2026-02-16"),
        status: "available",
        allergens: ["gluten", "mustard"],
        allergen_notes: "Contains curry powder with mustard seeds",
        dietary_info: "Vegan",
        image_url: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400",
        safety_questionnaire_completed: true,
    },
    {
        id: 5,
        title: "Tomatoes",
        description: "Tomatoes",
        category: "fruit_and_veg",
        quantity_description: "6 x 400g tins",
        approximate_location: "Bathwick, BA2",
        pickup_instructions: null,
        expiry_date: new Date("2027-12-31"),
        status: "available",
        allergens: [],
        allergen_notes: null,
        dietary_info: "Vegan, Gluten-free",
        image_url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",
        safety_questionnaire_completed: true,
    },
    {
        id: 6,
        title: "Chocolate Muffins",
        description: "Chocolate muffins from cafe.",
        category: "bakery",
        quantity_description: "6 muffins",
        approximate_location: "Walcot, BA1",
        pickup_instructions: null,
        expiry_date: new Date("2026-02-17"),
        status: "available",
        allergens: ["gluten", "eggs", "milk"],
        allergen_notes: "Contains flour, eggs, milk, and chocolate",
        dietary_info: "Vegetarian",
        image_url: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400",
        safety_questionnaire_completed: true,
    },
]

export const getListings = async (): Promise<Listing[]> => {
    // TODO: Replace with real API call when backend is ready
    // const json = await api.get("listing/").json()

    const mockResponse = {
        listings: DUMMY_LISTINGS,
    }

    const parseResult = ListingsResponseSchema.safeParse(mockResponse)

    if (!parseResult.success) {
        console.error(parseResult.error.message)
        throw new Error("Invalid Fwrn API response structure.")
    }

    return parseResult.data.listings
}

// Fetcher: READ (GET)
export const fetchUserListings = async (userId: string): Promise<Listing[]> => {
    // REAL IMPLEMENTATION (Use when backend is done):
    // const res = await api.get(`api/v1/listing/`, { searchParams: { lister_id: userId } }).json();
    // return ListingsResponseSchema.parse(res).listings;

    // DUMMY IMPLEMENTATION:
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([...DUMMY_LISTINGS]); // Ideally filter by userId but dummy data doesn't have it yet
        }, 400);
    });
};
