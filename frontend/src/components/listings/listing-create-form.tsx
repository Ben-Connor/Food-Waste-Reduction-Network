import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ListingFormSchema, ListingFormValues } from "@/lib/schemas/forms/listing"
import { ListingCategory } from "@/lib/types"
import { SharedListingForm } from "./shared-listing-form"

interface ListingCreateFormProps {
    isSubmitting: boolean
    onCancel: () => void
    onSubmit: (data: ListingFormValues) => void
}

export const ListingCreateForm = ({ isSubmitting, onCancel, onSubmit }: ListingCreateFormProps) => {
    const form = useForm<ListingFormValues>({
        resolver: zodResolver(ListingFormSchema),
        defaultValues: {
            title: "",
            description: "",
            category: "" as unknown as ListingCategory,
            quantityDescription: "",
            approximateLocation: "",
            pickupInstructions: null,
            expiryDate: new Date(),
            allergenNotes: null,
            dietaryInfo: "",
            imageUrl: "",
            allergens: [],
            safetyQuestionnaireCompleted: false,
        },
    })

    return (
        <SharedListingForm
            form={form}
            isSubmitting={isSubmitting}
            onCancel={onCancel}
            onSubmit={(data) => onSubmit(data)}
            submitLabel="Post Listing"
            cancelLabel="Cancel"
        />
    )
}
