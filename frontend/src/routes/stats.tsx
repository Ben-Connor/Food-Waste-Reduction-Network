import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { getStats } from "@/lib/queries/stats"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts"
import { RouteUrl } from "@/lib/consts"
import { useUserStore } from "@/lib/stores/user"
import { useShallow } from "zustand/react/shallow"
import { useEffect } from "react"

export const Route = createFileRoute(RouteUrl.STATS)({
    component: StatsPage,
})

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#0088fe", "#00C49F", "#FFBB28"]

function StatsPage() {
    const user = useUserStore(useShallow(state => state.user))
    const navigate = useNavigate()

    useEffect(() => {
        if (user !== null && !user.isAdmin) {
            void navigate({ to: RouteUrl.LISTINGS as string })
        }
    }, [user, navigate])

    const { data: stats, isLoading } = useQuery({
        queryKey: ["stats"],
        queryFn: getStats,
        enabled: user?.isAdmin === true,
    })

    if (!user?.isAdmin) {
        return <div className="p-6 text-muted-foreground">You do not have permission to view this page.</div>
    }

    if (isLoading || !stats) return <div className="p-6">Loading stats...</div>

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Platform Statistics</h1>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard title="Total Listings" value={stats.totalListings} />
                <StatCard title="Food Collected" value={stats.totalCollected} />
                <StatCard title="Active Users" value={stats.totalUsers} />
                <StatCard title="Reports Filed" value={stats.totalReports} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-lg border p-4">
                    <h2 className="text-lg font-semibold mb-4">Listings by Category</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.listingsByCategory}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="category" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#8884d8" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="rounded-lg border p-4">
                    <h2 className="text-lg font-semibold mb-4">Listings by Status</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={stats.listingsByStatus}
                                dataKey="count"
                                nameKey="status"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={({ status, count }: { status: string; count: number }) =>
                                    `${status}: ${count}`
                                }
                            >
                                {stats.listingsByStatus.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    )
}

function StatCard({ title, value }: { title: string; value: number }) {
    return (
        <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
        </div>
    )
}
