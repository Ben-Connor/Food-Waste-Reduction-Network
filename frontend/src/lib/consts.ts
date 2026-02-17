import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"

export enum RouteUrl {
    DASHBOARD = "/",
    LISTINGS = "/listings",
    CREATE_LISTINGS = "/create-listings",
}

export const SIDEBAR = {
    main: [
        {
            title: "Food Listings",
            url: RouteUrl.LISTINGS,
            icon: IconList,
        },
    ],
} satisfies Sidebar

export const DATE_FORMAT = "dd/MM/yyyy"

export enum QueryKey {
    USER = "fwrn/user",
    LISTINGS = "fwrn/listings",
}
