import { IconList, IconClipboardList, IconMessage, IconChartBar, IconShieldCheck } from "@tabler/icons-react"
import { Sidebar } from "./types"

export enum RouteUrl {
    DASHBOARD = "/",
    LISTINGS = "/listings/",
    LISTING = "/listings/$listingId",
    MY_LISTINGS = "/my-listings/",
    MESSAGES = "/messages/",
    LOGIN = "/login",
    TERMS = "/terms",
    SAFETY = "/safety",
    STATS = "/stats",
}

export const SIDEBAR = {
    main: [
        {
            title: "Listings",
            url: RouteUrl.LISTINGS,
            icon: IconList,
        },
        {
            title: "My Listings",
            url: RouteUrl.MY_LISTINGS,
            icon: IconClipboardList,
            requiresAuth: true,
        },
        {
            title: "Messages",
            url: RouteUrl.MESSAGES,
            icon: IconMessage,
            requiresAuth: true,
        },
        {
            title: "Statistics",
            url: RouteUrl.STATS,
            icon: IconChartBar,
            adminOnly: true,
        },
        {
            title: "Safety Guidelines",
            url: RouteUrl.SAFETY,
            icon: IconShieldCheck,
        },
    ],
} satisfies Sidebar

export const DATE_FORMAT = "dd/MM/yyyy"

export enum QueryKey {
    USER = "fwrn/user",
    USER_LISTINGS = "fwrn/user-listings",
    LISTINGS = "fwrn/listings",
    MY_LISTINGS = "fwrn/my-listings",
    CONVERSATIONS = "fwrn/conversations",
    MESSAGES = "fwrn/messages",
}

export enum AuthProvider {
    DISCORD = "discord",
    GITHUB = "github",
}
