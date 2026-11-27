import { ExperimentApp } from "@/components/ExperimentApp";
import { readFlagsmithServerConfig } from "@/lib/flagsmith";

export default function HomePage() {
  const { environmentID, apiUrl } = readFlagsmithServerConfig();

  return <ExperimentApp environmentID={environmentID} apiUrl={apiUrl} />;
}
