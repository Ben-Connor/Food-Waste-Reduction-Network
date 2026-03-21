import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, ImageOff } from "lucide-react"
import { Link } from "@tanstack/react-router"
import { BackendListing, ListingStatus, ListingCategory, Allergen, DietaryCategory } from "../types"

export const STATUS_LABELS: Record<ListingStatus, string> = {
    [ListingStatus.AVAILABLE]: "Available",
    [ListingStatus.RESERVED]: "Reserved",
    [ListingStatus.COLLECTED]: "Collected",
    [ListingStatus.EXPIRED]: "Expired",
}

export const STATUS_VARIANTS: Record<ListingStatus, "default" | "secondary" | "destructive" | "outline"> = {
    [ListingStatus.AVAILABLE]: "default",
    [ListingStatus.RESERVED]: "secondary",
    [ListingStatus.COLLECTED]: "outline",
    [ListingStatus.EXPIRED]: "destructive",
}

export const CATEGORY_LABELS: Record<ListingCategory, string> = {
    [ListingCategory.FRUIT_AND_VEG]: "Fruit & Veg",
    [ListingCategory.MEAT]: "Meat",
    [ListingCategory.BAKERY]: "Bakery",
    [ListingCategory.DAIRY]: "Dairy",
    [ListingCategory.PREPARED]: "Prepared",
    [ListingCategory.CANNED]: "Canned",
    [ListingCategory.OTHER]: "Other",
}

export const ALLERGEN_LABELS: Record<Allergen, string> = {
    [Allergen.CELERY]: "Celery",
    [Allergen.GLUTEN]: "Gluten",
    [Allergen.CRUSTACEANS]: "Crustaceans",
    [Allergen.EGGS]: "Eggs",
    [Allergen.FISH]: "Fish",
    [Allergen.LUPIN]: "Lupin",
    [Allergen.MILK]: "Milk",
    [Allergen.MOLLUSCS]: "Molluscs",
    [Allergen.MUSTARD]: "Mustard",
    [Allergen.TREE_NUTS]: "Tree Nuts",
    [Allergen.PEANUTS]: "Peanuts",
    [Allergen.SESAME]: "Sesame",
    [Allergen.SOYBEANS]: "Soybeans",
    [Allergen.SULPHITES]: "Sulphites",
    [Allergen.UNKNOWN]: "Unknown",
}

export const DIETARY_CATEGORY_LABELS: Record<DietaryCategory, string> = {
    [DietaryCategory.ORGANIC]: "Organic",
    [DietaryCategory.VEGAN]: "Vegan",
    [DietaryCategory.HALAL]: "Halal",
    [DietaryCategory.VEGETARIAN]: "Vegetarian",
    [DietaryCategory.PESCATARIAN]: "Pescatarian",
    [DietaryCategory.KOSHER]: "Kosher",
    [DietaryCategory.GLUTEN_FREE]: "Gluten-Free",
    [DietaryCategory.DAIRY_FREE]: "Dairy-Free",
    [DietaryCategory.NUT_FREE]: "Nut-Free",
    [DietaryCategory.NONE]: "None",
}

export const listingColumns: ColumnDef<BackendListing>[] = [
    {
        accessorKey: "imageUrl",
        header: "Image",
        cell: ({ row }) => {
            const imageUrl = row.getValue("imageUrl") as string | null
            return (
                <div className="pl-3">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={row.original.title}
                            className="w-16 h-16 object-cover rounded-md"
                        />
                    ) : (
                        <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center">
                            <ImageOff className="h-6 w-6 text-muted-foreground" />
                        </div>
                    )}
                </div>
            )
        },
        enableSorting: false,
    },
    {
        accessorKey: "title",
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                Title <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => <div className="pl-3 font-medium">{row.getValue("title")}</div>,
    },
    {
        accessorKey: "category",
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                Category <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => {
            const cat = row.getValue("category") as ListingCategory
            return <div className="pl-3">{CATEGORY_LABELS[cat]}</div>
        },
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
            <div className="pl-3 text-sm text-muted-foreground max-w-[250px] truncate">
                {row.getValue("description")}
            </div>
        ),
    },
    {
        accessorKey: "postcode",
        header: "Postcode",
        cell: ({ row }) => <div className="pl-3 text-sm">{row.getValue("postcode")}</div>,
    },
    {
        accessorKey: "quantityDescription",
        header: "Quantity",
        cell: ({ row }) => <div className="pl-3 text-sm">{row.getValue("quantityDescription")}</div>,
    },
    {
        accessorKey: "expiryDate",
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                Expiry <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => {
            const date = row.getValue("expiryDate") as Date
            return (
                <div className="pl-3 text-sm">
                    {date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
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
                <div className="pl-3">
                    <Badge variant={STATUS_VARIANTS[status]}>
                        {STATUS_LABELS[status]}
                    </Badge>
                </div>
            )
        },
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <div className="flex flex-row gap-2 justify-end pr-3">
                <Link to="/listings/$listingId" params={{ listingId: row.original.id.toString() }}>
                    <Button size="sm">View</Button>
                </Link>
            </div>
        ),
        enableHiding: false,
    },
]
