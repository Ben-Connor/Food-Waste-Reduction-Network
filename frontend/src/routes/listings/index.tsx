import { RouteUrl, QueryKey } from "@/lib/consts"
import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useState, useMemo } from "react"
import { getListings, LocationFilter } from "@/lib/queries/listing"
import { ListingsTable } from "@/components/listings/listings-table"
import { ListingCategory, Allergen, DietaryCategory } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconFilter, IconPlus } from "@tabler/icons-react"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ALLERGEN_LABELS, CATEGORY_LABELS, DIETARY_CATEGORY_LABELS } from "@/lib/tables/listings"
import { toast } from "sonner"
import { useUserStore } from "@/lib/stores/user"
import { useShallow } from "zustand/react/shallow"

export const Route = createFileRoute(RouteUrl.LISTINGS)({
    component: () => <ListingsPage />,
})

async function geocodePostcode(postcode: string): Promise<{ lat: number; lng: number } | null> {
    try {
        const response = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.trim())}`)
        if (!response.ok) return null
        const data = await response.json() as { result?: { latitude: number; longitude: number } }
        if (!data.result) return null
        return { lat: data.result.latitude, lng: data.result.longitude }
    } catch {
        return null
    }
}

async function reverseGeocodeCoords(lat: number, lng: number): Promise<string | null> {
    try {
        const response = await fetch(`https://api.postcodes.io/postcodes?lon=${lng}&lat=${lat}&limit=1`)
        if (!response.ok) return null
        const data = await response.json() as { result?: Array<{ postcode: string }> | null }
        if (!data.result || data.result.length === 0) return null
        return data.result[0].postcode
    } catch {
        return null
    }
}

const RADIUS_OPTIONS: { label: string; value: number }[] = [
    { label: "0.5 miles", value: 0.5 },
    { label: "1 mile", value: 1 },
    { label: "2 miles", value: 2 },
    { label: "5 miles", value: 5 },
    { label: "10 miles", value: 10 },
]

