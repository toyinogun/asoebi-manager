import { itemRoutes } from "@/lib/crud-route";
import {
  deleteAsoEbiGroup,
  getAsoEbiGroup,
  updateAsoEbiGroup,
} from "@/lib/services";
import { asoEbiGroupUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getAsoEbiGroup,
  update: updateAsoEbiGroup,
  remove: deleteAsoEbiGroup,
  updateSchema: asoEbiGroupUpdateSchema,
});
