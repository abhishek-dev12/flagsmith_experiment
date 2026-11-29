# Flagsmith Experiment — Monthly-Only vs Monthly + One-Time Donation A/B Test

A rescue dog donation app built with Next.js + Tailwind CSS and **Flagsmith Experimentation**.

Visitors browse 6 ill dogs needing care, pick any dog, and complete a simulated donation while Flagsmith splits traffic 50/50 to test whether **adding a One-Time donation option** alongside permanent **Monthly** giving increases conversions.

## Experiment Setup

- **Hypothesis:** Adding a flexible One-time donation option alongside our permanent Monthly donation checkout will increase `donation_completed` conversions by removing subscription commitment friction.
- **Flag:** `donation_default_frequency`
  - Control (A): `monthly_only` — **Monthly recurring donation only** (permanent baseline)
  - Treatment (B): `with_one_time` — **Monthly + One-Time (`New`)** option added
- **Metric:** `donation_completed` (Occurrence for conversion rate + numeric `value` in USD for average donation)

## Quickstart

```bash
npm install
cp .env.example .env.local
# Paste your Flagsmith Client-side Environment ID into .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Demo Tools** (bottom-right, or `Ctrl+Shift+D`) to inspect live Flagsmith assignments and events.

## Flagsmith Dashboard Setup (3 Minutes)

1. Open **Experimentation** → connect **Flagsmith Managed Warehouse**.
2. Go to **Metrics → Create Metric**:
   - Event Name: `donation_completed`
   - Type: **Occurrence** (Higher is better)
3. Go to **Features → Create Feature**:
   - Name: `donation_default_frequency`
   - Default (Control) Value: `monthly_only`
   - Add Variation: value `with_one_time`, variation key `with_one_time`
4. Go to **Experimentation → Create Experiment**:
   - Flag: `donation_default_frequency` (`50%` / `50%`)
   - Primary Metric: `donation_completed`
   - Click **Start**

## Simulate 300 Visitors

```bash
npm run simulate:dry   # Local dry-run
npm run simulate       # Send 300 visitors to Flagsmith Cloud
```
