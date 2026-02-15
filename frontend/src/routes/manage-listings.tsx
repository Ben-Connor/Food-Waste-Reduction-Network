import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { listingSchema, type Listing } from "@/lib/schemas/api/listing";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"; 
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateListing } from "@/lib/mutations/listings";
import { QueryKeys } from "@/lib/consts";

const textareaClass = "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function ListingItem({ listing, onDelete }: { listing: Listing; onDelete: () => void }) {
  const queryClient = useQueryClient();

  const form = useForm<Listing>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      ...listing,
      allergens: listing.allergens || [], // Ensure array exists
    },
  });

  const mutation = useMutation({
    mutationFn: updateListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.USER_LISTINGS] });
    },
  });

  const onSubmit = (data: Listing) => {
    mutation.mutate(data);
  };

  return (
    <div className="border p-6 rounded-lg bg-card shadow-sm mb-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <textarea
                    className={textareaClass}
                    placeholder="Describe your item..."
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="quantity_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="approximate_location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiry_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expiry Date</FormLabel>
                  <FormControl>
                    <Input 
                        type="datetime-local" 
                        {...field} 
                        value={field.value || ""} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="pickup_instructions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pickup Instructions</FormLabel>
                <FormControl>
                  <textarea
                    className={textareaClass}
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        }
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
            <FormField
              control={form.control}
              name="dietary_info"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-blue-600">Dietary Info</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="allergen_notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-red-600">Allergen Notes</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="border-t pt-4">
             <FormField
              control={form.control}
              name="allergens"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Allergens (Comma Separated)</FormLabel>
                  <FormControl>
                    <Input 
                        placeholder="e.g. Peanuts, Gluten, Dairy" 
                        value={field.value?.join(", ") || ""} 
                        onChange={(e) => {
                            // Split string by comma and trim whitespace to create array
                            const val = e.target.value.split(",").map(s => s.trim()).filter(Boolean);
                            field.onChange(val);
                        }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-between items-center border-t pt-6">
            <Button 
              type="button" 
              variant="outline" 
              className="text-destructive border-destructive hover:bg-destructive/10"
              onClick={onDelete}
            >
              Delete Listing
            </Button>
            
            <Button 
              type="submit" 
              disabled={mutation.isPending}
              className="px-8"
            >
              {mutation.isPending ? "Saving..." : "Update All Changes"}
            </Button>
          </div>

        </form>
      </Form>
    </div>
  );
}
