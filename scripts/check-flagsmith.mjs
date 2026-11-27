#!/usr/bin/env node
/**
 * Verifies your .env.local Flagsmith connection, flag, and experiment status.
 * Usage: npm run flagsmith:check
 */

import fs from "node:fs";
import path from "node:path";
import { createFlagsmithInstance } from "@flagsmith/flagsmith/isomorphic";

const EXPERIMENT_FLAG = "donation_default_frequency";

function loadEnvFile(filename) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return false;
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
  return true;
}

async function main() {
  const hasEnvLocal = loadEnvFile(".env.local");
  loadEnvFile(".env");

  const environmentID = (process.env.NEXT_PUBLIC_FLAGSMITH_ENV_KEY || "").trim();
  const api = (process.env.NEXT_PUBLIC_FLAGSMITH_API_URL || "").trim() || undefined;

  console.log("\n=== Flagsmith Connection Check ===");
  console.log(`.env.local found : ${hasEnvLocal ? "Yes" : "No"}`);

  if (
    !environmentID ||
    environmentID === "your_client_side_environment_id_here" ||
    environmentID.startsWith("your_")
  ) {
    console.error(
      "\n[ACTION NEEDED] Paste your Flagsmith Client-side Environment ID into .env.local:\n" +
        "  NEXT_PUBLIC_FLAGSMITH_ENV_KEY=<your_key>\n"
    );
    process.exit(1);
  }

  console.log(`Environment Key  : ${environmentID.slice(0, 6)}...${environmentID.slice(-4)}`);

  const client = createFlagsmithInstance();
  const testIdentity = `healthcheck_${Date.now()}`;

  try {
    await client.init({
      environmentID,
      ...(api ? { api } : {}),
      identity: testIdentity,
      enableEvents: true,
      cacheFlags: false,
    });

    const allFlags = client.getAllFlags();
    const flagNames = Object.keys(allFlags || {});
    const flag = client.getExperimentFlag(EXPERIMENT_FLAG);

    console.log(`API Connection   : OK (${flagNames.length} flag(s) returned)`);

    if (!flag) {
      console.warn(
        `\n[WARN] Flag "${EXPERIMENT_FLAG}" was not found in this environment.\n` +
          `Create it in Flagsmith -> Features -> Create Feature:\n` +
          `  Name: ${EXPERIMENT_FLAG}\n` +
          `  Default Value: one_time_default\n` +
          `  Variation: monthly_default\n`
      );
    } else {
      console.log(`Flag Found       : ${EXPERIMENT_FLAG} (enabled=${flag.enabled}, value=${flag.value})`);
      const exp = flag.experiment;
      if (exp && exp.inExperiment) {
        console.log(`Experiment Status: RUNNING & ENROLLED (id=${exp.id}, name="${exp.name}")`);
      } else {
        console.warn(
          `\n[WARN] Flag exists, but this test identity was NOT enrolled in a running experiment.\n` +
            `Make sure you went to Flagsmith -> Experimentation -> Create Experiment on "${EXPERIMENT_FLAG}" and clicked START.\n`
        );
      }
    }

    await client.flushEvents();
    await client.close(3000);
    console.log("\nDone!\n");
  } catch (err) {
    console.error("\n[ERROR] Failed to connect to Flagsmith:", err?.message || err);
    process.exit(1);
  }
}

main();
