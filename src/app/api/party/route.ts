import { collectionRoutes } from "@/lib/crud-route";
import { createPartyMember, listPartyMembers } from "@/lib/services";
import { partyMemberCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listPartyMembers,
  create: createPartyMember,
  createSchema: partyMemberCreateSchema,
});
