import { createFileRoute } from "@tanstack/react-router";
import { RouteUrl, QueryKey } from "@/lib/consts";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchUserListings } from "@/lib/queries/listings";
import { updateListing, deleteListing } from "@/lib/mutations/listings";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { listingSchema, type Listing } from "@/lib/schemas/api/listing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; // Assuming Shadcn Textarea is available

// 1. Create Route [cite: 31, 35]
export const Route = createFileRoute(RouteUrl.MANAGE_LISTINGS)({
  component: ManageListingsPage,
});

function ManageListingsPage() {
  const queryClient = useQueryClient();
  // Hardcoded user ID for dev as per "mocking" instructions
  const userId = "current-user-id";

  // READ [cite: 65]
  const { data: listings, isLoading } = useQuery({
    queryKey: [QueryKey.USER_LISTINGS, userId],
    queryFn: () => fetchUserListings(userId),
  });


  const deleteMutation = useMutation({
    mutationFn: deleteListing,
    onSuccess: () => {
      // Invalidation: "Kill" the key to force refresh
      queryClient.invalidateQueries({ queryKey: [QueryKey.USER_LISTINGS] });
    },
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Manage Listings</h1>

      {/* Simple List for RUD */}
      <div className="grid gap-4">
        {listings?.map((listing) => (
          <ListingItem
            key={listing.id}
            listing={listing}
            onDelete={() => deleteMutation.mutate(listing.id)}
          />
        ))}
      </div>
    </div>
  );
}

function ListingItem({ listing, onDelete }: { listing: Listing; onDelete: () => void }) {
  const queryClient = useQueryClient();

  const form = useForm<Listing>({
    resolver: zodResolver(listingSchema),
    defaultValues: listing,
  });

  const mutation = useMutation({
    mutationFn: updateListing,
    onSuccess: () => {
      // Invalidate to refresh the UI [cite: 71]
      queryClient.invalidateQueries({ queryKey: [QueryKey.USER_LISTINGS] });
    },
  });

  return (
    <div className="border p-6 rounded-xl bg-card text-card-foreground shadow-sm mb-6">
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Group 1: Basics */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input {...form.register("title")} />

            <label className="text-sm font-medium">Category</label>
            <Input {...form.register("category")} />

            <label className="text-sm font-medium">Quantity</label>
            <Input {...form.register("quantity_description")} />
          </div>

          {/* Group 2: Logistics */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input {...form.register("approximate_location")} />

            <label className="text-sm font-medium">Expiry Date</label>
            <Input type="datetime-local" {...form.register("expiry_date")} />

            <label className="text-sm font-medium">Image URL</label>
            <Input {...form.register("image_url")} />
          </div>
        </div>

        {/* Full Width Fields */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Description</label>
          <Textarea {...form.register("description")} />

          <label className="text-sm font-medium">Pickup Instructions</label>
          <Textarea {...form.register("pickup_instructions")} />
        </div>

        {/* Dietary Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Dietary Info</label>
            <Input {...form.register("dietary_info")} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Allergen Notes</label>
            <Input {...form.register("allergen_notes")} />
          </div>
        </div>

        {/* Single Action Row */}
        <div className="flex justify-between items-center pt-4">
          <Button
            type="button"
            variant="destructive"
            onClick={onDelete}
          >
            Delete Listing
          </Button>

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="w-32"
          >
            {mutation.isPending ? "Saving..." : "Update All"}
          </Button>
        </div>
      </form>
    </div>
  );
}
