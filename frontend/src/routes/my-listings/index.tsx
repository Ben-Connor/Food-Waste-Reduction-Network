import { RouteUrl, QueryKey } from "@/lib/consts"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useMemo } from "react"
import { getUserListings, fetchReservedListings } from "@/lib/queries/listing"
import { collectListing } from "@/lib/mutations/listings"
import { ListingsTable } from "@/components/listings/listings-table"
import { ListingStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { useShallow } from "zustand/react/shallow"
import { useUserStore } from "@/lib/stores/user"
import { createMyListingColumns } from "@/lib/tables/my-listings"
import { listingColumns } from "@/lib/tables/listings"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

export const Route = createFileRoute("/my-listings/")({
    validateSearch: (search: Record<string, unknown>) => {
        return {
            tab: search.tab === "reserved" ? "reserved" : "posted",
        }
    },
    component: () => <MyListingsPage />,
})

const MyListingsPage = () => {
    const { tab } = Route.useSearch()
    const navigate = Route.useNavigate()

    const user = useUserStore(useShallow(state => state.user))
    const queryClient = useQueryClient()
    const [showCollected, setShowCollected] = useState(false)

    const { data: postedListings = [] } = useQuery({
        queryKey: [QueryKey.MY_LISTINGS, user?.id],
        queryFn: () => getUserListings(String(user!.id)),
        enabled: !!user,
    })

    const { data: reservedListings = [] } = useQuery({
        queryKey: [QueryKey.MY_LISTINGS + "_reserved", user?.id],
        queryFn: () => fetchReservedListings(String(user!.id)),
        enabled: !!user,
    })

    const collectMutation = useMutation({
        mutationFn: collectListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.MY_LISTINGS] })
            queryClient.invalidateQueries({ queryKey: [QueryKey.MY_LISTINGS + "_reserved"] })
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            toast.success("Item marked as collected.")
        },
    })

    const filteredPostedListings = useMemo(() => {
        if (showCollected) return postedListings
        return postedListings.filter((l) => l.status !== ListingStatus.COLLECTED)
    }, [postedListings, showCollected])

    const filteredReservedListings = useMemo(() => {
        if (showCollected) return reservedListings
        return reservedListings.filter((l) => l.status !== ListingStatus.COLLECTED)
    }, [reservedListings, showCollected])

    const postedColumns = useMemo(
        () => createMyListingColumns(
            (id) => collectMutation.mutate(id),
            collectMutation.isPending,
        ),
        [collectMutation],
    )

    const filterNodes = (
        <Button
            variant={showCollected ? "default" : "outline"}
            onClick={() => setShowCollected(!showCollected)}
        >
            {showCollected ? "Hide Collected" : "Show Collected"}
        </Button>
    )

    return (
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 w-full">
            <h1 className="text-2xl font-bold tracking-tight">My Listings</h1>

            <Tabs
                value={tab}
                onValueChange={(val) => navigate({ search: { tab: val } })}
                className="w-full"
            >
                <TabsList className="mb-4">
                    <TabsTrigger value="posted">Posted Listings</TabsTrigger>
                    <TabsTrigger value="reserved">Reserved Items</TabsTrigger>
                </TabsList>

                <TabsContent value="posted">
                    <ListingsTable
                        data={filteredPostedListings}
                        filterNodes={filterNodes}
                        columns={postedColumns}
                    />
                </TabsContent>

                <TabsContent value="reserved">
                    <ListingsTable
                        data={filteredReservedListings}
                        filterNodes={filterNodes}
                        columns={listingColumns}
                    />
                </TabsContent>
            </Tabs>
        </div>
    )
}
