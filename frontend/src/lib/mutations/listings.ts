import api from "@/lib/api";
import { ListingSchema, type Listing } from "@/lib/schemas/api/listing";
import { DUMMY_LISTINGS } from "@/lib/queries/listing"; // Import to simulate DB changes


export const updateListing = async (data: Listing): Promise<Listing> => {
  // REAL IMPLEMENTATION:
  // const res = await api.patch(`api/listing/${data.id}`, { json: data }).json();
  // return ListingSchema.parse(res);

  // DUMMY IMPLEMENTATION:
  const index = DUMMY_LISTINGS.findIndex(item => item.id === data.id);
  if (index !== -1) {
    DUMMY_LISTINGS[index] = { ...data };
  }

  console.log("Mutation: Update Success", data);
  return data;
};


export const deleteListing = async (listingId: number): Promise<boolean> => {
  // REAL IMPLEMENTATION:
  // await api.delete(`api/listing/${listingId}`);

  // DUMMY IMPLEMENTATION:
  const index = DUMMY_LISTINGS.findIndex(item => item.id === listingId);
  if (index !== -1) {
    DUMMY_LISTINGS.splice(index, 1);
  }

  console.log("Mutation: Delete Success for ID", listingId);
  return true;
};
