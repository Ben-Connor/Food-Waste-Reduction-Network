import { createFileRoute, Link } from "@tanstack/react-router"
import { IconPlus } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    type ColumnDef,
} from "@tanstack/react-table"
import { useState, useMemo } from "react"
import { RouteUrl, QueryKey } from "@/lib/consts"
import { getListings } from "@/lib/queries/listing"
import type { Listing, ListingStatus, ListingCategory, Allergen } from "@/lib/schemas/api/listing"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { IconFilter } from "@tabler/icons-react"

export const Route = createFileRoute(RouteUrl.LISTINGS)({
    component: ListingsPage,
})

const CATEGORY_LABELS: Record<ListingCategory, string> = {
    fruit_and_veg: "Fruit & Veg",
    meat: "Meat",
    bakery: "Bakery",
    dairy: "Dairy",
    prepared: "Prepared",
    canned: "Canned",
    other: "Other",
}

const STATUS_LABELS: Record<ListingStatus, string> = {
    available: "Available",
    reserved: "Reserved",
    collected: "Collected",
    expired: "Expired",
}

const STATUS_VARIANTS: Record<ListingStatus, "default" | "secondary" | "destructive" | "outline"> = {
    available: "default",
    reserved: "secondary",
    collected: "outline",
    expired: "destructive",
}

const FILTERABLE_ALLERGENS = [
    "celery",
    "gluten",
    "crustaceans",
    "eggs",
    "fish",
    "lupin",
    "milk",
    "molluscs",
    "mustard",
    "tree_nuts",
    "peanuts",
    "sesame",
    "soybeans",
    "sulphites",
] as const

const ALLERGEN_LABELS: Record<typeof FILTERABLE_ALLERGENS[number], string> = {
    celery: "Celery",
    gluten: "Gluten",
    crustaceans: "Crustaceans",
    eggs: "Eggs",
    fish: "Fish",
    lupin: "Lupin",
    milk: "Milk",
    molluscs: "Molluscs",
    mustard: "Mustard",
    tree_nuts: "Tree Nuts",
    peanuts: "Peanuts",
    sesame: "Sesame",
    soybeans: "Soybeans",
    sulphites: "Sulphites",
}

