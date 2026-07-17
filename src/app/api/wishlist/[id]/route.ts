import { itemRoutes } from "@/lib/crud-route";
import {
  deleteWishlistItem,
  getWishlistItem,
  updateWishlistItem,
} from "@/lib/services";
import { wishlistItemUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getWishlistItem,
  update: updateWishlistItem,
  remove: deleteWishlistItem,
  updateSchema: wishlistItemUpdateSchema,
});
