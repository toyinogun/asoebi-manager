import { collectionRoutes } from "@/lib/crud-route";
import { createChecklistTask, listChecklistTasks } from "@/lib/services";
import { checklistTaskCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listChecklistTasks,
  create: createChecklistTask,
  createSchema: checklistTaskCreateSchema,
});
