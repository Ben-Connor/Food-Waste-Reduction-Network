import { ListingsResponseSchema, ListingResponseSchema } from "../schemas/api/listing"
import { BackendListing } from "../types"
import api from "../api"

export const getListings = async (): Promise<BackendListing[]> => {
    const res = await api.get("listings").json()
    const x = ListingsResponseSchema.safeParse(res)
    if (!x.success) {
        throw new Error("Failed to parse listings response")
    }
    return x.data.listings
}

export const getUserListings = async (userId: string): Promise<BackendListing[]> => {
    const searchParams = new URLSearchParams()
    searchParams.append("listerId", userId)

    const res = await api.get("listings/", { searchParams }).json()
    return ListingsResponseSchema.parse(res).listings
}

export const fetchReservedListings = async (userId: string): Promise<BackendListing[]> => {
    const searchParams = new URLSearchParams()
    searchParams.append("reservedBy", userId)

    const res = await api.get("listings/", { searchParams }).json()
    return ListingsResponseSchema.parse(res).listings
}

export const getListingById = async (id: string): Promise<BackendListing> => {
    const res = await api.get(`listings/${id}`).json()
    return ListingResponseSchema.parse(res).listing
}
