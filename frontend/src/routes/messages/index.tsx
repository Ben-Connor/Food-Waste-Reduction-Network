import { createFileRoute } from "@tanstack/react-router"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useState, useRef, useEffect, useCallback } from "react"
import { useShallow } from "zustand/react/shallow"
import { HTTPError } from "ky"

import { QueryKey } from "@/lib/consts"
import { useUserStore } from "@/lib/stores/user"
import { getConversations, getConversation, BackendConversationSummary } from "@/lib/queries/message"
import { sendMessage, markMessagesAsRead } from "@/lib/mutations/message"
import { blockUser } from "@/lib/mutations/user"
import { toast } from "sonner"
import { BackendMessage } from "@/lib/types"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { IconSend, IconMessage, IconBan } from "@tabler/icons-react"

export const Route = createFileRoute("/messages/")({
    validateSearch: (search: Record<string, unknown>) => {
        return {
            partnerId: search.partnerId ? Number(search.partnerId) : undefined,
        }
    },
    component: () => <MessagesPage />,
})

const MessagesPage = () => {
    const user = useUserStore(useShallow((state) => state.user))
    const queryClient = useQueryClient()
    const { partnerId: initialPartnerId } = Route.useSearch()
    const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(initialPartnerId ?? null)
    const [messageText, setMessageText] = useState("")
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const { data: conversations = [], isLoading: conversationsLoading } = useQuery({
        queryKey: [QueryKey.CONVERSATIONS],
        queryFn: getConversations,
        enabled: !!user,
        refetchInterval: 5000,
    })

    const { data: messages = [], isLoading: messagesLoading, error: messagesError } = useQuery({
        queryKey: [QueryKey.MESSAGES, selectedPartnerId],
        queryFn: () => getConversation(selectedPartnerId!),
        enabled: !!user && selectedPartnerId !== null,
        refetchInterval: 3000,
        retry: false,
    })

    const sendMutation = useMutation({
        mutationFn: sendMessage,
        onSuccess: () => {
            setMessageText("")
            queryClient.invalidateQueries({ queryKey: [QueryKey.MESSAGES, selectedPartnerId] })
            queryClient.invalidateQueries({ queryKey: [QueryKey.CONVERSATIONS] })
        },
    })

    const markReadMutation = useMutation({
        mutationFn: markMessagesAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QueryKey.CONVERSATIONS] })
        },
    })

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    useEffect(() => {
        if (selectedPartnerId && user && messages.length > 0) {
            const unread = messages
                .filter((m) => m.receiverId === user.id && !m.isRead)
                .map((m) => m.id)
            if (unread.length > 0) {
                markReadMutation.mutate(unread)
            }
        }
    }, [messages, selectedPartnerId, user])

    useEffect(() => {
        if (messagesError instanceof HTTPError && messagesError.response.status === 403) {
            setSelectedPartnerId(null)
            queryClient.invalidateQueries({ queryKey: [QueryKey.CONVERSATIONS] })
        }
    }, [messagesError, queryClient])

    // WebSocket for real-time updates
    useEffect(() => {
        if (!user) return

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
        const wsUrl = `${protocol}//${new URL(import.meta.env.VITE_API_URL).host}/ws/messages`
        let ws: WebSocket | null = null

        try {
            ws = new WebSocket(wsUrl)
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data)
                    if (data.receiver_id === user.id || data.sender_id === user.id) {
                        queryClient.invalidateQueries({ queryKey: [QueryKey.CONVERSATIONS] })
                        if (
                            selectedPartnerId &&
                            (data.sender_id === selectedPartnerId || data.receiver_id === selectedPartnerId)
                        ) {
                            queryClient.invalidateQueries({ queryKey: [QueryKey.MESSAGES, selectedPartnerId] })
                        }
                    }
                } catch {
                    // ignore malformed payloads
                }
            }
            ws.onerror = () => ws?.close()
        } catch {
            // WebSocket connection failed — fall back to polling
        }

        return () => {
            ws?.close()
        }
    }, [user, selectedPartnerId, queryClient])

    const handleSend = useCallback(() => {
        if (!messageText.trim() || !selectedPartnerId) return
        sendMutation.mutate({
            receiverId: selectedPartnerId,
            content: messageText.trim(),
        })
    }, [messageText, selectedPartnerId, sendMutation])

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const selectedConversation = conversations.find(
        (c) => c.partnerId === selectedPartnerId
    )

    const formatTime = (date: Date) =>
        new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "short",
        }).format(date)

    return (
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 w-full h-[calc(100vh-80px)]">
            <h1 className="text-2xl font-bold tracking-tight">Messages</h1>

            <div className="flex flex-1 gap-4 min-h-0">
                {/* Conversation List */}
                <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
                    <div className="p-4 font-semibold text-sm text-muted-foreground border-b">
                        Conversations
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar" role="list">
                        {conversationsLoading ? (
                            <div className="p-4 space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <Skeleton key={i} className="h-16 w-full" />
                                ))}
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-muted-foreground">
                                <IconMessage className="w-10 h-10 mb-2 opacity-50" />
                                <p className="text-sm">No conversations yet</p>
                            </div>
                        ) : (
                            conversations.map((conv) => (
                                <ConversationItem
                                    key={conv.partnerId}
                                    conversation={conv}
                                    isSelected={selectedPartnerId === conv.partnerId}
                                    onClick={() => setSelectedPartnerId(conv.partnerId)}
                                    formatTime={formatTime}
                                />
                            ))
                        )}
                    </div>
                </Card>

                {/* Chat Area */}
                <Card className="flex-1 flex flex-col overflow-hidden">
                    {selectedPartnerId === null ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                            <IconMessage className="w-16 h-16 mb-4 opacity-30" />
                            <p className="text-lg">Select a conversation to start messaging</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="flex items-center gap-3 p-4 border-b">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs">
                                        {selectedConversation?.partnerUsername?.charAt(0).toUpperCase() ?? "?"}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="font-semibold flex-1">
                                    {selectedConversation?.partnerUsername ?? "User"}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={async () => {
                                        try {
                                            await blockUser(selectedPartnerId!)
                                            toast.success("User blocked.")
                                            setSelectedPartnerId(null)
                                            queryClient.invalidateQueries({ queryKey: [QueryKey.CONVERSATIONS] })
                                        } catch {
                                            // Global handler shows API detail
                                        }
                                    }}
                                >
                                    <IconBan className="h-4 w-4 mr-1" />
                                    Block
                                </Button>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">
                                {messagesLoading ? (
                                    <div className="space-y-3">
                                        {[...Array(4)].map((_, i) => (
                                            <Skeleton key={i} className="h-12 w-3/4" />
                                        ))}
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                                        No messages yet — say hello!
                                    </div>
                                ) : (
                                    messages.map((msg) => (
                                        <MessageBubble
                                            key={msg.id}
                                            message={msg}
                                            isMine={msg.senderId === user?.id}
                                            formatTime={formatTime}
                                        />
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <Separator />

                            {/* Input */}
                            <div className="flex items-center gap-2 p-4">
                                <Input
                                    id="message-input"
                                    aria-label="Message input"
                                    placeholder="Type a message..."
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    disabled={sendMutation.isPending}
                                    className="flex-1"
                                />
                                <Button
                                    id="send-message-btn"
                                    aria-label="Send message"
                                    size="icon"
                                    onClick={handleSend}
                                    disabled={!messageText.trim() || sendMutation.isPending}
                                >
                                    <IconSend className="w-4 h-4" />
                                </Button>
                            </div>
                        </>
                    )}
                </Card>
            </div>
        </div>
    )
}

interface ConversationItemProps {
    conversation: BackendConversationSummary
    isSelected: boolean
    onClick: () => void
    formatTime: (date: Date) => string
}

const ConversationItem = ({ conversation, isSelected, onClick, formatTime }: ConversationItemProps) => (
    <button
        role="listitem"
        className={`w-full flex items-center gap-3 p-3 text-left transition-colors hover:bg-accent/50 ${isSelected ? "bg-accent" : ""
            }`}
        onClick={onClick}
    >
        <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarFallback>
                {conversation.partnerUsername.charAt(0).toUpperCase()}
            </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
                <span className="font-medium text-sm truncate">
                    {conversation.partnerUsername}
                </span>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                    {formatTime(conversation.latestMessage.createdAt)}
                </span>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
                {conversation.latestMessage.content}
            </p>
        </div>
        {conversation.unreadCount > 0 && (
            <Badge variant="default" className="ml-1 flex-shrink-0 h-5 min-w-5 justify-center text-[10px]">
                {conversation.unreadCount}
            </Badge>
        )}
    </button>
)

interface MessageBubbleProps {
    message: BackendMessage
    isMine: boolean
    formatTime: (date: Date) => string
}

const MessageBubble = ({ message, isMine, formatTime }: MessageBubbleProps) => (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
        <div
            className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${isMine
                ? "bg-primary text-primary-foreground rounded-br-md"
                : "bg-muted rounded-bl-md"
                }`}
        >
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
            <p
                className={`text-[10px] mt-1 ${isMine ? "text-primary-foreground/60" : "text-muted-foreground"
                    }`}
            >
                {formatTime(message.createdAt)}
            </p>
        </div>
    </div>
)
