"use client";

import * as React from "react";
import { ArrowUpDown, Eye } from "lucide-react";
import { cn, formatDateOnly, formatTimestamp, getActivityMeta } from "@/lib/utils";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";

export type SelectedModalItem =
  | { type: "date"; record: DateResponseRecord }
  | { type: "proposal"; record: ProposalResponseRecord };

interface DateTableProps {
  records: DateResponseRecord[];
  lastSeenAt: string | null;
  sortOrder: "desc" | "asc";
  onToggleSort: () => void;
  onInspect: (item: SelectedModalItem) => void;
}

export function DateResponseTable({
  records,
  lastSeenAt,
  sortOrder,
  onToggleSort,
  onInspect,
}: DateTableProps) {
  const isNew = (ts: string) =>
    !lastSeenAt || new Date(ts).getTime() > new Date(lastSeenAt).getTime();

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#180f28]/75 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
        <div>
          <h2 className="font-serif text-2xl font-light text-[#f7f2ec]">
            Date Responses
          </h2>
          <p className="text-xs text-[#a89bb4]">
            Preferred dates, vibes, favourite food, and personal notes.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleSort}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-[#e6ddd4] transition hover:border-[#dfc496]/40"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-[#dfc496]" />
          <span>{sortOrder === "desc" ? "Latest first" : "Oldest first"}</span>
        </button>
      </div>

      {records.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-[#a89bb4]">
          No date responses submitted yet.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-white/[0.07] text-[11px] font-medium tracking-[0.14em] text-[#b8a4d9]/80 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Selected Date</th>
                  <th className="px-5 py-3.5">Activity</th>
                  <th className="px-5 py-3.5">Favourite Food</th>
                  <th className="px-5 py-3.5">Personal Message</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {records.map((r) => {
                  const vibe = getActivityMeta(r.activity);
                  const unread = isNew(r.submitted_at);
                  return (
                    <tr
                      key={r.id}
                      onClick={() => onInspect({ type: "date", record: r })}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-4 text-[#f7f2ec]">
                        <div className="flex items-center gap-2">
                          {unread && (
                            <span
                              className="h-2 w-2 rounded-full bg-[#dfc496]"
                              title="New response"
                            />
                          )}
                          <span>{formatDateOnly(r.selected_date)}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#ede3da]">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfc496]/25 bg-[#dfc496]/10 px-2.5 py-0.5 text-xs text-[#f3dfbe]">
                          {vibe.emoji} {vibe.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[#d8cec5]">
                        {r.favourite_food || <span className="opacity-45">—</span>}
                      </td>
                      <td className="max-w-[220px] truncate px-5 py-4 text-[#d8cec5]">
                        {r.personal_message || <span className="opacity-45">—</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#a89bb4]">
                        {formatTimestamp(r.submitted_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#dfc496]">
                          <Eye className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="divide-y divide-white/[0.07] md:hidden">
            {records.map((r) => {
              const vibe = getActivityMeta(r.activity);
              const unread = isNew(r.submitted_at);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onInspect({ type: "date", record: r })}
                  className="block w-full cursor-pointer p-4 text-left transition hover:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {unread && (
                        <span className="h-2 w-2 rounded-full bg-[#dfc496]" />
                      )}
                      <span className="font-serif text-lg text-[#f7f2ec]">
                        {formatDateOnly(r.selected_date)}
                      </span>
                    </div>
                    <span className="rounded-full border border-[#dfc496]/25 bg-[#dfc496]/10 px-2.5 py-0.5 text-[11px] text-[#f3dfbe]">
                      {vibe.emoji} {vibe.label}
                    </span>
                  </div>
                  {r.favourite_food && (
                    <p className="mt-1.5 text-xs text-[#d6cbd2]">
                      Food: {r.favourite_food}
                    </p>
                  )}
                  {r.personal_message && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#b8a4d9]">
                      “{r.personal_message}”
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[#9488a0]">
                    {formatTimestamp(r.submitted_at)}
                  </p>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

interface ProposalTableProps {
  records: ProposalResponseRecord[];
  lastSeenAt: string | null;
  onInspect: (item: SelectedModalItem) => void;
}

export function ProposalResponseTable({
  records,
  lastSeenAt,
  onInspect,
}: ProposalTableProps) {
  const isNew = (ts: string) =>
    !lastSeenAt || new Date(ts).getTime() > new Date(lastSeenAt).getTime();

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#180f28]/75 backdrop-blur-md">
      <div className="border-b border-white/[0.08] px-5 py-4">
        <h2 className="font-serif text-2xl font-light text-[#f7f2ec]">
          Proposal Responses
        </h2>
        <p className="text-xs text-[#a89bb4]">
          Every response recorded with full message and timestamp.
        </p>
      </div>

      {records.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-[#a89bb4]">
          No proposal response submitted yet.
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-white/[0.07] text-[11px] font-medium tracking-[0.14em] text-[#b8a4d9]/80 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Her Answer</th>
                  <th className="px-5 py-3.5">Personal Message</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {records.map((r) => {
                  const isYes = r.answer === "yes";
                  const unread = isNew(r.submitted_at);
                  return (
                    <tr
                      key={r.id}
                      onClick={() => onInspect({ type: "proposal", record: r })}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {unread && (
                            <span className="h-2 w-2 rounded-full bg-[#dfc496]" />
                          )}
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium",
                              isYes
                                ? "border-[#dfc496]/45 bg-[#dfc496]/15 text-[#f7e7c8]"
                                : "border-[#d48ca0]/35 bg-[#d48ca0]/12 text-[#efc7d3]"
                            )}
                          >
                            {isYes ? "Yes, I will!" : "I need some time"}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[300px] truncate px-5 py-4 text-[#d8cec5]">
                        {r.personal_message || <span className="opacity-45">—</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#a89bb4]">
                        {formatTimestamp(r.submitted_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#dfc496]">
                          <Eye className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-white/[0.07] md:hidden">
            {records.map((r) => {
              const isYes = r.answer === "yes";
              const unread = isNew(r.submitted_at);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onInspect({ type: "proposal", record: r })}
                  className="block w-full cursor-pointer p-4 text-left transition hover:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-2">
                    {unread && (
                      <span className="h-2 w-2 rounded-full bg-[#dfc496]" />
                    )}
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium",
                        isYes
                          ? "border-[#dfc496]/45 bg-[#dfc496]/15 text-[#f7e7c8]"
                          : "border-[#d48ca0]/35 bg-[#d48ca0]/12 text-[#efc7d3]"
                      )}
                    >
                      {isYes ? "Yes, I will!" : "I need some time"}
                    </span>
                  </div>
                  {r.personal_message && (
                    <p className="mt-2 line-clamp-2 text-xs text-[#d8cec5]">
                      “{r.personal_message}”
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[#9488a0]">
                    {formatTimestamp(r.submitted_at)}
                  </p>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
