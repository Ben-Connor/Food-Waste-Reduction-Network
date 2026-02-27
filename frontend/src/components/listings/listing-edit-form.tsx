import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ListingFormSchema, ListingFormValues } from "@/lib/schemas/forms/listing"
import { BackendListing, ListingCategory } from "@/lib/types"
import { SharedListingForm } from "./shared-listing-form"

interface ListingEditFormProps {
    listing: BackendListing
    isUpdating: boolean
    onCancel: () => void
    onSubmit: (data: BackendListing) => void
}

export const ListingEditForm = ({ listing, isUpdating, onCancel, onSubmit }: ListingEditFormProps) => {
    const form = useForm<ListingFormValues>({
        resolver: zodResolver(ListingFormSchema),
        defaultValues: {
            title: listing.title,
            description: listing.description,
            category: listing.category,
            quantityDescription: listing.quantityDescription,
            approximateLocation: listing.approximateLocation,
            pickupInstructions: listing.pickupInstructions,
            expiryDate: listing.expiryDate,
            allergenNotes: listing.allergenNotes,
            dietaryInfo: listing.dietaryInfo,
            imageUrl: listing.imageUrl,
            allergens: listing.allergens,
        },
    })

    return (
        <SharedListingForm
            form={form}
            isSubmitting={isUpdating}
            onCancel={onCancel}
            onSubmit={(data) => {
                onSubmit({
                    ...listing,
                    ...data,
                })
            }}
            submitLabel="Save Changes"
            cancelLabel="Cancel Editing"
        />
    )
}
