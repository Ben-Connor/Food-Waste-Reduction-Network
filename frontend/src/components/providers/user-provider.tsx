import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { ReactNode } from "react"
import { QueryKey } from "@/lib/consts"
import { getUser } from "@/lib/queries/user"
import { useUserStore } from "@/lib/stores/user"

interface UserProviderProps {
    children?: ReactNode
}

export const UserProvider = ({ children }: UserProviderProps) => {
    const setUser = useUserStore((state) => state.setUser)

    const { data, error, isLoading } = useQuery({
        queryKey: [QueryKey.USER],
        queryFn: getUser,
        retry: false,
    })

    console.log(data, error, isLoading)

    useEffect(() => {
        if (isLoading) return
        if (error) {
            setUser(null)
        } else if (data !== undefined) {
            setUser(data)
        }
    }, [data, error, isLoading, setUser])

    return <>{children}</>
}
