import { collectionRoutes } from "@/lib/crud-route";
import { createEvent, listEvents } from "@/lib/services";
import { eventCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listEvents,
  create: createEvent,
  createSchema: eventCreateSchema,
});
