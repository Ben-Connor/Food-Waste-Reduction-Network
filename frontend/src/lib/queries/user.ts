import { HTTPError } from "ky"
import api from "../api"
import { UserResponseSchema } from "../schemas/api/user"
import { BackendUser } from "../types"

export const getUser = async (): Promise<BackendUser | null> => {
    try {
        const json = await api.get("user/").json()

        const result = UserResponseSchema.safeParse(json)
        if (!result.success) {
            throw new Error(`API Schema Error: ${result.error.message}`)
        }

        return result.data.user

    } catch (error) {
        if (error instanceof HTTPError && error.response.status === 401) {
            //console.log(error.response.status)
            return null
        }
        throw error
    }
}
