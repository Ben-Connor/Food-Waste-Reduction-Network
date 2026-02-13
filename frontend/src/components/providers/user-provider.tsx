import { QueryKey } from "@/lib/consts"
import { postUser } from "@/lib/queries/user"
import { useUserStore } from "@/lib/stores/user"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ReactNode, useEffect } from "react"

interface UserProviderProps {
    children?: ReactNode
}

export const UserProvider = ({ children }: UserProviderProps) => {
    // const setUser = useUserStore((state) => state.setUser)

    // TODO: Implement Auth Check
    // 1. Fetch /api/user/ on mount
    // 2. If 200 OK -> setUser(data)
    // 3. If 401/403 -> setUser(null)

    return (
        <>
            {children}
        </>
    )
}
