import { collectionRoutes } from "@/lib/crud-route";
import { createInvitation, listInvitations } from "@/lib/services";
import { invitationCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listInvitations,
  create: createInvitation,
  createSchema: invitationCreateSchema,
});
