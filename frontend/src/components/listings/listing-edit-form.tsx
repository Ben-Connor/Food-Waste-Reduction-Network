import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ListingFormSchema, ListingFormValues } from "@/lib/schemas/forms/listing"
import { BackendListing } from "@/lib/types"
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
            ...listing,
            imageUrl: listing.imageUrl ?? "",
            allergenNotes: listing.allergenNotes ?? "",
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
                    imageUrl: data.imageUrl || null,
                })
            }}
            submitLabel="Save Changes"
            cancelLabel="Cancel Editing"
        />
    )
}
