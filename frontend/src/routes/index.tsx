import { createFileRoute, redirect } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts" // Assuming RouteUrl.LISTINGS exists

export const Route = createFileRoute("/")({
    beforeLoad: () => {
        throw redirect({
            to: RouteUrl.LISTINGS.toString(),
            replace: true,
        })
    },
})
