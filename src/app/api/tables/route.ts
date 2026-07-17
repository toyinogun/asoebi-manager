import { collectionRoutes } from "@/lib/crud-route";
import { createTable, listTables } from "@/lib/services";
import { tableCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listTables,
  create: createTable,
  createSchema: tableCreateSchema,
});
