import { IconHome } from "@tabler/icons-react"
import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"
import { useUserStore } from "@/lib/stores/user"

export enum RouteUrl {
    DASHBOARD = "/",
    MANAGE_LISTINGS = "/manage-listings",
    LISTINGS = "/listings/",
    LISTING = "/listings/$listingId",
    LOGIN = "/login",
}

export const SIDEBAR = {
    main: [
        {
            title: "Dashboard",
            url: RouteUrl.DASHBOARD,
            icon: IconHome,
        },
        {
            title: "Food Listings",
            url: RouteUrl.LISTINGS,
            icon: IconList,
        },
        {
            title: "My Listings",
            url: RouteUrl.MANAGE_LISTINGS,
            icon: IconList,
        },
    ],
} satisfies Sidebar

export const DATE_FORMAT = "dd/MM/yyyy"

export enum QueryKey {
    USER = "fwrn/user",
    USER_LISTINGS = "fwrn/user-listings",
    LISTINGS = "fwrn/listings",
}

export enum AuthProvider {
    DISCORD = "discord",
    GITHUB = "github",
}
