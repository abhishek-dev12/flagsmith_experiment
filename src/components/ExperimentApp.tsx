"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import flagsmith from "@flagsmith/flagsmith";
import {
  FlagsmithProvider,
  useExperiment,
  useFlagsmith,
  useFlagsmithLoading,
} from "@flagsmith/flagsmith/react";
import { ArrowLeft, PawPrint } from "lucide-react";
import { RESCUE_DOGS, getDogById } from "@/lib/dogs";
import {
  buildFlagsmithInitOptions,
  isValidFlagsmithEnvKey,
} from "@/lib/flagsmith";
import {
  CONVERSION_EVENT,
  DonationResult,
  EXPERIMENT_FLAG,
  EventLogEntry,
  FrequencyVariant,
  formatCurrency,
  formatTime,
  getOrCreateVisitorId,
  normalizeVariant,
  resetVisitorId,
} from "@/lib/experiment";
import { DogCatalog } from "@/components/DogCatalog";
import { DogStoryPanel } from "@/components/DogStoryPanel";
import {
  DonationFormCard,
  DonationSubmission,
} from "@/components/DonationFormCard";
import { DonationSuccessCard } from "@/components/DonationSuccessCard";
import { FlagsmithInspector } from "@/components/FlagsmithInspector";

interface ExperimentAppProps {
  environmentID: string;
  apiUrl?: string;
}

interface DonationWorkspaceProps {
  isLiveFlagsmith: boolean;
  visitorId: string;
  onResetVisitor: () => void;
}

