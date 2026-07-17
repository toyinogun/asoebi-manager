import { itemRoutes } from "@/lib/crud-route";
import { deleteAsoEbiMember, updateAsoEbiMember } from "@/lib/services";
import { asoEbiMemberUpdateSchema } from "@/lib/schemas";

export const { PATCH, DELETE } = itemRoutes({
  update: updateAsoEbiMember,
  remove: deleteAsoEbiMember,
  updateSchema: asoEbiMemberUpdateSchema,
});
