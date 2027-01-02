import { mutation, query } from "../_generated/server";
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


export const listLinks = query({
    args: {},
    handler: async (ctx) => {
      const { user, role } = await requireStaff(ctx);
  
      const rows =
        role.slug === "admin"
          ? await ctx.db.query("intake_forms").order("desc").take(100)
          : await ctx.db
              .query("intake_forms")
              .withIndex("by_agent", (q) => q.eq("agent_id", user._id))
              .order("desc")
              .take(100);
  
      return await Promise.all(
        rows.map(async (row) => {
          const agent = row.agent_id ? await ctx.db.get(row.agent_id) : null;
          const answers = row.answers as Answers | undefined;
          return {
            _id: row._id,
            token: row.token,
            label: row.label ?? null,
            form_type: row.form_type,
            status: row.status,
            sent_at: row.sent_at,
            expires_at: row.expires_at,
            submitted_at: row.submitted_at ?? null,
            agent_name: agent?.name ?? null,
            owner_name: answers?.owner?.owner_name ?? null,
            destination_country: answers?.travel?.destination_country ?? null,
            travel_date:
              answers?.travel?.flight_date ||
              answers?.travel?.estimated_travel_date ||
              null,
            pets: (answers?.pets ?? []).map((p) => ({
              name: p.pet_name ?? "",
              species: p.pet_species ?? "",
            })),
          };
        }),
      );
    },
  });

  type Answers = {
    owner?: { owner_name?: string };
    travel?: {
      destination_country?: string;
      flight_date?: string;
      estimated_travel_date?: string;
    };
    pets?: { pet_name?: string; pet_species?: string }[];
  };


export const getSubmission = query({
  args: { 
    id: v.id("intake_forms"), 
  },
  handler: async (ctx, args) => {
    const { user, role } = await requireStaff(ctx);
    const row = await ctx.db.get(args.id);
    if (!row) {
      throw new Error("Not found");
    }

    if (role.slug !== "admin" && row.agent_id !== user._id){
      throw new Error("Not allowed");
    }

    const agent = row.agent_id ? await ctx.db.get(row.agent_id) : null;
    return {
      _id: row._id,
      label: row.label ?? null,
      form_type: row.form_type,
      status: row.status,
      sent_at: row.sent_at,
      expires_at: row.expires_at,
      submitted_at: row.submitted_at ?? null,
      agent_name: agent?.name ?? null,
      answers: row.answers ?? null,
    };
  }
});