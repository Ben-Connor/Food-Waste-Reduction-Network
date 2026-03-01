import { BackendListing } from "@/lib/types"
import { ListingResponseSchema } from "@/lib/schemas/api/listing"
import { ListingFormValues } from "@/lib/schemas/forms/listing"
import api from "@/lib/api"

export const reserveListing = async (listingId: number): Promise<BackendListing> => {
    const res = await api.post(`listings/${listingId}/reserve`).json()
    return ListingResponseSchema.parse(res).listing
}

export const collectListing = async (listingId: number): Promise<BackendListing> => {
    const res = await api.post(`listings/${listingId}/collect`).json()
    return ListingResponseSchema.parse(res).listing
}

export const unreserveListing = async (listingId: number): Promise<BackendListing> => {
    const res = await api.post(`listings/${listingId}/unreserve`).json()
    return ListingResponseSchema.parse(res).listing
}

export const updateListing = async (listing: BackendListing): Promise<BackendListing> => {
    const res = await api.patch(`listings/${listing.id}`, { json: listing }).json()
    return ListingResponseSchema.parse(res).listing
}

export const deleteListing = async (listingId: number): Promise<number> => {
    await api.delete(`listings/${listingId}`)
    return listingId
}

export const createListing = async (listing: ListingFormValues): Promise<BackendListing> => {
    const payload = {
        ...listing,
        imageUrl: listing.imageUrl || null
    }
    const res = await api.post("listings/", { json: payload }).json()
    return ListingResponseSchema.parse(res).listing
}
