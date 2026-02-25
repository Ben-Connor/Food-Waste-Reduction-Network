import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"

export enum RouteUrl {
    DASHBOARD = "/",
    LISTINGS = "/listings/",
    LISTING = "/listings/$listingId",
    LOGIN = "/login",
}

export const SIDEBAR = {
    main: [
        {
            title: "Listings",
            url: RouteUrl.LISTINGS,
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
