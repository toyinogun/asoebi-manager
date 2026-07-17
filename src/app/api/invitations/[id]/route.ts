import { itemRoutes } from "@/lib/crud-route";
import { deleteInvitation, getInvitation, updateInvitation } from "@/lib/services";
import { invitationUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getInvitation,
  update: updateInvitation,
  remove: deleteInvitation,
  updateSchema: invitationUpdateSchema,
});
