import { defineTable } from "convex/server";
import { v } from "convex/values";

export const intakeTables = {
  intake_forms: defineTable({
    token: v.string(),
        form_type: v.union(v.literal("export"), v.literal("import"), v.literal("titer")),
        status: v.union(v.literal("sent"), v.literal("submitted"), v.literal("reviewed")),
        booking_id: v.optional(v.string()),
        sent_at: v.number(),
        expires_at: v.number(),
        submitted_at: v.optional(v.number()),
        answers: v.optional(v.any()),
        created_by: v.optional(v.id("users")),
        agent_id: v.optional(v.id("users")),
        label: v.optional(v.string()),
  }).index("by_token", ["token"])
    .index("by_agent", ["agent_id"]),
};