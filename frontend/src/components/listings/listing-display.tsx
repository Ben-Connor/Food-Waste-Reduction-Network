import { BackendListing, ListingStatus } from "@/lib/types"
import { ALLERGEN_LABELS, CATEGORY_LABELS, STATUS_LABELS, STATUS_VARIANTS } from "@/lib/tables/listings"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Calendar, Info, AlertTriangle, Package, MessageSquare, Check, Flag } from "lucide-react"
import { blockUser } from "@/lib/mutations/user"
import { reportListing } from "@/lib/mutations/listings"
import { toast } from "sonner"

interface ListingDisplayProps {
    listing: BackendListing
    isOwner: boolean
    isReserver: boolean
    isReserving: boolean
    isUnreserving: boolean
    isDeleting: boolean
    isCollecting: boolean
    onEdit: () => void
    onDelete: () => void
    onReserve: () => void
    onUnreserve: () => void
    onCollect: () => void
    onMessage: () => void
}

export const ListingDisplay = ({
    listing,
    isOwner,
    isReserver,
    isReserving,
    isUnreserving,
    isDeleting,
    isCollecting,
    onEdit,
    onDelete,
    onReserve,
    onUnreserve,
    onCollect,
    onMessage
}: ListingDisplayProps) => {
    const isAvailable = listing.status === ListingStatus.AVAILABLE
    const isReserved = listing.status === ListingStatus.RESERVED

    return (
        <div className="flex w-full flex-col md:flex-row gap-8">
            {/* Left Column: Image and Description */}
            <div className="flex flex-col flex-1 gap-6 w-full">
                <div className="flex w-full aspect-square overflow-hidden rounded-xl border bg-muted">
                    <img
                        src={listing.imageUrl ?? undefined}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold">Description</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        {listing.description}
                    </p>
                </div>
            </div>

            {/* Right Column: Details and Actions */}
            <div className="flex flex-col flex-1 gap-6 w-full">
                <div className="flex flex-col gap-2">
                    <div className="flex w-full justify-between items-start gap-4">
                        <h1 className="text-3xl font-bold tracking-tight">{listing.title}</h1>
                        <Badge variant={STATUS_VARIANTS[listing.status]} className="text-sm px-3 py-1">
                            {STATUS_LABELS[listing.status]}
                        </Badge>
                    </div>
                    <div className="flex">
                        <Badge variant="outline" className="text-muted-foreground">
                            {CATEGORY_LABELS[listing.category]}
                        </Badge>
                    </div>
                </div>

                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="text-lg">Details</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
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
                                <div className="flex flex-col gap-1">
                                    <span className="font-medium">Pickup Instructions:</span>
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
                    <CardContent className="flex flex-col gap-4 text-sm">
                        <div className="flex flex-col gap-1">
                            <span className="font-medium">Dietary Info:</span>
                            <span className="text-muted-foreground">{listing.dietaryInfo || "None specified"}</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            <span className="font-medium">Allergens:</span>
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
                            <div className="flex flex-col gap-1">
                                <span className="font-medium">Allergen Notes:</span>
                                <span className="text-muted-foreground">{listing.allergenNotes}</span>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex flex-col gap-4 pt-2">
                    {isOwner ? (
                        <div className="flex flex-col sm:flex-row gap-4 w-full">
                            <Button
                                size="lg"
                                className="flex-1 text-base h-12 transition-all active:scale-95"
                                onClick={onEdit}
                            >
                                Edit Listing Details
                            </Button>
                            {isReserved && (
                                <Button
                                    variant="default"
                                    size="lg"
                                    className="flex-1 text-base h-12 transition-all active:scale-95 bg-green-600 hover:bg-green-700"
                                    disabled={isCollecting}
                                    onClick={onCollect}
                                >
                                    <Check className="mr-2 h-4 w-4" />
                                    {isCollecting ? "Marking as Collected..." : "Mark as Collected"}
                                </Button>
                            )}
                            <Button
                                variant="destructive"
                                size="lg"
                                className="flex-1 text-base h-12 transition-all active:scale-95"
                                disabled={isDeleting}
                                onClick={onDelete}
                            >
                                {isDeleting ? "Deleting..." : "Delete Listing"}
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3 w-full">
                            {isReserved && isReserver ? (
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full text-lg h-14 transition-all active:scale-95"
                                    disabled={isUnreserving}
                                    onClick={onUnreserve}
                                >
                                    {isUnreserving ? "Cancelling..." : "Cancel Reservation"}
                                </Button>
                            ) : (
                                <Button
                                    size="lg"
                                    className="w-full text-lg h-14 transition-all active:scale-95"
                                    disabled={!isAvailable || isReserving}
                                    onClick={onReserve}
                                >
                                    {isReserving ? "Confirming Reservation..." : isAvailable ? "Reserve this Item" : "Currently Unavailable"}
                                </Button>
                            )}
                            <Button
                                variant="secondary"
                                size="lg"
                                className="w-full text-base h-12 transition-all active:scale-95"
                                onClick={onMessage}
                            >
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Message Poster
                            </Button>

                            <div className="flex flex-col gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={async () => {
                                        try {
                                            await blockUser(listing.listerId)
                                            toast.success("User blocked. Their listings will no longer appear in your feed.")
                                        } catch {
                                            toast.error("Failed to block user.")
                                        }
                                    }}
                                >
                                    <AlertTriangle className="mr-2 h-4 w-4" />
                                    Block User
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={async () => {
                                        const reason = prompt("Please enter a reason for reporting this listing:")
                                        if (!reason) {
                                            toast.error("Report cancelled. Reason is required.")
                                            return
                                        }

                                        try {
                                            await reportListing(listing.id, reason)
                                            toast.success("Listing reported. Our moderators will review it shortly.")
                                        } catch {
                                            toast.error("Failed to report listing.")
                                        }
                                    }}
                                >
                                    <Flag className="mr-2 h-4 w-4" />
                                    Report Listing
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
