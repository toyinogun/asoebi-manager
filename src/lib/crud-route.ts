import type { ZodType } from "zod";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "./prisma";
import {
  requireUser,
  parseBody,
  unauthorized,
  notFound,
  ok,
  serverError,
} from "./api-helpers";

type Ctx = { params: Promise<{ id: string }> };

// Factory for the 7 identical per-user CRUD resources. Every handler:
// session check → Zod validation → user-scoped service call → generic envelope.
export function collectionRoutes<C>(opts: {
  list: (db: PrismaClient, userId: string) => Promise<unknown>;
  create: (db: PrismaClient, userId: string, data: C) => Promise<unknown>;
  createSchema: ZodType<C>;
}) {
  return {
    GET: async () => {
      try {
        const user = await requireUser();
        if (!user) return unauthorized();
        return ok(await opts.list(prisma, user.id));
      } catch (error) {
        console.error("[api]", error);
        return serverError();
      }
    },
    POST: async (req: Request) => {
      try {
        const user = await requireUser();
        if (!user) return unauthorized();
        const parsed = await parseBody(req, opts.createSchema);
        if (parsed.response) return parsed.response;
        const created = await opts.create(prisma, user.id, parsed.data);
        if (created === null) return notFound();
        return ok(created, 201);
      } catch (error) {
        console.error("[api]", error);
        return serverError();
      }
    },
  };
}

export function itemRoutes<U>(opts: {
  get?: (db: PrismaClient, userId: string, id: string) => Promise<unknown>;
  update: (db: PrismaClient, userId: string, id: string, data: U) => Promise<unknown>;
  remove: (db: PrismaClient, userId: string, id: string) => Promise<boolean>;
  updateSchema: ZodType<U>;
}) {
  return {
    GET: async (_req: Request, ctx: Ctx) => {
      try {
        const user = await requireUser();
        if (!user) return unauthorized();
        if (!opts.get) return notFound();
        const { id } = await ctx.params;
        const item = await opts.get(prisma, user.id, id);
        if (!item) return notFound();
        return ok(item);
      } catch (error) {
        console.error("[api]", error);
        return serverError();
      }
    },
    PATCH: async (req: Request, ctx: Ctx) => {
      try {
        const user = await requireUser();
        if (!user) return unauthorized();
        const parsed = await parseBody(req, opts.updateSchema);
        if (parsed.response) return parsed.response;
        const { id } = await ctx.params;
        const updated = await opts.update(prisma, user.id, id, parsed.data);
        if (!updated) return notFound();
        return ok(updated);
      } catch (error) {
        console.error("[api]", error);
        return serverError();
      }
    },
    DELETE: async (_req: Request, ctx: Ctx) => {
      try {
        const user = await requireUser();
        if (!user) return unauthorized();
        const { id } = await ctx.params;
        const deleted = await opts.remove(prisma, user.id, id);
        if (!deleted) return notFound();
        return ok({ deleted: true });
      } catch (error) {
        console.error("[api]", error);
        return serverError();
      }
    },
  };
}
