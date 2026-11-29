#!/usr/bin/env node
/**
 * Flagsmith Experiment — Monthly-Only vs Monthly + One-Time A/B Simulator
 *
 * Simulates 300 unique visitors evaluating `donation_default_frequency` via
 * Flagsmith (`getExperimentFlag` -> automatic `$flag_exposure`) and firing
 * `donation_completed` (`trackEvent` with numeric `value` in USD):
 *
 *   - monthly_only  (Control A): ~14% conversion rate, ~$22 avg monthly gift
 *   - with_one_time (Variant B): ~26% conversion rate, ~$28 avg gift
 *
 * Usage:
 *   npm run simulate                  # Run 300 live visitors against Flagsmith
 *   npm run simulate -- --count=400   # Custom visitor count
 *   npm run simulate:dry              # Local dry-run without hitting Flagsmith
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createFlagsmithInstance } from "@flagsmith/flagsmith/isomorphic";

const EXPERIMENT_FLAG = "donation_default_frequency";
const CONVERSION_EVENT = "donation_completed";
const DOG_IDS = ["milo", "bella", "bruno", "coco", "rocky", "daisy"];

const VARIANT_PROFILES = {
  monthly_only: {
    conversionRate: 0.14,
    amountWeights: [
      { amount: 10, weight: 0.42 },
      { amount: 20, weight: 0.38 },
      { amount: 50, weight: 0.15 },
      { amount: 100, weight: 0.05 },
    ],
  },
  with_one_time: {
    conversionRate: 0.26,
    amountWeights: [
      { amount: 10, weight: 0.28 },
      { amount: 20, weight: 0.42 },
      { amount: 50, weight: 0.22 },
      { amount: 100, weight: 0.08 },
    ],
  },
};

function loadEnvFile(filename) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  let count = 300;
  let concurrency = 8;
  let dryRun = false;

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg.startsWith("--count=")) {
      const parsed = Number.parseInt(arg.split("=")[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) count = parsed;
    } else if (arg.startsWith("--concurrency=")) {
      const parsed = Number.parseInt(arg.split("=")[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) concurrency = parsed;
    }
  }

  return { count, concurrency, dryRun };
}

function normalizeVariant(rawValue, flagVariant) {
  if (typeof rawValue === "string") {
    const normalized = rawValue.trim().toLowerCase();
    if (
      normalized === "with_one_time" ||
      normalized === "one_time_added" ||
      normalized === "add_one_time" ||
      normalized === "treatment"
    ) {
      return "with_one_time";
    }
    if (normalized === "monthly_only" || normalized === "control") {
      return "monthly_only";
    }
  }
  if (typeof flagVariant === "string") {
    const v = flagVariant.trim().toLowerCase();
    if (v && v !== "control") {
      return "with_one_time";
    }
  }
  return "monthly_only";
}

function pickWeightedAmount(variant) {
  const weights = VARIANT_PROFILES[variant].amountWeights;
  const roll = Math.random();
  let cumulative = 0;
  for (const entry of weights) {
    cumulative += entry.weight;
    if (roll <= cumulative) {
      return entry.amount;
    }
  }
  return weights[weights.length - 1].amount;
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const { count, concurrency, dryRun } = parseArgs(process.argv.slice(2));
  const environmentID = (process.env.NEXT_PUBLIC_FLAGSMITH_ENV_KEY || "").trim();
  const api = (process.env.NEXT_PUBLIC_FLAGSMITH_API_URL || "").trim() || undefined;

  if (
    !dryRun &&
    (!environmentID ||
      environmentID === "your_client_side_environment_id_here" ||
      environmentID.startsWith("your_"))
  ) {
    console.error(
      "\n[ERROR] Missing NEXT_PUBLIC_FLAGSMITH_ENV_KEY in .env.local.\n" +
        "Set your Flagsmith Client-side Environment ID, or run:\n" +
        "  npm run simulate:dry\n"
    );
    process.exit(1);
  }

  const runTag = crypto.randomBytes(3).toString("hex");
  const stats = {
    monthly_only: { exposures: 0, enrolled: 0, donations: 0, totalRaised: 0 },
    with_one_time: { exposures: 0, enrolled: 0, donations: 0, totalRaised: 0 },
  };
  let errors = 0;
  let completed = 0;

  if (dryRun) {
    for (let i = 0; i < count; i++) {
      const variant = i % 2 === 0 ? "monthly_only" : "with_one_time";
      const profile = VARIANT_PROFILES[variant];
      stats[variant].exposures += 1;
      stats[variant].enrolled += 1;
      if (Math.random() < profile.conversionRate) {
        const amount = pickWeightedAmount(variant);
        stats[variant].donations += 1;
        stats[variant].totalRaised += amount;
      }
    }
    printSummary(stats, count, 0, true, runTag);
    return;
  }

  console.log(
    `\nSimulating ${count} unique visitors against Flagsmith (${EXPERIMENT_FLAG}) [run=${runTag}]...`
  );

  let nextIndex = 0;
  const worker = async () => {
    const client = createFlagsmithInstance();
    while (true) {
      const index = nextIndex++;
      if (index >= count) break;

      const identity = `sim_donor_${runTag}_${String(index + 1).padStart(4, "0")}`;
      const dogId = DOG_IDS[index % DOG_IDS.length];
      try {
        await client.init({
          environmentID,
          ...(api ? { api } : {}),
          identity,
          enableEvents: true,
          cacheFlags: false,
        });

        const flag = client.getExperimentFlag(EXPERIMENT_FLAG);
        const variant = normalizeVariant(flag?.value, flag?.variant);
        const inExperiment = Boolean(flag?.experiment?.inExperiment);

        stats[variant].exposures += 1;
        if (inExperiment) stats[variant].enrolled += 1;

        const profile = VARIANT_PROFILES[variant];
        if (Math.random() < profile.conversionRate) {
          const amount = pickWeightedAmount(variant);
          stats[variant].donations += 1;
          stats[variant].totalRaised += amount;

          client.trackEvent(CONVERSION_EVENT, {
            identifier: identity,
            value: amount,
            metadata: {
              dog_id: dogId,
              variant,
              selected_frequency:
                variant === "with_one_time" ? "one_time" : "monthly",
              simulated: true,
              run: runTag,
            },
          });
        }

        await client.flushEvents();
      } catch (err) {
        errors += 1;
        if (errors <= 3) {
          console.error(`  [warn] visitor ${identity} failed:`, err?.message || err);
        }
      } finally {
        completed += 1;
        if (completed % 50 === 0 || completed === count) {
          process.stdout.write(`  Progress: ${completed}/${count} visitors processed\r`);
        }
      }
    }
    await client.close(3000);
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log("\n");
  printSummary(stats, count, errors, false, runTag);
}

function printSummary(stats, count, errors, dryRun, runTag) {
  console.log("=============================================================================");
  console.log(
    ` ${dryRun ? "DRY RUN" : "LIVE"} SUMMARY (${count} synthetic visitors · run ${runTag})`
  );
  console.log("=============================================================================");

  const rows = Object.entries(stats).map(([variant, data]) => {
    const convRate =
      data.exposures > 0
        ? `${((data.donations / data.exposures) * 100).toFixed(1)}%`
        : "0.0%";
    const avgGift =
      data.donations > 0 ? `$${(data.totalRaised / data.donations).toFixed(2)}` : "$0.00";
    return {
      Variant: variant,
      Exposures: data.exposures,
      Enrolled: data.enrolled,
      Donations: data.donations,
      "Conv. Rate": convRate,
      "Avg Gift": avgGift,
      "Total Raised": `$${data.totalRaised}`,
    };
  });

  console.table(rows);

  if (!dryRun) {
    const totalEnrolled = Object.values(stats).reduce((sum, s) => sum + s.enrolled, 0);
    if (totalEnrolled === 0) {
      console.log(
        "[NOTE] 0 visitors reported `inExperiment: true`.\n" +
          "Make sure you have created & STARTED an Experiment on `donation_default_frequency`\n" +
          "in your Flagsmith Dashboard with Managed Warehouse enabled so `$flag_exposure` events record.\n"
      );
    } else {
      console.log(
        "Events flushed! Open Flagsmith -> Experimentation -> Results and click Refresh\n" +
          "to view your Bayesian conversion rate & lift.\n"
      );
    }
  }

  if (errors > 0) {
    console.log(`Errors encountered: ${errors}`);
  }
}

main().catch((err) => {
  console.error("Simulation failed:", err);
  process.exit(1);
});
