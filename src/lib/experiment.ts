export type FrequencyVariant = "monthly_only" | "with_one_time";
export type DonationFrequency = "one_time" | "monthly";

export const EXPERIMENT_FLAG = "donation_default_frequency";
export const CONVERSION_EVENT = "donation_completed";

export const VALID_VARIANTS: readonly FrequencyVariant[] = [
  "monthly_only",
  "with_one_time",
];

export const DONATION_AMOUNTS = [10, 20, 50, 100] as const;

export interface VariantMeta {
  id: FrequencyVariant;
  shortLabel: string;
  role: string;
}

export const VARIANT_META: Record<FrequencyVariant, VariantMeta> = {
  monthly_only: {
    id: "monthly_only",
    shortLabel: "Monthly Only",
    role: "Control (A)",
  },
  with_one_time: {
    id: "with_one_time",
    shortLabel: "Monthly + One-Time",
    role: "Treatment (B)",
  },
};

export interface EventLogEntry {
  id: string;
  timestamp: string;
  event: "$flag_exposure" | "donation_completed";
  mode: "live" | "preview";
  detail: string;
}

export interface DonationResult {
  dogId: string;
  dogName: string;
  amount: number;
  frequency: DonationFrequency;
  donorName: string;
  variant: FrequencyVariant;
  completedAt: string;
}

const VISITOR_STORAGE_KEY = "flagsmith_experiment_visitor_id";

export function normalizeVariant(
  rawValue: unknown,
  flagVariant?: string | null
): FrequencyVariant {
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

  // Fallback to Flagsmith's experiment variation slot (Control vs Variant_1)
  if (typeof flagVariant === "string") {
    const v = flagVariant.trim().toLowerCase();
    if (v && v !== "control") {
      return "with_one_time";
    }
  }

  return "monthly_only";
}

export function generateVisitorId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `donor_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `donor_${Math.random().toString(36).slice(2, 14)}`;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") {
    return "donor_ssr";
  }
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateVisitorId();
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return generateVisitorId();
  }
}

export function resetVisitorId(): string {
  const nextId = generateVisitorId();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(VISITOR_STORAGE_KEY, nextId);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }
  return nextId;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
