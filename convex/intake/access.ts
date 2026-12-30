import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export async function requireStaff(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    throw new Error("Not signed in");
  }

  const user = await ctx.db.get(userId);
  if (!user || !user.roleId) {
    throw new Error("Not allowed");
  }

  const role = await ctx.db.get(user.roleId);
  if (!role || (role.slug !== "staff" && role.slug !== "admin")) {
    throw new Error("Not allowed");
  }

  return { user, role };
}