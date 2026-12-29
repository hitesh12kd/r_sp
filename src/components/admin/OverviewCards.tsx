"use client";

import { CalendarHeart, Clock, Heart, Sparkles } from "lucide-react";
import { formatTimestamp } from "@/lib/utils";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";

interface OverviewCardsProps {
  dateResponses: DateResponseRecord[];
  proposalResponses: ProposalResponseRecord[];
  newCount: number;
}

export function OverviewCards({
  dateResponses,
  proposalResponses,
  newCount,
}: OverviewCardsProps) {
  const latestTimestamp = [
    ...dateResponses.map((r) => r.submitted_at),
    ...proposalResponses.map((r) => r.submitted_at),
  ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  const latestProposal = proposalResponses[0];
  let statusText = "Awaiting";
  let statusAccent = "text-[#b8a4d9]";
  if (latestProposal) {
    if (latestProposal.answer === "yes") {
      statusText = "She said YES";
      statusAccent = "text-[#dfc496]";
    } else {
      statusText = "Needs some time";
      statusAccent = "text-[#d48ca0]";
    }
  } else if (dateResponses.length > 0) {
    statusText = "Date Planned";
    statusAccent = "text-[#dfc496]";
  }

  const cards = [
    {
      label: "Date Responses",
      value: String(dateResponses.length),
      sub: dateResponses.length === 1 ? "submission recorded" : "submissions recorded",
      icon: CalendarHeart,
      accent: "text-[#d48ca0]",
    },
    {
      label: "Proposal Responses",
      value: String(proposalResponses.length),
      sub:
        newCount > 0
          ? `${newCount} unread response${newCount === 1 ? "" : "s"}`
          : "all caught up",
      icon: Heart,
      accent: "text-[#dfc496]",
    },
    {
      label: "Latest Submission",
      value: latestTimestamp ? formatTimestamp(latestTimestamp) : "None yet",
      sub: latestTimestamp ? "most recent activity" : "waiting for her visit",
      icon: Clock,
      accent: "text-[#b8a4d9]",
      compactValue: true,
    },
    {
      label: "Response Status",
      value: statusText,
      sub: latestProposal ? "based on latest proposal reply" : "journey progress",
      icon: Sparkles,
      accent: statusAccent,
      compactValue: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-white/10 bg-[#180f28]/75 p-5 shadow-[0_12px_36px_rgba(4,2,10,0.4)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium tracking-[0.16em] text-[#b8a4d9]/80 uppercase">
                {card.label}
              </span>
              <Icon className={`h-4 w-4 ${card.accent}`} />
            </div>
            <p
              className={`mt-3 font-serif ${
                card.compactValue
                  ? "text-xl leading-snug sm:text-[22px]"
                  : "text-4xl font-light tabular-nums"
              } ${card.label === "Response Status" ? card.accent : "text-[#f7f2ec]"}`}
            >
              {card.value}
            </p>
            <p className="mt-1.5 text-xs text-[#aba0b3]">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
