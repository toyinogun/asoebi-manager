import { itemRoutes } from "@/lib/crud-route";
import { deleteGuest, getGuest, updateGuest } from "@/lib/services";
import { guestUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getGuest,
  update: updateGuest,
  remove: deleteGuest,
  updateSchema: guestUpdateSchema,
});
