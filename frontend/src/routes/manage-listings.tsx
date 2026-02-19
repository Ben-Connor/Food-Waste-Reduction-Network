import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ListingSchema, type Listing } from "@/lib/schemas/api/listing";

import { fetchUserListings } from "@/lib/queries/listing";
import { updateListing, deleteListing } from "@/lib/mutations/listings";
import { RouteUrl, QueryKey } from "@/lib/consts";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";


export const Route = createFileRoute(RouteUrl.MANAGE_LISTINGS)({
  component: ManageListingsPage,
});

function ManageListingsPage() {
  const queryClient = useQueryClient();
  const userId = "current-user-id";

  const { data: listings, isLoading } = useQuery({
    queryKey: [QueryKey.USER_LISTINGS, userId],
    queryFn: () => fetchUserListings(userId),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKey.USER_LISTINGS] });
    },
  });

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="container mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold">Manage Account Listings</h1>
      <div className="grid gap-12">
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
    resolver: zodResolver(ListingSchema),
    defaultValues: {
      ...listing,
      title: listing.title ?? "",
      description: listing.description ?? "",
      category: listing.category ?? "fruit_and_veg",
      quantity_description: listing.quantity_description ?? "",
      approximate_location: listing.approximate_location ?? "",
      pickup_instructions: listing.pickup_instructions ?? "",
      expiry_date: listing.expiry_date ? new Date(listing.expiry_date) : undefined,
      status: listing.status ?? "available",
      allergen_notes: listing.allergen_notes ?? "",
      dietary_info: listing.dietary_info ?? "",
      image_url: listing.image_url ?? "",
      allergens: listing.allergens ?? [],
      safety_questionnaire_completed: listing.safety_questionnaire_completed ?? false,
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKey.USER_LISTINGS] });
    },
  });

  return (
    <div className="rounded-xl border bg-card p-8 shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-8">

          {/*Overview*/}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/*Availability*/}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Availability</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} placeholder="e.g. Available, Draft" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="quantity_description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="expiry_date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Expiry Date</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      value={field.value instanceof Date ? field.value.toISOString().slice(0, 16) : ""}
                      onChange={(e) => field.onChange(new Date(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="approximate_location" render={({ field }) => (
                <FormItem>
                  <FormLabel>Approximate Location</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="image_url" render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="pickup_instructions" render={({ field }) => (
              <FormItem>
                <FormLabel>Pickup Instructions</FormLabel>
                <FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/* Dietary Information*/}
          <div className="space-y-4 bg-muted/30 p-4 rounded-lg">
            <h2 className="text-lg font-semibold border-b pb-2">Dietary Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="allergens" render={({ field }) => (
                <FormItem>
                  <FormLabel>Allergens</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nuts, Dairy (Comma separated)"
                      value={Array.isArray(field.value) ? field.value.join(", ") : ""}
                      onChange={(e) => {
                        // Note: This needs proper enum mapping. For now, simple split/trim to make it work slightly better, but validation will fail if not valid enums
                        // Real app would use a MultiSelect or Combobox here
                        field.onChange(e.target.value.split(",").map(s => s.trim()))
                      }}
                    />
                  </FormControl>
                  <FormDescription>Comma separated list of allergens.</FormDescription>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="dietary_info" render={({ field }) => (
                <FormItem>
                  <FormLabel>Dietary Info</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} placeholder="e.g. Vegan, Halal" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="allergen_notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Allergen Notes</FormLabel>
                <FormControl><Textarea {...field} value={field.value ?? ""} placeholder="Any cross-contamination risks?" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <div className="flex justify-between items-center pt-6 border-t">
            <Button
              type="button"
              variant="destructive"
              onClick={onDelete}
              className="transition-all active:scale-95 active:bg-red-800"
            >
              Delete Listing
            </Button>

            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="min-w-[150px] transition-all active:scale-95 active:brightness-90"
            >
              {updateMutation.isPending ? "Updating..." : "Update All Changes"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
