"use client";

import React from "react";
import { ArrowLeft, CheckCircle2, Heart } from "lucide-react";
import { DonationResult, formatCurrency } from "@/lib/experiment";

interface DonationSuccessCardProps {
  result: DonationResult;
  onDonateAgain: () => void;
  onBrowseDogs: () => void;
}

export function DonationSuccessCard({
  result,
  onDonateAgain,
  onBrowseDogs,
}: DonationSuccessCardProps) {
  return (
    <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1E5645]/10 text-[#1E5645]">
        <CheckCircle2 className="h-6 w-6" />
      </div>

      <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#1E1B18]">
        Thank you, {result.donorName}!
      </h2>

      <p className="mt-2 text-sm text-[#574F46]">
        Your{" "}
        <span className="font-semibold text-[#1E1B18]">
          {formatCurrency(result.amount)}
          {result.frequency === "monthly" ? " monthly" : " one-time"}
        </span>{" "}
        donation for{" "}
        <span className="font-semibold text-[#1E1B18]">{result.dogName}</span>{" "}
        has been recorded.
      </p>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onDonateAgain}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1E5645] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#174638]"
        >
          <Heart className="h-3.5 w-3.5 fill-current" />
          Donate Again
        </button>
        <button
          type="button"
          onClick={onBrowseDogs}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold text-[#4A433B] transition hover:bg-[#EFE8DC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Dogs
        </button>
      </div>
    </div>
  );
}
