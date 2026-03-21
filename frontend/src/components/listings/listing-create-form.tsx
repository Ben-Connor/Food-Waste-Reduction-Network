import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ListingFormSchema, ListingFormValues } from "@/lib/schemas/forms/listing"
import { SharedListingForm } from "./shared-listing-form"

const ONE_DAY = 24 * 60 * 60 * 1000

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
            quantityDescription: "",
            postcode: "",
            pickupInstructions: "",
            expiryDate: new Date(Date.now() + ONE_DAY),
            allergenNotes: null,
            dietaryCategories: [],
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
