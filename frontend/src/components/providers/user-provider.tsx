import { QueryKey } from "@/lib/consts"
import { getUser } from "@/lib/queries/user"
import { useUserStore } from "@/lib/stores/user"
import { useQuery, type UseQueryOptions } from "@tanstack/react-query"
import { ReactNode } from "react"
import type { BackendUser } from "@/lib/types"

interface UserProviderProps {
    children?: ReactNode
}


export const UserProvider = ({ children }: UserProviderProps) => {
    const setUser = useUserStore((state) => state.setUser)

    console.log("Fetching user data...")

    const { data: user = [], error} = useQuery({
        queryKey: [QueryKey.USER],
        queryFn: getUser,
    })

    if (error) {setUser(null)}
    else {
        setUser(user as BackendUser)
    }

    return <>{children}</>
}
