import { ListingsResponseSchema, ListingResponseSchema } from "../schemas/api/listing"
import { BackendListing } from "../types"
import api from "../api"

export interface LocationFilter {
    latitude: number;
    longitude: number;
    radiusMiles: number;
}

export const getListings = async (locationFilter?: LocationFilter): Promise<BackendListing[]> => {
    const searchParams: Record<string, string> = {
        "filters": "is_available",
    }
    if (locationFilter) {
        searchParams["latitude"] = locationFilter.latitude.toString()
        searchParams["longitude"] = locationFilter.longitude.toString()
        searchParams["radiusMiles"] = locationFilter.radiusMiles.toString()
    }
    const res = await api.get("listings/", { searchParams }).json()
    return ListingsResponseSchema.parse(res).listings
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
