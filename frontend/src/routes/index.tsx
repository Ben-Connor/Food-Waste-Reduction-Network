import { RouteUrl } from "@/lib/consts"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute(RouteUrl.DASHBOARD)({
    component: DashboardPage,
})

function DashboardPage() {
    return (
        <div className="flex flex-col h-full gap-6 py-4 md:py-6 justify-between">

        </div>
    )
}
