import { createFileRoute, useNavigate, Link } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createListing } from "@/lib/mutations/listings"
import { ListingCreateForm } from "@/components/listings/listing-create-form"
import { RouteUrl, QueryKey } from "@/lib/consts"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { toast } from "sonner"

export const Route = createFileRoute('/listings/create')({
    component: () => <CreateListingPage />,
})

const CreateListingPage = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const createMutation = useMutation({
        mutationFn: createListing,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
            queryClient.invalidateQueries({ queryKey: [QueryKey.MY_LISTINGS] })
            toast.success("Listing posted successfully.")
            navigate({ to: RouteUrl.LISTINGS.toString() })
        },
        onError: () => {
            toast.error("Failed to create listing. Please check your input and try again.")
        },
    })

    return (
        <div className="flex w-full justify-center p-4 md:p-6">
            <div className="flex flex-col w-full max-w-5xl gap-6">
                <div className="flex w-full justify-start">
                    <Link to={RouteUrl.LISTINGS.toString()}>
                        <Button variant="ghost" className="pl-0 hover:bg-transparent hover:underline">
                            <ChevronLeft className="mr-2 h-4 w-4" />
                            Back to Listings
                        </Button>
                    </Link>
                </div>

                <h1 className="text-2xl font-bold tracking-tight">Create a New Listing</h1>

                <ListingCreateForm
                    isSubmitting={createMutation.isPending}
                    onCancel={() => navigate({ to: RouteUrl.LISTINGS.toString() })}
                    onSubmit={(data) => createMutation.mutate(data)}
                />
            </div>
        </div>
    )
}
