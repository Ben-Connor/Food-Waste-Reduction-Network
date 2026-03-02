import { BackendMessage } from "@/lib/types"
import { MessageResponseSchema, MarkReadResponseSchema } from "@/lib/schemas/api/message"
import api from "@/lib/api"

export const sendMessage = async (data: { receiverId: number; content: string }): Promise<BackendMessage> => {
    const res = await api.post("messages/", { json: data }).json()
    return MessageResponseSchema.parse(res).message
}

export const markMessagesAsRead = async (messageIds: number[]): Promise<number> => {
    const res = await api.patch("messages/read", { json: { messageIds } }).json()
    return MarkReadResponseSchema.parse(res).updatedCount
}
