# Flagsmith Experiment — One-Time vs Monthly Donation A/B Test

A simple, e-commerce-style rescue dog donation app built with Next.js + Tailwind CSS and **Flagsmith Experimentation**.

Visitors browse 6 ill dogs needing care, pick any dog, and complete a simulated donation while Flagsmith splits traffic 50/50 to test whether **One-Time Default** or **Monthly Default** converts better.

## Experiment Setup

- **Flag:** `donation_default_frequency`
  - Control (A): `one_time_default` — donation box defaults to **One-time**
  - Treatment (B): `monthly_default` — donation box defaults to **Monthly**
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
   - *(Optional secondary metric: `donation_completed`, Type: **Mean** on numeric `value`)*
3. Go to **Features → Create Feature**:
   - Name: `donation_default_frequency`
   - Default (Control) Value: `one_time_default`
   - Add Variation: value `monthly_default`, variation key `monthly_default`
4. Go to **Experimentation → Create Experiment**:
   - Flag: `donation_default_frequency` (`50%` / `50%`)
   - Primary Metric: `donation_completed`
   - Click **Start**

## Simulate 300 Visitors

```bash
npm run simulate:dry   # Local dry-run
npm run simulate       # Send 300 visitors to Flagsmith Cloud
```
