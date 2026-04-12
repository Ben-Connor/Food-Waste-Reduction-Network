import { useState } from "react"
import { BackendListing, BackendUser, ListingStatus } from "@/lib/types"
import { ALLERGEN_LABELS, CATEGORY_LABELS, DIETARY_CATEGORY_LABELS, STATUS_LABELS, STATUS_VARIANTS } from "@/lib/tables/listings"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { MapPin, Calendar, Info, AlertTriangle, Package, MessageSquare, Check, Flag, Star, ImageOff } from "lucide-react"
import { blockUser } from "@/lib/mutations/user"
import { reportListing } from "@/lib/mutations/listings"
import { StarRating } from "@/components/custom-ui/star-rating"
import { toast } from "sonner"

interface ListingDisplayProps {
    listing: BackendListing
    isOwner: boolean
    isReserver: boolean
    isReserving: boolean
    isUnreserving: boolean
    isDeleting: boolean
    isCollecting: boolean
    isRating: boolean
    listerProfile: BackendUser | undefined
    onEdit: () => void
    onDelete: () => void
    onReserve: () => void
    onUnreserve: () => void
    onCollect: () => void
    onMessage: () => void
    onRate: (targetUserId: number, rating: number) => void
}

export const ListingDisplay = ({
    listing,
    isOwner,
    isReserver,
    isReserving,
    isUnreserving,
    isDeleting,
    isCollecting,
    isRating,
    listerProfile,
    onEdit,
    onDelete,
    onReserve,
    onUnreserve,
    onCollect,
    onMessage,
    onRate,
}: ListingDisplayProps) => {
    const isAvailable = listing.status === ListingStatus.AVAILABLE
    const isReserved = listing.status === ListingStatus.RESERVED
    const isCollected = listing.status === ListingStatus.COLLECTED
    const canRate = isCollected && (isOwner || isReserver)

    const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
    const [selectedRating, setSelectedRating] = useState(0)

    // The party being rated: owner rates the reserver (not applicable here since we
    // only have lister's profile), reserver rates the lister.
    // In both cases the target is the other party. We surface rating the lister from
    // the reserver's perspective, and rating the reserver from the owner's perspective
    // is not yet supported (no reserver public profile endpoint). For now we support
    // the reserver rating the lister.
    const ratingTargetId = isOwner ? listing.reservedBy : listing.listerId
    const ratingTargetName = isOwner ? `reserver` : (listerProfile?.username ?? "seller")

    const handleRatingSubmit = () => {
        if (selectedRating === 0 || ratingTargetId === null) return
        onRate(ratingTargetId, selectedRating)
        setRatingDialogOpen(false)
        setSelectedRating(0)
    }

    return (
        <div className="flex w-full flex-col gap-6">
            {listing.isHidden && (
                <div className="flex items-center gap-3 rounded-lg border border-orange-300 bg-orange-50 px-4 py-3 text-sm text-orange-800 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    This listing has been flagged for review and is currently hidden from the public feed.
                </div>
            )}
        <div className="flex w-full flex-col md:flex-row gap-8">
            {/* Left Column: Image and Description */}
            <div className="flex flex-col flex-1 gap-6 w-full">
                <div className="flex w-full aspect-square overflow-hidden rounded-xl border bg-muted items-center justify-center">
                    {listing.imageUrl ? (
                        <img
                            src={listing.imageUrl}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <ImageOff className="h-16 w-16 text-muted-foreground" />
                    )}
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
                            <span className="font-medium">Postcode:</span>
                            <span className="text-muted-foreground">{listing.postcode}</span>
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
                        {listerProfile && (
                            <div className="flex items-center gap-3 text-sm pt-3 border-t">
                                <Star className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Seller reputation:</span>
                                <StarRating currentRating={listerProfile.reputationScore} readonly />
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
                        <div className="flex flex-col gap-2">
                            <span className="font-medium">Dietary Categories:</span>
                            {listing.dietaryCategories.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {listing.dietaryCategories.map(d => (
                                        <Badge key={d} variant="outline" className="bg-background">
                                            {DIETARY_CATEGORY_LABELS[d]}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <span className="text-muted-foreground">None specified</span>
                            )}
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
                                <div className="flex flex-col gap-3 rounded-xl border border-green-300 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
                                    <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
                                        <Check className="h-5 w-5 shrink-0" />
                                        <span className="text-base font-semibold">Reserved for you</span>
                                    </div>
                                    <p className="text-sm text-green-800/90 dark:text-green-300/90">
                                        Your reservation is confirmed. Follow the pickup instructions above to collect.
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="w-full h-12 transition-all active:scale-95"
                                        disabled={isUnreserving}
                                        onClick={onUnreserve}
                                    >
                                        {isUnreserving ? "Cancelling..." : "Cancel Reservation"}
                                    </Button>
                                </div>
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

                            <p className="text-xs text-muted-foreground">
                            Remember to follow{" "}
                            <a href="/safety" className="underline hover:text-foreground">
                                safe food collection practices
                            </a>
                            .
                        </p>

                        <div className="flex flex-col gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-muted-foreground hover:text-destructive"
                                    aria-label="Block this user"
                                    onClick={async () => {
                                        try {
                                            await blockUser(listing.listerId)
                                            toast.success("User blocked. Their listings will no longer appear in your feed.")
                                        } catch {
                                            // Global handler shows API detail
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
                                    aria-label="Report this listing"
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
                                            // Global handler shows API detail
                                        }
                                    }}
                                >
                                    <Flag className="mr-2 h-4 w-4" />
                                    Report Listing
                                </Button>
                            </div>
                        </div>
                    )}

                    {canRate && (
                        <div className="flex flex-col gap-3 pt-2 border-t">
                            <p className="text-sm text-muted-foreground">
                                This transaction is complete. Rate your experience with the {ratingTargetName}.
                            </p>
                            <Button
                                variant="outline"
                                size="lg"
                                className="w-full h-12 transition-all active:scale-95"
                                disabled={isRating || ratingTargetId === null}
                                onClick={() => setRatingDialogOpen(true)}
                            >
                                <Star className="mr-2 h-4 w-4" />
                                Rate Transaction
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rate your experience</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4 py-2">
                    <p className="text-sm text-muted-foreground">
                        How would you rate your experience with <span className="font-medium text-foreground">{ratingTargetName}</span>?
                    </p>
                    <StarRating
                        currentRating={selectedRating > 0 ? selectedRating : null}
                        onRate={setSelectedRating}
                    />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setRatingDialogOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={selectedRating === 0 || isRating}
                        onClick={handleRatingSubmit}
                    >
                        {isRating ? "Submitting..." : "Submit Rating"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </div>
    )
}
