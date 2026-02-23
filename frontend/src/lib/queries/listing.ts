import { ListingsResponseSchema } from "../schemas/api/listing"
import { BackendListing, ListingStatus, ListingCategory, Allergen } from "../types"

export const DUMMY_LISTINGS: BackendListing[] = [
    {
        id: 1,
        title: "Spicy Peanut Noodles",
        description: "Made too much dinner! Two portions of spicy peanut noodles.",
        category: ListingCategory.PREPARED,
        quantityDescription: "2 portions",
        approximateLocation: "BA1",
        pickupInstructions: "Leave a message, I work from home.",
        expiryDate: new Date("2026-02-25T12:00:00Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.PEANUTS, Allergen.GLUTEN, Allergen.SESAME, Allergen.SOYBEANS],
        allergenNotes: "Contains soy sauce, peanut butter, and sesame oil.",
        dietaryInfo: "Vegan",
        imageUrl: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 101,
        createdAt: new Date("2026-02-23T18:00:00Z"),
        updatedAt: new Date("2026-02-23T18:00:00Z"),
    },
    {
        id: 2,
        title: "Sourdough Loaf",
        description: "Freshly baked artisan sourdough, untouched half loaf.",
        category: ListingCategory.BAKERY,
        quantityDescription: "1/2 Loaf",
        approximateLocation: "BA2",
        pickupInstructions: null,
        expiryDate: new Date("2026-02-26T10:00:00Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.GLUTEN],
        allergenNotes: "Baked in a kitchen that handles nuts.",
        dietaryInfo: "Vegan",
        imageUrl: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 102,
        createdAt: new Date("2026-02-23T09:00:00Z"),
        updatedAt: new Date("2026-02-23T09:00:00Z"),
    },
    {
        id: 3,
        title: "Organic Whole Milk",
        description: "Unopened 2-pint bottle of whole milk. Going away for the weekend.",
        category: ListingCategory.DAIRY,
        quantityDescription: "2 Pints (Unopened)",
        approximateLocation: "BA1",
        pickupInstructions: "Ring the doorbell.",
        expiryDate: new Date("2026-03-01T23:59:59Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.MILK],
        allergenNotes: null,
        dietaryInfo: "Vegetarian",
        imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 103,
        createdAt: new Date("2026-02-23T14:30:00Z"),
        updatedAt: new Date("2026-02-23T14:30:00Z"),
    },
    {
        id: 4,
        title: "Canned Tomato Soup",
        description: "Clearing out the pantry. 4 tins of tomato soup.",
        category: ListingCategory.CANNED,
        quantityDescription: "4 x 400g Tins",
        approximateLocation: "BA3", // Good for testing a longer distance filter
        pickupInstructions: "Boxed up on the porch.",
        expiryDate: new Date("2027-08-15T00:00:00Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.CELERY],
        allergenNotes: "Contains celery extract.",
        dietaryInfo: "Vegetarian",
        imageUrl: "https://images.unsplash.com/photo-1558226027-5d3369a1eb31?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 104,
        createdAt: new Date("2026-02-20T11:00:00Z"),
        updatedAt: new Date("2026-02-20T11:00:00Z"),
    },
    {
        id: 5,
        title: "Almond Croissants",
        description: "Leftover from a breakfast meeting.",
        category: ListingCategory.BAKERY,
        quantityDescription: "3 Croissants",
        approximateLocation: "BA1",
        pickupInstructions: null,
        expiryDate: new Date("2026-02-24T18:00:00Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.GLUTEN, Allergen.TREE_NUTS, Allergen.MILK, Allergen.EGGS],
        allergenNotes: "Contains almonds.",
        dietaryInfo: "Vegetarian",
        imageUrl: "https://images.unsplash.com/photo-1530610476181-d83430b64dcb?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 101,
        createdAt: new Date("2026-02-23T10:00:00Z"),
        updatedAt: new Date("2026-02-23T10:00:00Z"),
    },
    {
        id: 6,
        title: "Fresh Strawberries",
        description: "Bought too many punnets at the farmers market.",
        category: ListingCategory.FRUIT_AND_VEG,
        quantityDescription: "1 Punnet (400g)",
        approximateLocation: "BA2",
        pickupInstructions: "Text when you arrive.",
        expiryDate: new Date("2026-02-26T23:59:59Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [],
        allergenNotes: null,
        dietaryInfo: "Vegan",
        imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 105,
        createdAt: new Date("2026-02-22T08:15:00Z"),
        updatedAt: new Date("2026-02-22T08:15:00Z"),
    },
    {
        id: 7,
        title: "Prawn Red Thai Curry",
        description: "Batch cooked yesterday, sealed in tupperware.",
        category: ListingCategory.PREPARED,
        quantityDescription: "1 large portion",
        approximateLocation: "BA1",
        pickupInstructions: null,
        expiryDate: new Date("2026-02-25T20:00:00Z"),
        status: ListingStatus.AVAILABLE,
        allergens: [Allergen.CRUSTACEANS, Allergen.FISH, Allergen.MOLLUSCS],
        allergenNotes: "Contains shrimp paste and fish sauce.",
        dietaryInfo: "Pescatarian",
        imageUrl: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 106,
        createdAt: new Date("2026-02-23T19:00:00Z"),
        updatedAt: new Date("2026-02-23T19:00:00Z"),
    },
    {
        id: 8,
        title: "Apples",
        description: "Organic apples from local farm.",
        category: ListingCategory.FRUIT_AND_VEG,
        quantityDescription: "~3kg in a bag",
        approximateLocation: "BA1",
        pickupInstructions: null,
        expiryDate: new Date("2026-02-28T00:00:00Z"),
        status: ListingStatus.COLLECTED, // Will be filtered out by your page logic!
        allergens: [],
        allergenNotes: null,
        dietaryInfo: "Vegan",
        imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400",
        safetyQuestionnaireCompleted: true,
        listerId: 102,
        createdAt: new Date("2026-02-20T14:00:00Z"),
        updatedAt: new Date("2026-02-21T10:00:00Z"),
    }
]

export const getListings = async (): Promise<BackendListing[]> => {
    // REAL IMPLEMENTATION (when backend is ready):
    // const response = await fetch(`${import.meta.env.VITE_API_URL}/listings`)
    // if (!response.ok) throw new Error(`API error: ${response.statusText}`)
    // const json = await response.json()

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 400));

    // Using .parse to throw immediately if data shape is wrong
    return ListingsResponseSchema.parse({ listings: DUMMY_LISTINGS }).listings
}

export const fetchUserListings = async (userId: string): Promise<BackendListing[]> => {
    // REAL IMPLEMENTATION:
    // const response = await fetch(`${import.meta.env.VITE_API_URL}/listings?listerId=${userId}`)
    // if (!response.ok) throw new Error(`API error: ${response.statusText}`)
    // const json = await response.json()

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 400));

    // Dummy filtering by listerId to make it somewhat functional
    const filteredDummy = DUMMY_LISTINGS.filter(l => l.listerId.toString() === userId);

    return ListingsResponseSchema.parse({ listings: filteredDummy }).listings;
}

export const getListingById = async (id: string): Promise<BackendListing> => {
    // REAL IMPLEMENTATION (when backend is ready):
    // const response = await fetch(`${import.meta.env.VITE_API_URL}/listings/${id}`)
    // if (!response.ok) throw new Error(`API error: ${response.statusText}`)
    // const json = await response.json()
    // return ListingResponseSchema.parse(json).listing

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 400));

    const listing = DUMMY_LISTINGS.find(l => l.id.toString() === id);
    if (!listing) throw new Error("Listing not found");

    return listing; // Zod parsing already happened on the dummy array, so this is safe for now
}
