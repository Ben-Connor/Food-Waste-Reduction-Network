import {
    IconCreditCard,
    IconDotsVertical,
    IconLogout,
    IconNotification,
    IconUserCircle,
} from "@tabler/icons-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { useUserStore } from "@/lib/stores/user"
import { useShallow } from 'zustand/react/shallow'
import { initials } from "@/lib/utils/utils"
import { Link } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts"

export function NavUser() {
    const { isMobile } = useSidebar()
    const user = useUserStore(useShallow(state => state.user))

    console.log(user)

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                            {!!user ? <Avatar className="h-8 w-8 rounded-lg grayscale">
                                <AvatarFallback className="rounded-lg">{initials(user.username)}</AvatarFallback>
                            </Avatar> : null}
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{user?.username ?? "Guest User"}</span>
                                <span className="text-muted-foreground truncate text-xs">{user?.email ?? "No Email"}</span>
                            </div>
                            <IconDotsVertical className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        {!!user ? <><DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarFallback className="rounded-lg">{initials(user.username)}</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.username}</span>
                                    <span className="text-muted-foreground truncate text-xs">
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator /></> : null}
                        <DropdownMenuItem asChild>
                            {!!user ? <button className="flex items-center w-full" onClick={() => {
                                    useUserStore.getState().logout()
                                    window.location.href = `${import.meta.env.VITE_API_URL}/auth/logout`
                                }}
                            >
                                <IconLogout />
                                Log Out
                            </button> : <Link to={RouteUrl.LOGIN.toString()} className="flex items-center w-full">
                                <IconLogout />
                                Log In
                            </Link>}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
