import { z } from "zod"

export const MessageSchema = z.object({
    id: z.number(),
    createdAt: z.coerce.date().default(() => new Date()),
    updatedAt: z.coerce.date().default(() => new Date()),
    senderId: z.number(),
    receiverId: z.number(),
    content: z.string(),
    isRead: z.boolean(),
})

export const MessageResponseSchema = z.object({
    message: MessageSchema,
})

export const ConversationResponseSchema = z.object({
    messages: z.array(MessageSchema),
})

export const ConversationSummarySchema = z.object({
    partnerId: z.number(),
    partnerUsername: z.string(),
    latestMessage: MessageSchema,
    unreadCount: z.number(),
})

export const ConversationsResponseSchema = z.object({
    conversations: z.array(ConversationSummarySchema),
})

export const MarkReadResponseSchema = z.object({
    updatedCount: z.number(),
})
