import { IconList } from "@tabler/icons-react"
import { Sidebar } from "./types"
import { useUserStore } from "@/lib/stores/user"

export enum RouteUrl {
    DASHBOARD = "/",
    LISTINGS = "/listings",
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
