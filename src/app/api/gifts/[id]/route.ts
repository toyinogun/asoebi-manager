import { itemRoutes } from "@/lib/crud-route";
import { deleteCashGift, getCashGift, updateCashGift } from "@/lib/services";
import { cashGiftUpdateSchema } from "@/lib/schemas";

export const { GET, PATCH, DELETE } = itemRoutes({
  get: getCashGift,
  update: updateCashGift,
  remove: deleteCashGift,
  updateSchema: cashGiftUpdateSchema,
});
