import api from "@/lib/api"
import {
  CreateListingPayloadSchema,
  CreateListingResponseSchema,
  type CreateListingPayload,
  type CreateListingResponse,
} from "@/lib/schemas/api/listing"

export const createListing = async (
  payload: CreateListingPayload
): Promise<CreateListingResponse> => {
  const parsedPayload = CreateListingPayloadSchema.parse(payload)

  const json = await api
    .post("listing", {
      json: {
        ...parsedPayload,
        expiry_date: parsedPayload.expiry_date.toISOString(),
      },
    })
    .json()

  return CreateListingResponseSchema.parse(json)
}
