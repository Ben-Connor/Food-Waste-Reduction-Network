import api from "@/lib/api"

export const blockUser = async (userId: number): Promise<void> => {
    await api.post(`users/block/${userId}`)
}
