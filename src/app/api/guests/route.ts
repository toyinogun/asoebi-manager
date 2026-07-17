import { collectionRoutes } from "@/lib/crud-route";
import { createGuest, listGuests } from "@/lib/services";
import { guestCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listGuests,
  create: createGuest,
  createSchema: guestCreateSchema,
});
