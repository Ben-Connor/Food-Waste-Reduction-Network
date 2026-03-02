from ...lib.schemas import APISchema, MessageAPIOutputSchema


class PostMessageRequestSchema(APISchema):
    receiver_id: int
    content: str


class PostMessageResponseSchema(APISchema):
    message: MessageAPIOutputSchema


class GetConversationResponseSchema(APISchema):
    messages: list[MessageAPIOutputSchema]


class ConversationSummarySchema(APISchema):
    partner_id: int
    partner_username: str
    latest_message: MessageAPIOutputSchema
    unread_count: int


class GetConversationsResponseSchema(APISchema):
    conversations: list[ConversationSummarySchema]


class MarkReadRequestSchema(APISchema):
    message_ids: list[int]


class MarkReadResponseSchema(APISchema):
    updated_count: int
