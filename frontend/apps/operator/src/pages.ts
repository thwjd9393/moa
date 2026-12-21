import "./store";
import { ServiceStatusPage } from "./features/operations/service_state/ServiceStatus";
import { MetricsPage } from "./features/operations/platform/Metrics";
import { EvaluationPage } from "./features/operations/platform/Evaluation";
import { TracesPage } from "./features/operations/execution_traces/Traces";
import { TenantsPage } from "./features/operations/usage/Tenants";
import { AnnouncementsPage } from "./features/operations/announcements/Announcements";
import { ModelsPage } from "./features/operations/model_settings/Models";
import { PromptsPage } from "./features/operations/model_settings/Prompts";
import { ChannelRulesPage } from "./features/governance/rules/ChannelRules";
import { SimulationPage } from "./features/operations/simulation/Simulation";
import { LegalPage } from "./features/governance/legal_policies/Legal";
import { RulesPage } from "./features/governance/rules/Rules";

export const pages: Record<string, React.ComponentType> = {
  status: ServiceStatusPage,
  metrics: MetricsPage,
  evaluation: EvaluationPage,
  traces: TracesPage,
  tenants: TenantsPage,
  announcements: AnnouncementsPage,
  models: ModelsPage,
  prompts: PromptsPage,
  "channel-rules": ChannelRulesPage,
  scenarios: SimulationPage,
  legal: LegalPage,
  rules: RulesPage,
};
