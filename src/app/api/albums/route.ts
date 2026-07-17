import { collectionRoutes } from "@/lib/crud-route";
import { createAlbum, listAlbums } from "@/lib/services";
import { albumCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listAlbums,
  create: createAlbum,
  createSchema: albumCreateSchema,
});
