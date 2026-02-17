import { z } from "zod"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Textarea } from "@/components/ui/textarea"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { RouteUrl, QueryKey } from "@/lib/consts"
import { createListing } from "@/lib/mutations/create-listing"
import { CreateListingPayloadSchema } from "@/lib/schemas/api/listing"

import { Route as ListingsRoute } from "@/routes/listings"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute(RouteUrl.CREATE_LISTINGS)({
  component: CreateListingPage,
})

type CreateListingFormValues = z.input<typeof CreateListingPayloadSchema>

function CreateListingPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const form = useForm<CreateListingFormValues>({
    resolver: zodResolver(CreateListingPayloadSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "other",
      quantity_description: "",
      approximate_location: "",
      pickup_instructions: null,
      expiry_date: new Date(),
      allergens: [],
      allergen_notes: null,
      dietary_info: null,
      image_url: "",
      safety_questionnaire_completed: false,
    },
    mode: "onTouched",
  })

  const mutation = useMutation({
    mutationFn: createListing,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [QueryKey.LISTINGS] })
      navigate({ to: ListingsRoute.to })
    },
    onError: (err) => {
      console.error("CREATE LISTING ERROR:", err)
    },
  })

  const onSubmit = (values: CreateListingFormValues) => {
    const parsed = CreateListingPayloadSchema.parse(values)
    mutation.mutate(parsed)
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Create Listing</h1>
        <p className="text-muted-foreground">Add a new food listing</p>
      </div>
      <form
        onSubmit={form.handleSubmit(
          onSubmit,
          (errors) => console.log("INVALID", errors),
        )}
        className="space-y-6 max-w-xl"
      >
        {/* TITLE */}
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="e.g. Surplus sandwiches"
            {...form.register("title")}
          />
          {form.formState.errors.title && (
            <p className="text-sm text-destructive">
              {form.formState.errors.title.message}
            </p>
          )}
        </div>

        {/* DESCRIPTION */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe the food and pickup details"
            {...form.register("description")}
          />
          {form.formState.errors.description && (
            <p className="text-sm text-destructive">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>

        {/* QUANTITY DESCRIPTION */}
        <div className="space-y-2">
          <Label htmlFor="quantity_description">Quantity</Label>
          <Input
            id="quantity_description"
            placeholder="e.g. 5 portions, 2kg, 12 sandwiches"
            {...form.register("quantity_description")}
          />
          {form.formState.errors.quantity_description && (
            <p className="text-sm text-destructive">
              {form.formState.errors.quantity_description.message}
            </p>
          )}
        </div>

        {/* APPROXIMATE LOCATION */}
        <div className="space-y-2">
          <Label htmlFor="approximate_location">Pickup Location</Label>
          <Input
            id="approximate_location"
            placeholder="e.g. Student Union entrance"
            {...form.register("approximate_location")}
          />
          {form.formState.errors.approximate_location && (
            <p className="text-sm text-destructive">
              {form.formState.errors.approximate_location.message}
            </p>
          )}
        </div>

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating..." : "Create listing"}
        </Button>

        {mutation.isError && (
          <p className="text-sm text-destructive">Failed to create listing.</p>
        )}
      </form>


    </div>
  )
}
