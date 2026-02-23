import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { RouteUrl, QueryKey } from "@/lib/consts"
import { getListingById } from "@/lib/queries/listing"
import { ListingStatus } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronLeft, MapPin, Calendar, Info, AlertTriangle, Package } from "lucide-react"
import { ALLERGEN_LABELS, CATEGORY_LABELS, STATUS_LABELS, STATUS_VARIANTS } from "@/lib/tables/listings"

export const Route = createFileRoute(RouteUrl.LISTING)({
    component: ListingReservationPage,
})

function ListingReservationPage() {
    const { listingId } = Route.useParams()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: listing, isLoading, error } = useQuery({
        queryKey: [QueryKey.LISTINGS, listingId],
        queryFn: () => getListingById(listingId),
    })

    // Dummy mutation for reserving the item
    const reserveMutation = useMutation({
        mutationFn: async (id: number) => {
            // TODO: Replace with real API POST request
            // await fetch(`/api/listings/${id}/reserve`, { method: `POST` })
            await new Promise(resolve => setTimeout(resolve, 600))
            return id
        },
        onSuccess: () => {
            // Invalidate the listings query so the table updates to show it as reserved
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            navigate({ to: RouteUrl.LISTINGS.toString() })
        }
    })

    if (isLoading) {
        return (
            <div className="container max-w-4xl mx-auto p-4 md:p-6 space-y-6">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-[400px] w-full rounded-xl" />
            </div>
        )
    }

    if (error || !listing) {
        return (
            <div className="container max-w-4xl mx-auto p-4 md:p-6 text-center space-y-4">
                <h1 className="text-2xl font-bold text-destructive">Listing not found</h1>
                <p className="text-muted-foreground">The item you are looking for may have been removed.</p>
                <Link to={RouteUrl.LISTINGS.toString()}>
                    <Button variant="outline">Back to Listings</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="container max-w-4xl mx-auto p-4 md:p-6 space-y-6">
            <Link to={RouteUrl.LISTINGS.toString()}>
                <Button variant="ghost" className="pl-0 hover:bg-transparent hover:underline">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back to Listings
                </Button>
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Left Column: Image and Description */}
                <div className="space-y-6">
                    <div className="aspect-square w-full overflow-hidden rounded-xl border bg-muted">
                        <img
                            src={listing.imageUrl}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Description</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            {listing.description}
                        </p>
                    </div>
                </div>

                {/* Right Column: Details and Action */}
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between items-start gap-4 mb-2">
                            <h1 className="text-3xl font-bold tracking-tight">{listing.title}</h1>
                            <Badge variant={STATUS_VARIANTS[listing.status]} className="text-sm px-3 py-1">
                                {STATUS_LABELS[listing.status]}
                            </Badge>
                        </div>
                        <Badge variant="outline" className="text-muted-foreground">
                            {CATEGORY_LABELS[listing.category]}
                        </Badge>
                    </div>

                    <Card>
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg">Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-3 text-sm">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Quantity:</span>
                                <span className="text-muted-foreground">{listing.quantityDescription}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Location:</span>
                                <span className="text-muted-foreground">{listing.approximateLocation}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Expiry:</span>
                                <span className="text-muted-foreground">
                                    {new Date(listing.expiryDate).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "long", year: "numeric" })}
                                </span>
                            </div>
                            {listing.pickupInstructions && (
                                <div className="flex items-start gap-3 text-sm">
                                    <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <span className="font-medium block mb-1">Pickup Instructions:</span>
                                        <span className="text-muted-foreground">{listing.pickupInstructions}</span>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500" />
                                Dietary & Allergens
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div>
                                <span className="font-medium block mb-1">Dietary Info:</span>
                                <span className="text-muted-foreground">{listing.dietaryInfo || "None specified"}</span>
                            </div>
                            <div>
                                <span className="font-medium block mb-2">Allergens:</span>
                                {listing.allergens.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {listing.allergens.map(a => (
                                            <Badge key={a} variant="outline" className="bg-background">
                                                {ALLERGEN_LABELS[a]}
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">No specified allergens</span>
                                )}
                            </div>
                            {listing.allergenNotes && (
                                <div>
                                    <span className="font-medium block mb-1">Allergen Notes:</span>
                                    <span className="text-muted-foreground">{listing.allergenNotes}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Button
                        size="lg"
                        className="w-full text-lg h-14 transition-all active:scale-95"
                        disabled={listing.status !== ListingStatus.AVAILABLE || reserveMutation.isPending}
                        onClick={() => reserveMutation.mutate(listing.id)}
                    >
                        {reserveMutation.isPending ? "Confirming Reservation..." : "Reserve this Item"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
