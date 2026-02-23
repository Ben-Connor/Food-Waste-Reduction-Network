import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ListingSchema } from "@/lib/schemas/api/listing"
import { BackendListing, ListingCategory, ListingStatus, Allergen } from "@/lib/types"
import { ALLERGEN_LABELS, CATEGORY_LABELS, STATUS_LABELS } from "@/lib/tables/listings"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"

interface ListingEditFormProps {
    listing: BackendListing
    isUpdating: boolean
    onCancel: () => void
    onSubmit: (data: BackendListing) => void
}

export const ListingEditForm = ({ listing, isUpdating, onCancel, onSubmit }: ListingEditFormProps) => {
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
    })

    return (
        <div className="flex w-full flex-col rounded-xl border bg-card p-6 shadow-sm">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8 w-full">

                    {/* Overview */}
                    <div className="flex flex-col gap-6">
                        <h2 className="text-lg font-semibold border-b pb-2">Overview</h2>
                        <div className="flex flex-col md:flex-row gap-4 w-full">
                            <div className="flex-1">
                                <FormField control={form.control} name="title" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Title</FormLabel>
                                        <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <div className="flex-1">
                                <FormField control={form.control} name="category" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Category</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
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
                        </div>
                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl><Textarea {...field} value={field.value ?? ""} className="h-24" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    {/* Availability */}
                    <div className="flex flex-col gap-6">
                        <h2 className="text-lg font-semibold border-b pb-2">Availability & Location</h2>
                        <div className="flex flex-col md:flex-row gap-4 w-full">
                            <div className="flex-1">
                                <FormField control={form.control} name="status" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                {Object.entries(STATUS_LABELS).map(([val, label]) => (
                                                    <SelectItem key={val} value={val}>{label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <div className="flex-1">
                                <FormField control={form.control} name="quantityDescription" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Quantity</FormLabel>
                                        <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <div className="flex-1">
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
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 w-full">
                            <div className="flex-1">
                                <FormField control={form.control} name="approximateLocation" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Approximate Location</FormLabel>
                                        <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <div className="flex-1">
                                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Image URL</FormLabel>
                                        <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                        </div>

                        <FormField control={form.control} name="pickupInstructions" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Pickup Instructions</FormLabel>
                                <FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    {/* Dietary Information */}
                    <div className="flex flex-col gap-6 bg-muted/30 p-4 rounded-lg border border-border/50">
                        <h2 className="text-lg font-semibold border-b pb-2">Dietary Information</h2>
                        <div className="flex flex-col md:flex-row gap-6 w-full">
                            <div className="flex flex-col flex-1">
                                <FormField control={form.control} name="allergens" render={() => (
                                    <FormItem className="flex flex-col gap-3">
                                        <div className="flex flex-col gap-1">
                                            <FormLabel className="text-base">Allergens</FormLabel>
                                            <FormDescription>Select all that apply.</FormDescription>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            {Object.entries(ALLERGEN_LABELS).map(([value, label]) => (
                                                <FormField
                                                    key={value}
                                                    control={form.control}
                                                    name="allergens"
                                                    render={({ field }) => (
                                                        <FormItem className="flex flex-row items-start gap-3 space-y-0">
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
                                                            <FormLabel className="font-normal text-sm cursor-pointer m-0">{label}</FormLabel>
                                                        </FormItem>
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>

                            <div className="flex flex-col flex-1 gap-4">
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
                                            <Textarea {...field} value={field.value ?? ""} placeholder="Cross-contamination risks?" className="h-24" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col-reverse md:flex-row justify-end items-center pt-4 border-t gap-4 w-full">
                        <Button type="button" variant="ghost" onClick={onCancel} className="w-full md:w-auto h-12">
                            Cancel Editing
                        </Button>
                        <Button type="submit" disabled={isUpdating} className="w-full md:w-auto min-w-[150px] h-12 transition-all active:scale-95">
                            {isUpdating ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
