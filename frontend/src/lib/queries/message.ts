import { BackendMessage } from "@/lib/types"
import { ConversationsResponseSchema, ConversationResponseSchema } from "@/lib/schemas/api/message"
import api from "@/lib/api"
import { z } from "zod"

export type BackendConversationSummary = z.infer<typeof ConversationsResponseSchema>["conversations"][number]

export const getConversations = async (): Promise<BackendConversationSummary[]> => {
    const res = await api.get("messages/").json()
    return ConversationsResponseSchema.parse(res).conversations
}

export const getConversation = async (partnerId: number): Promise<BackendMessage[]> => {
    const res = await api.get(`messages/${partnerId}`).json()
    return ConversationResponseSchema.parse(res).messages
}
