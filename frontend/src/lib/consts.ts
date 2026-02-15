import { IconHome } from "@tabler/icons-react"
import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"

export enum RouteUrl {
    DASHBOARD = "/",
    MANAGE_LISTINGS = "/manage-listings",
}

export const SIDEBAR = {
    main: [
        {
            title: "Dashboard",
            url: RouteUrl.DASHBOARD,
            icon: IconHome,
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
}