function DonationWorkspace({
  isLiveFlagsmith,
  visitorId,
  onResetVisitor,
}: DonationWorkspaceProps) {
  const fs = useFlagsmith();
  const loadingState = useFlagsmithLoading();

  // Official Flagsmith Experimentation hook:
  // Evaluates `donation_default_frequency` and auto-logs `$flag_exposure`.
  const experimentFlag = useExperiment(EXPERIMENT_FLAG);

  const liveVariant = normalizeVariant(
    experimentFlag?.value ?? fs.getValue(EXPERIMENT_FLAG),
    experimentFlag?.variant
  );
  const isEnrolled = Boolean(experimentFlag?.experiment?.inExperiment);

  const [useLocalOverride, setUseLocalOverride] = useState(!isLiveFlagsmith);
  const [localVariant, setLocalVariant] =
    useState<FrequencyVariant>("monthly_only");

  const [selectedDogId, setSelectedDogId] = useState<string | null>(null);
  const [donationResult, setDonationResult] = useState<DonationResult | null>(
    null
  );
  const [donationsByDog, setDonationsByDog] = useState<Record<string, number>>(
    {}
  );
  const [events, setEvents] = useState<EventLogEntry[]>([]);
  const lastLoggedExposureRef = useRef<string>("");

  useEffect(() => {
    const syncFromUrl = () => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const dogParam = params.get("dog");
      setSelectedDogId(dogParam && getDogById(dogParam) ? dogParam : null);
      setDonationResult(null);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const navigateToDog = useCallback((dogId: string | null) => {
    setSelectedDogId(dogId);
    setDonationResult(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (dogId) {
        url.searchParams.set("dog", dogId);
      } else {
        url.searchParams.delete("dog");
      }
      window.history.pushState({}, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const selectedDog = useMemo(
    () => getDogById(selectedDogId),
    [selectedDogId]
  );

  const effectiveVariant: FrequencyVariant =
    !isLiveFlagsmith || useLocalOverride ? localVariant : liveVariant;

  const pushEvent = useCallback(
    (
      event: EventLogEntry["event"],
      detail: string,
      mode: "live" | "preview"
    ) => {
      setEvents((prev) => [
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          timestamp: formatTime(),
          event,
          mode,
          detail,
        },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  useEffect(() => {
    const mode = isLiveFlagsmith && !useLocalOverride ? "live" : "preview";
    const key = `${visitorId}:${effectiveVariant}:${mode}:${isEnrolled}`;
    if (lastLoggedExposureRef.current === key) return;
    lastLoggedExposureRef.current = key;

    pushEvent(
      "$flag_exposure",
      `${EXPERIMENT_FLAG}=${effectiveVariant}${
        mode === "live"
          ? isEnrolled
            ? " (enrolled)"
            : " (live flag)"
          : " (preview)"
      }`,
      mode
    );
  }, [
    visitorId,
    effectiveVariant,
    isLiveFlagsmith,
    useLocalOverride,
    isEnrolled,
    pushEvent,
  ]);

  const handleDonate = async (submission: DonationSubmission) => {
    if (!selectedDog) return;

    const result: DonationResult = {
      dogId: selectedDog.id,
      dogName: selectedDog.name,
      amount: submission.amount,
      frequency: submission.frequency,
      donorName: submission.donorName,
      variant: effectiveVariant,
      completedAt: formatTime(),
    };

    setDonationResult(result);
    setDonationsByDog((prev) => ({
      ...prev,
      [selectedDog.id]: (prev[selectedDog.id] ?? 0) + submission.amount,
    }));

    const isLiveSend = isLiveFlagsmith && !useLocalOverride;

    if (isLiveSend) {
      fs.trackEvent(CONVERSION_EVENT, {
        value: submission.amount,
        metadata: {
          dog_id: selectedDog.id,
          dog_name: selectedDog.name,
          variant: effectiveVariant,
          selected_frequency: submission.frequency,
        },
      });
      await fs.flushEvents();
    }

    pushEvent(
      "donation_completed",
      `dog=${selectedDog.name} · ${formatCurrency(submission.amount)} (${
        submission.frequency
      }) · variant=${effectiveVariant}${
        isLiveSend ? " (sent)" : " (preview)"
      }`,
      isLiveSend ? "live" : "preview"
    );
  };

  const handleResetVisitorClick = () => {
    setDonationResult(null);
    onResetVisitor();
  };

  const isLoading = Boolean(
    isLiveFlagsmith && !useLocalOverride && loadingState?.isLoading
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Simple E-commerce Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigateToDog(null)}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E5645] text-[#FAF7F2]">
              <PawPrint className="h-4 w-4" />
            </div>
            <span className="font-editorial text-lg font-semibold tracking-tight text-[#1E1B18]">
              Flagsmith Experiment
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateToDog(null)}
            className="text-xs font-semibold text-[#574F46] hover:text-[#1E5645]"
          >
            All Dogs ({RESCUE_DOGS.length})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-[#E6DDD0] bg-white"
              />
            ))}
          </div>
        ) : !selectedDog ? (
          <DogCatalog
            dogs={RESCUE_DOGS}
            donationsByDog={donationsByDog}
            onSelectDog={(dogId) => navigateToDog(dogId)}
          />
        ) : (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => navigateToDog(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#574F46] hover:text-[#1E1B18]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to all dogs
            </button>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <DogStoryPanel
                  dog={selectedDog}
                  extraDonated={donationsByDog[selectedDog.id] ?? 0}
                />
              </div>

              <div className="lg:sticky lg:top-20 lg:col-span-5">
                {donationResult ? (
                  <DonationSuccessCard
                    result={donationResult}
                    onDonateAgain={() => setDonationResult(null)}
                    onBrowseDogs={() => navigateToDog(null)}
                  />
                ) : (
                  <DonationFormCard
                    key={`${selectedDog.id}_${effectiveVariant}`}
                    dog={selectedDog}
                    variant={effectiveVariant}
                    onDonate={handleDonate}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Collapsed Demo Tools Drawer */}
      <FlagsmithInspector
        isLiveFlagsmith={isLiveFlagsmith}
        visitorId={visitorId}
        liveVariant={liveVariant}
        effectiveVariant={effectiveVariant}
        useLocalOverride={useLocalOverride}
        localVariant={localVariant}
        isEnrolledInExperiment={isEnrolled}
        isLoading={isLoading}
        events={events}
        onResetVisitor={handleResetVisitorClick}
        onToggleLocalOverride={setUseLocalOverride}
        onSelectLocalVariant={(variant) => {
          setLocalVariant(variant);
          setDonationResult(null);
        }}
      />
    </div>
  );
}

export function ExperimentApp({ environmentID, apiUrl }: ExperimentAppProps) {
  const [visitorId, setVisitorId] = useState<string>("");
  const isLiveFlagsmith = isValidFlagsmithEnvKey(environmentID);

  useEffect(() => {
    setVisitorId(getOrCreateVisitorId());
  }, []);

  const handleResetVisitor = useCallback(() => {
    setVisitorId(resetVisitorId());
  }, []);

  const flagsmithOptions = useMemo(
    () => buildFlagsmithInitOptions({ environmentID, apiUrl, visitorId }),
    [environmentID, apiUrl, visitorId]
  );

  if (!visitorId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2]">
        <PawPrint className="h-5 w-5 animate-pulse text-[#1E5645]" />
      </div>
    );
  }

  return (
    <FlagsmithProvider
      key={`${visitorId}_${isLiveFlagsmith ? "live" : "preview"}`}
      flagsmith={flagsmith}
      options={flagsmithOptions}
    >
      <DonationWorkspace
        isLiveFlagsmith={isLiveFlagsmith}
        visitorId={visitorId}
        onResetVisitor={handleResetVisitor}
      />
    </FlagsmithProvider>
  );
}
