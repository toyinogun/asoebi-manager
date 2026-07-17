import { collectionRoutes } from "@/lib/crud-route";
import { createWishlistItem, listWishlistItems } from "@/lib/services";
import { wishlistItemCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listWishlistItems,
  create: createWishlistItem,
  createSchema: wishlistItemCreateSchema,
});
