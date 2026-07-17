import { collectionRoutes } from "@/lib/crud-route";
import { createAsoEbiGroup, listAsoEbiGroups } from "@/lib/services";
import { asoEbiGroupCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listAsoEbiGroups,
  create: createAsoEbiGroup,
  createSchema: asoEbiGroupCreateSchema,
});
