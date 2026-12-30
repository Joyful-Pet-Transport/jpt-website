import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { requireStaff } from "./access";

export const generateLink = mutation({
  args: {
    form_type: v.literal("export"),
    label: v.optional(v.string()),
    agent_id: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const { user, role } = await requireStaff(ctx);

    let agentId = user._id;
    if (args.agent_id && args.agent_id !== user._id) {
      if (role.slug !== "admin") {
        throw new Error("Only a supervisor can assign another agent");
      }
      const agent = await ctx.db.get(args.agent_id);
      if (!agent) throw new Error("Agent not found");
      agentId = args.agent_id;
    }

    const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
    const now = Date.now();
    const expiresAt = now + 14 * 24 * 60 * 60 * 1000;

    await ctx.db.insert("intake_forms", {
      token,
      form_type: args.form_type,
      status: "sent",
      sent_at: now,
      expires_at: expiresAt,
      created_by: user._id,
      agent_id: agentId,
      label: args.label?.trim().slice(0, 100) || undefined,
    });

    return token;
  },
});