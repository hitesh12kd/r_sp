"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProgressIndicator } from "@/components/ui/ProgressIndicator";
import { MusicControl, useBackgroundMusic } from "@/components/ui/MusicControl";
import { WelcomeStage } from "@/components/stages/WelcomeStage";
import { NewYearStage } from "@/components/stages/NewYearStage";
import { AboutHerStage } from "@/components/stages/AboutHerStage";
import { LetterStage } from "@/components/stages/LetterStage";
import {
  DateInvitationStage,
  type InvitationChoice,
} from "@/components/stages/DateInvitationStage";
import {
  DatePlannerStage,
  type SavedDateSummary,
} from "@/components/stages/DatePlannerStage";
import { CelebrationStage } from "@/components/stages/CelebrationStage";
import { ConfessionStage } from "@/components/stages/ConfessionStage";
import {
  ProposalStage,
  type SavedProposalSummary,
} from "@/components/stages/ProposalStage";

const STORAGE_KEY = "ny2027_surprise_state_v1";
const TOTAL_STAGES = 9;

interface PersistedClientState {
  stage: number;
  invitationChoice: InvitationChoice | null;
  savedDate: SavedDateSummary | null;
  savedProposal: SavedProposalSummary | null;
}

export function JourneyExperience() {
  const [stage, setStage] = React.useState(0);
  const [invitationChoice, setInvitationChoice] =
    React.useState<InvitationChoice | null>(null);
  const [savedDate, setSavedDate] = React.useState<SavedDateSummary | null>(null);
  const [savedProposal, setSavedProposal] =
    React.useState<SavedProposalSummary | null>(null);
  const [hydrated, setHydrated] = React.useState(false);

  const { isPlaying, toggle, start } = useBackgroundMusic();

  // Restore confirmed submission state & progress after a refresh
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedClientState>;
        if (typeof parsed.stage === "number" && parsed.stage >= 0 && parsed.stage < TOTAL_STAGES) {
          setStage(parsed.stage);
        }
        if (parsed.invitationChoice) {
          setInvitationChoice(parsed.invitationChoice);
        }
        if (parsed.savedDate && parsed.savedDate.selectedDate) {
          setSavedDate(parsed.savedDate);
        }
        if (parsed.savedProposal && parsed.savedProposal.answer) {
          setSavedProposal(parsed.savedProposal);
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedClientState = {
        stage,
        invitationChoice,
        savedDate,
        savedProposal,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, invitationChoice, savedDate, savedProposal, stage]);

  // Gently scroll to top on stage change (especially helpful on mobile)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [stage]);

  const goTo = (next: number) => {
    setStage(Math.max(0, Math.min(TOTAL_STAGES - 1, next)));
  };

  if (!hydrated) {
    return (
      <main className="relative min-h-dvh w-full overflow-x-hidden bg-[#110a1d]" />
    );
  }

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden bg-[#110a1d]">
      <ProgressIndicator
        currentStage={stage}
        totalStages={TOTAL_STAGES}
        canGoBack={stage > 0}
        onBack={() => goTo(stage - 1)}
        rightSlot={<MusicControl isPlaying={isPlaying} onToggle={toggle} />}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          {stage === 0 && (
            <WelcomeStage
              onNext={() => goTo(1)}
              onSoundPrompt={() => void start()}
              musicPlaying={isPlaying}
            />
          )}
          {stage === 1 && <NewYearStage onNext={() => goTo(2)} />}
          {stage === 2 && <AboutHerStage onNext={() => goTo(3)} />}
          {stage === 3 && <LetterStage onNext={() => goTo(4)} />}
          {stage === 4 && (
            <DateInvitationStage
              selectedChoice={invitationChoice}
              onSelectChoice={(choice) => setInvitationChoice(choice)}
              onProceedToPlanner={() => goTo(5)}
            />
          )}
          {stage === 5 && (
            <DatePlannerStage
              invitationChoice={invitationChoice}
              savedSummary={savedDate}
              onSaved={(summary) => setSavedDate(summary)}
              onNext={() => goTo(6)}
            />
          )}
          {stage === 6 && (
            <CelebrationStage savedDate={savedDate} onNext={() => goTo(7)} />
          )}
          {stage === 7 && <ConfessionStage onNext={() => goTo(8)} />}
          {stage === 8 && (
            <ProposalStage
              savedProposal={savedProposal}
              onSaved={(summary) => setSavedProposal(summary)}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
