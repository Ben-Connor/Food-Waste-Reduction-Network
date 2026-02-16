import api from "../api"
import { UserResponseSchema } from "../schemas/api/user"
import { BackendUser } from "../types"

export const getUser = async (): Promise<BackendUser> => {
    // include credentials so HttpOnly session cookie is sent
    const json = await api.get("user/", { credentials: "include" }).json()
    const parseResult = UserResponseSchema.safeParse(json)

    if (!parseResult.success) {
        console.error(parseResult.error.message)
        throw new Error("Invalid Fwrn API response structure.")
    }

    return parseResult.data.user
}
