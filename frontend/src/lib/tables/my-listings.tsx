import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, Check } from "lucide-react"
import { Link } from "@tanstack/react-router"
import { BackendListing, ListingStatus, ListingCategory } from "../types"
import { STATUS_LABELS, STATUS_VARIANTS, CATEGORY_LABELS } from "./listings"

export const createMyListingColumns = (
    onCollect: (listingId: number) => void,
    isCollecting: boolean,
): ColumnDef<BackendListing>[] => [
        {
            accessorKey: "imageUrl",
            header: "Image",
            cell: ({ row }) => (
                <div className="pl-3">
                    <img
                        src={row.getValue("imageUrl")}
                        alt={row.original.title}
                        className="w-16 h-16 object-cover rounded-md"
                    />
                </div>
            ),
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
            cell: ({ row }) => {
                const listing = row.original
                const isReserved = listing.status === ListingStatus.RESERVED
                return (
                    <div className="flex flex-row gap-2 justify-end pr-3">
                        <Link to="/listings/$listingId" params={{ listingId: listing.id.toString() }}>
                            <Button variant="outline" size="sm">View</Button>
                        </Link>
                        {isReserved && (
                            <Button
                                size="sm"
                                disabled={isCollecting}
                                onClick={() => onCollect(listing.id)}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                <Check className="mr-1 h-3 w-3" />
                                Mark Collected
                            </Button>
                        )}
                    </div>
                )
            },
            enableHiding: false,
        },
    ]