function ListingsPage() {
    const [distanceFilter, setDistanceFilter] = useState<number | "all">("all")
    const [categoryFilters, setCategoryFilters] = useState<ListingCategory[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    const [allergenFilters, setAllergenFilters] = useState<Allergen[]>([])

    const { data: listings = [], isLoading, error } = useQuery({
        queryKey: [QueryKey.LISTINGS],
        queryFn: getListings,
    })

    const getApproximateDistance = (location: string): number => {
        const postcodeMatch = location.match(/BA(\d+)/)
        if (!postcodeMatch) return 999

        const postcodeNumber = parseInt(postcodeMatch[1])
        if (postcodeNumber === 1) return 1
        if (postcodeNumber === 2) return 3
        return 6
    }

    const filteredListings = useMemo(() => {
        return listings.filter((listing) => {
            if (listing.status === "expired" || listing.status === "collected") {
                return false
            }

            if (categoryFilters.length > 0 && !categoryFilters.includes(listing.category)) {
                return false
            }

            if (searchQuery) {
                const query = searchQuery.toLowerCase()
                const matchesTitle = listing.title.toLowerCase().includes(query)
                const matchesDescription = listing.description.toLowerCase().includes(query)
                if (!matchesTitle && !matchesDescription) {
                    return false
                }
            }

            if (allergenFilters.length > 0) {
                const hasExcludedAllergen = allergenFilters.some(allergen =>
                    listing.allergens.includes(allergen)
                )
                if (hasExcludedAllergen) {
                    return false
                }
            }

            if (distanceFilter !== "all") {
                const distance = getApproximateDistance(listing.approximate_location)
                if (distance > distanceFilter) {
                    return false
                }
            }

            return true
        })
    }, [listings, distanceFilter, categoryFilters, searchQuery, allergenFilters])

    const columns: ColumnDef<Listing>[] = useMemo(() => [
        {
            accessorKey: "image_url",
            header: "Image",
            cell: ({ row }) => (
                <img
                    src={row.getValue("image_url")}
                    alt={row.original.title}
                    className="w-16 h-16 object-cover rounded-md"
                />
            ),
        },
        {
            accessorKey: "title",
            header: "Title",
            cell: ({ row }) => (
                <div className="font-medium">{row.getValue("title")}</div>
            ),
        },
        {
            accessorKey: "description",
            header: "Description",
            cell: ({ row }) => (
                <div className="text-sm text-muted-foreground max-w-md truncate">
                    {row.getValue("description")}
                </div>
            ),
        },
        {
            accessorKey: "approximate_location",
            header: "Location",
            cell: ({ row }) => (
                <div className="text-sm">{row.getValue("approximate_location")}</div>
            ),
        },
        {
            accessorKey: "quantity_description",
            header: "Quantity",
            cell: ({ row }) => (
                <div className="text-sm">{row.getValue("quantity_description")}</div>
            ),
        },
        {
            accessorKey: "expiry_date",
            header: "Expiry",
            cell: ({ row }) => {
                const date = row.getValue("expiry_date") as Date
                return (
                    <div className="text-sm">
                        {date.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                        })}
                    </div>
                )
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as ListingStatus
                return (
                    <Badge variant={STATUS_VARIANTS[status]}>
                        {STATUS_LABELS[status]}
                    </Badge>
                )
            },
        },
    ], [])

    const table = useReactTable({
        data: filteredListings,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    if (error) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle className="text-destructive">Error Loading Listings</CardTitle>
                        <CardDescription>
                            {error instanceof Error ? error.message : "An unknown error occurred"}
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto py-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Food Listings</h1>
                    <p className="text-muted-foreground mt-2">
                        Browse available food items from your community
                    </p>
                </div>

                <Button asChild size="lg" className="gap-2">
                    <Link to="/create-listings">
                        Create listing
                        <IconPlus size={18} />
                    </Link>
                </Button>
                </div>

            <div className="flex flex-wrap gap-2 items-end">
                <div>
                    <label htmlFor="search" className="text-sm font-medium mb-2 block">
                        Search
                    </label>
                    <Input
                        id="search"
                        placeholder="Search listings..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div>
                    <label className="text-sm font-medium mb-2 block">
                        Category
                    </label>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-[180px] justify-start">
                                <IconFilter className="mr-2 h-4 w-4" />
                                {categoryFilters.length === 0
                                    ? "All Categories"
                                    : `${categoryFilters.length} selected`}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56">
                            <DropdownMenuLabel>Select Categories</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                                <DropdownMenuCheckboxItem
                                    key={value}
                                    checked={categoryFilters.includes(value as ListingCategory)}
                                    onCheckedChange={(checked) => {
                                        setCategoryFilters(prev =>
                                            checked
                                                ? [...prev, value as ListingCategory]
                                                : prev.filter(c => c !== value)
                                        )
                                    }}
                                >
                                    {label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <div>
                    <label className="text-sm font-medium mb-2 block">
                        Exclude Allergens
                    </label>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-[180px] justify-start">
                                <IconFilter className="mr-2 h-4 w-4" />
                                {allergenFilters.length === 0
                                    ? "No Exclusions"
                                    : `${allergenFilters.length} excluded`}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 max-h-[300px] overflow-y-auto">
                            <DropdownMenuLabel>Exclude Allergens</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {Object.entries(ALLERGEN_LABELS).map(([value, label]) => (
                                <DropdownMenuCheckboxItem
                                    key={value}
                                    checked={allergenFilters.includes(value as Allergen)}
                                    onCheckedChange={(checked) => {
                                        setAllergenFilters(prev =>
                                            checked
                                                ? [...prev, value as Allergen]
                                                : prev.filter(a => a !== value)
                                        )
                                    }}
                                >
                                    {label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>


                <div>
                    <label htmlFor="distance-filter" className="text-sm font-medium mb-2 block">
                        Distance
                    </label>
                    <Select
                        value={distanceFilter.toString()}
                        onValueChange={(value: string) => setDistanceFilter(value === "all" ? "all" : parseInt(value))}
                    >
                        <SelectTrigger id="distance-filter" className="w-[180px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Distance</SelectItem>
                            <SelectItem value="1">Within 1 mile</SelectItem>
                            <SelectItem value="3">Within 3 miles</SelectItem>
                            <SelectItem value="6">Within 6 miles</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        {filteredListings.length} {filteredListings.length === 1 ? "Listing" : "Listings"}
                    </CardTitle>
                    <CardDescription>
                        Showing available food listings
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-2">
                            {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} className="h-12 w-full" />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    {table.getHeaderGroups().map((headerGroup) => (
                                        <TableRow key={headerGroup.id}>
                                            {headerGroup.headers.map((header) => (
                                                <TableHead key={header.id}>
                                                    {header.isPlaceholder
                                                        ? null
                                                        : flexRender(
                                                            header.column.columnDef.header,
                                                            header.getContext()
                                                        )}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableHeader>
                                <TableBody>
                                    {table.getRowModel().rows?.length ? (
                                        table.getRowModel().rows.map((row) => (
                                            <TableRow
                                                key={row.id}
                                                data-state={row.getIsSelected() && "selected"}
                                            >
                                                {row.getVisibleCells().map((cell) => (
                                                    <TableCell key={cell.id}>
                                                        {flexRender(
                                                            cell.column.columnDef.cell,
                                                            cell.getContext()
                                                        )}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.length}
                                                className="h-24 text-center"
                                            >
                                                No listings found within your distance range.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div >
    )
}
