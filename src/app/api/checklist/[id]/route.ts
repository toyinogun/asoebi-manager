import { itemRoutes } from "@/lib/crud-route";
import {
  deleteChecklistTask,
  getChecklistTask,
  updateChecklistTask,
} from "@/lib/services";
import { checklistTaskUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getChecklistTask,
  update: updateChecklistTask,
  remove: deleteChecklistTask,
  updateSchema: checklistTaskUpdateSchema,
});
