import { useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { RouteUrl, QueryKey } from "@/lib/consts"
import { getListingById } from "@/lib/queries/listing"
import { reserveListing, unreserveListing, updateListing, deleteListing, collectListing } from "@/lib/mutations/listings"
import { rateUser } from "@/lib/mutations/user"
import { BackendUser } from "@/lib/types"
import api from "@/lib/api"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronLeft } from "lucide-react"

import { ListingDisplay } from "@/components/listings/listing-display"
import { ListingEditForm } from "@/components/listings/listing-edit-form"
import { useShallow } from "zustand/react/shallow"
import { useUserStore } from "@/lib/stores/user"
import { toast } from "sonner"

export const Route = createFileRoute('/listings/$listingId')({
    component: () => <ListingPage />,
})

const ListingPage = () => {
    const { listingId } = Route.useParams()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [isEditing, setIsEditing] = useState(false)
    const user = useUserStore(useShallow(state => state.user))

    const { data: listing, isLoading, error } = useQuery({
        queryKey: [QueryKey.LISTINGS, listingId],
        queryFn: () => getListingById(listingId),
    })

    const { data: listerProfile } = useQuery({
        queryKey: [QueryKey.USER, listing?.listerId],
        queryFn: async () => {
            const response = await api.get(`users/${listing!.listerId}`).json<{ user: BackendUser }>()
            return response.user
        },
        enabled: !!listing?.listerId,
    })

    const isOwner = listing ? listing.listerId === user?.id : false
    const isReserver = listing ? listing.reservedBy === user?.id : false

    const reserveMutation = useMutation({
        mutationFn: reserveListing,
        onSuccess: () => {
            // Invalidate both the list and the specific listing so the in-page
            // confirmation state reflects post-reservation backend data immediately.
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS, listingId] })
            toast.success("Item reserved successfully.")
        }
    })

    const unreserveMutation = useMutation({
        mutationFn: unreserveListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            toast.success("Reservation cancelled.")
        }
    })

    const collectMutation = useMutation({
        mutationFn: collectListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            toast.success("Item marked as collected.")
        }
    })

    const updateMutation = useMutation({
        mutationFn: updateListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            toast.success("Listing updated successfully.")
            setIsEditing(false)
        }
    })

    const deleteMutation = useMutation({
        mutationFn: deleteListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            toast.success("Listing deleted.")
            navigate({ to: RouteUrl.LISTINGS.toString() })
        }
    })

    const ratingMutation = useMutation({
        mutationFn: ({ targetUserId, rating }: { targetUserId: number; rating: number }) =>
            rateUser(targetUserId, rating),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.USER, listing?.listerId] })
            toast.success("Rating submitted successfully.")
        },
        onError: () => {},
    })

    if (isLoading) {
        return (
            <div className="flex w-full justify-center p-4 md:p-6">
                <div className="flex flex-col w-full max-w-5xl gap-6">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                </div>
            </div>
        )
    }

    if (error || !listing) {
        return (
            <div className="flex w-full justify-center p-4 md:p-6">
                <div className="flex flex-col w-full max-w-2xl items-center text-center gap-4">
                    <h1 className="text-2xl font-bold text-destructive">Listing not found</h1>
                    <p className="text-muted-foreground">The item you are looking for may have been removed.</p>
                    <Link to={RouteUrl.LISTINGS.toString()}>
                        <Button variant="outline">Back to Listings</Button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="flex w-full justify-center p-4 md:p-6">
            <div className="flex flex-col w-full max-w-5xl gap-6">

                <div className="flex w-full justify-start">
                    <Button
                        variant="ghost"
                        className="pl-0 hover:bg-transparent hover:underline"
                        onClick={() => window.history.back()}
                    >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </div>

                {isEditing ? (
                    <ListingEditForm
                        listing={listing}
                        isUpdating={updateMutation.isPending}
                        onCancel={() => setIsEditing(false)}
                        onSubmit={(data) => updateMutation.mutate(data)}
                    />
                ) : (
                    <ListingDisplay
                        listing={listing}
                        isOwner={isOwner}
                        isReserver={isReserver}
                        isReserving={reserveMutation.isPending}
                        isUnreserving={unreserveMutation.isPending}
                        isDeleting={deleteMutation.isPending}
                        isCollecting={collectMutation.isPending}
                        isRating={ratingMutation.isPending}
                        listerProfile={listerProfile}
                        onEdit={() => setIsEditing(true)}
                        onDelete={() => deleteMutation.mutate(listing.id)}
                        onReserve={() => reserveMutation.mutate(listing.id)}
                        onUnreserve={() => unreserveMutation.mutate(listing.id)}
                        onCollect={() => collectMutation.mutate(listing.id)}
                        onMessage={() => {
                            window.location.href = `/messages?partnerId=${listing.listerId}`
                        }}
                        onRate={(targetUserId, rating) => ratingMutation.mutate({ targetUserId, rating })}
                    />
                )}

            </div>
        </div>
    )
}
