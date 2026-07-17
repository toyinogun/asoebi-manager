import { collectionRoutes } from "@/lib/crud-route";
import { createCashGift, listCashGifts } from "@/lib/services";
import { cashGiftCreateSchema } from "@/lib/schemas";

export const { GET, POST } = collectionRoutes({
  list: listCashGifts,
  create: createCashGift,
  createSchema: cashGiftCreateSchema,
});