const ListingsPage = () => {
    const user = useUserStore(useShallow(state => state.user))
    const [categoryFilters, setCategoryFilters] = useState<ListingCategory[]>([])
    const [allergenFilters, setAllergenFilters] = useState<Allergen[]>([])
    const [expiryFilter, setExpiryFilter] = useState<string>("all")
    const [dietaryFilters, setDietaryFilters] = useState<DietaryCategory[]>([])
    const [locationFilter, setLocationFilter] = useState<LocationFilter | undefined>()
    const [postcodeInput, setPostcodeInput] = useState("")
    const [radiusMiles, setRadiusMiles] = useState(2)

    const { data: listings = [] } = useQuery({
        queryKey: [QueryKey.LISTINGS, locationFilter],
        queryFn: () => getListings(locationFilter),
    })

    const filteredListings = useMemo(() => {
        let filtered = listings.filter((listing) => {
            if (categoryFilters.length > 0 && !categoryFilters.includes(listing.category)) {
                return false
            }
            if (allergenFilters.length > 0) {
                const hasExcludedAllergen = allergenFilters.some(allergen => listing.allergens.includes(allergen))
                if (hasExcludedAllergen) return false
            }
            if (dietaryFilters.length > 0) {
                const hasMatchingDietary = dietaryFilters.some(d => listing.dietaryCategories.includes(d))
                if (!hasMatchingDietary) return false
            }
            return true
        })

        if (expiryFilter !== "all") {
            const now = new Date()
            const cutoff = new Date()
            if (expiryFilter === "today") cutoff.setDate(now.getDate() + 1)
            else if (expiryFilter === "3days") cutoff.setDate(now.getDate() + 3)
            else if (expiryFilter === "week") cutoff.setDate(now.getDate() + 7)
            filtered = filtered.filter((l) => new Date(l.expiryDate) <= cutoff)
        }

        return filtered
    }, [listings, categoryFilters, allergenFilters, expiryFilter, dietaryFilters])

    async function handlePostcodeSubmit() {
        const coords = await geocodePostcode(postcodeInput)
        if (!coords) {
            toast.error("Invalid postcode.")
            return
        }
        setLocationFilter({
            latitude: coords.lat,
            longitude: coords.lng,
            radiusMiles,
        })
    }

    function handleUseMyLocation() {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords
                setLocationFilter({ latitude, longitude, radiusMiles })

                void reverseGeocodeCoords(latitude, longitude).then((postcode) => {
                    if (postcode) setPostcodeInput(postcode)
                })
            },
            () => toast.error("Could not get your location."),
        )
    }

    function handleClearLocation() {
        setLocationFilter(undefined)
        setPostcodeInput("")
    }

    const filterNodes = (
        <>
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

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                        <IconFilter className="mr-2 h-4 w-4" />
                        {dietaryFilters.length === 0 ? "Dietary" : `${dietaryFilters.length} Dietary`}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 max-h-[300px] overflow-y-auto">
                    <DropdownMenuLabel>Filter by Dietary Category</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {Object.entries(DIETARY_CATEGORY_LABELS).map(([value, text]) => (
                        <DropdownMenuCheckboxItem
                            key={value}
                            checked={dietaryFilters.includes(value as DietaryCategory)}
                            onCheckedChange={(checked) => setDietaryFilters(prev => checked ? [...prev, value as DietaryCategory] : prev.filter((d) => d !== value))}
                        >
                            {text}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            <Select value={expiryFilter} onValueChange={setExpiryFilter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Expires within" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Expires: Any time</SelectItem>
                    <SelectItem value="today">Expires: Today</SelectItem>
                    <SelectItem value="3days">Expires: Next 3 Days</SelectItem>
                    <SelectItem value="week">Expires: This Week</SelectItem>
                </SelectContent>
            </Select>
        </>
    )

    return (
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 w-full">
            <h1 className="text-2xl font-bold tracking-tight">Available Listings</h1>

            <div className="flex w-full justify-end">
                {user ? (
                    <Link to="/listings/create">
                        <Button variant="default" size="sm">
                            <IconPlus className="mr-2 h-4 w-4" />
                            Post Listing
                        </Button>
                    </Link>
                ) : (
                    <Button variant="outline" size="sm" disabled title="Log in to post a listing">
                        <IconPlus className="mr-2 h-4 w-4" />
                        Post Listing
                    </Button>
                )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
                <h2 className="text-sm font-semibold">Filter by Distance</h2>
                <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex flex-col gap-1 flex-1">
                        <label className="text-xs text-muted-foreground">Your postcode</label>
                        <Input
                            placeholder="e.g. BA2 7AY"
                            value={postcodeInput}
                            onChange={(e) => setPostcodeInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") void handlePostcodeSubmit() }}
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">Radius</label>
                        <Select value={radiusMiles.toString()} onValueChange={(v) => setRadiusMiles(Number(v))}>
                            <SelectTrigger className="w-[130px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {RADIUS_OPTIONS.map(({ label, value }) => (
                                    <SelectItem key={value} value={value.toString()}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button variant="default" onClick={() => void handlePostcodeSubmit()}>
                        Search
                    </Button>
                    <Button variant="outline" onClick={handleUseMyLocation}>
                        Use My Location
                    </Button>
                    {locationFilter && (
                        <Button variant="ghost" onClick={handleClearLocation}>
                            Clear
                        </Button>
                    )}
                </div>
                {locationFilter && (
                    <p className="text-xs text-muted-foreground">
                        Showing listings within {locationFilter.radiusMiles} mile{locationFilter.radiusMiles !== 1 ? "s" : ""} of your location.
                    </p>
                )}
            </div>

            <ListingsTable data={filteredListings} filterNodes={filterNodes} />
        </div>
    )
}
