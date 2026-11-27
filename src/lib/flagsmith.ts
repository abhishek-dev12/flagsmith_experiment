import { EXPERIMENT_FLAG } from "@/lib/experiment";

export interface FlagsmithRuntimeConfig {
  environmentID: string;
  apiUrl?: string;
}

export function isValidFlagsmithEnvKey(key: string | undefined): boolean {
  const trimmed = (key ?? "").trim();
  return (
    trimmed.length > 0 &&
    trimmed !== "your_client_side_environment_id_here" &&
    !trimmed.startsWith("your_")
  );
}

export function readFlagsmithServerConfig(): FlagsmithRuntimeConfig {
  return {
    environmentID: (process.env.NEXT_PUBLIC_FLAGSMITH_ENV_KEY ?? "").trim(),
    apiUrl: (process.env.NEXT_PUBLIC_FLAGSMITH_API_URL ?? "").trim() || undefined,
  };
}

export function buildFlagsmithInitOptions(params: {
  environmentID: string;
  apiUrl?: string;
  visitorId: string;
}) {
  const isLive = isValidFlagsmithEnvKey(params.environmentID);

  if (!isLive) {
    return {
      environmentID: "local-preview-mode",
      preventFetch: true,
      defaultFlags: {
        [EXPERIMENT_FLAG]: { enabled: true, value: "one_time_default" },
      },
    };
  }

  return {
    environmentID: params.environmentID.trim(),
    ...(params.apiUrl ? { api: params.apiUrl } : {}),
    identity: params.visitorId,
    enableEvents: true,
    defaultFlags: {
      [EXPERIMENT_FLAG]: { enabled: true, value: "one_time_default" },
    },
  };
}
