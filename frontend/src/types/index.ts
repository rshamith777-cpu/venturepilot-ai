export type Status =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "blocked"
  | "requires_approval"
  | "active"
  | "approved"
  | "rejected";

export interface User {
  id: string;
  email: string;
  full_name: string | null;
}

export interface BusinessBrief {
  id: string;
  name: string;
  demo_mode: boolean;
  role: string | null;
}

export interface MeData {
  user: User;
  businesses: BusinessBrief[];
}

export interface AuthResponseData {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface Business {
  id: string;
  name: string;
  industry: string | null;
  description: string | null;
  target_customer: string | null;
  location: string | null;
  business_stage: string | null;
  primary_goal: string | null;
  website: string | null;
  revenue_range: string | null;
  demo_mode: boolean;
  currency: string;
  ai_automation_rate: number;
  created_at: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  target_metric: string;
  target_value: number;
  timeframe: string | null;
  deadline: string | null;
  priority: string;
  status: string;
  progress_value: number;
  progress_pct: number;
  strategy: Record<string, unknown> | null;
  created_at: string;
}

export interface PlanTask {
  id: string;
  plan_id: string;
  agent_id: string;
  title: string;
  priority: number;
  status: string;
  input_json: Record<string, unknown> | null;
  output_json: Record<string, unknown> | null;
  error: string | null;
  approval_id: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface Plan {
  id: string;
  goal_id: string;
  strategy: Record<string, unknown> | null;
  tasks_json: Record<string, unknown> | null;
  status: string;
  created_at: string;
  tasks: PlanTask[];
}

export interface GoalDetail {
  goal: Goal;
  plan: Plan | null;
  metrics: Record<string, unknown>[];
}

export interface Agent {
  id: string;
  name: string;
  purpose: string | null;
  allowed_tools: string[];
  permission_scope: string;
  status: string;
  last_run_at: string | null;
}

export interface AgentRun {
  id: string;
  business_id: string;
  agent_id: string;
  goal_id: string | null;
  plan_task_id: string | null;
  status: string;
  input_json: Record<string, unknown> | null;
  output_json: Record<string, unknown> | null;
  started_at: string | null;
  completed_at: string | null;
  error: string | null;
  prompt_tokens: number;
  total_tokens: number;
  model: string | null;
}

export interface ExecutionEvent {
  id: string;
  type: string;
  actor: string | null;
  status: string | null;
  detail: Record<string, unknown> | null;
  simulated: boolean;
  goal_id: string | null;
  plan_id: string | null;
  task_id: string | null;
  agent_id: string | null;
  agent_run_id: string | null;
  approval_id: string | null;
  created_at: string;
}

export interface Approval {
  id: string;
  business_id: string;
  agent_id: string | null;
  goal_id: string | null;
  task_id: string | null;
  action: string;
  reason: string | null;
  ai_recommendation: string | null;
  expected_impact: string | null;
  risk_level: string;
  status: string;
  requested_by: string;
  requested_at: string;
  reviewed_at: string | null;
  review_note: string | null;
}

export interface Decision {
  id: string;
  business_id: string;
  goal_id: string | null;
  agent_id: string | null;
  rationale: string;
  action_type: string;
  recommended_next_action: string | null;
  expected_impact: string | null;
  risk: string | null;
  requires_approval: boolean;
  approval_id: string | null;
  applied: boolean;
  created_at: string;
}

export interface AnalyticsOverview {
  total_goals: number;
  completed_tasks: number;
  failed_tasks: number;
  agent_runs: number;
  successful_agent_runs: number;
  tool_calls: number;
  successful_tool_calls: number;
  approval_requests: number;
  pending_approvals: number;
  human_interventions: number;
  ai_automation_rate: number;
  event_count: number;
}

export interface AIStatus {
  provider: string;
  configured: boolean;
  model: string | null;
  message: string | null;
}