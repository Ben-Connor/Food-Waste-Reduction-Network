import { IconProps } from "@tabler/icons-react"
import { ForwardRefExoticComponent, RefAttributes } from "react"
import { z } from "zod"
import { UserSchema, UserResponseSchema, UserRequestSchema } from "./schemas/api/user"

export interface SidebarGroupEntry {
    title: string
    url: string
    icon: ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>
}

export interface Sidebar {
    main: SidebarGroupEntry[]
}

export type BackendUser = z.infer<typeof UserSchema>
export type BackendUserResponse = z.output<typeof UserResponseSchema>
export type BackendUserRequest = z.input<typeof UserRequestSchema>
