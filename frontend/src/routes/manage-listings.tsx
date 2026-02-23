import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ListingSchema } from "@/lib/schemas/api/listing";

import { fetchUserListings } from "@/lib/queries/listing";
import { updateListing, deleteListing } from "@/lib/mutations/listings";
import { RouteUrl, QueryKey } from "@/lib/consts";
import { BackendListing, ListingCategory, ListingStatus, Allergen } from "@/lib/types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { ALLERGEN_LABELS, CATEGORY_LABELS, STATUS_LABELS } from "@/lib/tables/listings";
import z from "zod";


export const Route = createFileRoute(RouteUrl.MANAGE_LISTINGS)({
  component: ManageListingsPage,
});

function ManageListingsPage() {
  const queryClient = useQueryClient();
  const userId = "101"; // Using dummy listerId from your dataset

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
    <div className="container max-w-5xl mx-auto p-4 md:p-6 space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Manage Account Listings</h1>
      <div className="grid gap-12">
        {listings?.map((listing) => (
          <ListingItem
            key={listing.id}
            listing={listing}
            onDelete={() => deleteMutation.mutate(listing.id)}
          />
        ))}
        {listings?.length === 0 && (
          <p className="text-muted-foreground">You don't have any active listings.</p>
        )}
      </div>
    </div>
  );
}

function ListingItem({ listing, onDelete }: { listing: BackendListing; onDelete: () => void }) {
  const queryClient = useQueryClient();

  // 1. <InputType, ContextType, OutputType>
  const form = useForm<z.input<typeof ListingSchema>, any, BackendListing>({
    resolver: zodResolver(ListingSchema),
    defaultValues: {
      id: listing.id,
      title: listing.title ?? "",
      description: listing.description ?? "",
      category: listing.category ?? ListingCategory.FRUIT_AND_VEG,
      quantityDescription: listing.quantityDescription ?? "",
      approximateLocation: listing.approximateLocation ?? "",
      pickupInstructions: listing.pickupInstructions ?? null,
      expiryDate: listing.expiryDate ? new Date(listing.expiryDate) : new Date(),
      status: listing.status ?? ListingStatus.AVAILABLE,
      allergenNotes: listing.allergenNotes ?? null,
      dietaryInfo: listing.dietaryInfo ?? "",
      imageUrl: listing.imageUrl ?? "",
      allergens: listing.allergens ?? [],
      safetyQuestionnaireCompleted: listing.safetyQuestionnaireCompleted ?? false,
      listerId: listing.listerId,
      createdAt: listing.createdAt ? new Date(listing.createdAt) : new Date(),
      updatedAt: listing.updatedAt ? new Date(listing.updatedAt) : new Date(),
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKey.USER_LISTINGS] });
    },
  });

  return (
    <div className="rounded-xl border bg-card p-6 md:p-8 shadow-sm">
      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-8">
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

          {/* Availability */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold border-b pb-2">Availability</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(STATUS_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="quantityDescription" render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="expiryDate" render={({ field }) => (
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
              <FormField control={form.control} name="approximateLocation" render={({ field }) => (
                <FormItem>
                  <FormLabel>Approximate Location</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="pickupInstructions" render={({ field }) => (
              <FormItem>
                <FormLabel>Pickup Instructions</FormLabel>
                <FormControl><Textarea {...field} value={field.value ?? ""} placeholder="e.g. Leave by the front door" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          {/* Dietary Information */}
          <div className="space-y-6 bg-muted/30 p-4 rounded-lg border border-border/50">
            <h2 className="text-lg font-semibold border-b pb-2">Dietary Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Properly integrated Shadcn Checkbox group for arrays */}
              <FormField control={form.control} name="allergens" render={() => (
                <FormItem>
                  <div className="mb-3">
                    <FormLabel className="text-base">Allergens</FormLabel>
                    <FormDescription>Select all that apply to this listing.</FormDescription>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(ALLERGEN_LABELS).map(([value, label]) => (
                      <FormField
                        key={value}
                        control={form.control}
                        name="allergens"
                        render={({ field }) => {
                          return (
                            <FormItem key={value} className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(value as Allergen)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, value])
                                      : field.onChange(field.value?.filter((val) => val !== value))
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal text-sm cursor-pointer">{label}</FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="space-y-4">
                <FormField control={form.control} name="dietaryInfo" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dietary Info</FormLabel>
                    <FormControl><Input {...field} value={field.value ?? ""} placeholder="e.g. Vegan, Halal" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="allergenNotes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Allergen Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Any cross-contamination risks?"
                        className="h-24"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex flex-col-reverse md:flex-row justify-between items-center pt-6 border-t gap-4">
            <Button
              type="button"
              variant="destructive"
              onClick={onDelete}
              className="w-full md:w-auto transition-all active:scale-95"
            >
              Delete Listing
            </Button>

            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="w-full md:w-auto min-w-[150px] transition-all active:scale-95"
            >
              {updateMutation.isPending ? "Updating..." : "Update All Changes"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
