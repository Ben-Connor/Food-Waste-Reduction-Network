import api from "../api"

interface CategoryCount {
    category: string
    count: number
}

interface StatusCount {
    status: string
    count: number
}

export interface PlatformStats {
    totalListings: number
    totalCollected: number
    totalUsers: number
    totalReports: number
    listingsByCategory: CategoryCount[]
    listingsByStatus: StatusCount[]
}

export async function getStats(): Promise<PlatformStats> {
    return api.get("stats").json<PlatformStats>()
}
