import api from "@/lib/api";
import { listingSchema, type Listing } from "@/lib/schemas/api/listing";
import { MOCK_LISTINGS } from "@/lib/queries/listings"; // Import to simulate DB changes


export const updateListing = async (data: Listing): Promise<Listing> => {
  // REAL IMPLEMENTATION:
  // const res = await api.patch(`api/listing/${data.id}`, { json: data }).json();
  // return listingSchema.parse(res);

  // DUMMY IMPLEMENTATION:
  const index = MOCK_LISTINGS.findIndex(item => item.id === data.id);
  if (index !== -1) {
    MOCK_LISTINGS[index] = { ...data };
  }

  console.log("Mutation: Update Success", data);
  return data;
};


export const deleteListing = async (listingId: string): Promise<boolean> => {
  // REAL IMPLEMENTATION:
  // await api.delete(`api/listing/${listingId}`);

  // DUMMY IMPLEMENTATION:
  const index = MOCK_LISTINGS.findIndex(item => item.id === listingId);
  if (index !== -1) {
    MOCK_LISTINGS.splice(index, 1);
  }

  console.log("Mutation: Delete Success for ID", listingId);
  return true;
};
