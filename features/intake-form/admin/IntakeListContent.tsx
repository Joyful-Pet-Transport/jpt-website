"use client";

import WhiteCard from "@/components/card/WhiteCard";
import DynamicButton from "@/components/elements/button/DynamicButton";
import InputBase from "@/components/elements/input/TextInput/InputBase";
import BodyText from "@/components/elements/text/BodyText";
import DashboardHeading from "@/components/elements/text/DashboardHeading";
import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { useState } from "react";

type LinkRow = FunctionReturnType<typeof api.intake.staff.listLinks>[number];

const STATUS_STYLES = {
  waiting: {
    label: "Waiting for client",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  submitted: {
    label: "Submitted",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  reviewed: {
    label: "Reviewed",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  expired: {
    label: "Expired",
    className: "border-slate-200 bg-slate-50 text-slate-600",
  },
} as const;

const TABS = [
  { key: "all", label: "All" },
  { key: "waiting", label: "Waiting" },
  { key: "submitted", label: "Submitted" },
  { key: "reviewed", label: "Reviewed" },
  { key: "expired", label: "Expired" },
] as const;

type Filter = (typeof TABS)[number]["key"];

const getDisplayStatus = (row: LinkRow): keyof typeof STATUS_STYLES => {
  if (row.status === "sent") {
    return row.expires_at < Date.now() ? "expired" : "waiting";
  }
  return row.status;
};

const IntakeListContent = () => {
  const links = useQuery(api.intake.staff.listLinks);
  const [filter, setFilter] = useState<Filter>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [label, setLabel] = useState("");
  const generateLink = useMutation(api.intake.staff.generateLink);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleGenerate = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      await generateLink({ form_type: "export", label });
      setLabel("");
      setIsOpen(false);
    } catch {
      setError("Could not create the link. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const visibleLinks = links?.filter(
    (row) => filter === "all" || getDisplayStatus(row) === filter,
  );

  const copyLink = async (row: LinkRow) => {
    const url = `${window.location.origin}/form/${row.token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(row._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <DashboardHeading title="Client intake forms">
      <div className="flex flew-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition-all ${
                filter === tab.key
                  ? "border-[#17528A] bg-[#17528A] text-white"
                  : "border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className={`rounded-lg border px-4 py-1 text-xs font-semibold uppercase tracking-wide transition-all ${
              isOpen
                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : "border-[#17528A] bg-[#17528A] text-white hover:bg-[#17528A]/90"
            }`}
          >
            {isOpen ? "Close" : "Generate Link"}
          </button>
          {isOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-80 max-w-[90vw]">
              <WhiteCard>
                <InputBase
                  label="Label (optional)"
                  placeholder="Pet's Name → Destination"
                  widthFull
                  value={label}
                  onChange={setLabel}
                ></InputBase>
                <BodyText size="xsmall">You typed: {label}</BodyText>
                {error && (
                  <BodyText size="xsmall" textColor="text-red-500">
                    {error}
                  </BodyText>
                )}
                <DynamicButton onPress={handleGenerate}>
                  {isSaving ? "Creating..." : "Generate"}
                </DynamicButton>
              </WhiteCard>
            </div>
          )}
        </div>
      </div>

      <WhiteCard className="space-y-3">
        {visibleLinks === undefined && (
          <BodyText size="small" className="text-slate-500">
            Loading...
          </BodyText>
        )}

        {visibleLinks?.length === 0 && (
          <BodyText size="small" className="text-slate-500">
            Nothing here yet.
          </BodyText>
        )}

        {visibleLinks?.map((row) => {
          const displayStatus = getDisplayStatus(row);
          const style = STATUS_STYLES[displayStatus];
          const pets =
            row.pets
              .map((pet) => pet.name)
              .filter(Boolean)
              .join(", ") || "No pets yet";
          const travelDate = row.travel_date
            ? dayjs(row.travel_date).format("MMM DD, YYYY")
            : "No date yet";

          return (
            <div
              key={row._id}
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <BodyText
                  size="small"
                  weight="semibold"
                  className="text-slate-900"
                >
                  {row.owner_name || row.label || "Unnamed link"}
                </BodyText>
                <BodyText size="xsmall" className="text-slate-600">
                  {pets} · {row.destination_country ?? "No destination yet"} ·{" "}
                  {travelDate}
                </BodyText>
                <BodyText size="xsmall" className="text-slate-500">
                  Agent: {row.agent_name ?? "Not assigned"} · Sent{" "}
                  {dayjs(row.sent_at).format("MMM DD, YYYY")}
                </BodyText>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-1 text-xs font-semibold uppercase tracking-wide ${style.className}`}
                >
                  {style.label}
                </span>
                {displayStatus === "waiting" && (
                  <button
                    type="button"
                    onClick={() => copyLink(row)}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-blue-700 transition-all hover:bg-blue-50"
                  >
                    {copiedId === row._id ? "Copied ✓" : "Copy link"}
                  </button>
                )}
                {(displayStatus === "submitted" ||
                  displayStatus === "reviewed") && (
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/intake/${row._id}`)}
                    className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-blue-700 transition-all hover:bg-blue-50"
                  >
                    View
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </WhiteCard>
    </DashboardHeading>
  );
};

export default IntakeListContent;
