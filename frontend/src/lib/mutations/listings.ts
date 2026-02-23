import { BackendListing } from "@/lib/types"

export const reserveListing = async (listingId: number): Promise<number> => {
    // TODO: Replace with real API POST request
    // await fetch(`/api/listings/${listingId}/reserve`, { method: "POST" })
    await new Promise(resolve => setTimeout(resolve, 600))
    return listingId
}

export const updateListing = async (listing: BackendListing): Promise<BackendListing> => {
    // TODO: Replace with real API PUT/PATCH request
    await new Promise(resolve => setTimeout(resolve, 800))
    return listing
}

export const deleteListing = async (listingId: number): Promise<number> => {
    // TODO: Replace with real API DELETE request
    await new Promise(resolve => setTimeout(resolve, 600))
    return listingId
}
