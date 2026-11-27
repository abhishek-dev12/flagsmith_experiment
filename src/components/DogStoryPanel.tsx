"use client";

import React from "react";
import Image from "next/image";
import { RescueDog } from "@/lib/dogs";
import { formatCurrency } from "@/lib/experiment";

interface DogStoryPanelProps {
  dog: RescueDog;
  extraDonated: number;
}

export function DogStoryPanel({ dog, extraDonated }: DogStoryPanelProps) {
  const raised = dog.raisedAmount + extraDonated;
  const pct = Math.min(100, Math.round((raised / dog.goalAmount) * 100));
  const remaining = Math.max(0, dog.goalAmount - raised);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white">
      <div className="relative aspect-[4/3] w-full bg-[#EFE8DC]">
        <Image
          src={dog.image}
          alt={dog.name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
        />
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white ${
            dog.urgency === "Critical"
              ? "bg-[#B91C1C]"
              : dog.urgency === "Urgent"
              ? "bg-[#C85A32]"
              : "bg-[#1E5645]"
          }`}
        >
          {dog.urgency} · {dog.category}
        </span>
      </div>

      <div className="space-y-4 p-6">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-editorial text-3xl font-semibold text-[#1E1B18]">
              {dog.name}
            </h1>
            <span className="text-xs font-medium text-[#7A7065]">
              {dog.breed} · {dog.age}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-[#1E5645]">
            {dog.condition}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-[#574F46]">
          {dog.description}
        </p>

        <div className="space-y-2 border-t border-[#F0E9DE] pt-4">
          <div className="flex items-baseline justify-between text-xs">
            <div>
              <span className="font-editorial text-lg font-semibold text-[#1E1B18]">
                {formatCurrency(raised)}
              </span>
              <span className="ml-1 text-[#7A7065]">
                raised of {formatCurrency(dog.goalAmount)} goal
              </span>
            </div>
            <span className="font-semibold text-[#1E5645]">{pct}%</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
            <div
              className="h-full rounded-full bg-[#1E5645] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p className="text-xs text-[#7A7065]">
            {remaining > 0
              ? `${formatCurrency(remaining)} still needed for ${dog.name}'s care`
              : `${dog.name}'s goal is fully funded!`}
          </p>
        </div>
      </div>
    </div>
  );
}
