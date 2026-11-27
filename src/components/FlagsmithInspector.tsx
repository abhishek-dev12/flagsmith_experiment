"use client";

import React, { useEffect, useState } from "react";
import { Activity, FlaskConical, RefreshCw, Sliders, X } from "lucide-react";
import {
  CONVERSION_EVENT,
  EXPERIMENT_FLAG,
  EventLogEntry,
  FrequencyVariant,
  VALID_VARIANTS,
  VARIANT_META,
} from "@/lib/experiment";

interface FlagsmithInspectorProps {
  isLiveFlagsmith: boolean;
  visitorId: string;
  liveVariant: FrequencyVariant;
  effectiveVariant: FrequencyVariant;
  useLocalOverride: boolean;
  localVariant: FrequencyVariant;
  isEnrolledInExperiment: boolean;
  isLoading: boolean;
  events: EventLogEntry[];
  onResetVisitor: () => void;
  onToggleLocalOverride: (enabled: boolean) => void;
  onSelectLocalVariant: (variant: FrequencyVariant) => void;
}

export function FlagsmithInspector({
  isLiveFlagsmith,
  visitorId,
  liveVariant,
  effectiveVariant,
  useLocalOverride,
  localVariant,
  isEnrolledInExperiment,
  isLoading,
  events,
  onResetVisitor,
  onToggleLocalOverride,
  onSelectLocalVariant,
}: FlagsmithInspectorProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!open) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Open Flagsmith Demo Tools (Ctrl+Shift+D)"
          className="flex items-center gap-2 rounded-full border border-[#D8CEC0] bg-[#1E1B18]/90 px-3.5 py-2 text-xs font-medium text-[#FAF7F2] shadow-lg backdrop-blur transition hover:bg-[#1E1B18]"
        >
          <FlaskConical className="h-3.5 w-3.5 text-emerald-400" />
          <span>Demo Tools</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </button>
      </div>
    );
  }

  return (
    <aside className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-950/95 text-zinc-100 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold text-zinc-100">
                Flagsmith Demo Tools
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  isLiveFlagsmith
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-amber-500/15 text-amber-300"
                }`}
              >
                {isLiveFlagsmith ? "Live Cloud" : "Local Preview"}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400">
              Press Ctrl+Shift+D to toggle
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close Demo Tools"
          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[75vh] space-y-4 overflow-y-auto p-4">
        {/* Identity */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Visitor ID
            </div>
            <div className="truncate font-mono text-xs text-zinc-200">
              {visitorId}
            </div>
          </div>
          <button
            type="button"
            onClick={onResetVisitor}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-700"
          >
            <RefreshCw className="h-3 w-3" />
            New Visitor
          </button>
        </div>

        {/* Active Flag */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            {EXPERIMENT_FLAG}
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-emerald-300">
              {isLoading ? "evaluating..." : effectiveVariant}
            </span>
            <span className="text-[10px] text-zinc-400">
              {VARIANT_META[effectiveVariant].role}
              {isLiveFlagsmith && !useLocalOverride && (
                <span> · {isEnrolledInExperiment ? "Enrolled" : "Default"}</span>
              )}
            </span>
          </div>
        </div>

        {/* Local Override Controls */}
        <div className="space-y-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <Sliders className="h-3.5 w-3.5 text-emerald-400" />
              <span>Preview Override</span>
            </div>
            {isLiveFlagsmith ? (
              <button
                type="button"
                onClick={() => onToggleLocalOverride(!useLocalOverride)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                  useLocalOverride
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {useLocalOverride ? "Override Active" : "Use Live Flag"}
              </button>
            ) : (
              <span className="text-[10px] text-amber-300">No env key set</span>
            )}
          </div>

          {(!isLiveFlagsmith || useLocalOverride) ? (
            <div className="grid grid-cols-2 gap-1.5">
              {VALID_VARIANTS.map((variant) => {
                const active = localVariant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => onSelectLocalVariant(variant)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition ${
                      active
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                        : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <div className="font-semibold">
                      {VARIANT_META[variant].shortLabel}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] opacity-75">
                      {variant}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] text-zinc-400">
              Live Flagsmith value:{" "}
              <code className="text-zinc-200">{liveVariant}</code>
            </p>
          )}
        </div>

        {/* Event Stream */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Activity className="h-3.5 w-3.5 text-emerald-400" />
              Event Stream
            </div>
            <span className="font-mono text-[10px] text-zinc-500">
              {CONVERSION_EVENT}
            </span>
          </div>

          <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900/70 p-2.5 font-mono text-[11px]">
            {events.length === 0 ? (
              <div className="py-2 text-center text-zinc-500">
                Waiting for events...
              </div>
            ) : (
              events.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 rounded-lg bg-zinc-950/70 px-2.5 py-1.5"
                >
                  <span className="shrink-0 text-zinc-500">
                    {item.timestamp}
                  </span>
                  <span
                    className={`shrink-0 font-semibold ${
                      item.event === "donation_completed"
                        ? "text-emerald-400"
                        : "text-sky-400"
                    }`}
                  >
                    {item.event}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-zinc-300">
                    {item.detail}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
