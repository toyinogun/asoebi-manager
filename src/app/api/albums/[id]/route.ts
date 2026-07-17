import { itemRoutes } from "@/lib/crud-route";
import { deleteAlbum, getAlbum, updateAlbum } from "@/lib/services";
import { albumUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getAlbum,
  update: updateAlbum,
  remove: deleteAlbum,
  updateSchema: albumUpdateSchema,
});
