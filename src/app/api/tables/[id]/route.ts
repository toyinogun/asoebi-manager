import { itemRoutes } from "@/lib/crud-route";
import { deleteTable, updateTable } from "@/lib/services";
import { tableUpdateSchema } from "@/lib/schemas";

export const { PATCH, DELETE } = itemRoutes({
  update: updateTable,
  remove: deleteTable,
  updateSchema: tableUpdateSchema,
});
