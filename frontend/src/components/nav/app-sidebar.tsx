import { NavGroup } from "@/components/nav/nav-group"
import { NavUser } from "@/components/nav/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { ComponentProps } from "react"
import { RouteUrl, SIDEBAR } from "@/lib/consts"
import { Link } from "@tanstack/react-router"
import { Separator } from "../ui/separator"
import { LeafIcon,} from "lucide-react"
import { useUserStore } from "@/lib/stores/user"

export const AppSidebar = ({ ...props }: ComponentProps<typeof Sidebar>) => {
    return (
        <Sidebar side="left" variant="sidebar" collapsible="icon" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
                            <Link to={RouteUrl.DASHBOARD.toString()}>
                                <LeafIcon className="!size-5" />
                                <span className="text-base font-semibold">Fwrn</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <Separator className="my-2" />
            <SidebarContent>
                <NavGroup
                    items={
                        useUserStore((s) => s.user)
                            ? SIDEBAR.main
                            : [{ title: "Log in", url: RouteUrl.LOGIN }, ...SIDEBAR.main]
                    }
                />
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    )
}
