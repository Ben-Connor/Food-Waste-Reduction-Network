import { HTTPError } from "ky"
import api from "../api"
import { UserResponseSchema } from "../schemas/api/user"
import { BackendUser } from "../types"

export const getUser = async (): Promise<BackendUser | null> => {
    try {
        const res = await api.get("users/").json()
        return UserResponseSchema.parse(res).user
    } catch (error) {
        if (error instanceof HTTPError && error.response.status === 401) return null
        throw error
    }
}
