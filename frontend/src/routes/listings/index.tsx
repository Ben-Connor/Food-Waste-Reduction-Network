import { RouteUrl, QueryKey } from "@/lib/consts"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useState, useMemo } from "react"
import { getListings } from "@/lib/queries/listing"
import { ListingsTable } from "@/components/listings/listings-table"
import { ListingCategory, Allergen } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { IconFilter } from "@tabler/icons-react"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ALLERGEN_LABELS, CATEGORY_LABELS } from "@/lib/tables/listings"

export const Route = createFileRoute(RouteUrl.LISTINGS)({
    component: () => <ListingsPage />,
})

const ListingsPage = () => {
    const [categoryFilters, setCategoryFilters] = useState<ListingCategory[]>([])
    const [allergenFilters, setAllergenFilters] = useState<Allergen[]>([])

    const { data: listings = [] } = useQuery({
        queryKey: [QueryKey.LISTINGS],
        queryFn: getListings,
    })

    const filteredListings = useMemo(() => {
        return listings.filter((listing) => {
            if (categoryFilters.length > 0 && !categoryFilters.includes(listing.category)) {
                return false
            }
            if (allergenFilters.length > 0) {
                const hasExcludedAllergen = allergenFilters.some(allergen => listing.allergens.includes(allergen))
                if (hasExcludedAllergen) return false
            }
            return true
        })
    }, [listings, categoryFilters, allergenFilters])

    return (
        <div className="flex flex-col items-center gap-4 py-4 md:gap-6 md:py-6 w-full">
            <div className="flex flex-row w-full justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Available Listings</h1>
                </div>

                <div className="flex flex-row gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <IconFilter className="mr-2 h-4 w-4" />
                                {categoryFilters.length === 0 ? "Category" : `${categoryFilters.length} Categories`}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56">
                            <DropdownMenuLabel>Select Categories</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {Object.entries(CATEGORY_LABELS).map(([value, text]) => (
                                <DropdownMenuCheckboxItem
                                    key={value}
                                    checked={categoryFilters.includes(value as ListingCategory)}
                                    onCheckedChange={(checked) => setCategoryFilters(prev => checked ? [...prev, value as ListingCategory] : prev.filter((c) => c !== value))}
                                >
                                    {text}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <IconFilter className="mr-2 h-4 w-4" />
                                {allergenFilters.length === 0 ? "Exclude Allergens" : `${allergenFilters.length} Excluded`}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 max-h-[300px] overflow-y-auto">
                            <DropdownMenuLabel>Exclude Allergens</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {Object.entries(ALLERGEN_LABELS).map(([value, text]) => (
                                <DropdownMenuCheckboxItem
                                    key={value}
                                    checked={allergenFilters.includes(value as Allergen)}
                                    onCheckedChange={(checked) => setAllergenFilters(prev => checked ? [...prev, value as Allergen] : prev.filter((a) => a !== value))}
                                >
                                    {text}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <ListingsTable data={filteredListings} />
        </div>
    )
}
