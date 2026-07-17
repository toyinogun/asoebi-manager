import { itemRoutes } from "@/lib/crud-route";
import { deleteEvent, getEvent, updateEvent } from "@/lib/services";
import { eventUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getEvent,
  update: updateEvent,
  remove: deleteEvent,
  updateSchema: eventUpdateSchema,
});
