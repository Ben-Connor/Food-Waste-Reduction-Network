import { UseFormReturn } from "react-hook-form"
import { ListingCategory, Allergen } from "@/lib/types"
import { ALLERGEN_LABELS, CATEGORY_LABELS } from "@/lib/tables/listings"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { ListingFormValues } from "@/lib/schemas/forms/listing"

interface SharedListingFormProps {
    form: UseFormReturn<ListingFormValues>
    isSubmitting: boolean
    onCancel: () => void
    onSubmit: (data: ListingFormValues) => void
    submitLabel: string
    cancelLabel: string
}

export const SharedListingForm = ({ form, isSubmitting, onCancel, onSubmit, submitLabel, cancelLabel }: SharedListingFormProps) => {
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
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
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

                    {/* Availability & Location */}
                    <div className="flex flex-col gap-6">
                        <h2 className="text-lg font-semibold border-b pb-2">Availability & Location</h2>
                        <div className="flex flex-col md:flex-row gap-4 w-full">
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

                    {/* Safety Questionnaire (Conditional for High Risk) */}
                    {(form.watch("category") === "prepared" || form.watch("category") === "meat") && (
                        <div className="flex flex-col gap-6 bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200 dark:border-red-900/50">
                            <h2 className="text-lg font-semibold text-red-800 dark:text-red-400 border-b border-red-200 dark:border-red-900/50 pb-2">
                                Safety Questionnaire (Required for High-Risk Foods)
                            </h2>
                            <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                                Because you are listing a high-risk food item (Prepared or Meat), we need you to confirm that proper food safety guidelines have been followed.
                            </p>
                            <FormField control={form.control} name="safetyQuestionnaireCompleted" render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-red-200 dark:border-red-900/50 p-4 shadow-sm">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="border-red-500 data-[state=checked]:bg-red-600 data-[state=checked]:text-white mt-1"
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel className="font-medium text-red-900 dark:text-red-300">
                                            I confirm I have followed necessary food safety guidelines.
                                        </FormLabel>
                                        <FormDescription className="text-red-700/80 dark:text-red-400/80">
                                            This includes proper storage temperatures, hygiene, and safe preparation methods. By checking this, you accept liability for the safety of this food.
                                        </FormDescription>
                                        <FormMessage />
                                    </div>
                                </FormItem>
                            )} />
                        </div>
                    )}

                    {/* Dietary Information */}
                    <div className="flex flex-col gap-6 bg-muted/30 p-4 rounded-lg border border-border/50">
                        <h2 className="text-lg font-semibold border-b pb-2">Dietary Information & Natasha's Law</h2>
                        <div className="flex flex-col md:flex-row gap-6 w-full">
                            <div className="flex flex-col flex-1">
                                <FormField control={form.control} name="allergens" render={() => (
                                    <FormItem className="flex flex-col gap-3">
                                        <div className="flex flex-col gap-1">
                                            <FormLabel className="text-base text-amber-600 dark:text-amber-500 font-semibold">
                                                Allergens (Required)
                                            </FormLabel>
                                            <FormDescription className="text-amber-700/80 dark:text-amber-400/80">
                                                Under Natasha's Law, you must declare allergens. Select all that apply. If you are unsure, you MUST select 'Unknown'.
                                            </FormDescription>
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
                                                                            ? field.onChange([...(field.value || []), value])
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
                            {cancelLabel}
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto min-w-[150px] h-12 transition-all active:scale-95">
                            {isSubmitting ? "Saving..." : submitLabel}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    )
}
