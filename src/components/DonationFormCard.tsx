"use client";

import React, { useMemo, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { RescueDog } from "@/lib/dogs";
import {
  DONATION_AMOUNTS,
  DonationFrequency,
  FrequencyVariant,
  formatCurrency,
} from "@/lib/experiment";

export interface DonationSubmission {
  amount: number;
  frequency: DonationFrequency;
  donorName: string;
}

interface DonationFormCardProps {
  dog: RescueDog;
  variant: FrequencyVariant;
  onDonate: (submission: DonationSubmission) => Promise<void> | void;
}

export function DonationFormCard({
  dog,
  variant,
  onDonate,
}: DonationFormCardProps) {
  const hasOneTimeOption = variant === "with_one_time";

  const [frequency, setFrequency] = useState<DonationFrequency>(
    hasOneTimeOption ? "one_time" : "monthly"
  );
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(20);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveFrequency: DonationFrequency = hasOneTimeOption
    ? frequency
    : "monthly";

  const amount = useMemo(() => {
    if (selectedPreset !== "custom") {
      return selectedPreset;
    }
    const parsed = Number.parseFloat(customAmount);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.round(parsed * 100) / 100
      : 0;
  }, [selectedPreset, customAmount]);

  const handleSelectPreset = (value: number) => {
    setSelectedPreset(value);
    setCustomAmount("");
    setError(null);
  };

  const handleCustomChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    setCustomAmount(cleaned);
    setSelectedPreset("custom");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || amount < 1) {
      setError("Please select or enter at least $1.");
      return;
    }

    setError(null);
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 350));

    await onDonate({
      amount,
      frequency: effectiveFrequency,
      donorName: donorName.trim() || "Friend",
    });
    setSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E6DDD0] bg-white p-6 shadow-sm"
    >
      <h2 className="font-editorial text-xl font-semibold text-[#1E1B18]">
        Donate to {dog.name}
      </h2>
      <p className="mt-1 text-xs text-[#6B6258]">
        {hasOneTimeOption
          ? "Support monthly or make a flexible one-time gift."
          : `Become a monthly supporter for ${dog.name}'s ongoing care.`}
      </p>

      {/* Control = Permanent Monthly only; Treatment (Variant_1) adds One-time option */}
      {hasOneTimeOption ? (
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] p-1">
          <button
            type="button"
            onClick={() => setFrequency("monthly")}
            className={`rounded-lg py-2.5 text-xs font-semibold transition ${
              effectiveFrequency === "monthly"
                ? "bg-white text-[#1E1B18] shadow-xs ring-1 ring-[#E6DDD0]"
                : "text-[#6B6258] hover:text-[#1E1B18]"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setFrequency("one_time")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition ${
              effectiveFrequency === "one_time"
                ? "bg-white text-[#1E1B18] shadow-xs ring-1 ring-[#E6DDD0]"
                : "text-[#6B6258] hover:text-[#1E1B18]"
            }`}
          >
            <span>One-time</span>
            <span className="rounded-full bg-[#1E5645]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#1E5645]">
              New
            </span>
          </button>
        </div>
      ) : (
        <div className="mt-4 inline-flex items-center rounded-full bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#1E5645] ring-1 ring-[#E6DDD0]">
          Monthly Recurring Donation · Cancel anytime
        </div>
      )}

      {effectiveFrequency === "monthly" && hasOneTimeOption && (
        <p className="mt-2 text-xs text-[#1E5645]">
          Recurring monthly support for {dog.name}&apos;s care · Cancel anytime.
        </p>
      )}

      {/* Amount Selection */}
      <div className="mt-5 grid grid-cols-4 gap-2">
        {DONATION_AMOUNTS.map((val) => {
          const active = selectedPreset === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => handleSelectPreset(val)}
              className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                active
                  ? "border-[#1E5645] bg-[#1E5645] text-white"
                  : "border-[#E6DDD0] bg-[#FAF7F2]/60 text-[#1E1B18] hover:border-[#C7B9A5]"
              }`}
            >
              ${val}
            </button>
          );
        })}
      </div>

      {/* Custom Amount Input */}
      <div className="mt-3">
        <div
          className={`flex items-center rounded-xl border bg-white px-3.5 py-2.5 transition ${
            selectedPreset === "custom"
              ? "border-[#1E5645] ring-2 ring-[#1E5645]/15"
              : "border-[#E6DDD0]"
          }`}
        >
          <span className="text-sm font-semibold text-[#6B6258]">$</span>
          <input
            type="text"
            inputMode="decimal"
            value={customAmount}
            onFocus={() => setSelectedPreset("custom")}
            onChange={(e) => handleCustomChange(e.target.value)}
            placeholder="Custom amount"
            className="ml-2 w-full bg-transparent text-sm text-[#1E1B18] placeholder-[#9B9184] outline-none"
          />
          <span className="text-xs text-[#9B9184]">
            {effectiveFrequency === "monthly" ? "USD / mo" : "USD"}
          </span>
        </div>
      </div>

      {/* Optional Name */}
      <div className="mt-3">
        <input
          type="text"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          placeholder="Your name (optional)"
          className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF7F2]/40 px-3.5 py-2.5 text-xs text-[#1E1B18] placeholder-[#9B9184] outline-none transition focus:border-[#1E5645] focus:bg-white"
        />
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      {/* Submit CTA */}
      <button
        type="submit"
        disabled={submitting || amount < 1}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E5645] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#174638] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Heart className="h-4 w-4 fill-current" />
            {amount >= 1
              ? `Donate ${formatCurrency(amount)}${
                  effectiveFrequency === "monthly" ? " / month" : ""
                }`
              : "Enter an amount"}
          </>
        )}
      </button>

      <p className="mt-2.5 text-center text-[11px] text-[#8C8275]">
        Simulated demo checkout — no real payment is charged.
      </p>
    </form>
  );
}
