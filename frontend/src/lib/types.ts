import { IconProps } from "@tabler/icons-react"
import { ForwardRefExoticComponent, RefAttributes } from "react"
import { z } from "zod"
import { UserSchema, UserResponseSchema, UserRequestSchema } from "./schemas/api/user"
import { ListingResponseSchema, ListingSchema, ListingsResponseSchema } from "./schemas/api/listing"
import { MessageSchema, ConversationSummarySchema } from "./schemas/api/message"

export interface SidebarGroupEntry {
    title: string
    url: string
    icon: ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>
    requiresAuth?: boolean
    adminOnly?: boolean
}

export interface Sidebar {
    main: SidebarGroupEntry[]
}

export enum ListingStatus {
    AVAILABLE = "available",
    RESERVED = "reserved",
    COLLECTED = "collected",
    EXPIRED = "expired",
}

export enum ListingCategory {
    FRUIT_AND_VEG = "fruit_and_veg",
    MEAT = "meat",
    BAKERY = "bakery",
    DAIRY = "dairy",
    PREPARED = "prepared",
    CANNED = "canned",
    OTHER = "other",
}

export enum Allergen {
    CELERY = "celery",
    GLUTEN = "gluten",
    CRUSTACEANS = "crustaceans",
    EGGS = "eggs",
    FISH = "fish",
    LUPIN = "lupin",
    MILK = "milk",
    MOLLUSCS = "molluscs",
    MUSTARD = "mustard",
    TREE_NUTS = "tree_nuts",
    PEANUTS = "peanuts",
    SESAME = "sesame",
    SOYBEANS = "soybeans",
    SULPHITES = "sulphites",
    UNKNOWN = "unknown",
}

export enum DietaryCategory {
    ORGANIC = "organic",
    VEGAN = "vegan",
    HALAL = "halal",
    VEGETARIAN = "vegetarian",
    PESCATARIAN = "pescatarian",
    KOSHER = "kosher",
    GLUTEN_FREE = "gluten_free",
    DAIRY_FREE = "dairy_free",
    NUT_FREE = "nut_free",
    NONE = "none",
}

export type BackendListing = z.infer<typeof ListingSchema>
export type BackendListingResponse = z.output<typeof ListingResponseSchema>
export type BackendListingsResponse = z.output<typeof ListingsResponseSchema>

export type BackendUser = z.infer<typeof UserSchema>
export type BackendUserResponse = z.output<typeof UserResponseSchema>
export type BackendUserRequest = z.input<typeof UserRequestSchema>

export type BackendMessage = z.infer<typeof MessageSchema>
export type BackendConversationSummary = z.infer<typeof ConversationSummarySchema>
