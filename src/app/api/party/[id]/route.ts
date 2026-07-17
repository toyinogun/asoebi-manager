import { itemRoutes } from "@/lib/crud-route";
import { deletePartyMember, getPartyMember, updatePartyMember } from "@/lib/services";
import { partyMemberUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getPartyMember,
  update: updatePartyMember,
  remove: deletePartyMember,
  updateSchema: partyMemberUpdateSchema,
});
