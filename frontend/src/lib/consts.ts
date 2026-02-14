import { IconHome } from "@tabler/icons-react"
import { Sidebar } from "./types"

export enum RouteUrl {
    DASHBOARD = "/",
}

export const SIDEBAR = {
    main: [
        {
            title: "Dashboard",
            url: RouteUrl.DASHBOARD,
            icon: IconHome,
        },
    ],
} satisfies Sidebar

export const DATE_FORMAT = "dd/MM/yyyy"

export enum QueryKey {
    USER = "fwrn/user",
}
