"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCheck, Heart, LogOut, RefreshCw, X } from "lucide-react";
import { OverviewCards } from "@/components/admin/OverviewCards";
import {
  DateResponseTable,
  ProposalResponseTable,
  type SelectedModalItem,
} from "@/components/admin/ResponseTable";
import { formatDateOnly, formatTimestamp, getActivityMeta } from "@/lib/utils";
import type { DateResponseRecord, ProposalResponseRecord } from "@/lib/validations";

const LAST_SEEN_KEY = "ny2027_admin_last_seen_v1";

interface DashboardProps {
  adminEmail: string;
  initialDateResponses: DateResponseRecord[];
  initialProposalResponses: ProposalResponseRecord[];
  initialFetchedAt: string;
}

export function Dashboard({
  adminEmail,
  initialDateResponses,
  initialProposalResponses,
  initialFetchedAt,
}: DashboardProps) {
  const router = useRouter();
  const [dateResponses, setDateResponses] =
    React.useState<DateResponseRecord[]>(initialDateResponses);
  const [proposalResponses, setProposalResponses] =
    React.useState<ProposalResponseRecord[]>(initialProposalResponses);
  const [fetchedAt, setFetchedAt] = React.useState(initialFetchedAt);
  const [sortOrder, setSortOrder] = React.useState<"desc" | "asc">("desc");
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshError, setRefreshError] = React.useState<string | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [lastSeenAt, setLastSeenAt] = React.useState<string | null>(null);
  const [modalItem, setModalItem] = React.useState<SelectedModalItem | null>(null);

  React.useEffect(() => {
    try {
      setLastSeenAt(window.localStorage.getItem(LAST_SEEN_KEY));
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const allTimestamps = React.useMemo(
    () => [
      ...dateResponses.map((r) => r.submitted_at),
      ...proposalResponses.map((r) => r.submitted_at),
    ],
    [dateResponses, proposalResponses]
  );

  const newCount = React.useMemo(() => {
    if (!lastSeenAt) return allTimestamps.length;
    const cutoff = new Date(lastSeenAt).getTime();
    return allTimestamps.filter((ts) => new Date(ts).getTime() > cutoff).length;
  }, [allTimestamps, lastSeenAt]);

  const sortedDates = React.useMemo(() => {
    return [...dateResponses].sort((a, b) => {
      const diff =
        new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime();
      return sortOrder === "desc" ? diff : -diff;
    });
  }, [dateResponses, sortOrder]);

  const sortedProposals = React.useMemo(() => {
    return [...proposalResponses].sort((a, b) => {
      const diff =
        new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime();
      return sortOrder === "desc" ? diff : -diff;
    });
  }, [proposalResponses, sortOrder]);

  const markAllRead = () => {
    const now = new Date().toISOString();
    setLastSeenAt(now);
    try {
      window.localStorage.setItem(LAST_SEEN_KEY, now);
    } catch {
      // Ignore
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch("/api/responses", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRefreshError(data?.error ?? "Unable to refresh responses.");
        return;
      }
      setDateResponses(data.dateResponses ?? []);
      setProposalResponses(data.proposalResponses ?? []);
      setFetchedAt(data.fetchedAt ?? new Date().toISOString());
    } catch {
      setRefreshError("Network error while refreshing responses.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#211338_0%,#110a1d_55%,#0c0716_100%)] text-[#f7f2ec]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top bar */}
        <header className="mb-8 flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] text-[#dfc496]/85 uppercase">
              <Heart className="h-3.5 w-3.5 fill-[#d48ca0] text-[#d48ca0]" />
              Private Admin Dashboard
            </p>
            <h1 className="font-serif text-3xl font-light text-[#f7f2ec] sm:text-4xl">
              New Year 2027 Responses
            </h1>
            <p className="mt-1 text-xs text-[#aba0b3]">
              Signed in as {adminEmail} · Last synced {formatTimestamp(fetchedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {newCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#dfc496]/35 bg-[#dfc496]/12 px-3.5 py-2 text-xs text-[#f3dfbe] transition hover:bg-[#dfc496]/20"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark {newCount} read</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-4 py-2 text-xs text-[#efe6de] transition hover:border-[#dfc496]/45 disabled:opacity-55"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#dfc496] ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-[#2a1530]/60 px-4 py-2 text-xs text-[#efd5dc] transition hover:border-[#d48ca0]/50 disabled:opacity-55"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </header>

        {refreshError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-[#e07a94]/40 bg-[#46182c]/60 px-4 py-3 text-xs text-[#f8d7df]"
          >
            {refreshError}
          </div>
        )}

        {/* Overview KPI Cards */}
        <section className="mb-8">
          <OverviewCards
            dateResponses={dateResponses}
            proposalResponses={proposalResponses}
            newCount={newCount}
          />
        </section>

        {/* Proposal Responses */}
        <section className="mb-8">
          <ProposalResponseTable
            records={sortedProposals}
            lastSeenAt={lastSeenAt}
            onInspect={setModalItem}
          />
        </section>

        {/* Date Responses */}
        <section>
          <DateResponseTable
            records={sortedDates}
            lastSeenAt={lastSeenAt}
            sortOrder={sortOrder}
            onToggleSort={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
            onInspect={setModalItem}
          />
        </section>
      </div>

      {/* Full Message Inspector Modal */}
      <AnimatePresence>
        {modalItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-2xl border border-[#dfc496]/25 bg-[#190f2b] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.75)] sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] text-[#dfc496]/85 uppercase">
                    {modalItem.type === "date"
                      ? "Date Planner Response"
                      : "Final Proposal Response"}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl text-[#f7f2ec]">
                    {modalItem.type === "date"
                      ? formatDateOnly(modalItem.record.selected_date)
                      : modalItem.record.answer === "yes"
                        ? "Yes, I will!"
                        : "I need some time"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  aria-label="Close message details"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#e6ddd4] hover:border-[#dfc496]/45"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {modalItem.type === "date" && (
                <div className="mb-5 space-y-2.5 rounded-xl border border-white/10 bg-[#12091f]/65 p-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#b8a4d9]">Activity</span>
                    <span className="text-[#f7f2ec]">
                      {getActivityMeta(modalItem.record.activity).emoji}{" "}
                      {getActivityMeta(modalItem.record.activity).label}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#b8a4d9]">Favourite Food</span>
                    <span className="text-[#f7f2ec]">
                      {modalItem.record.favourite_food || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#b8a4d9]">Invitation Choice</span>
                    <span className="text-[#f7f2ec]">
                      {modalItem.record.invitation_choice.replaceAll("_", " ")}
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-[#12091f]/65 p-4">
                <p className="mb-1.5 text-[10px] tracking-[0.2em] text-[#b8a4d9] uppercase">
                  Complete Message
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#f2e8df]">
                  {modalItem.record.personal_message || "No personal message added."}
                </p>
              </div>

              <p className="mt-4 text-xs text-[#9c90a8]">
                Submitted {formatTimestamp(modalItem.record.submitted_at)}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
