import { collectionRoutes } from "@/lib/crud-route";
import { createVendor, listVendors } from "@/lib/services";
import { vendorCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listVendors,
  create: createVendor,
  createSchema: vendorCreateSchema,
});
