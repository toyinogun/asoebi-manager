import { itemRoutes } from "@/lib/crud-route";
import { deleteVendor, getVendor, updateVendor } from "@/lib/services";
import { vendorUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getVendor,
  update: updateVendor,
  remove: deleteVendor,
  updateSchema: vendorUpdateSchema,
});
