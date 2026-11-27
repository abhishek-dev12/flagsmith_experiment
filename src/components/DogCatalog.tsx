"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { DOG_CATEGORIES, DogCategory, RescueDog } from "@/lib/dogs";
import { formatCurrency } from "@/lib/experiment";

interface DogCatalogProps {
  dogs: RescueDog[];
  donationsByDog: Record<string, number>;
  onSelectDog: (dogId: string) => void;
}

export function DogCatalog({
  dogs,
  donationsByDog,
  onSelectDog,
}: DogCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | DogCategory>(
    "All"
  );

  const filteredDogs = useMemo(() => {
    if (selectedCategory === "All") return dogs;
    return dogs.filter((dog) => dog.category === selectedCategory);
  }, [dogs, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Simple Storefront Heading + Category Pills */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#1E1B18]">
            Help an ill dog recover
          </h1>
          <p className="mt-1 text-sm text-[#6B6258]">
            Pick a dog below to support their medical care.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#1E5645] text-white"
                    : "border border-[#E6DDD0] bg-white text-[#574F46] hover:border-[#C7B9A5]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean E-Commerce Card Grid */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredDogs.map((dog) => {
          const raised = dog.raisedAmount + (donationsByDog[dog.id] ?? 0);
          const pct = Math.min(100, Math.round((raised / dog.goalAmount) * 100));

          return (
            <article
              key={dog.id}
              onClick={() => onSelectDog(dog.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDog(dog.id);
                }
              }}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#C7B9A5] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#1E5645]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE8DC]">
                <Image
                  src={dog.image}
                  alt={dog.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ${
                    dog.urgency === "Critical"
                      ? "bg-[#B91C1C]"
                      : dog.urgency === "Urgent"
                      ? "bg-[#C85A32]"
                      : "bg-[#1E5645]"
                  }`}
                >
                  {dog.urgency}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-editorial text-xl font-semibold text-[#1E1B18]">
                    {dog.name}
                  </h2>
                  <span className="text-xs text-[#7A7065]">
                    {dog.breed} · {dog.age}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-[#1E5645]">
                  {dog.condition}
                </p>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E1B18]">
                      {formatCurrency(raised)}{" "}
                      <span className="font-normal text-[#7A7065]">
                        / {formatCurrency(dog.goalAmount)}
                      </span>
                    </span>
                    <span className="font-semibold text-[#1E5645]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DC]">
                    <div
                      className="h-full rounded-full bg-[#1E5645] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#1E5645] px-3.5 py-2 text-xs font-semibold text-white transition group-hover:bg-[#174638]">
                  <span>Donate to {dog.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
