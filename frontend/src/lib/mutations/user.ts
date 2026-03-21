import api from "@/lib/api"

export const blockUser = async (userId: number): Promise<void> => {
    await api.post(`users/block/${userId}`)
}

export const rateUser = async (targetUserId: number, rating: number): Promise<void> => {
    await api.post(`users/rating/${targetUserId}`, { json: { rating } })
}
