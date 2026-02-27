import { ListingsResponseSchema, ListingResponseSchema } from "../schemas/api/listing"
import { BackendListing } from "../types"
import api from "../api"

export const getListings = async (): Promise<BackendListing[]> => {
    const res = await api.get("listings").json()
    console.log("Before parse", res)
    const x = ListingsResponseSchema.safeParse(res)
    console.log("After parse", x)
    if (!x.success) {
        console.log("Parse error", x.error)
        throw new Error("Failed to parse listings response")
    }
    return x.data.listings
}

export const fetchUserListings = async (userId: string): Promise<BackendListing[]> => {
    const searchParams = new URLSearchParams()
    searchParams.append("lister_id", userId)

    const res = await api.get("listings/", { searchParams }).json()
    return ListingsResponseSchema.parse(res).listings
}

export const getListingById = async (id: string): Promise<BackendListing> => {
    const res = await api.get(`listings/${id}`).json()
    return ListingResponseSchema.parse(res).listing
}
