import { IconHome } from "@tabler/icons-react"
import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"
import { useUserStore } from "@/lib/stores/user"

export enum RouteUrl {
    DASHBOARD = "/",
    MANAGE_LISTINGS = "/manage-listings",
    LISTINGS = "/listings",
    CREATE_LISTINGS = "/create-listings",
    LOGIN = "/login",
}

export const SIDEBAR = {
    main: [
        //commented out because it needed logic in app-sidebar
        /*
        {
            title: "Login",
            url: RouteUrl.LOGIN,
            icon: IconList,
        },
        */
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
